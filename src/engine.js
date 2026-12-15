import { attributes, crew, guests, MODES, price, targets } from './roster.js';
import { maps, pointAt } from './maps.js';
import { WAVES } from './waves.js';

// Simulation time only moves during a wave. Rendering, input and audio consume
// events, never drive combat. No wall clock or random numbers enter a save.
export const STEP = 1 / 30;
export const VERSION = 1;
export const waveFor = s => WAVES[s.map][Math.min(s.wave, WAVES[s.map].length - 1)];
export const finalWave = s => s.wave === WAVES[s.map].length - 1;
export const atPad = (s, pad) => s.team.find(unit => unit.pad === pad);
export const playing = s => s.phase === 'plan' || s.phase === 'live';
export const limit = kind => crew[kind].limit || 3;
const count = (s, perk) => s.perks.filter(key => key === perk).length;
const inRange = (a, b, r) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2 <= r * r;

export function createGame(map = 'lobby', mode = 'classic') {
  const m = maps[map], difficulty = MODES[mode];
  const maxCookies = Math.round(m.cookies * difficulty.lives);
  return {
    version: VERSION, map, mode, phase: 'plan', wave: 0, cookies: maxCookies,
    maxCookies, spirit: m.spirit + difficulty.cash, team: [], guests: [], shots: [],
    perks: [], focusId: null, nextId: 1, clearedThisWave: 0, cursor: 0, time: 0, bells: 1, rally: 0, freeze: 0,
    stats: { stopped: 0, leaks: 0, stolen: 0, bells: 0, bestChain: 0, bosses: 0,
      marked: 0, largestTeam: 0, upgrades: 0, seconds: 0 },
    canRetry: true, rewind: null, chain: 0, chainLeft: 0, lastLeak: '', lastBonus: 0, lastLost: 0,
  };
}

export function stars(s) {
  if (s.phase !== 'won') return 0;
  if (!s.stats.leaks) return 3;
  return s.cookies * 2 >= s.maxCookies ? 2 : 1;
}

export function recruitIssue(s, kind) {
  if (!playing(s) || !Object.hasOwn(crew, kind)) return 'Unavailable';
  if (s.team.filter(unit => unit.kind === kind).length >= limit(kind)) return 'Team limit reached';
  if (s.team.length === maps[s.map].pads.length) return 'All spots taken';
  if (s.spirit < price(kind)) return 'Need ' + (price(kind) - s.spirit) + ' more Spirit';
  return '';
}

export function recruit(s, kind, pad) {
  if (recruitIssue(s, kind) || !Number.isInteger(pad) || !maps[s.map].pads[pad] || atPad(s, pad)) return false;
  s.spirit -= price(kind);
  s.team.push({
    id: s.nextId++, kind, pad, level: 1, path: 0, spent: price(kind), used: s.phase === 'live' ? price(kind) : 0,
    cooldown: 0, target: 'First', stopped: 0, damage: 0, paid: 0, income: 0, heal: 0,
  });
  if (s.phase==='live') s.stats.largestTeam = Math.max(s.stats.largestTeam,s.team.length);
  return true;
}

export function maxLevel(s, kind) {
  return s.map === 'ludicrous' && crew[kind].power ? 16 : 3;
}

export function upgrade(s, pad, path = 0) {
  const unit = atPad(s, pad);
  if (!playing(s) || !unit || unit.level >= maxLevel(s, unit.kind) || ![0, 1].includes(path)) return false;
  const cost = price(unit.kind, unit.level + 1);
  if (s.spirit < cost) return false;
  if (unit.level === 1) unit.path = path;
  unit.level++;
  unit.spent += cost;
  if (s.phase === 'live') unit.used = unit.spent;
  s.spirit -= cost;
  s.stats.upgrades++;
  return true;
}

// Purchases that haven't seen a wave can be undone at full price.
export const refund = unit => unit.spent - unit.used + Math.floor(0.7 * unit.used);
export function sell(s, pad) {
  const unit = atPad(s, pad);
  if (!unit || !playing(s)) return false;
  s.spirit += refund(unit);
  s.team.splice(s.team.indexOf(unit), 1);
  return true;
}

export function cycleTarget(s, pad) {
  const unit = atPad(s, pad);
  if (!playing(s) || !unit || !crew[unit.kind].power) return false;
  unit.target = targets[(targets.indexOf(unit.target) + 1) % targets.length];
  return true;
}

export function perkChoices(s) {
  if (s.phase !== 'pick') return [];
  const rotation = [
    ['recipe', 'seats', 'jar'], ['coffee', 'chorus', 'vip'], ['slippers', 'sale', 'recipe'],
    ['seats', 'coffee', 'picnic'], ['recipe', 'vip', 'chorus'], ['coffee','jar','slippers'],
  ];
  const start = maps[s.map].index % rotation.length;
  const options = [...rotation[(s.perks.length + start) % rotation.length]];
  // Limit effects that would break the late-game curve or trivialize movement.
  const caps = { chorus: 1, slippers: 2, seats: 2, vip: 2, sale: 2 };
  for (let i = 0; i < options.length; i++) {
    const key = options[i];
    if (count(s,key) >= (caps[key] || Infinity)) {
      options[i] = ['recipe','coffee','jar','picnic'].find(p => !options.includes(p));
    }
  }
  return options;
}

export function takePerk(s, key) {
  if (!perkChoices(s).includes(key)) return false;
  s.perks.push(key);
  if (key === 'jar' || key === 'picnic') {
    s.spirit += key === 'jar' ? 140 : 45;
    s.cookies = Math.min(s.maxCookies, s.cookies + (key === 'jar' ? 2 : 5));
  }
  s.bells = 1 + count(s,'chorus');
  s.phase = 'plan';
  return true;
}

export function beginWave(s) {
  if (s.phase !== 'plan' || !s.team.some(unit => crew[unit.kind].power)) return false;
  // Keep one planning snapshot, never a nested history or the rewards from
  // the failed attempt. This is deliberately independent of the live autosave.
  if (s.canRetry) s.rewind = structuredClone({ ...s, rewind: null, canRetry: false });
  s.phase = 'live';
  s.stats.largestTeam = Math.max(s.stats.largestTeam,s.team.length);
  s.time = s.cursor = s.lastBonus = s.lastLost = s.clearedThisWave = 0;
  s.chain = s.chainLeft = 0;
  s.lastLeak = '';
  for (const unit of s.team) {
    unit.used = unit.spent;
    unit.cooldown = 0;
    if (unit.kind === 'organizer') {
      const spec = attributes(unit.kind, unit.level, unit.path);
      unit.income = spec.income;
      unit.heal = spec.heal || 0;
    }
  }
  return true;
}

// A mark changes priority, never reach, damage, or projectile commitments.
// Individual targeting preferences take over whenever the mark is out of range.
export function focusGuest(s, id) {
  if (s.phase !== 'live' || (id != null && !s.guests.some(e => e.id === id))) return false;
  s.focusId = s.focusId === id ? null : id;
  return true;
}

export function ringBell(s) {
  if (s.phase !== 'live' || !s.bells || s.rally > 0 || !s.guests.length) return false;
  s.bells--;
  s.stats.bells++;
  s.freeze = 1.8;
  s.rally = 5;
  return true;
}

// Recompute this small table only when the loadout changes, never per target.
const formations = new WeakMap();
export function formation(s) {
  const id = s.team.map(u => u.id + '/' + u.level + '/' + u.path).join(',') + ':' + s.perks.length;
  const cached = formations.get(s);
  if (cached?.id === id) return cached.result;
  const positions = maps[s.map].pads;
  const units = s.team.map(u => {
    const a = attributes(u.kind, u.level, u.path);
    return { ...a, ...positions[u.pad], unit: u, range: Math.round(a.range * (1 + count(s,'seats') * 0.12)) };
  });
  const auras = units.filter(a => a.haste || a.boost);
  const attackers = units.filter(a => a.power);
  for (const a of attackers) {
    const bonuses = { boost: 0, haste: 0, reach: 0, elite: 0 };
    for (const aura of auras) {
      if (inRange(a, aura, aura.range)) {
        for (const key in bonuses) bonuses[key] = Math.max(bonuses[key], aura[key] || 0);
      }
    }
    a.buffs = bonuses;
    a.range = Math.round(a.range * (1 + bonuses.reach));
    a.power = a.power * (1 + bonuses.boost) * (1 + 0.15 * count(s,'recipe'));
    a.cooldown /= (1 + bonuses.haste) * (1 + 0.14 * count(s,'coffee'));
    a.bossBonus = (a.bossBonus || 0) + bonuses.elite + count(s,'vip') * 0.4;
  }
  const result = { units, attackers, talkers: units.filter(a => a.slowAura), speed: 1 - count(s,'slippers') * 0.09 };
  formations.set(s, { id, result });
  return result;
}

export function guestStats(s, kind, mult = 1) {
  const g = guests[kind], w = waveFor(s), mode = MODES[s.mode];
  return {
    maxHp: Math.round(g.hp * w.hp * mult * (mode.hp + (s.mode === "committee" ? Math.min(0.14, s.wave * 0.026) : 0)) * maps[s.map].factor),
    speed: g.speed * w.speed * mode.speed,
    bite: finalWave(s) && kind === 'boss' ? (s.mode === 'relaxed' ? Math.ceil(s.maxCookies / 2) : s.maxCookies) : g.bite,
    loot: s.map === 'ludicrous' ? Math.ceil(g.loot * 0.58) : g.loot,
  };
}

function spawn(s, kind, lane, mult, distance = 0) {
  const path = maps[s.map].paths[lane];
  const stats = guestStats(s, kind, mult);
  const e = { id: s.nextId++, kind, lane, distance, ...pointAt(path,distance), ...stats,
    hp: stats.maxHp, guard: guests[kind].guard || 0, reserved: 0, incoming: 0,
    slow: 0, chilled: 0, held: 0, resist: 0, enraged: false, flash: 0, boosted: false,
    vulnerable: 0, remaining: path.length - distance };
  s.guests.push(e);
  return e;
}

function move(s, group, dt, emit) {
  const choir = s.guests.filter(e => e.kind === 'choir');
  const paths = maps[s.map].paths;
  for (const e of s.guests) {
    const heavy = guests[e.kind].boss;
    e.flash = Math.max(0, e.flash - dt);
    e.chilled = Math.max(0, e.chilled - dt);
    e.resist = Math.max(0, e.resist - dt);
    e.held = Math.max(0, e.held - dt);
    e.slow = e.vulnerable = 0;
    for (const t of group.talkers) {
      if (inRange(t, e, t.range)) {
        e.slow = Math.max(e.slow, t.slowAura);
        e.vulnerable = Math.max(e.vulnerable, t.vulnerable || 0);
      }
    }
    e.boosted = choir.some(c => c !== e && inRange(c,e,135));
    e.slow = Math.max(e.slow, e.chilled > 0 ? e.cold : 0);
    if (e.held > 0 || s.freeze > 0) continue;
    const speed = e.speed * group.speed * (1 - e.slow * (heavy ? 0.5 : 1)) *
      (e.boosted ? 1.25 : 1) * (e.kind === 'boss' && e.enraged ? 1.37 : 1);
    const path = paths[e.lane];
    e.distance += dt * speed;
    e.remaining = path.length - e.distance;
    Object.assign(e, pointAt(path,e.distance));
    if (e.remaining <= 0) {
      const lost = Math.min(s.cookies, e.bite);
      s.cookies -= lost;
      s.clearedThisWave++;
      s.stats.leaks++;
      s.stats.stolen += lost;
      s.lastLost += lost;
      s.lastLeak = e.kind;
      e.escaped = true;
      emit?.('leak', e, lost);
      if (s.cookies <= 0) {
        s.phase = 'lost';
        return;
      }
    }
  }
  s.guests = s.guests.filter(e => !e.escaped);
}

function applyHit(s, e, shot, splash, emit) {
  if (e.hp <= 0) return;
  if (e.guard > 0) {
    e.guard--;
    emit?.('block', e);
    return;
  }
  const heavy = guests[e.kind].boss;
  const dmg = Math.max(1, Math.round(shot.power * (heavy ? 1 + shot.bossBonus : 1) *
    (1 + e.vulnerable) * (splash ? 0.65 : 1)));
  const owner = s.team.find(u => u.id === shot.owner);
  if (owner) owner.damage += Math.min(e.hp, dmg);
  e.hp -= dmg;
  e.flash = 0.12;
  if (shot.slow) {
    e.cold = e.chilled > 0 ? Math.max(e.cold,shot.slow) : shot.slow;
    e.chilled = 1;
  }
  if (e.resist <= 0 && (shot.stun || shot.push)) {
    if (shot.stun) e.held = shot.stun * (heavy ? 0.32 : 1);
    if (shot.push) {
      const path = maps[s.map].paths[e.lane];
      e.distance = Math.max(0, e.distance - shot.push * (heavy ? 0.3 : 1));
      e.remaining = path.length - e.distance;
      Object.assign(e, pointAt(path, e.distance));
    }
    e.resist = heavy ? 1.2 : (shot.stun ? 0.58 : 1.15);
  }
  emit?.('hit', e, dmg, shot);
  if (e.hp <= 0) {
    if (owner) owner.stopped++;
    return;
  }
  if (heavy && !e.enraged && e.hp <= e.maxHp / 2) {
    e.enraged = true;
    emit?.('enrage', e);
    if (e.kind === 'aunt') {
      for (let i = 0; i < 3; i++) spawn(s, 'vbs', e.lane, 1, Math.max(0, e.distance - i * 41));
    }
  }
}

function land(s, e, shot, emit) {
  if (shot.splash) {
    emit?.('splash', e, shot);
    const nearby = s.guests.filter(g => g !== e && inRange(g,e,shot.splash));
    for (const g of nearby) applyHit(s, g, shot, true, emit);
  }
  applyHit(s, e, shot, false, emit);
}

function shoot(s, a, e, emit) {
  const u = a.unit;
  const instant = u.kind === 'hypeman' || u.kind === 'greeter' || u.kind === 'usher';
  const duration = instant ? 0 : (0.09 + Math.hypot(a.x-e.x,a.y-e.y) / 1250);
  const shot = { kind: u.kind, owner: u.id, target: e.id, x: a.x, y: a.y - 42, duration, age: 0,
    power: a.power, bossBonus: a.bossBonus, splash: a.splash, slow: a.slow, push: a.push, stun: a.stun };
  emit?.('attack', a, e, shot);
  if (instant) land(s, e, shot, emit);
  else {
    // Leave buffered targets for someone else if a bulletin is already on its way.
    shot.reservation = e.guard > e.incoming ? 0 : Math.round(a.power * (guests[e.kind].boss ? 1 + a.bossBonus : 1));
    e.reserved += shot.reservation;
    e.incoming++;
    s.shots.push(shot);
  }
}

const priority = {
  First: (a, b) => a.remaining - b.remaining,
  Strong: (a, b) => b.hp - a.hp || a.remaining - b.remaining,
  Fast: (a, b) => b.speed - a.speed || a.remaining - b.remaining,
  Last: (a, b) => b.remaining - a.remaining,
};

function combat(s, group, dt, emit) {
  const active = [];
  for (const shot of s.shots) {
    const e = s.guests.find(g => g.id === shot.target);
    if (!e || e.hp <= 0) continue;
    shot.age += dt;
    if (shot.age < shot.duration) active.push(shot);
    else {
      e.reserved -= shot.reservation;
      e.incoming--;
      land(s, e, shot, emit);
    }
  }
  s.shots = active;
  for (const a of group.attackers) {
    const u = a.unit;
    u.cooldown -= dt * (s.rally > 0 ? 1.6 : 1);
    if (u.cooldown > 0) continue;
    const available = s.guests.filter(e => e.hp > e.reserved && inRange(a,e,a.range));
    if (!available.length) { u.cooldown = 0; continue; }
    available.sort(priority[u.target]);
    if (s.focusId != null) {
      const index = available.findIndex(e => e.id === s.focusId);
      if (index > 0) available.unshift(...available.splice(index,1));
    }
    for (const e of available.slice(0, a.targets || 1)) shoot(s, a, e, emit);
    u.cooldown = Math.max(0,u.cooldown + a.cooldown);
  }
  const stopped = s.guests.filter(e => e.hp <= 0);
  if (!stopped.length) return;
  s.guests = s.guests.filter(e => e.hp > 0);
  for (const e of stopped) {
    s.spirit += e.loot;
    s.clearedThisWave++;
    s.stats.stopped++;
    if (e.id===s.focusId) s.stats.marked++;
    if (guests[e.kind].boss) s.stats.bosses++;
    s.chain = s.chainLeft > 0 ? s.chain + 1 : 1;
    s.chainLeft = 1.15;
    s.stats.bestChain = Math.max(s.chain, s.stats.bestChain);
    emit?.('stop', e, s.chain);
    if (e.kind === 'twins') {
      spawn(s, 'vbs', e.lane, 1, e.distance);
      spawn(s, 'vbs', e.lane, 1, Math.max(0,e.distance - 43));
    }
  }
}

export function rewindWave(s) {
  if (s.phase !== 'lost' || !s.canRetry || !s.rewind) return null;
  const checkpoint = s.rewind;
  s.canRetry = false;
  s.rewind = null;
  return checkpoint;
}

function finishWave(s, emit) {
  s.rewind = null;
  if (s.map === 'ludicrous' && (s.wave + 1) % 10 === 0) s.canRetry = true;
  s.shots = [];
  s.wave++;
  s.rally = s.freeze = 0;
  s.bells = 1 + count(s,'chorus');
  s.lastBonus = (s.map === 'ludicrous' ? 35 : 60) + 30 * count(s,'sale');
  for (const u of s.team) {
    s.lastBonus += u.income;
    u.paid += u.income;
    s.cookies = Math.min(s.maxCookies, s.cookies + u.heal);
  }
  s.spirit += s.lastBonus;
  if (s.wave === WAVES[s.map].length) s.phase = 'won';
  else s.phase = maps[s.map].picks.includes(s.wave) ? 'pick' : 'plan';
  emit?.('clear');
}

export function step(s, emit) {
  if (s.phase !== 'live') return;
  const wave = waveFor(s), group = formation(s);
  s.time += STEP;
  s.stats.seconds += STEP;
  s.chainLeft = Math.max(0, s.chainLeft - STEP);
  while (s.cursor < wave.queue.length && wave.queue[s.cursor].at <= s.time) {
    const g = wave.queue[s.cursor++];
    const entry = spawn(s,g.kind,g.lane,g.hp);
    emit?.('spawn', entry);
  }
  move(s, group, STEP, emit);
  if (s.phase === 'lost') return;
  combat(s, group, STEP, emit);
  if (s.focusId != null && !s.guests.some(e => e.id === s.focusId)) s.focusId = null;
  s.rally = Math.max(0, s.rally - STEP);
  s.freeze = Math.max(0, s.freeze - STEP);
  if (s.cursor === wave.queue.length && s.guests.length === 0) finishWave(s, emit);
}
