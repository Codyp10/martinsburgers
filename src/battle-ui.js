import { MAPS, maps, WIDTH, HEIGHT } from './maps.js';
import { CREW, crew, guests, MODES, price, PERKS, attributes } from './roster.js';
import { WAVES } from './waves.js';
import { perkChoices, stars, waveFor, formation, maxLevel, refund, finalWave, guestStats } from './engine.js';
import { token, icon } from './art.js';
import { button, control, rating, cost, close } from './menu.js';
import { TROPHIES } from './trophies.js';

export function battle(s, settings) {
  const map = maps[s.map];
  return `<div class="play-scene">
    <div class="battle">
      <header class="hud">
        <div class="location"><span class="roundel">${map.index+1}</span>
          <div><small>${MODES[s.mode].name}</small><h2>${map.name}</h2></div>
        </div>
        <div class="resource cookies" title="Keep at least one cookie to win">
          ${token('cookie')}<div><small>Cookies</small><b id="cookies">${s.cookies}</b><span>/${s.maxCookies}</span></div>
        </div>
        <div class="resource spirit" title="Spend Spirit on recruits and upgrades">
          ${token('heart')}<div><small>Spirit</small><b id="spirit">${s.spirit}</b></div>
        </div>
        <button class="wave-meter${WAVES[s.map].length >= 100 ? ' marathon' : ''}" data-act="scout" aria-label="Scout the wave">
          <span>${icon('flag')} <span class="wave-word">Wave </span><b id="wave-id">${s.wave+1}</b><span class="wave-total"> / ${WAVES[s.map].length}</span></span>
          <span class="meter"><i id="progress"></i></span>
        </button>
        <div class="hud-actions">
          ${control('help','help','How to play','hud-help')}
          <button data-act="speed" class="round speed" aria-label="Change game speed" title="Speed (S)">${settings.speed}×</button>
          ${control('pause','pause','Pause and settings (P)','yellow')}
        </div>
      </header>
      <div class="field">
        <div class="arena">
          <canvas id="board" aria-label="${map.name} game board" role="img"></canvas>
          <div class="pad-layer">${map.pads.map(({x,y,id}) => `<button class="pad-hit" data-act="spot:${id}" data-pad="${id}"
             style="left:${100*x/WIDTH}%;top:${100*y/HEIGHT}%" aria-label="Open spot ${id+1}"></button>`).join('')}</div>
          <div id="coach"></div>
          <button id="boss" data-act="focus" class="boss-meter" hidden></button>
        </div>
      </div>
      <aside class="shop" aria-label="Recruit and upgrade volunteers">
        <div class="shop-main">
          <div class="shop-head"><h2>${icon('crew')} The Crew</h2>
            <button data-act="crew" class="mini-link" title="Field guide">${icon('book')} Guide</button>
          </div>
          <div class="shop-grid">
            ${CREW.map((a,i)=>`<button class="recruit" data-kind="${a.id}" data-act="pick:${a.id}"
              aria-label="${a.name}, ${a.role}, ${a.cost} Spirit" style="--tone:${a.color}">
              <div class="mug">${token(a.id)}</div><span class="hotkey">${(i+1)%10}</span>
              <div class="unit-name">${a.short}</div>${cost(a.cost)}
            </button>`).join('')}
          </div>
          <button class="perk-inventory" data-act="inventory" title="View your perks">
            ${token('star')} <span id="perk-list">Team perks</span> ${icon('next')}
          </button>
        </div>
        <div id="inspector" hidden></div>
      </aside>
      <footer class="wave-bar">
        <button id="scout" data-act="scout" title="Show guest types and counters"></button>
        <button data-act="bell" id="bell" class="game-btn yellow" title="Ring the bell (B) · Freeze the crowd and speed up the crew">
          ${token('bell')}<span>Bell<small id="bell-sub">Ready</small></span>
        </button>
        <button data-act="start" class="game-btn green" id="start"></button>
      </footer>
    </div>
  </div>`;
}

export function scoutLabel(s) {
  const wave = waveFor(s);
  const kinds = {...wave.counts};
  if ((kinds.twins || kinds.aunt) && !kinds.vbs) kinds.vbs=0;
  const portraits = Object.entries(kinds).map(([id, n]) =>
    `<span data-guest="${id}" ${n?'':'hidden'}>${token(id)}<b>${n}</b></span>`).join('');
  return `<div><small><span id="left">${s.phase === 'live' ? 'On the move' : 'Up next'}</span> ${icon('info')}</small>
    <strong>${wave.name}</strong></div><div class="wave-lineup">${portraits}</div>`;
}

// The HUD includes guests still in the queue and any children spawned on the
// carpet. The detailed wave preview keeps the original entrance manifest.
export function remainingByKind(s) {
  const queue = waveFor(s).queue;
  const counts = {};
  const add = kind => { counts[kind] = (counts[kind]||0)+1; };
  for (let i=s.cursor;i<queue.length;i++) add(queue[i].kind);
  for (const guest of s.guests) add(guest.kind);
  return counts;
}

export function scoutPanel(s) {
  const wave = waveFor(s);
  return `<div class="paper scout-panel">
    ${close()}<h2>${wave.name}</h2>
    <p>Wave ${s.wave + 1} of ${WAVES[s.map].length} · ${wave.hint || maps[s.map].hint}</p>
    ${s.phase==='live'?'<p><b>Starting lineup</b> · Counts at the entrances</p>':''}
    <div class="scout-list">${Object.entries(wave.counts).map(([id,count]) => {
      const stats = guestStats(s,id);
      const lanes = new Set(wave.queue.filter(q=>q.kind===id).map(q=>q.lane));
      return `<div class="guide-row">${token(id)}
        <div><h3>${count} × ${guests[id].name}</h3>
          <small>${stats.maxHp} HP · ${stats.bite} ${stats.bite === 1?'cookie':'cookies'}${maps[s.map].paths.length>1?' · '+(lanes.size===2?'Both entrances':lanes.has(0)?'Top entrance':'Bottom entrance'):''}</small>
          <p>${id === 'boss' && finalWave(s) && s.mode==='relaxed'
            ? 'Speeds up at half health. This final vote costs half a plate in Relaxed.' : guests[id].tip}</p>
        </div>
      </div>`;
    }).join('')}</div>
    <div class="dialog-actions">${button('close','Back to the board','blue','back')}</div>
  </div>`;
}

function waveTip(s) {
  if (finalWave(s)) return s.mode === 'relaxed'
    ? 'Final wave! Each Committee boss can take half the plate.'
    : 'Final wave! The Committee can take the entire plate.';
  const wave = waveFor(s);
  if (wave.hint) return wave.hint;
  if (s.map==='lobby') return [
    'Ready? Start the wave to open the doors.',
    'Tap a volunteer on the board to upgrade.',
    'Try Coffee or the Talker to slow the Sugar Kids.',
    'Book shields block two hits. Try Hype-Man’s quick high fives.',
    'When Aunt Marge arrives, tap her meter to focus the crew.',
    'Choir Captains speed up their neighbors. Stop them first!',
  ][s.wave];
  if (!s.wave) return maps[s.map].hint;
  if (s.map==='ludicrous' && s.wave%10===9) return 'Committee vote! Save the bell for the second half.';
  if (wave.counts.twins && !WAVES[s.map].slice(0,s.wave).some(w=>w.counts.twins))
    return 'Double Dippers split into two Sugar Kids. Guard the exit!';
  return '';
}

export function coachText(s, selection) {
  if (selection.kind) {
    const a = crew[selection.kind];
    const suggest = s.map==='lobby' && !s.team.length && a.id==='handout' && !s.wave;
    const warn = a.id==='organizer' && s.wave<2 && maps[s.map].paths.length>1;
    const tip = suggest ? 'Try the gold ring. It covers three stretches of carpet!'
      : warn ? 'Cover both entrances first. He earns Spirit but can’t stop guests.' : a.tip;
    return `<div class="callout"><span><b>${a.name}</b> · ${a.role} · Pick a + spot</span>
      <small>${tip}</small>${control('cancel','close','Cancel placement')}</div>`;
  }
  if (selection.pad != null) return '';
  const hint = selection.pending != null ? 'Spot selected! Choose a volunteer.'
    : !s.team.length && s.phase === 'plan' ? (s.map==='lobby' ? 'Pick a volunteer, then a + spot. Try Handout first!' : maps[s.map].hint)
    : s.phase === 'plan' && !s.team.some(u=>crew[u.kind].power) ? 'Add a volunteer who can stop guests.'
    : s.phase === 'plan' ? waveTip(s)
    : s.phase === 'live' && s.map === 'lobby' && s.wave === 0 && s.bells && s.time > 2 && !s.focusId ? 'Ring the bell to freeze the crowd and boost the crew!'
    : s.phase === 'live' && s.map === 'lobby' && s.wave === 1 && s.time < 5 && !s.focusId ? 'Tap a guest to focus the crew. Tap again to clear.'
    : '';
  return hint ? `<div class="callout small"><span>${hint}</span>${selection.pending!=null ? control('cancel','close','Cancel spot'):''}</div>` : '';
}

function unitStats(a) {
  const list = [];
  if (a.power) {
    list.push(['Power',Math.round(a.power)], ['Hits/s',(1/a.cooldown).toFixed(1)]);
  }
  if (a.range) list.push(['Range',a.range]);
  if (a.haste) list.push(['Haste','+'+Math.round(a.haste*100)+'%']);
  if (a.boost) list.push(['Power','+'+Math.round(a.boost*100)+'%']);
  if (a.slowAura) list.push(['Slow',Math.round(a.slowAura*100)+'%']);
  if (a.income) list.push(['Per wave','+'+a.income],['Earned',a.unit.paid]);
  return `<div class="stats">${list.map(([k,v])=>`<span>${k}<b>${v}</b></span>`).join('')}</div>`;
}

// Describe the actual specialty and combined buffs. Base tips can be misleading
// once a volunteer has changed level or another volunteer has joined nearby.
function ability(a, group) {
  const u = a.unit;
  const pct = n => Math.round(n*100)+'%';
  const count = group.attackers.filter(b=>Math.hypot(b.x-a.x,b.y-a.y)<=a.range).length;
  const nearby = count+' attacker'+(count===1?'':'s')+' in range.';
  const boss = a.bossBonus ? ' +'+pct(a.bossBonus)+' vs bosses.' : '';
  const targets = a.targets ? ' Hits '+a.targets+' guests.' : '';
  switch (u.kind) {
    case 'organizer': return 'Pays after each full wave served.'+
      (a.heal?' Restores up to '+a.heal+' cookie'+(a.heal>1?'s.':'.'):'');
    case 'snackrunner': return nearby+(a.elite ? ' Allies deal +'+pct(a.elite)+' vs bosses.' : ' Strongest power boost applies.');
    case 'soundbooth': return nearby+(a.reach ? ' Allies gain '+pct(a.reach)+' range.' : ' Strongest speed boost applies.');
    case 'talker': return 'Slows nearby guests. Half effect on bosses.'+(a.vulnerable?' Guests take '+pct(a.vulnerable)+' extra damage.':'');
    case 'coffee': return 'Splash radius '+a.splash+'. Slows by '+pct(a.slow)+' for 1 second.'+boss;
    case 'pk': return 'Splash radius '+a.splash+'.'+boss;
    case 'greeter': return 'Holds guests for '+a.stun+' seconds.'+targets+boss;
    case 'usher': return 'Pushes guests back '+a.push+' steps.'+targets+boss;
    case 'hypeman': return 'Rapid hits break book shields.'+targets+boss;
    default: return 'Covers several turns with bulletins.'+targets+boss;
  }
}

function previewUpgrade(u) {
  const a = attributes(u.kind,u.level+1,u.path);
  if (a.power) return `${a.power} base power · ${a.range} range`;
  if (a.income) return `+${a.income} Spirit · +${a.heal} cookie${a.heal===1?'':'s'} per wave`;
  const boost = a.slowAura || a.haste || a.boost;
  return `${Math.round(boost*100)}% ${a.role.toLowerCase()} · ${a.range} range`;
}

export function inspector(s, u) {
  const group = formation(s), a = group.units.find(b=>b.unit===u);
  const paths = u.level === 1 ? a.paths : u.level < maxLevel(s,u.kind)
    ? [[u.level===2?'Mastery':'Train again',previewUpgrade(u)]] : [];
  return `<div class="unit-panel" style="--tone:${a.color}">
    <div class="unit-head">
      <div class="portrait">${token(u.kind)}</div>
      <div><small>${a.role} · Lv. ${u.level}</small><h3>${a.name}</h3></div>
      ${control('cancel','close','Close volunteer details','exit')}
    </div>
    <div class="unit-info">
      <p>${u.level>1 ? `<b>${a.paths[u.path][0]}</b> · `:''}${ability(a,group)}</p>
      ${unitStats(a)}
      ${a.power ? '<p id="performance"></p>':''}
      ${a.power ? `<button class="target" data-act="target">${icon('target')}Target <b>${u.target}</b>${icon('next')}</button>` : ''}
      <div class="level-choices">
        <h4>${u.level===1?'Choose an upgrade':paths.length?'Next level':'Max level'}</h4>
        ${paths.map(([title,hint],i)=>`<button class="level-option" data-act="upgrade:${i}" data-cost="${price(u.kind,u.level+1)}">
          <div><b>${title}</b><small>${hint}</small></div>${cost(price(u.kind,u.level+1))}</button>`).join('')}
      </div>
    </div>
    <button class="sell" data-act="sell">Sell ${cost('+'+refund(u))}</button>
  </div>`;
}

export function perkPanel(s, inventory = false) {
  const options = inventory ? [...new Set(s.perks)] : perkChoices(s);
  const next = maps[s.map].picks.find(n => n > s.wave);
  return `<div class="paper perks-panel">
    ${inventory ? close() : `<p class="kicker">Wave ${s.wave} cleared · +${s.lastBonus} Spirit</p>`}
    <h2>${inventory?'Team perks':'Pick a perk!'}</h2>
    <p>${inventory ? (next?'Next free pick after wave '+next+'.':'All perks collected for this stage.') : 'Choose one free bonus for this run.'}</p>
    <div class="perks">${options.map(key=>{
      const [title,desc,item] = PERKS[key];
      const n = s.perks.filter(k=>k===key).length;
      const tag = inventory?'div':'button';
      return `<${tag} class="perk" ${inventory?'':'data-act="perk:'+key+'"'}>
        ${token(item)}<div><h3>${title}${n && inventory?' ×'+n:''}</h3><p>${desc}</p></div></${tag}>`;
    }).join('')}</div>
    ${inventory ? `<div class="dialog-actions">${button('close','Back','blue','back')}</div>`:''}
  </div>`;
}

function nextTry(s) {
  const name = guests[s.lastLeak]?.name || 'A guest';
  let advice = guests[s.lastLeak]?.tip || maps[s.map].hint;
  if (s.lastLeak==='boss') {
    advice = !s.team.some(u=>u.kind==='snackrunner' || u.kind==='soundbooth')
      ? 'Put Snack Runner or Sound Booth Guy near your strongest attackers. Tap the boss meter to focus them.'
      : 'Tap the boss meter to focus the crew. Ring the bell as soon as the vote passes.';
  } else if (s.wave<2 && s.team.some(u=>u.kind==='organizer')) {
    advice = 'Try hiring Coffee before the Organizer. Cover the junction first and put that income to work a little later.';
  } else if (s.bells && !s.stats.bells) {
    advice = 'Ring the bell when the crowd is in range. It freezes guests and speeds up attacks.';
  } else if (s.spirit>=220) {
    advice = `You had ${s.spirit} Spirit left. Tap Plan during the wave to spend it on upgrades.`;
  }
  return `${name} reached the plate. ${advice}`;
}

export function results(s, complete, earned = []) {
  const won = s.phase==='won', m = maps[s.map], n = stars(s);
  const next = MAPS[m.index+1];
  const best = [...s.team].sort((a,b)=>b.damage-a.damage)[0];
  const champ = won && complete && (m.id === 'vbs' || earned.includes('tour'));
  const title = champ ? 'Campaign complete!' : won ? (m.id==='ludicrous'?'All 100 waves!':'Cookies saved!') : 'They got the cookies!';
  const line = won ? (champ ? 'Every room is safe. The Committee adjourns, hungry.' :
    n === 3 ? 'Perfect run. Not a crumb out of place.' : n === 2 ? 'Keep every guest from the plate for three stars.' : 'Save half the cookies for a second star.')
    : nextTry(s);
  return `<div class="paper results ${won?'victory':'defeat'}">
    <p class="kicker">${m.name} · ${MODES[s.mode].name}</p>
    <h2>${title}</h2>
    <div class="result-art">${won ? rating(n) : token(s.lastLeak||'late')}</div>
    ${won ? `<div class="confetti" aria-hidden="true">${Array.from({length:26},(_,i)=>`<i style="--i:${i};--x:${(i*43)%103}%;--tilt:${(i%2?1:-1)*(330+(i*17)%540)}deg"></i>`).join('')}</div>`:''}
    <p>${line}</p>
    <div class="stats"><span>Cleared<b>${s.wave}/${WAVES[s.map].length}</b></span>
      <span>Stopped<b>${s.stats.stopped}</b></span>
      <span>Cookies<b>${s.cookies}/${s.maxCookies}</b></span>
      <span>Best combo<b>${s.stats.bestChain}×</b></span>
    </div>
    ${best?.damage ? `<div class="mvp">${token(best.kind)}<div><small>Top volunteer</small>
      <b>${crew[best.kind].name}</b></div><span>${best.damage.toLocaleString()} damage</span></div>` : ''}
    ${earned.length ? `<button class="earned-banner" data-act="trophies">${token('trophy')}
      <span>${earned.length===1?'New trophy · '+TROPHIES[earned[0]][0]:earned.length+' new trophies!'}</span>${icon('next')}</button>`:''}
    ${!won && s.canRetry && s.rewind ? button('rewind','Retry wave '+(s.wave+1),'green','restart') : ''}
    ${won && next ? button('stage:'+next.id,next.id==='ludicrous'?'Try Ludicrous Mode':'Next · '+next.name,'green','play'):''}
    <div class="dialog-actions">${button('maps','Stages','blue','map')}${button('retry',won?'Play again':'Restart stage',won?'yellow':'blue','restart')}</div>
  </div>`;
}
