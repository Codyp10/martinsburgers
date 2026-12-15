import { CREW, MODES } from './roster.js';
import { MAPS } from './maps.js';

// These are optional, permanent challenges. None change the price or strength
// of a volunteer, so each new run starts from the same budget.
export const TROPHIES = {
  first: ['Welcome crew', 'Win your first stage.', 'greeter'],
  perfect: ['Every crumb', 'Win without losing a cookie.', 'cookie'],
  combo: ['Standing ovation', 'Stop 30 guests in one combo.', 'hypeman'],
  silent: ['Quiet hour', 'Win without ringing the bell.', 'bell'],
  focus: ['Guest list', 'Stop 8 marked guests in one run.', 'papers'],
  small: ['Skeleton crew', 'Win with at most 4 volunteers in play at once.', 'handout'],
  full: ['Group photo', 'Win with all 10 volunteers on the board.', 'snackrunner'],
  vote: ['Veto power', 'Win on Committee difficulty.', 'boss'],
  tour: ['Sunday best', 'Clear all 5 campaign stages.', 'table'],
  sweep: ['Golden plate', 'Earn all 15 campaign stars on one difficulty.', 'star'],
  fair: ['Halfway there', 'Survive 50 waves at the church fair.', 'aunt'],
  hundred: ['Key to the city', 'Finish Ludicrous Mode.', 'pk'],
};

export function awardTrophies(profile, s) {
  const newTrophies = [];
  const won = s.phase==='won';
  const stages = MAPS.filter(m=>m.id!=='ludicrous');
  const modes = Object.keys(MODES);
  const score = (m,d) => profile.scores[m.id+'-'+d]?.stars || 0;
  const award = (key,ok) => {
    if (ok && !profile.trophies.includes(key)) {
      profile.trophies.push(key);
      newTrophies.push(key);
    }
  };
  award('first', won);
  award('perfect', won && s.stats.leaks===0);
  award('combo', s.stats.bestChain>=30);
  award('silent', won && s.stats.bells===0);
  award('focus', s.stats.marked>=8);
  award('small', won && s.stats.largestTeam>0 && s.stats.largestTeam<=4);
  award('full', won && new Set(s.team.map(u=>u.kind)).size===CREW.length);
  award('vote', won && s.mode==='committee');
  award('tour', won && stages.every(m=>modes.some(d=>score(m,d))));
  award('sweep', won && modes.some(d=>stages.every(m=>score(m,d)===3)));
  award('fair', s.map==='ludicrous' && s.wave>=50);
  award('hundred', s.map==='ludicrous' && won);
  return newTrophies;
}
