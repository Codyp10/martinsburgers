// Deterministic players for regression testing. They can only act through the same
// controls as a human, shop between waves and never read future guest positions.
import { maps, pointAt } from '../src/maps.js';
import { crew, price } from '../src/roster.js';
import { WAVES } from '../src/waves.js';
import { atPad, beginWave, createGame, formation, limit, maxLevel, perkChoices,
  recruit, ringBell, step, takePerk, upgrade } from '../src/engine.js';

export const builds = {
  starter: ['handout','greeter','coffee','hypeman','handout','coffee','greeter','pk','talker'],
  mixed: ['handout','hypeman','coffee','talker','snackrunner','soundbooth','pk','greeter','coffee','usher','hypeman','handout'],
  rush: ['hypeman','greeter','hypeman','usher','talker','snackrunner','soundbooth','greeter','coffee','hypeman','handout','talker'],
  ranged: ['handout','coffee','handout','coffee','talker','snackrunner','pk','soundbooth','handout','pk','coffee','talker'],
  income: ['handout','hypeman','organizer','coffee','talker','pk','soundbooth','snackrunner','pk','hypeman','coffee','handout'],
  spam: ['greeter','greeter','greeter'],
  coffee: ['coffee','coffee','coffee'],
};
const coverage = new Map();
export function scores(map, kind) {
  const key = map.id + kind;
  if (coverage.has(key)) return coverage.get(key);
  const points = map.paths.flatMap(p => Array.from({length: Math.ceil(p.length / 12)}, (_,i) => pointAt(p,i * 12)));
  const result = map.pads.map(a => {
    const seen = points.filter(p => Math.hypot(p.x-a.x, p.y-a.y) <= crew[kind].range).length;
    return seen / map.paths.length;
  });
  coverage.set(key, result);
  return result;
}

function findSlot(s, kind, random, scatter) {
  const map = maps[s.map];
  const coverage = scores(map, kind);
  const choices = map.pads.filter(a => !atPad(s,a.id)).map(a => {
    const neighbors = formation(s).attackers.filter(b => Math.hypot(a.x-b.x, a.y-b.y) <= crew[kind].range);
    let score = coverage[a.id];
    if (kind === 'organizer') score = 60 - scores(map, 'handout')[a.id];
    if (kind === 'talker') score += neighbors.length * 4;
    if (['snackrunner','soundbooth'].includes(kind)) score = neighbors.length * 16;
    return { pad: a.id, score: score + random() * scatter };
  });
  return choices.sort((a,b) => b.score - a.score)[0]?.pad;
}

function plan(s, build, random, scatter) {
  const line = builds[build] || build;
  const count = kind => s.team.filter(u => u.kind === kind).length;
  for (let i = 0; i < 24; i++) {
    const kind = line[s.team.length];
    const canAdd = kind && s.team.length < maps[s.map].pads.length && count(kind) < limit(kind);
    const candidates = s.team.filter(u => u.level < maxLevel(s,u.kind) && (u.kind !== 'organizer' || s.wave < 4));
    const choices = candidates.map(u => {
      const a = crew[u.kind];
      const isEarlySupport = !a.power && s.team.length < 5;
      const standing = a.power ? scores(maps[s.map], u.kind)[u.pad] / (a.range / 5.4) : 0.92;
      const score = standing + random() * 0.45 - u.level * 0.46 - Number(isEarlySupport);
      return { u, score };
    }).sort((a,b) => b.score - a.score);
    const best = choices[0]?.u;
    const reserve = canAdd && (s.team.length < 3 || (s.team.length < 7 && random() > 0.52));
    if (canAdd && (reserve || !best || best.level >= 3) && price(kind) <= s.spirit) {
      recruit(s,kind,findSlot(s,kind,random,scatter));
    } else if (reserve && s.team.length < 3) break;
    else {
      const pick = choices.find(o => price(o.u.kind,o.u.level+1) <= s.spirit)?.u;
      if (pick && !reserve) {
        upgrade(s, pick.pad, random() > 0.5 ? 1 : 0);
      } else if (canAdd && s.spirit >= price(kind)) {
        recruit(s,kind,findSlot(s,kind,random,scatter));
      } else break;
    }
  }
}

export function play({ map = 'lobby', mode = 'classic', build = 'mixed', seed = 1, scatter = 9,
  bell = true, report, history, maxWaves = Infinity, planner = plan } = {}) {
  const s = createGame(map, mode);
  const random = () => ((seed = (Math.imul(seed,1664525) + 1013904223) >>> 0) / 2**32);
  let ticks = 0;
  while (s.phase === 'plan' && s.wave < maxWaves) {
    planner(s,build,random,scatter);
    const record = history && { team:structuredClone(s.team), bells:[], ticks:0 };
    if (record) history.push(record);
    if (!beginWave(s)) throw new Error('Cannot start wave');
    let furthest = 0;
    while (s.phase === 'live') {
      if (++ticks > 30 * 110 * WAVES[map].length) throw new Error('Wave stalled');
      step(s);
      if (record) record.ticks++;
      if (bell || report) {
        let threat = 0;
        for (const g of s.guests) {
          const progress = g.distance / maps[s.map].paths[g.lane].length;
          if (progress > furthest) furthest = progress;
          if (progress > threat && (g.kind === 'boss' || !s.guests.some(e => e.kind === 'boss'))) threat = progress;
        }
        if (bell && threat > 0.57 && s.bells > 0 && ringBell(s)) record?.bells.push(record.ticks);
      }
    }
    report?.(s,furthest);
    if (s.phase === 'pick') {
      const options = perkChoices(s);
      const perk = options[Math.floor(random() * options.length)];
      takePerk(s,perk);
      if (record) record.perk = perk;
    }
    if (record) Object.assign(record,{spirit:s.spirit,cookies:s.cookies,phase:s.phase});
  }
  return s;
}
