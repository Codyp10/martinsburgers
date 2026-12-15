import { MAPS } from '../src/maps.js';
import { stars } from '../src/engine.js';
import { MODES } from '../src/roster.js';
import { builds, play } from '../tests/player.js';

const samples = Number(process.env.SAMPLES || 12);
const stages = MAPS.filter(m => process.env.MAP ? process.env.MAP === m.id : m.id !== 'ludicrous');
const strategies = process.env.BUILD ? process.env.BUILD.split(',') : Object.keys(builds);
const modes = process.env.MODE ? process.env.MODE.split(',') : ['classic'];
const hire = Number(process.env.ORGANIZER_AT || 3);
if (!Number.isInteger(samples) || samples<1) throw Error('SAMPLES must be a positive integer');
if (!stages.length) throw Error('Unknown MAP');
if (modes.some(k=>!Object.hasOwn(MODES,k))) throw Error('Unknown MODE');
if (strategies.some(k=>!Object.hasOwn(builds,k))) throw Error('Unknown BUILD');
if (!Number.isInteger(hire) || hire<1 || hire>builds.income.length) throw Error('Invalid ORGANIZER_AT position');
const income = builds.income.filter(k=>k!=='organizer');
income.splice(hire-1,0,'organizer');
const avg = values => (values.reduce((a,b) => a+b,0) / values.length).toFixed(1);

const report = process.env.TRACE ? (s,furthest) => {
  console.log(s.phase.padEnd(6), s.wave, 'cookies',s.cookies,'cash', s.spirit,
    'deepest', Math.round(furthest * 100) + '%', 'seconds',s.time.toFixed(1),
    'team', s.team.map(u => u.kind + ':' + u.pad + '/' + u.level + (u.path ? 'b' : 'a')).join(', '));
} : undefined;
for (const mode of modes) {
  console.log(mode, '|', samples, 'runs each | wins / flawless | average cookies, waves cleared, seconds');
  for (const m of stages) {
    for (const build of strategies) {
      const starter = build === 'starter';
      const results = Array.from({length:samples}, (_,i) => play({
        map:m.id, mode, build:build==='income'?income:build, seed:i+1, scatter: Number(process.env.SCATTER || (starter ? 44 : 9)),
        bell: process.env.BELL ? process.env.BELL === 'yes' : !starter, report,
      }));
      console.log(m.id.padEnd(12), build.padEnd(8),
        String(results.filter(s => stars(s)).length).padStart(3), '/',
        String(results.filter(s => stars(s) === 3).length).padStart(3),
        ...['cookies','wave'].map(k => avg(results.map(s => s[k])).padStart(6)),
        avg(results.map(s => s.stats.seconds)).padStart(8));
    }
  }
}
