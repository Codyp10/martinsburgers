import { WIDTH, HEIGHT, maps, pointAt } from './maps.js';
import { guests, crew } from './roster.js';
import { formation, waveFor } from './engine.js';
import { sprite, art } from './art.js';
import { impact, flyingKey } from './gestures.js';

const ink = '#101c37';
const gold = '#ffce38';
const tau = Math.PI * 2;
const distance = (a,b) => Math.hypot(a.x-b.x, a.y-b.y);

function oval(ctx, x, y, rx, ry, fill, stroke, width = 2) {
  ctx.beginPath();
  ctx.ellipse(x,y,rx,ry,0,0,tau);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.lineWidth = width; ctx.strokeStyle = stroke; ctx.stroke(); }
}

function line(ctx, x, y, u, v, color, width) {
  ctx.beginPath();
  ctx.moveTo(x,y);
  ctx.lineTo(u,v);
  ctx.lineWidth = width;
  ctx.strokeStyle = color;
  ctx.stroke();
}

function label(ctx, text, x, y, size, fill = '#fff', stroke = ink, punch = false) {
  ctx.font = `${size}px ${punch ? 'Bangers' : 'Lilita'}, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = Math.max(3,size * 0.19);
    ctx.strokeText(text,x,y);
  }
  ctx.fillStyle = fill;
  ctx.fillText(text,x,y);
}

function chevron(ctx, point, size, color, width) {
  ctx.save();
  ctx.translate(point.x, point.y);
  ctx.rotate(point.angle);
  ctx.beginPath();
  ctx.moveTo(-size * 0.45,-size);
  ctx.lineTo(size * 0.45,0);
  ctx.lineTo(-size * 0.45,size);
  ctx.lineWidth = width;
  ctx.strokeStyle = color;
  ctx.stroke();
  ctx.restore();
}

// Paint the expensive room, stitched carpet and furniture once per stage.
// Map select uses this exact artwork and geometry as its thumbnail.
export function paintRoom(canvas, map, width = 1650) {
  canvas.width = width;
  canvas.height = Math.round(width * HEIGHT / WIDTH);
  const ctx = canvas.getContext('2d');
  ctx.scale(width / WIDTH, width / WIDTH);
  ctx.lineCap = ctx.lineJoin = 'round';
  ctx.drawImage(art(map.id),0,0,WIDTH,HEIGHT);
  const [edge, fabric, trim] = map.colors;
  const path = new Path2D();
  for (const route of map.paths) {
    path.moveTo(-24, route.dots[0].y);
    for (const p of route.dots) path.lineTo(p.x,p.y);
  }
  const stroke = (w, c, dy = 0) => {
    ctx.save();
    ctx.translate(0,dy);
    ctx.lineWidth = w;
    ctx.strokeStyle = c;
    ctx.stroke(path);
    ctx.restore();
  };
  stroke(86,'#2d132d34',6);
  stroke(82,'#281b2dd9',3);
  stroke(80,'#382037');
  stroke(75,edge);
  stroke(70,trim);
  stroke(65,edge);
  stroke(61,fabric);
  stroke(55,'#ffffff0e',-2);
  stroke(49,'#53194412',2);
  ctx.lineCap = 'butt';
  ctx.setLineDash([5,6]);
  stroke(56,trim+'a8');
  ctx.setLineDash([]);
  stroke(53,fabric);
  ctx.lineCap = 'round';
  const arrows = [];
  for (const route of map.paths) {
    for (let d=132; d<route.length-90; d+=145) {
      const point = pointAt(route,d);
      if (arrows.some(p => distance(point,p)<95)) continue;
      arrows.push(point);
      chevron(ctx,point,10,'#350c2f42',8);
      chevron(ctx,point,10,trim+'9f',5);
    }
  }
  const table = map.paths[0].dots.at(-1);
  oval(ctx,table.x,table.y+31,59,19,'#24122145');
  sprite(ctx,'table',table.x,table.y+43,115);
  if (width < 1000) {
    for (const route of map.paths) chevron(ctx,pointAt(route,31),19,'#fff7cc',12);
    for (const pad of map.pads) {
      oval(ctx,pad.x,pad.y,19,14,'#fff3bd',ink,5);
    }
  }
  return canvas;
}

function pad(ctx, p, active, placing, focus, t, waveActive) {
  const {x,y} = p;
  const bounce = (placing || focus) ? Math.sin(t*5+p.id)*2 : 0;
  ctx.save();
  ctx.translate(x,y+bounce);
  if (active) {
    oval(ctx,0,4,40,19,'#44213f62');
    oval(ctx,0,0,39,19,focus ? '#f39c0c' : '#163b64', ink,3);
    oval(ctx,0,-3,37,17,focus ? '#ffdc4e' : '#397ba3','#fff1b7',2);
  } else {
    if (!focus && !placing && waveActive) ctx.globalAlpha = 0.62;
    const color = focus || placing ? '#2da973' : '#fff0c5';
    if (focus) oval(ctx,0,0,45,32,'#fff4a777','#ffffed',3);
    oval(ctx,0,6,36,26,'#3217303b');
    oval(ctx,0,3,33,25,placing || focus ? '#17565e' : '#a3623a','#412036',3);
    oval(ctx,0,-2,33,25,color,ink,3);
    oval(ctx,0,-2,28,20,null,placing || focus ? '#88e495' : '#e8bb6f',2.4);
    const plus = placing || focus ? '#ffffff' : '#75482f';
    line(ctx,-10,-2,10,-2,plus,6);
    line(ctx,0,-12,0,8,plus,6);
  }
  ctx.restore();
}

const guestHeight = { late: 61, potluck: 65, vbs: 51, asker: 69, choir: 66, twins: 74, aunt: 86, boss: 98 };

// Test against the body as drawn, including a minimum touch radius. In a
// crowd the closest body wins, with the uppermost sprite breaking ties.
export function guestAt(guests, rect, clientX, clientY) {
  const x = (clientX - rect.left) * WIDTH / rect.width;
  const y = (clientY - rect.top) * HEIGHT / rect.height;
  let selected = null, best = Infinity;
  for (const e of guests) {
    const h = guestHeight[e.kind];
    const dx = x-e.x, dy = y-(e.y+14-h/2);
    const dist = dx*dx + dy*dy*0.7;
    const r = Math.max(15 * WIDTH / rect.width,h*0.49);
    if (dist < r*r && (dist < best || (dist === best && e.y > selected.y))) {
      selected = e;
      best = dist;
    }
  }
  return selected;
}

function drawMark(ctx, guest, t) {
  const h = guestHeight[guest.kind];
  const x = guest.x, y = guest.y-h-22+Math.sin(5*t)*3;
  oval(ctx,x,guest.y+11,h*.57,h*.2,'#ffdc3033',ink,9);
  oval(ctx,x,guest.y+11,h*.57,h*.2,null,'#ffdc30',5);
  ctx.beginPath();
  ctx.moveTo(x,y+15);
  ctx.lineTo(x-15,y-6);
  ctx.lineTo(x-15,y-14);
  ctx.lineTo(x,y-6);
  ctx.lineTo(x+15,y-14);
  ctx.lineTo(x+15,y-6);
  ctx.closePath();
  ctx.fillStyle=gold;
  ctx.fill();
  ctx.lineWidth=4;
  ctx.strokeStyle=ink;
  ctx.stroke();
}

function drawGuest(ctx, e, clock, frozen, reduced) {
  const h = guestHeight[e.kind];
  const gait = reduced || frozen || e.held > 0 ? 0 : Math.sin(e.distance / 10);
  const x = e.x, y = e.y+14;
  const face = Math.cos(e.angle)<-0.01?-1:1;
  const feet = y-Math.abs(gait)*4;
  oval(ctx,x,y,h*0.4,h*0.105,'#27133f50');
  sprite(ctx,e.kind,x,feet,h,face,0.06*gait);
  if (e.slow || frozen || e.held > 0) {
    oval(ctx,x,y-3,h*0.44,h*0.15,'#61dfff55','#80f8ff',2.6);
    if (frozen || e.held > 0) label(ctx,'!',x+0.39*h,feet-h*0.71,21,gold);
  }
  if (e.boosted) label(ctx,'♪',x-h*0.39,feet-h*0.6+Math.sin(clock*6)*4,19,'#5fffe6');
  if (e.flash > 0 && !reduced) {
    oval(ctx,x,feet-h*0.4,h*0.35,h*0.3,`rgba(255,243,172,${e.flash*2.3})`);
  }
  const w = guests[e.kind].boss ? 73 : 43;
  const hp = e.hp/e.maxHp;
  const top = y - h - 14;
  ctx.fillStyle = ink;
  ctx.beginPath();
  ctx.roundRect(x-w/2,top,w,9,4.5);
  ctx.fill();
  ctx.fillStyle = hp > 0.55 ? '#68f085' : hp > 0.25 ? gold : '#ff5947';
  ctx.beginPath();
  ctx.roundRect(x-w/2+2,top+2,Math.max(1,(w-4)*hp),5,2.5);
  ctx.fill();
  if (e.guard) {
    for (let j=0; j<e.guard; j++) oval(ctx,x-6+12*j,top-6,5,5,'#83dfff',ink,2);
  }
}

function drawCrew(ctx, a, event, t, focus, reduced) {
  const u = a.unit;
  const recoil = !reduced && event ? Math.max(0,1-(t-event.start)/0.25) : 0;
  const lean = Math.sin(recoil * Math.PI);
  const face = event?.face || (a.x < 720 ? 1 : -1);
  const lift = reduced ? 0 : Math.max(0,Math.sin(t*2.2+u.pad))*1.75;
  const h = 87 + Math.min(2,u.level-1)*4;
  if (focus) oval(ctx,a.x,a.y,46,24,'#ffee7588','#fff399',3);
  sprite(ctx,u.kind,a.x+lean*face*6,a.y+1-lift-lean*5,h,face,lean*face*0.09);
  if (u.level > 1) {
    const stars = Math.min(3,u.level);
    for (let j=0; j<stars; j++) sprite(ctx,'star',a.x+(j-(stars-1)/2)*15,a.y+22,18);
    if (u.level>3) label(ctx,String(u.level),a.x+31,a.y+11,17);
  }
  if (a.buffs?.haste || a.buffs?.boost) {
    const side = a.x-35;
    if (a.buffs.haste) label(ctx,'♪',side,a.y-19,20,'#76edff');
    if (a.buffs.boost) sprite(ctx,'heart',side,a.y-31,14);
  }
}

function drawRange(ctx, map, p, range, support, units) {
  if (!range) return;
  ctx.save();
  const highlight = support ? '#ffd348' : '#69fcff';
  oval(ctx,p.x,p.y,range,range, support ? '#fbc12238' : '#187cbd35',ink+'88',5);
  ctx.setLineDash([12,7]);
  oval(ctx,p.x,p.y,range,range,null,'#fffeeb',3);
  ctx.setLineDash([]);
  ctx.clip();
  if (!support) {
    for (const path of map.paths) {
      ctx.beginPath();
      path.dots.forEach(d => ctx.lineTo(d.x,d.y));
      ctx.lineWidth = 8;
      ctx.strokeStyle = highlight + 'a6';
      ctx.stroke();
    }
  } else {
    for (const a of units) {
      if (a.power && distance(a,p) <= range) {
        line(ctx,p.x,p.y,a.x,a.y,highlight,3);
        oval(ctx,a.x,a.y,44,24,null,highlight,4);
      }
    }
  }
  ctx.restore();
}

function burst(ctx,x,y,size,color) {
  ctx.beginPath();
  for (let i=0; i<16; i++) {
    const r = size * (i%2 ? 0.47 : 1);
    ctx.lineTo(x+Math.cos(i*tau/16)*r,y+Math.sin(i*tau/16)*r);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

function effect(ctx, f, now, simple) {
  const p = (now-f.start)/f.life;
  if (p >= 1 || p < 0) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, (1-p)*2.5);
  const {x,y,color} = f;
  if (f.text) {
    label(ctx,f.text,x,y-(simple ? 0 : p*38),f.size || 23,color,ink,f.punch);
  } else if (!simple && f.type === 'pop') {
    for (let i=0; i<7; i++) {
      const ang = i*tau/7+0.25;
      const d = p*42+10;
      burst(ctx,x+Math.cos(ang)*d,y+Math.sin(ang)*d+19*p*p,8*(1-p),i%2 ? color : '#fff9bd');
    }
    if (f.loot) sprite(ctx,'heart',x+17*p,y-38*p,20);
  } else if (f.type === 'splash' || f.type === 'bell') {
    const r = f.r*(0.24+0.76*p);
    ctx.globalAlpha *= 1-p;
    oval(ctx,x,y,r,r*0.75,color+'33',color,7*(1-p)+1);
    if (!simple) oval(ctx,x,y,r*0.82,r*0.63,null,'#fff5bf',3);
  } else if (!simple && f.type === 'hand') {
    const reach = Math.sin(Math.min(1,p*1.6)*Math.PI/2);
    const tx = f.x0+(x-f.x0)*reach, ty=f.y0+(y-f.y0)*reach;
    line(ctx,f.x0,f.y0,tx,ty,color+'ad',6*(1-p));
    if (p>0.18) {
      burst(ctx,tx,ty,19*(1-p)+7,color);
      burst(ctx,tx,ty,10*(1-p)+3,'#fff9d7');
      impact(ctx, f.kind, tx, ty, Math.min(1, reach*1.12), f.x0>x?-1:1);
    }
  }
  ctx.restore();
}

function drawShot(ctx, shot, e) {
  const p = shot.age / shot.duration;
  const x = shot.x + p*(e.x-shot.x);
  const y = shot.y + p*(e.y-20-shot.y) - Math.sin(p*Math.PI)*27;
  const tilt = (p-0.5)*2.9;
  line(ctx,x,y,x-(e.x-shot.x)*0.14,y-(e.y-20-shot.y)*0.14,'#fffac5ac',5);
  if (shot.kind === 'pk') {
    flyingKey(ctx,x,y,tilt*2.45);
  } else sprite(ctx,shot.kind==='coffee'?'cup':'papers',x,y+13,28,1,tilt);
}

export class Board {
  constructor(canvas, state, settings) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.map = maps[state.map];
    this.settings = settings;
    this.clock = 0;
    this.effects = [];
    this.attacks = new Map();
    this.room = paintRoom(document.createElement('canvas'),this.map);
    this.resize();
  }

  resize() {
    const scale = Math.max(0.65,Math.min(2, this.canvas.clientWidth * devicePixelRatio / WIDTH));
    this.canvas.width = Math.round(WIDTH * scale);
    this.canvas.height = Math.round(HEIGHT * scale);
    this.ctx.setTransform(this.canvas.width/WIDTH,0,0,this.canvas.height/HEIGHT,0,0);
    this.ctx.lineCap = this.ctx.lineJoin = 'round';
  }

  fx(type, x, y, life, color = gold, rest = {}) {
    this.effects.push({ type,x,y,life,color,start:this.clock,...rest });
  }

  event(type, a, b, c) {
    const x = a?.x, y = a?.y;
    switch (type) {
      case 'deploy':
        this.fx('pop',x,y-34,0.43,'#4feaba');
        break;
      case 'upgrade':
        this.fx('pop',x,y-30,0.52);
        this.fx('text',x,y-72,0.88,gold,{ text:'Level up!' });
        break;
      case 'bell':
        for (const pad of a) this.fx('bell',pad.x,pad.y,0.65,'#fff3a2',{ r:115 });
        break;
      case 'attack':
        this.attacks.set(a.unit.id,{ start:this.clock, face:b.x<a.x?-1:1 });
        if (!c.duration) this.fx('hand',b.x,b.y-20,0.19,a.color,{ x0:x, y0:y-43, kind:c.kind });
        break;
      case 'splash':
        this.fx('splash',x,y-10,0.36,b.kind==='pk'?gold:'#fff0de',{r:b.splash});
        break;
      case 'leak':
        this.fx('text',x-5,y-80,1.1,'#ff7655',{ text:'−'+b,size:34 });
        break;
      case 'hit':
        if (this.settings.damage) this.fx('text',x+15,y-49,0.53,'#fff5c5',{text:String(b),size:18});
        break;
      case 'stop':
        this.fx('pop',x,y-25,0.42,'#ffac26',{ loot:true });
        if (b >= 5 && b%5===0) this.fx('text',x,y-76,0.87,gold,{text:b+'× combo!', punch:true, size:31});
        break;
      case 'block':
        this.fx('text',x,y-55,0.47,'#a9edff',{text:'Block',size:17});
        break;
      case 'enrage':
        this.fx('text',x,y-106,0.95,gold,{text:a.kind==='boss'?'Vote passed!':'Surprise!', punch:true, size:29});
        break;
    }
  }

  render(s, selection, dt) {
    const { ctx, map, settings } = this;
    const simple = !settings.motion;
    this.clock += dt;
    const t = simple ? 0 : this.clock;
    const live = s.phase === 'live';
    const units = formation(s).units;
    ctx.drawImage(this.room,0,0,WIDTH,HEIGHT);
    const focus = selection.pad ?? selection.hover;
    const spot = map.pads[focus];
    const placing = selection.kind;
    const picked = units.find(u => u.unit.pad === focus);
    const preview = placing && spot && !picked ? crew[placing] : null;
    const shown = preview || picked;
    if (shown && spot) {
      const range = picked ? picked.range : previewRange(s, preview, spot, units);
      drawRange(ctx, map, spot, range, shown.boost || shown.haste, units);
    }

    // Only light entrances used by the current wave.
    const w = waveFor(s);
    map.paths.forEach((path, i) => {
      if (!w.queue.some(e => e.lane === i)) return;
      const start = pointAt(path,29+Math.sin(t*4)*5);
      chevron(ctx,start,18,ink,14);
      chevron(ctx,start,18,gold,9);
      chevron(ctx,{...start,x:start.x+21},14,ink,11);
      chevron(ctx,{...start,x:start.x+21},14,'#fff5ba',6);
    });
    for (const a of map.pads) {
      if (placing==='handout' && a.id===1 && !s.team.length && s.map==='lobby' && s.wave===0 && focus==null) {
        const pulse = 3*Math.sin(t*6);
        oval(ctx,a.x,a.y,47+pulse,37+pulse,'#fff280aa',ink,11);
        oval(ctx,a.x,a.y,47+pulse,37+pulse,null,gold,7);
      }
      pad(ctx,a,units.some(u => u.unit.pad === a.id),placing,a.id === focus,t,live);
    }
    for (const e of s.guests) {
      if (e.kind === 'choir') oval(ctx,e.x,e.y,135,119,'#39f5e927','#95ffe97a',2.5);
    }
    const row = [...units,...s.guests].sort((a,b) => a.y-b.y);
    for (const el of row) {
      if (el.unit) drawCrew(ctx,el,this.attacks.get(el.unit.id),t,el===picked,simple);
      else drawGuest(ctx,el,t,s.freeze>0,simple);
    }
    const mark = s.focusId != null && s.guests.find(e=>e.id===s.focusId);
    if (mark) drawMark(ctx,mark,t);
    if (preview) {
      ctx.globalAlpha = 0.8;
      sprite(ctx,placing,spot.x,spot.y,90,spot.x>720?-1:1);
      ctx.globalAlpha = 1;
    }
    for (const shot of s.shots) {
      const target = s.guests.find(e => e.id === shot.target);
      if (target) drawShot(ctx,shot,target);
    }
    if (s.rally>0) {
      ctx.strokeStyle = '#ffed8d'; ctx.lineWidth = 13; ctx.strokeRect(0,0,WIDTH,HEIGHT);
    }
    this.effects = this.effects.filter(f => this.clock < f.start+f.life);
    for (const f of this.effects) effect(ctx,f,this.clock,simple);
  }
}

function previewRange(s, spec, pad, units) {
  const reach = spec.power && units.some(a => a.reach && distance(a,pad) <= a.range) ? 1.18 : 1;
  return Math.round(Math.round(spec.range * (1 + s.perks.filter(k => k==='seats').length*0.12))*reach);
}
