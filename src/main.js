import { preload, icon, token } from './art.js';
import { Board, guestAt, paintRoom } from './board.js';
import { Sound } from './audio.js';
import { maps, MAPS } from './maps.js';
import { CREW, crew, guests, price, PERKS, MODES } from './roster.js';
import {
  atPad, beginWave, createGame, cycleTarget, playing, recruit, recruitIssue,
  focusGuest, ringBell, rewindWave, sell, step, STEP, takePerk, upgrade, waveFor, refund, formation,
} from './engine.js';
import { readProfile, writeProfile, slot, unlocked, cleared, nextSpeed, checkpoint } from './profile.js';
import { home, stageSelect, audioButton, settingsPanel, helpPanel, guidePanel, pausePanel, confirmPanel, trophyPanel } from './menu.js';
import { battle, scoutPanel, scoutLabel, remainingByKind, inspector, coachText, perkPanel, results } from './battle-ui.js';

const $ = q => document.querySelector(q);
const $$ = q => [...document.querySelectorAll(q)];
const root = $('#app'), modal = $('#modal'), notice = $('#notice');
const profile = readProfile();
const settings = profile.settings;
const sound = new Sound(settings);
const layers = [];
const current = () => layers.at(-1);
const blocked = () => modal.open;
const emptySelection = () => ({ kind:null, pad:null, hover:null, pending:null });

let game, board, scene = 'loading', selection = emptySelection(), tactical = false;
let last = 0, carry = 0, lastSave = 0, auto = null, lastStatus, lastCoach;
let lastFrame = 0, noticeTimer, shownSaveError = false, drag, suppressClick = false;
let observed, boardPress;
const prefs = () => { document.body.classList.toggle('still',!settings.motion); sound.sync(); };

function toast(text, duration = 2100) {
  clearTimeout(noticeTimer);
  notice.textContent = text;
  notice.classList.toggle('visible',!!text);
  if (text) noticeTimer = setTimeout(() => notice.classList.remove('visible'), duration);
}

function store() {
  let earned = [];
  if (game && (game.team.length || game.wave || game.phase!=='plan' || game.spirit !== maps[game.map].spirit+MODES[game.mode].cash)) {
    earned = checkpoint(profile,game);
  }
  if (!writeProfile(profile) && !shownSaveError) {
    toast('Storage unavailable. Progress will only last for this session.',4600);
    shownSaveError = true;
  }
  lastSave = performance.now();
  return earned;
}

function screen(name) {
  if (game) store();
  game = board = null;
  observed?.disconnect();
  layers.length = 0;
  if (modal.open) modal.close();
  scene = name;
  toast('');
  root.innerHTML = name === 'home' ? home(profile) : stageSelect(profile);
  for (const preview of $$('[data-preview]')) paintRoom(preview,maps[preview.dataset.preview],640);
  root.scrollTop = 0;
}

function showLayer() {
  const entry = current();
  if (!entry) {
    if (modal.open) modal.close();
    last = performance.now();
    if (game) refresh();
    return;
  }
  const focus = modal.contains(document.activeElement) ? document.activeElement.dataset.act : null;
  const { key, value } = entry;
  let html;
  switch (key) {
    case 'pause': html = pausePanel(settings,tactical); break;
    case 'settings': html = settingsPanel(settings); break;
    case 'help': html = helpPanel(); break;
    case 'guide': html = guidePanel(value); break;
    case 'trophies': html = trophyPanel(profile); break;
    case 'scout': html = scoutPanel(game); break;
    case 'inventory': html = perkPanel(game,true); break;
    case 'pick': html = perkPanel(game); break;
    case 'results': html = results(game,MAPS.slice(0,5).every(m => cleared(profile,m.id)),value); break;
    case 'restart':
      html = confirmPanel('Start over?', 'This replaces your current run in '+maps[game.map].name+'. Your best scores stay saved.',
        'retry','close','Restart','Keep playing'); break;
    case 'resume': {
      const save = profile.saves[value];
      html = confirmPanel('Continue your run?',`${maps[save.map].name} · ${MODES[save.mode].name} · Wave ${save.wave+1}. Starting over replaces this run.`,
        'load:'+value,'new:'+value,'Continue','Start over');
      break;
    }
    case 'sell':
      html = confirmPanel('Send them home?',`Sell ${crew[value.kind].name} for ${refund(value)} Spirit? You’ll get 70% back on upgrades already used.`,
        'confirmSell','close','Sell','Keep'); break;
  }
  modal.innerHTML = html;
  modal.querySelector('h2').id='dialog-title';
  if (!modal.open) modal.showModal();
  const prev = focus && [...modal.querySelectorAll('button')].find(b => b.dataset.act === focus);
  const target = prev || modal.querySelector('[aria-pressed="true"],button:not(.exit)');
  target?.focus({ preventScroll:true });
  if (!prev) modal.scrollTop = 0;
}

function open(key, value) {
  layers.push({key,value});
  toast('');
  showLayer();
}

function back() {
  if (['pick','results'].includes(current()?.key)) return;
  layers.pop();
  showLayer();
}

function startGame(state) {
  if (game) store();
  observed?.disconnect();
  layers.length = 0;
  if (modal.open) modal.close();
  game = state;
  scene = 'play';
  settings.mode = game.mode;
  selection = emptySelection();
  auto = null;
  tactical = game.phase==='live';
  lastStatus = lastCoach = null;
  carry = 0;
  last = performance.now();
  toast('');
  root.innerHTML = battle(game,settings);
  board = new Board($('#board'),game,settings);
  observed = new ResizeObserver(() => {
    board?.resize();
    if (game) board.render(game,selection,0);
  });
  observed.observe(board.canvas);
  if (game.phase==='pick') open('pick');
  refresh();
  board.render(game,selection,0);
  if (tactical) toast('Wave paused. Press Resume when ready.');
}

function stage(id) {
  const m = maps[id];
  if (!unlocked(profile,m)) {
    toast('Clear '+maps[m.requires].name+' to unlock '+m.name+'.');
    return;
  }
  const key = slot(id, settings.mode);
  if (profile.saves[key]) open('resume',key);
  else startGame(createGame(id,settings.mode));
}

function status() {
  const s = game;
  const active = s.phase==='live';
  const wave = waveFor(s);
  const waveIndex = s.phase==='won'?s.wave:s.wave+1;
  const mark = s.guests.find(g=>g.id===s.focusId);
  const boss = mark || s.guests.find(g=>g.kind==='boss') || s.guests.find(g=>guests[g.kind].boss);
  const remaining = wave.queue.length-s.cursor+s.guests.length;
  const shown = atPad(s,selection.pad);
  if (shown && $('#performance') && $('#performance').dataset.damage!==String(shown.damage)) {
    const el = $('#performance');
    el.dataset.damage = String(shown.damage);
    el.textContent = shown.stopped+' stopped · '+shown.damage.toLocaleString()+' damage';
  }
  const clearedCount = s.clearedThisWave || 0;
  const key = [s.spirit,s.cookies,s.phase,s.wave,s.bells,Math.ceil(s.rally),tactical,Math.ceil(auto||0),remaining,s.cursor,clearedCount,settings.speed,
    mark?.id,boss?.id,boss && Math.ceil(100*boss.hp/boss.maxHp)].join('/');
  if (lastStatus === key) return;
  lastStatus = key;
  $('#spirit').textContent = s.spirit;
  $('#cookies').textContent = s.cookies;
  $('.cookies').classList.toggle('danger',s.cookies < s.maxCookies*0.32);
  $('#wave-id').textContent = waveIndex;
  $('#progress').style.width = (active ? Math.max(2, 100*clearedCount/(clearedCount+remaining)) : (s.phase==='won'?100:0))+'%';
  if (active && !tactical) {
    $('#left').textContent = remaining+' left';
    const counts = remainingByKind(s);
    for (const portrait of $$('.wave-lineup [data-guest]')) {
      const id=portrait.dataset.guest;
      portrait.hidden = !counts[id];
      portrait.querySelector('b').textContent = counts[id] || 0;
      portrait.title = guests[id].name+' · '+(counts[id]||0)+' left';
    }
  }
  $('.speed').textContent = settings.speed+'×';
  const bell = $('#bell');
  const ready = active && s.bells > 0 && !s.rally && s.guests.length > 0;
  bell.classList.toggle('ready', ready);
  bell.setAttribute('aria-disabled', String(!ready));
  $('#bell-sub').textContent = s.rally ? (Math.ceil(s.rally)+'s boost') : s.bells ? (s.bells===1 ? '1 use' : '2 uses') : 'Used';
  const start = $('#start');
  const text = active ? (tactical?'Resume':'Plan') : (auto!==null ? 'Next in '+Math.ceil(auto) : s.wave?'Next wave':'Start wave');
  if (start.dataset.label !== text) {
    start.dataset.label = text;
    start.classList.toggle('blue',active && !tactical);
    start.classList.toggle('green',!active || tactical);
    start.title = active ? 'Pause to plan and shop (Space)' : 'Start the wave (Space)';
    start.innerHTML = icon(active&&!tactical?'pause':'play')+'<span>'+text+'</span>';
  }
  const meter = $('#boss');
  meter.hidden = !boss || !!selection.kind || selection.pending!=null;
  if (boss && !meter.hidden) {
    const name = guests[boss.kind].name;
    if (meter.dataset.id !== String(boss.id)) {
      meter.dataset.id = boss.id;
      meter.innerHTML = token(boss.kind)+'<span>'+name+'</span><span class="meter"><i></i></span>'+icon('target');
    }
    meter.setAttribute('aria-pressed', String(!!mark));
    meter.title = mark ? 'Cancel focus' : 'Focus the crew on '+name;
    meter.setAttribute('aria-label',meter.title);
    meter.querySelector('.meter i').style.width = (100*boss.hp/boss.maxHp)+'%';
  }
  for (const b of $$('.recruit')) {
    const msg = recruitIssue(s,b.dataset.kind);
    b.classList.toggle('costly',!!msg);
    b.setAttribute('aria-disabled',String(!!msg));
    b.title = msg ? crew[b.dataset.kind].name+' · '+msg : crew[b.dataset.kind].tip;
  }
  for (const b of $$('[data-cost]')) b.setAttribute('aria-disabled',String(+b.dataset.cost>s.spirit));
}

function coach() {
  const text = coachText(game,selection);
  if (text === lastCoach) return;
  $('#coach').innerHTML = text;
  lastCoach = text;
}

function refresh() {
  const s = game;
  const unit = atPad(s,selection.pad);
  const panel = $('#inspector');
  panel.hidden = !unit;
  $('.shop-main').hidden = !!unit;
  panel.innerHTML = unit ? inspector(s,unit) : '';
  $('.battle').classList.toggle('planning',tactical);
  const info = $('#scout');
  if (tactical) info.innerHTML = `<div><small>Wave paused</small><strong>Plan your moves</strong></div>`;
  else info.innerHTML = scoutLabel(s);
  $('#perk-list').textContent = 'Team perks' + (s.perks.length ? ' · '+s.perks.length : '');
  $('.arena').classList.toggle('placing',!!selection.kind);
  for (const b of $$('.pad-hit')) {
    const id = +b.dataset.pad, u=atPad(s,id);
    b.classList.toggle('taken',!!u);
    b.setAttribute('aria-pressed',String(id===selection.pad || id===selection.pending));
    b.setAttribute('aria-label',(u?crew[u.kind].name+', level '+u.level+' at spot ': 'Open spot ')+(id+1));
  }
  for (const b of $$('.recruit')) {
    const chosen = selection.kind===b.dataset.kind;
    b.setAttribute('aria-pressed',String(chosen));
    b.classList.toggle('suggest',s.map==='lobby' && !s.team.length && !selection.kind && b.dataset.kind==='handout');
  }
  coach();
  lastStatus = null;
  status();
  lastFrame = 0;
}

function cancel() {
  selection = emptySelection();
  refresh();
}

function place(id, kind) {
  if (recruit(game,kind,id)) {
    board.event('deploy',maps[game.map].pads[id]);
    sound.cue('place');
    auto = null;
    cancel();
    store();
    return true;
  }
  toast(recruitIssue(game,kind) || 'Choose an open + spot.');
  return false;
}

function choose(kind) {
  auto = null;
  const issue = recruitIssue(game,kind);
  if (issue) { sound.cue('wrong'); toast(issue+' · '+crew[kind].name); return; }
  if (selection.pending!=null) { place(selection.pending,kind); return; }
  const active = selection.kind===kind;
  selection = emptySelection();
  if (!active) selection.kind = kind;
  refresh();
}

function spot(id) {
  auto = null;
  if (selection.kind && !atPad(game,id)) { place(id,selection.kind); return; }
  const old = selection;
  selection = emptySelection();
  if (atPad(game,id)) {
    if (old.pad!==id) selection.pad = id;
  } else if (old.pending!==id) {
    selection.pending = id;
    selection.hover = id;
  }
  refresh();
}

function launch() {
  toast('');
  if (game.phase==='live') {
    tactical = !tactical;
    if (tactical) store();
    last = performance.now();
    refresh();
    return;
  }
  auto = null;
  if (!beginWave(game)) {
    toast(game.spirit < price('greeter') ? 'You need an attacker. Tap a volunteer to sell and free up Spirit.' : 'Recruit an attacker first. Try Handout or Coffee!');
    sound.cue('wrong');
    refresh();
    return;
  }
  sound.cue('start');
  selection = emptySelection();
  carry = 0;
  last = performance.now();
  refresh();
  store();
}

function markGuest(id) {
  if (!focusGuest(game,id)) return;
  sound.cue('click');
  lastFrame = 0;
  status();
  coach();
}

function useBell() {
  if (ringBell(game)) {
    board.event('bell',formation(game).attackers);
    sound.cue('bell');
    status();
    store();
  } else if (!game.bells) toast('The bell recharges next wave.');
  else if (game.rally) toast('The crew is already boosted!');
  else toast('Ring during a wave to freeze guests and boost attacks.');
}

function handleEvent(type, a, b, c) {
  board.event(type,a,b,c);
  if (type==='stop') sound.cue(b>0 && b%5===0?'combo':'pop');
  if (type==='leak' || type==='splash') sound.cue(type);
  if (type==='attack' && !c.duration) sound.cue('hand');
  if (type==='spawn' && guests[a.kind].boss) sound.cue('boss');
}

function afterWave() {
  selection = emptySelection();
  tactical = false;
  auto = null;
  const earned = store();
  refresh();
  if (game.phase==='won' || game.phase==='lost') {
    sound.cue(game.phase==='won'?'win':'lose');
    open('results',earned);
  } else {
    sound.cue('clear');
    if (game.phase==='pick') open('pick');
    else {
      if (settings.auto) auto = 5;
      toast(`Wave ${game.wave} clear!  +${game.lastBonus} Spirit${game.lastLost?'  ·  −'+game.lastLost+' cookies':''}`);
    }
  }
}

function loop(now) {
  const dt = Math.max(0,Math.min(0.18,(now-last)/1000));
  last = now;
  if (game && !blocked() && !document.hidden) {
    if (!tactical && game.phase==='live') {
      carry += dt * settings.speed;
      while (carry >= STEP && game.phase==='live') {
        step(game,handleEvent);
        carry -= STEP;
      }
      if (game.phase!=='live') afterWave();
      else if (now-lastSave > 2500) store();
    } else if (auto!==null && game.phase==='plan') {
      auto -= dt;
      if (auto<=0) launch();
    }
    status();
    coach();
    if (game.phase==='live' || now-lastFrame>33 || lastFrame===0) {
      const delta = lastFrame===0 ? dt : Math.min(0.18,(now-lastFrame)/1000);
      board.render(game,selection,tactical?0:delta);
      lastFrame = now;
    }
  }
  requestAnimationFrame(loop);
}

function setPref(key, value) {
  settings[key] = value;
  if (key==='sound' || key==='music') sound.unlock();
  if (key==='auto' && !value) auto = null;
  prefs();
  store();
  if (blocked()) showLayer();
  const audio = $('.corner-tools .audio-button');
  if (audio) audio.outerHTML = audioButton(settings);
  if (game) status();
}

function act(action) {
  const [key,value] = action.split(':');
  if (!['start','upgrade','bell','sound','perk','retry','focus'].includes(key)) sound.cue('click');
  switch (key) {
    case 'maps': screen('maps'); break;
    case 'home': screen('home'); break;
    case 'stage': stage(value); break;
    case 'load': startGame(profile.saves[value]); break;
    case 'resume': startGame(profile.saves[profile.latest]); break;
    case 'new': {
      const previous = profile.saves[value];
      delete profile.saves[value];
      if (profile.latest===value) profile.latest = Object.keys(profile.saves).at(-1) || null;
      startGame(createGame(previous.map,previous.mode));
      store();
      break;
    }
    case 'mode': {
      settings.mode = value;
      store();
      screen('maps');
      $('[data-act="mode:'+value+'"]').focus({preventScroll:true});
      break;
    }
    case 'crew': open('guide','greeter'); break;
    case 'guide': current().value=value; showLayer(); break;
    case 'trophies': case 'settings': case 'help': case 'scout': case 'inventory': case 'restart': open(key); break;
    case 'pause': store(); open('pause'); break;
    case 'leave': screen('maps'); break;
    case 'close': back(); break;
    case 'sound': setPref('sound', !settings.sound); sound.cue('click'); break;
    case 'toggle': setPref(value,!settings[value]); break;
    case 'speed': setPref('speed',nextSpeed(settings.speed)); break;
    case 'pace': setPref('speed',Number(value)); break;
    case 'rewind': {
      const original = rewindWave(game);
      if (original) {
        startGame(original);
        store();
        toast('Wave reset. Reposition your crew before trying again.');
      }
      break;
    }
    case 'retry': {
      const {map,mode} = game;
      startGame(createGame(map,mode));
      checkpoint(profile,game);
      store();
      break;
    }
    case 'pick': choose(value); break;
    case 'spot': spot(+value); break;
    case 'cancel': cancel(); break;
    case 'start': launch(); break;
    case 'bell': useBell(); break;
    case 'focus': markGuest(+$('#boss').dataset.id); break;
    case 'target':
      cycleTarget(game,selection.pad);
      refresh();
      store();
      break;
    case 'upgrade': {
      const id = selection.pad;
      if (upgrade(game,id,+value)) {
        board.event('upgrade',maps[game.map].pads[id]);
        sound.cue('upgrade');
        refresh();
        store();
      } else {
        const u = atPad(game,id);
        toast('Need '+(price(u.kind,u.level+1)-game.spirit)+' more Spirit');
        sound.cue('wrong');
      }
      break;
    }
    case 'sell': {
      const u = atPad(game,selection.pad);
      if (u.used) open('sell',u);
      else act('confirmSell');
      break;
    }
    case 'confirmSell':
      if (blocked()) back();
      sell(game,selection.pad);
      sound.cue('sell');
      cancel();
      store();
      break;
    case 'perk':
      if (takePerk(game,value)) {
        sound.cue('perk');
        layers.pop();
        showLayer();
        toast(PERKS[value][0]+' · '+PERKS[value][1]);
        if (settings.auto) auto=5;
        store();
      }
      break;
  }
}

function hovered(id) {
  if (!game || blocked() || selection.pad!=null || selection.pending!=null) return;
  selection.hover = id;
  lastFrame = 0;
}

function releaseDrag() {
  boardPress = null;
  if (drag) drag.card.classList.remove('dragging');
  drag = null;
  $('.drag-token')?.remove();
}

function tapField(e) {
  const guest = game.phase==='live' && !selection.kind &&
    guestAt(game.guests,board.canvas.getBoundingClientRect(),e.clientX,e.clientY);
  if (guest) {
    if (selection.pending!=null) cancel();
    markGuest(guest.id);
  } else cancel();
}

document.addEventListener('pointerdown', e => {
  // Suppress only the native click from dropping a drag, never the next tap.
  suppressClick = false;
  sound.unlock();
  if (game && !blocked() && e.target===board.canvas && e.button===0) {
    boardPress = {id:e.pointerId,x:e.clientX,y:e.clientY};
    return;
  }
  const card = e.target.closest('.recruit');
  if (card && e.button===0 && !recruitIssue(game,card.dataset.kind) && !blocked()) {
    drag = { id:e.pointerId, card, kind:card.dataset.kind, x:e.clientX, y:e.clientY, armed:false };
  }
});
document.addEventListener('pointermove', e => {
  if (!drag || e.pointerId!==drag.id || !game || blocked()) return;
  if (!drag.armed && Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>9) {
    drag.armed = true;
    selection = { ...emptySelection(), kind:drag.kind };
    drag.card.classList.add('dragging');
    document.body.insertAdjacentHTML('beforeend',token(drag.kind,'drag-token'));
    auto=null;
    refresh();
  }
  if (!drag.armed) return;
  const dest = document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-pad]');
  hovered(dest ? +dest.dataset.pad : null);
  const ghost = $('.drag-token');
  ghost.style.left = e.clientX+'px';
  ghost.style.top = e.clientY+'px';
  ghost.hidden = !!dest;
});
document.addEventListener('pointerup', e => {
  // Some touch browsers don't synthesize clicks on non-button canvases.
  if (boardPress?.id===e.pointerId) {
    const { x,y } = boardPress;
    boardPress = null;
    suppressClick = true;
    if (game && !blocked() && Math.hypot(e.clientX-x,e.clientY-y)<16) tapField(e);
    return;
  }
  if (!drag || e.pointerId!==drag.id) return;
  if (drag.armed && game && !blocked()) {
    const dest = document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-pad]');
    suppressClick = true;
    if (dest) place(+dest.dataset.pad,drag.kind);
    else cancel();
  }
  releaseDrag();
});
document.addEventListener('pointercancel', releaseDrag);
document.addEventListener('click', e => {
  if (e.detail && suppressClick) { suppressClick = false; return; }
  const b = e.target.closest('[data-act]');
  if (blocked() && !modal.contains(e.target)) return;
  if (b) {
    act(b.dataset.act);
    if (e.detail) b.blur();
  } else if (e.target===modal) {
    const r = modal.getBoundingClientRect();
    if (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) back();
  } else if (game && !blocked() && e.target.closest('.field')) tapField(e);
});
document.addEventListener('contextmenu', e => {
  if (game && !blocked()) { e.preventDefault(); releaseDrag(); cancel(); }
});
for (const event of ['pointerover','focusin']) {
  document.addEventListener(event, e => {
    if (drag?.armed || e.pointerType==='touch') return;
    const spot = e.target.closest('[data-pad]');
    if (spot) hovered(+spot.dataset.pad);
  });
}
for (const event of ['pointerout','focusout']) {
  document.addEventListener(event,e=>{
    if (!drag?.armed && e.target.closest('[data-pad]')) hovered(null);
  });
}

modal.addEventListener('cancel', e=>{ e.preventDefault(); back(); });
document.addEventListener('keydown', e => {
  if (e.metaKey || e.altKey || e.ctrlKey || e.repeat) return;
  sound.unlock();
  const k = e.key.toLowerCase();
  if (blocked()) {
    if (current().key==='pause' && (k==='p' || (k===' ' && e.target===modal))) {e.preventDefault();back();}
    return;
  }
  if (k==='escape') {
    if (game && (selection.kind || selection.pad!=null || selection.pending!=null)) { releaseDrag(); cancel(); }
    else if (game?.focusId) markGuest(null);
    else if (game) act('pause');
    else if (scene==='maps') screen('home');
    return;
  }
  if (!game || !playing(game)) return;
  if (k===' ' && (e.target.matches('.pad-hit') || !e.target.matches('button:focus-visible'))) {
    e.preventDefault();
    launch();
  } else if (k==='b') useBell();
  else if (k==='f' && game.guests.length) {
    const ordered = [...game.guests].sort((a,b)=>a.remaining-b.remaining);
    const i = ordered.findIndex(g=>g.id===game.focusId);
    markGuest(ordered[i+1]?.id ?? null);
  }
  else if (k==='s') act('speed');
  else if (k==='p') act('pause');
  else if (/^[0-9]$/.test(k)) {
    choose(CREW[(Number(k)+9)%10].id);
    if (selection.kind) $$('.pad-hit').find(b=>!b.classList.contains('taken'))?.focus();
  } else if (k.startsWith('arrow')) {
    e.preventDefault();
    const list = $$('.pad-hit'), pads = maps[game.map].pads;
    const origin = pads[e.target.dataset.pad];
    const [dx,dy] = {arrowup:[0,-1],arrowdown:[0,1],arrowright:[1,0],arrowleft:[-1,0]}[k] || [0,0];
    if (!origin) { list[0].focus(); return; }
    const candidates = pads.map(p=>{
      const x=p.x-origin.x, y=p.y-origin.y;
      return {id:p.id, along:dx*x+dy*y, off:Math.abs(dx*y-dy*x)};
    }).filter(p=>p.along>10);
    const score = p=>p.along+p.off*2.6;
    const next = candidates.sort((a,b)=>score(a)-score(b))[0];
    if (next) list[next.id].focus();
  }
});

function suspend() {
  releaseDrag();
  if (game) {
    store();
    if (!blocked() && !tactical && (game.phase==='live' || auto!==null)) open('pause');
  }
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) suspend();
  sound.visibility();
  last = performance.now();
});
window.addEventListener('pagehide',suspend);

prefs();
Promise.all([preload(), document.fonts.ready]).then(() => {
  screen('home');
  requestAnimationFrame(loop);
}).catch(() => {
  root.innerHTML = '<div class="loading">The game art couldn’t load. <button class="game-btn" onclick="location.reload()">Try again</button></div>';
});
