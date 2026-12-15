import { CREW, GUESTS } from './roster.js';
import { MAPS } from './maps.js';

const images = {};
const sheets = {
  crew: [
    [32,356],[415,652],[724,1037],[1078,1415],[1420,1725],
    [34,301],[356,666],[680,1039],[1077,1345],[1377,1748],
  ],
  guests: [
    [10,416],[453,863],[886,1324],[1338,1726],
    [8,417],[430,833],[861,1320],[1322,1773],
  ],
  items: [
    [14,423],[456,876],[903,1301],[1339,1762],
    [3,441],[453,877],[929,1262],[1350,1752],
  ],
};
const parts = {};
for (const [sheet, keys] of Object.entries({
  crew: CREW.map(c => c.id), guests: GUESTS.map(g => g.id),
  items: ['cookie','heart','bell','star','table','trophy','cup','papers'],
})) {
  keys.forEach((key, i) => {
    const [x, end] = sheets[sheet][i];
    const y = i < keys.length / 2 ? 0 : 444;
    parts[key] = { sheet, x, y, w: end - x, h: 443 };
  });
}

// The portable build supplies the same resources as short, local object URLs.
export const asset = name => globalThis.MBG_ASSETS?.[name] || './assets/game/' + name + '.webp';
export const art = name => images[name];

export async function preload() {
  const names = ['title','portrait','logo', ...Object.keys(sheets), ...MAPS.map(m => m.id)];
  for (const key of names) {
    const img = new Image();
    img.src = asset(key);
    images[key] = img;
    if (sheets[key] || key==='title' || key==='portrait') {
      document.documentElement.style.setProperty('--art-' + key, 'url("' + img.src + '")');
    }
  }
  await Promise.all(Object.values(images).map(img => img.decode()));
  for (const name of Object.keys(sheets)) {
    document.documentElement.style.setProperty('--small-'+name,'var(--art-'+name+')');
  }
  // The full sheets already work. Never gate Play on an idle encoding job.
  if (devicePixelRatio < 3) {
    const schedule = window.requestIdleCallback?.bind(window) || (fn=>setTimeout(fn,40));
    for (const name of Object.keys(sheets)) schedule(()=>prepareThumbnail(name));
  }
}

function prepareThumbnail(name) {
  // Small CSS backgrounds benefit from a separate mip level. In particular
  // this keeps hair and facial features clear on low-density displays.
  const canvas=document.createElement('canvas');
  canvas.width=Math.round(284 * devicePixelRatio) * 2;
  canvas.height=canvas.width/2;
  const ctx=canvas.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingQuality='high';
  ctx.drawImage(images[name],0,0,canvas.width,canvas.height);
  canvas.toBlob(blob=>{
    if (!blob) return;
    const thumb=new Image();
    thumb.src=URL.createObjectURL(blob);
    thumb.decode().then(()=>{
      document.documentElement.style.setProperty('--small-'+name,'url("'+thumb.src+'")');
    }).catch(()=>URL.revokeObjectURL(thumb.src));
  });
}

export function token(key, cls = '') {
  const { sheet, x, y, w, h } = parts[key];
  const style = [
    '--aspect:' + (w/h), 'aspect-ratio:var(--aspect)',
    '--small:var(--small-' + sheet + ')', '--large:var(--art-' + sheet + ')',
    'background-size:' + 177400/w + '% ' + 88700/h + '%',
    'background-position:' + (100*x/(1774-w)) + '% ' + (100*y/(887-h)) + '%',
  ].join(';');
  return '<i aria-hidden="true" class="token ' + cls + '" style="' + style + '"></i>';
}

// Sprite origin is always the center of the feet. Mirroring around that point
// keeps a character on its pad even when the leading guest changes sides.
export function sprite(ctx, key, x, y, height, direction = 1, tilt = 0) {
  const {sheet, x: sx, y: sy, w, h} = parts[key];
  const width = height * w / h;
  ctx.save();
  ctx.translate(x,y);
  if (tilt) ctx.rotate(tilt);
  if (direction < 0) ctx.scale(-1,1);
  ctx.drawImage(images[sheet], sx, sy, w, h, -width/2, -height, width, height);
  ctx.restore();
}

const marks = {
  play: '<path d="M6 3.5Q6 2 7.6 2.9L21 11q1.6 1 0 2L7.6 21.1Q6 22 6 20.5Z" fill="currentColor" stroke-width="1.5"/>',
  pause: '<path d="M6 4h3v16H6zM15 4h3v16h-3z" fill="currentColor"/>',
  next: '<path d="m4 7 6 5-6 5m9-10 6 5-6 5"/>',
  back: '<path d="m10 5-7 7 7 7m-6-7h17"/>',
  close: '<path d="m5 5 14 14M5 19 19 5"/>',
  check: '<path d="m3 13 6 6L21 5"/>',
  plus: '<path d="M4 12h16M12 4v16"/>',
  info: '<circle cx="12" cy="12" r="9.5"/><path d="M12 11v6m0-10v.25"/>',
  help: '<circle cx="12" cy="12" r="9.6"/><path d="M9 9c0-4 6-4 6 0 0 2-3 2-3 4.5m0 3.5v.1"/>',
  crew: '<circle cx="9" cy="7.5" r="4"/><path d="M2 21v-2c0-7 14-7 14 0v2M16 4c4 0 4 7 0 7m2 3c3 .7 4 2 4 6"/>',
  book: '<path d="M12 6C9 4 5 4 2 5v14q5-1.7 10 1 5-2.7 10-1V5c-3-1-7-1-10 1v14"/>',
  settings: '<path fill="currentColor" stroke-width="1.7" fill-rule="evenodd" d="M10 1h4l.6 2.6 2.2.9L19 3.2l2 2.4-1.2 2.2.8 2.2 2.4.5V14l-2.5.6-1 2.1 1.3 2.3-2.3 2.1-2.1-1.2-2 .8-.6 2.3h-3.7l-.5-2.4-2.4-1L5 21l-2.2-2.6 1.3-2.2-.8-2.1L1 13.5V10l2.4-.6 1-2.2L3 5l2.4-2.1 2.2 1.3 2-.9z M16 12a4 4 0 1 0-8 0 4 4 0 1 0 8 0"/>',
  sound: '<path d="M3 9h4l5-5v16l-5-5H3z" fill="currentColor"/><path d="M16 8q4 4 0 8m3-11q6 7 0 14"/>',
  mute: '<path d="M3 9h4l5-5v16l-5-5H3z" fill="currentColor"/><path d="m16 9 6 6m-6 0 6-6"/>',
  restart: '<path d="M4 10a8.3 8.3 0 1 1 .6 7M4 4v6h6"/>',
  lock: '<rect x="4" y="10" width="16" height="12" rx="3" fill="currentColor"/><path d="M7 10V7a5 5 0 0 1 10 0v3"/>',
  target: '<circle cx="12" cy="12" r="8"/><path d="M12 1v6m0 10v6M1 12h6m10 0h6"/>',
  map: '<path d="M2 5 9 3l6 2 7-2v16l-7 2-6-2-7 2zM9 3v16m6-14v16"/>',
  home: '<path d="m2 11 10-9 10 9m-17-1v11h5v-6h4v6h5V10"/>',
  up: '<path d="m4 12 8-8 8 8m-8-7v15"/>',
  flag: '<path d="M5 22V3c4-4 8 4 15 0v10c-8 4-11-4-15 0" fill="currentColor"/>',
  expand: '<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
  timer: '<circle cx="12" cy="13" r="8"/><path d="M10 2h4m-2 6v5l3 2"/>',
};
export function icon(key) {
  return '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">' + marks[key] + '</svg>';
}
