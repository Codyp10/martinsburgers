// Real browser box checks for the game, including very short windows and
// widths one pixel either side of square. Also exercise the file: redirect.
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { chromium, webkit } from 'playwright-core';

const sizes=[
  '320x568','375x667','360x780','390x844','430x932','412x732','768x1024','820x1180',
  '767x768','768x768','769x768','720x720','1024x768','1280x800','1366x768','1440x900',
  '1920x1080','2560x1080','568x320','667x375','812x375','844x390','932x430','740x480',
  '900x590','916x654','1152x720','675x565','736x614','960x800','600x500','430x420',
  '380x400','978x819','852x393','1040x920',
];

function inspectLayout() {
  const root = document.querySelector('dialog[open]') || document;
  const samples = root.querySelectorAll('button,.resource,.wave-meter,.badge,.battle,.stage-grid,.stage-select,.arena,.paper,.home nav,.main-menu h1,.callout,.unit-name,.unit-panel,.unit-info,.shop-main,.wave-bar,.hud,.shop,#inspector,.paper h2,.field,.entry');
  const errors=[];
  for (const n of samples) {
    if (!n.offsetWidth || n.matches('.pad-hit')) continue;
    const r=n.getBoundingClientRect();
    const id=n.dataset.act || n.className || n.id || n.tagName;
    if (r.left < -2 || r.right>innerWidth+2) errors.push(id+' outside screen');
    if (n.scrollWidth>n.clientWidth+2 && !n.matches('.play,.recruit,.stage-card')) errors.push(id+' horizontal overflow');
    const fixedHeight='.unit-name,.unit-panel,.shop,.stage-select,.hud,.wave-bar,#inspector,.shop-main,.recruit,.level-option';
    if (n.matches(fixedHeight) && n.scrollHeight>n.clientHeight+2) errors.push(id+' vertical overflow');
    if(n.matches('.wave-meter')) {
      const label=n.firstElementChild;
      const bounds=label.getBoundingClientRect();
      if (bounds.right>r.right+1 || bounds.height>parseFloat(getComputedStyle(label).fontSize)*1.45) errors.push('wave number wraps or overflows');
    }
    const interactive='.home button,.wave-bar button,.hud button,.recruit,.shop-head button,.stage-card,.scene-head button';
    if (n.matches(interactive)) {
      if (r.top<-2 || r.bottom>innerHeight+2) errors.push(id+' outside viewport');
      const hit = document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
      if (!n.contains(hit)) errors.push(id+' covered');
    }
  }
  return errors;
}

const useWebKit = process.env.ENGINE === 'webkit';
const browser = useWebKit ? await webkit.launch({headless:true}) :
  await chromium.launch({channel:'chrome',headless:true});
try {
  const page = await browser.newPage({offline:!useWebKit});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  if (useWebKit) await page.route(/^https?:/,route=>route.abort());
  page.on('requestfailed',req=>errors.push('Load failed '+req.url().slice(0,80)));
  await page.goto(pathToFileURL('index.html').href);
  await page.locator('.home').waitFor();
  assert.match(page.url(),/dist\/The%20Martinsburgers\.html$/);
  const run = (...actions)=>page.evaluate(list=>{
    for(const a of list) {
      const scope=document.querySelector('dialog[open]') || document;
      const button=[...scope.querySelectorAll('[data-act="'+a+'"]')].find(el=>el.offsetWidth);
      if(!button) throw Error('Missing control '+a);
      button.click();
    }
  },actions);
  async function check(name, ...actions) {
    await run(...actions);
    for(const size of sizes) {
      const [width,height]=size.split('x').map(Number);
      await page.setViewportSize({width,height});
      await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
      const failures=await page.evaluate(inspectLayout);
      for (const issue of failures) errors.push(name+' at '+size+' · '+issue);
    }
    console.log('Checked',name,'at',sizes.length,'sizes');
  }
  await check('title','settings','toggle:sound','toggle:motion','close');
  await check('stages','maps');
  await check('trophies','trophies');
  await check('play','close','stage:lobby');
  await check('placement','pick:handout');
  await check('upgrades','spot:1','spot:1');
  await check('continue','cancel','pause','leave','home');
  // A triple-digit wave, a large unspent balance and 1.5× all need room.
  // Test the real fair HUD with the widest labels, independent of combat.
  await run('maps','stage:ludicrous','speed');
  await page.evaluate(()=>{
    document.querySelector('#wave-id').textContent='100';
    document.querySelector('#spirit').textContent='28888';
    document.querySelector('#scout strong').textContent='The final hour';
  });
  await check('fair finale');
  assert.deepEqual(errors,[]);
  console.log('PASS responsive layout and offline entry');
} finally {
  await browser.close();
}
