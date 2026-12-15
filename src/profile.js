import { VERSION, maxLevel, stars } from './engine.js';
import { crew, guests, MODES, PERKS, targets } from './roster.js';
import { maps } from './maps.js';
import { WAVES } from './waves.js';
import { TROPHIES, awardTrophies } from './trophies.js';

const KEY = 'martinsburgers.v1';
const speeds = [1,1.5,2,3];
const has = (obj,key) => Object.hasOwn(obj,key);
const isNumber = n => Number.isFinite(n) && n >= 0;
export const slot = (map,mode) => map + '-' + mode;
const empty = () => ({
  settings: { sound: true, music: false, speed: 1, mode: 'classic',
    auto: false, motion: !globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
    damage: false },
  scores: {}, saves: {}, latest: null, trophies: [],
});

function migrate(s) {
  // Early saves predate targeting and trophies. Their combat state stays intact.
  if (!s?.stats || !Array.isArray(s.team) || typeof s.stats!=='object') return;
  s.stats.largestTeam ??= s.team.length;
  s.stats.marked ??= 0;
  s.clearedThisWave ??= 0;
  s.focusId ??= null;
}

export function validSave(s) {
  if (!s || s.version !== VERSION || !has(maps, s.map) || !has(MODES, s.mode)) return false;
  if (s.rewind && (s.rewind.rewind || s.rewind.phase !== 'plan' || s.rewind.canRetry !== false ||
    s.rewind.map !== s.map || s.rewind.mode !== s.mode || s.rewind.wave !== s.wave || !validSave(s.rewind))) return false;
  const stage = maps[s.map], wave = WAVES[s.map][s.wave];
  if (!wave || !Number.isInteger(s.wave) || !['plan','live','pick'].includes(s.phase)) return false;
  if (!s.stats || ![s.stats.leaks,s.stats.seconds,s.stats.stopped,s.stats.bestChain,s.stats.marked,
    s.stats.largestTeam,s.nextId,s.spirit,s.cookies,s.maxCookies,s.lastBonus,s.chain,s.chainLeft,
    s.time,s.cursor,s.rally,s.freeze,s.bells,s.clearedThisWave].every(isNumber) || !s.cookies ||
    s.cookies>s.maxCookies || !Number.isInteger(s.cursor) ||
    s.cursor > (s.phase === 'live' ? wave.queue.length : 200)) return false;
  if (![s.perks,s.team,s.guests,s.shots].every(Array.isArray)) return false;
  if (s.phase==='pick' && !stage.picks.includes(s.wave)) return false;
  if (s.focusId!=null && !s.guests.some(e=>e && e.id===s.focusId)) return false;
  if (s.team.length > stage.pads.length || new Set(s.team.map(u=>u?.pad)).size!==s.team.length) return false;
  return s.perks.every(k => has(PERKS,k)) &&
    s.team.every(u => u && has(crew,u.kind) && Number.isInteger(u.pad) && stage.pads[u.pad] &&
      Number.isInteger(u.level) && u.level >= 1 && u.level <= maxLevel(s,u.kind) &&
      [0,1].includes(u.path) && targets.includes(u.target) &&
      [u.id,u.spent,u.used,u.cooldown,u.damage,u.stopped,u.paid,u.income,u.heal].every(isNumber)) &&
    s.guests.every(e => e && has(guests,e.kind) && Number.isInteger(e.lane) && stage.paths[e.lane] &&
      [e.id,e.distance,e.hp,e.maxHp,e.speed,e.x,e.y,e.incoming,e.reserved,e.chilled,e.held,
        e.resist,e.guard,e.loot,e.bite,e.flash].every(isNumber) && Number.isFinite(e.angle)) &&
    s.shots.every(p => p && has(crew,p.kind) && p.duration>0 &&
      [p.duration,p.target,p.age,p.x,p.y,p.power,p.reservation,p.owner].every(isNumber));
}

export function readProfile(storage) {
  const clean = empty();
  try {
    const raw = JSON.parse((storage || localStorage).getItem(KEY));
    if (!raw) return clean;
    for (const [k,v] of Object.entries(raw.settings || {})) {
      if (typeof clean.settings[k] === 'boolean' && typeof v === 'boolean') clean.settings[k] = v;
    }
    if (speeds.includes(raw.settings?.speed)) clean.settings.speed = raw.settings.speed;
    if (has(MODES,raw.settings?.mode)) clean.settings.mode = raw.settings.mode;
    if (Array.isArray(raw.trophies)) clean.trophies = Object.keys(TROPHIES).filter(key=>raw.trophies.includes(key));
    for (const m in maps) for (const d in MODES) {
      const k = slot(m,d);
      const best = raw.scores?.[k];
      if (best && [0,1,2,3].includes(best.stars) && isNumber(best.wave)) clean.scores[k] = {
        stars: best.stars, wave: best.wave, cookies: isNumber(best.cookies)?best.cookies:0,
        chain: isNumber(best.chain)?best.chain:0,
      };
      const save = raw.saves?.[k];
      migrate(save);
      migrate(save?.rewind);
      if (validSave(save) && slot(save.map,save.mode) === k) clean.saves[k] = save;
    }
    clean.latest = has(clean.saves,raw.latest) ? raw.latest : Object.keys(clean.saves).at(-1) || null;
  } catch {
    // A stale or blocked save must never stop a new game from starting.
  }
  return clean;
}

export function writeProfile(profile, storage) {
  try { (storage || localStorage).setItem(KEY, JSON.stringify(profile)); return true; }
  catch { return false; }
}

export function checkpoint(profile, s) {
  const k = slot(s.map,s.mode);
  const best = profile.scores[k] || { stars: 0, wave: 0, cookies: 0, chain: 0 };
  profile.scores[k] = {
    stars: Math.max(best.stars, stars(s)), wave: Math.max(best.wave, s.wave),
    cookies: Math.max(best.cookies, s.phase === 'won' ? s.cookies : 0),
    chain: Math.max(best.chain, s.stats.bestChain),
  };
  if (s.phase === 'won' || s.phase === 'lost') {
    delete profile.saves[k];
    if (profile.latest === k) profile.latest = Object.keys(profile.saves).at(-1) || null;
    return awardTrophies(profile,s);
  } else {
    profile.saves[k] = s;
    profile.latest = k;
    return [];
  }
}

export const cleared = (profile, map) => Object.keys(MODES).some(mode => profile.scores[slot(map,mode)]?.stars);
export const unlocked = (profile, map) => !map.requires || cleared(profile,map.requires);
export function nextSpeed(speed) { return speeds[(speeds.indexOf(speed) + 1) % speeds.length]; }
