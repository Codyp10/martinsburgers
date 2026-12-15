import { MAPS, maps } from './maps.js';
import { CREW, GUESTS, MODES, crew, guests } from './roster.js';
import { WAVES } from './waves.js';
import { icon, token, asset } from './art.js';
import { slot, unlocked } from './profile.js';
import { TROPHIES } from './trophies.js';

export function control(action, glyph, title, cls = '') {
  return `<button class="round ${cls}" data-act="${action}" title="${title}" aria-label="${title}">${icon(glyph)}</button>`;
}

export function button(action, title, color = '', glyph = '') {
  return `<button class="game-btn ${color}" data-act="${action}">${glyph ? icon(glyph) : ''}<span>${title}</span></button>`;
}

export const cost = amount => `<span class="price" aria-label="${amount} Spirit">${token('heart')}${amount}</span>`;
export const rating = n => `<span class="rating" aria-label="${n} out of 3 stars">${[0,1,2].map(i => token('star', n>i?'':'unlit')).join('')}</span>`;
export const close = () => control('close','close','Close','exit red');
export const audioButton = settings => control('sound', settings.sound?'sound':'mute', settings.sound?'Mute sound effects':'Turn on sound effects','audio-button');
export const option = (action, label, chosen) =>
  `<button data-act="${action}" aria-pressed="${chosen}">${label}</button>`;

export function home(profile) {
  const save = profile.saves[profile.latest];
  return `<section class="home">
    <div class="sky" aria-hidden="true"></div>
    <div class="leaves" aria-hidden="true">${Array.from({length: 9}, (_,i)=>`<i style="--i:${i}"></i>`).join('')}</div>
    <div class="corner-tools">
      ${audioButton(profile.settings)}
      ${control('settings','settings','Settings')}
    </div>
    <div class="main-menu">
      <h1><img class="logo" src="${asset('logo')}" alt="The Martinsburgers — Tower Defense" draggable="false" /></h1>
      <nav aria-label="Main menu">
        ${button(save ? 'resume' : 'maps', save ? 'Continue' : 'Play', 'red play', 'play')}
        ${save ? `<button class="save-caption" data-act="maps">${icon('map')}${maps[save.map].name} · Wave ${save.wave+1} ${icon('next')}</button>` : ''}
        <div class="home-secondary">
          ${save ? button('maps','Stages','yellow','map') : ''}
          ${button('crew',save?'Crew':'The Crew','blue','crew')}
          ${button('help',save?'Help':'How to play','yellow','book')}
        </div>
      </nav>
    </div>
  </section>`;
}

export function stageSelect(profile) {
  const { mode } = profile.settings;
  const total = MAPS.slice(0,5).reduce((v,m) => v+(profile.scores[slot(m.id,mode)]?.stars || 0),0);
  return `<section class="stage-select">
    <div class="stage-page">
      <header class="scene-head">
        ${control('home','back','Main menu')}
        <h1>Choose a stage</h1>
        <button class="total-stars" data-act="trophies" title="Campaign stars and trophies">${token('star')}${total}<small> / 15</small></button>
        <button class="round case-link" data-act="trophies" title="Trophy case" aria-label="Trophy case">${token('trophy')}</button>
        ${control('settings','settings','Settings','stage-settings')}
      </header>
      <div class="modes">
        <div class="segments" aria-label="Difficulty">${Object.entries(MODES)
          .map(([key,d])=>option('mode:'+key,d.name,mode===key)).join('')}</div>
        <span class="mode-desc">${MODES[mode].tip}</span>
      </div>
      <div class="stage-grid">
        ${MAPS.map(m=>{
          const access = unlocked(profile,m), key = slot(m.id,mode);
          const best = profile.scores[key], save = profile.saves[key];
          const fair = m.id==='ludicrous';
          return `<button class="stage-card ${access?'':'locked'} ${fair?'fair':''}" data-act="stage:${m.id}"
            title="${m.intro}" aria-label="${m.name}${access?'':', locked'}" aria-disabled="${!access}">
            <div class="stage-image"><canvas data-preview="${m.id}" aria-hidden="true"></canvas>
              <div class="map-num">${fair ? token('star') : m.index+1}</div>
              ${save ? `<span class="saved">${icon('play')} Resume · ${save.wave+1}</span>` : ''}
              ${!access ? `<div class="padlock">${icon('lock')}<span>Clear ${maps[m.requires].name}</span></div>`:''}
            </div>
            <div class="stage-caption">
              <div><h2>${m.name}</h2><span>${WAVES[m.id].length} waves${fair ? ' · Best '+(best?.wave || 0) : ' · '+(m.paths.length===1?'1 entrance':'2 entrances')}</span></div>
              ${rating(best?.stars||0)}
            </div>
          </button>`;
        }).join('')}
      </div>
    </div>
  </section>`;
}

export function trophyPanel(profile) {
  const list = Object.entries(TROPHIES);
  const best = Math.max(0,...Object.values(profile.scores).map(s=>s.chain));
  return `<div class="paper trophies-panel">
    ${close()}<h2>Trophy case</h2>
    <p>${profile.trophies.length} of ${list.length} earned · Best combo ${best}×</p>
    <div class="rack">
      ${list.map(([key,[title,description,art]])=>{
        const won = profile.trophies.includes(key);
        return `<div class="badge ${won?'earned':''}">
          <div class="pin">${token(art)}${won?icon('check'):''}</div>
          <div><h3>${title}</h3><p>${description}</p></div>
          <span class="badge-state">${won?'Earned':'Locked'}</span>
        </div>`;
      }).join('')}
    </div>
    <p class="award-note">Trophies are awarded at the end of a run, on any difficulty.</p>
    <div class="dialog-actions">${button('close','Back','blue','back')}</div>
  </div>`;
}

export function settingsPanel(settings) {
  const toggle = (key, label, text) => `<button class="toggle" role="switch" aria-checked="${settings[key]}" data-act="toggle:${key}">
    <span><b>${label}</b><small>${text}</small></span><i aria-hidden="true"></i></button>`;
  return `<div class="paper settings-panel">
    ${close()}<h2>Settings</h2>
    ${toggle('sound','Sound effects','Pops, claps and the big brass bell')}
    ${toggle('music','Music','Sound Booth Guy’s swing playlist')}
    ${toggle('motion','Extra motion','Flourishes, particles and celebrations')}
    ${toggle('damage','Damage numbers','See how hard each hit lands')}
    ${toggle('auto','Auto-start waves','Five seconds to plan between waves')}
    <div class="speed-line"><b>Game speed</b>
      <div class="segments">${[1,1.5,2,3].map(v=>option('pace:'+v,v+'×',settings.speed===v)).join('')}</div>
    </div>
    <div class="dialog-actions">${button('close','Done','green','check')}</div>
  </div>`;
}

export function helpPanel() {
  return `<div class="paper help-panel">
    ${close()}
    <h2>Save the cookies!</h2>
    <div class="guide-row">${token('table')}<div><h3>Protect the plate</h3>
      <p>Guests follow the arrows to the cookies. Keep at least one cookie. Each final Committee boss takes half the plate on Relaxed and the whole plate on Classic or Committee.</p></div></div>
    <div class="guide-row">${token('handout')}<div><h3>Recruit a crew</h3>
      <p>Pick a volunteer and a <b>+</b> spot in either order. Start with Handout on a bend. You earn Spirit for stopping guests and clearing waves.</p></div></div>
    <div class="guide-row">${token('bell')}<div><h3>Ring at the right time</h3>
      <p>Tap a guest or boss meter to focus attacks. Tap again to clear. Ring the bell once per wave to freeze guests for 1.8 seconds and attack 60% faster for 5 seconds.</p></div></div>
    <div class="guide-row">${token('star')}<div><h3>Upgrade and earn stars</h3>
      <p>Tap a volunteer to choose a specialty or change targets. You get one retry per stage or per ten waves at the fair. Keep half the plate for two stars. Let nobody through for three.</p></div></div>
    <p class="keys"><b>1–0</b> Recruit &nbsp; <b>Space</b> Start / pause &nbsp; <b>B</b> Bell &nbsp; <b>F</b> Focus &nbsp; <b>S</b> Speed &nbsp; <b>Esc</b> Back</p>
    <div class="dialog-actions">${button('crew','Field guide','blue','book')}${button('close','Got it!','green','check')}</div>
  </div>`;
}

export function guidePanel(id) {
  const member = crew[id], a = member || guests[id];
  const list = member ? CREW : GUESTS;
  const info = member
    ? [a.power && [a.power,'Power'],a.range && [a.range,'Range'],a.cooldown && [(1/a.cooldown).toFixed(1)+'/s','Hits'],
      a.income && [a.income,'Per wave'],a.splash && [a.splash,'Splash'],a.slowAura && ['37%','Slow'],
      a.haste && ['+32%','Speed'],a.boost && ['+32%','Power']]
    : [[a.hp,'Base health'],[a.speed,'Speed'],[a.bite,'Cookies']];
  return `<div class="paper guide-panel">
    ${close()}
    <h2>Field guide</h2>
    <div class="segments">${option('guide:greeter','The Crew',!!member)}${option('guide:late','Guests',!member)}</div>
    <div class="guide-content">
      <div class="index-grid">${list.map(c=>`<button data-act="guide:${c.id}" style="--tone:${c.color || '#ffcf8a'}"
        aria-pressed="${c.id===id}" aria-label="${c.name}" title="${c.name}">${token(c.id)}</button>`).join('')}</div>
      <section class="entry" style="--tone:${a.color||'#ffba6b'}">
        <div class="portrait">${token(id)}</div>
        <div class="bio">
          <div class="bio-type">${member ? `${a.role} ${cost(a.cost)}` : a.boss ? 'Boss guest' : 'Guest'}</div>
          <h3>${a.name}</h3>
          <p class="quote">${a.line}</p>
          <p>${a.tip}</p>
          <div class="stats">${info.filter(Boolean).map(([value,key])=>`<span>${key}<b>${value}</b></span>`).join('')}</div>
        </div>
        ${member ? `<div class="path-guide">${a.paths.map(([title,hint])=>`<span><b>${title}</b>${hint}</span>`).join('')}</div>` : ''}
      </section>
    </div>
  </div>`;
}

export function pausePanel(settings,tactical) {
  return `<div class="paper pause-panel">
    ${close()}<h2>Time out!</h2>
    <div class="pause-row">
      ${audioButton(settings)}
      ${control('settings','settings','Settings')}
      ${control('help','help','How to play')}
      ${control('crew','book','Field guide')}
    </div>
    ${button('close',tactical?'Back to plan':'Resume','green','play')}
    ${button('restart','Restart stage','yellow','restart')}
    ${button('leave','Save & exit','blue','map')}
  </div>`;
}

export function confirmPanel(name, line, yesAction, noAction, yes, no) {
  return `<div class="paper confirm-panel">${close()}<h2>${name}</h2>
    <p>${line}</p>
    <div class="dialog-actions">${button(noAction,no,'blue')}${button(yesAction,yes,'green')}</div>
  </div>`;
}
