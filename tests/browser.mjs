// Black-box browser checks. The accelerated replay changes the frame clock,
// never game state. All orders go through the same DOM controls as a person.
import { chromium, webkit } from 'playwright-core';
import assert from 'node:assert/strict';
import { mkdir, readFile } from 'node:fs/promises';
import { once } from 'node:events';
import { pathToFileURL } from 'node:url';
import { serve } from '../scripts/serve.mjs';
import { play } from './player.js';
import { MAPS } from '../src/maps.js';

const engine = process.env.ENGINE || 'chrome';
const mode = process.env.MODE || 'classic';
const output = '.test-results/'+engine+'-'+mode+(process.env.PHONE?'-phone':'');
await mkdir(output,{ recursive:true });
// Exercise the exact directory that the Git integration publishes. A
// successful standalone build alone doesn't guarantee a playable site.
const { outputDirectory } = JSON.parse(await readFile('vercel.json','utf8'));
const site = new URL('../'+outputDirectory+'/',import.meta.url);
assert.match(await readFile(new URL('index.html',site),'utf8'),/src="\.\/game\.js"/);
const server=serve(0,process.env.SOURCE ? undefined : site);
await once(server,'listening');
const url='http://127.0.0.1:'+server.address().port+'/';
const offline=pathToFileURL('dist/The Martinsburgers.html').href;
const browser=engine==='webkit' ? await webkit.launch({headless:true}) :
  await chromium.launch({channel:engine, headless:true});
const errors=[];
const selector = action => '[data-act="'+action+'"]';

async function pageFor(touch = false, portable = false) {
  const page=await browser.newPage({
    viewport:touch ? {width:390,height:844} : {width:1366,height:768},
    deviceScaleFactor:touch ? Number(process.env.DPR || 1) : 1,
    offline:portable && engine!=='webkit', hasTouch:touch, isMobile:touch,
  });
  // WebKit's offline emulation rejects file: navigations too. Reject all
  // network requests separately in that engine, including on the first load.
  if (portable && engine==='webkit') await page.route(/^https?:/,route=>route.abort());
  page.setDefaultTimeout(6500);
  page.on('pageerror',e=>{console.error(e);errors.push(e.message);});
  page.on('requestfailed',r=>errors.push(r.url().slice(0,100)));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,200));});
  page.on('request',r=>{
    if (/^https?:/.test(r.url()) && (portable || !r.url().startsWith(url))) errors.push('External request '+r.url());
  });
  const press = async action => {
    const el = page.locator('dialog[open]').first();
    const scope = await el.count() ? el : page.locator('main');
    const b = scope.locator(selector(action)+':visible').first();
    if(touch) await b.tap();
    else await b.click();
  };
  const capture = async name=>{
    await page.screenshot({path:output+'/'+name+'.png',animations:'disabled'});
    if (process.env.PREVIEWS && ['desktop-title','desktop-maps','fellowship-wave-9','phone-title','vbs-wave-11'].includes(name)) {
      await page.screenshot({path:'screenshots/revamp-'+name+'.jpg',quality:90,animations:'disabled'});
    }
  };
  const go=async()=>{await page.goto(portable?offline:url);await page.locator('.home').waitFor({timeout:15000});};
  const text=async q=>(await page.locator(q).first().textContent()).trim();
  return {page,press,go,capture,text};
}

async function interact(touch,portable) {
  const {page,press,go,capture,text}=await pageFor(touch,portable);
  const device=touch?'phone':'desktop';
  await go();
  const imageRef = await page.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--art-crew'));
  assert.ok(imageRef.length>0 && imageRef.length<512,'keep image payloads out of live CSS updates');
  await capture(device+'-title');
  await press('settings');
  for (const name of ['music','damage','auto','motion','music','auto']) await press('toggle:'+name);
  await press('pace:1.5');
  await press('close');
  await press('crew');
  await press('guide:late');
  await press('guide:boss');
  assert.match(await text('.bio h3'),/Committee/);
  await capture(device+'-guide');
  await press('close');
  await press('maps');
  await capture(device+'-maps');
  await press('trophies');
  assert.equal(await page.locator('.badge.earned').count(),0);
  await capture(device+'-trophies');
  await press('close');
  assert.equal(await page.locator(selector('stage:parking')).getAttribute('aria-disabled'),'true');
  await press('mode:relaxed');
  await press('mode:classic');
  await press('stage:lobby');
  await press('start');
  assert.match(await text('#notice'),/attacker/);
  await press('spot:1');
  await press('pick:handout');
  assert.equal(await text('#spirit'),'150');
  await press('spot:1');
  await press('target');
  assert.match(await text('.target'),/Strong/);
  await press('upgrade:0');
  assert.equal(await text('#spirit'),'65');
  await press('sell');
  assert.equal(await text('#spirit'),'255');
  if(touch) {
    await press('pick:coffee');await press('spot:3');
  } else {
    await page.locator(selector('pick:coffee')).dragTo(page.locator(selector('spot:3')));
  }
  assert.equal(await text('#spirit'),'105');
  await press('pick:handout');await press('spot:1');
  assert.equal(await text('#spirit'),'0');
  if(!touch){
    await page.keyboard.press('s');
    assert.equal(await text('.speed'),'2×');
    await page.keyboard.press('Space');
  } else await press('start');
  await page.waitForTimeout(1470);
  await press('bell');
  assert.match(await text('#bell-sub'),/boost/);
  await press('start');
  assert.equal(await text('#start'),'Resume');
  await press('scout');
  assert.match(await text('#dialog-title'),/early birds/);
  await press('close');
  await press('pause');
  await press('settings');
  await press('pace:3');
  await press('close');
  await press('leave');
  await press('home');
  await page.reload();
  await page.locator(selector('resume')).waitFor();
  await capture(device+'-continue');
  await press('resume');
  assert.equal(await text('#start'),'Resume');
  assert.equal(await text('.speed'),'3×');
  await press('start');
  await page.locator('#wave-id').filter({hasText:'2'}).waitFor({timeout:14000});
  assert.equal(await text('#cookies'),'14');
  assert.equal(await text('#spirit'),'96');
  await press('spot:1');
  await press('sell');
  await press('close');
  await press('cancel');
  await press('pause');
  await press('restart');
  await press('retry');
  assert.equal(await text('#spirit'),'255');
  if(touch) {
    await page.setViewportSize({width:844,height:390});
    await press('pick:greeter');await press('spot:1');
    assert.equal(await text('#spirit'),'170');
    await capture('landscape');
  }
  await page.close();
  console.log('PASS',device,portable?'offline':'served','navigation, placement, upgrade, sell, bell, save, reload, resume, restart');
}

// Render 15 simulation steps per animation frame at the normal 3× setting.
// Everything else, including the wave scheduler and shop, remains unmodified.
async function installClock(page) {
  await page.addInitScript(()=>{
    const queue = [];
    let now = 1000;
    Object.defineProperty(performance,'now',{value:()=>now});
    window.requestAnimationFrame = callback=>queue.push(callback);
    window.qaAdvance = ticks=>{
      do {
        const n=Math.min(15,ticks);
        now += n*1000/90+0.000001;
        for (const callback of queue.splice(0)) callback(now);
        ticks -= n;
      } while(ticks>0);
    };
    window.qaClick = action=>{
      const scope = document.querySelector('dialog[open]') || document;
      const el = [...scope.querySelectorAll('[data-act="'+action+'"]')].find(node=>node.offsetWidth>0);
      if (!el) throw Error(action+' is not available. '+scope.innerText?.slice(0,300));
      el.click();
    };
  });
}

async function replay() {
  const {page,go,capture,text}=await pageFor(!!process.env.PHONE,!!process.env.PORTABLE);
  await installClock(page);
  await go();
  const press = action=>page.evaluate(a=>window.qaClick(a),action);
  await press('settings');
  await press('toggle:sound');
  await press('pace:3');
  await press('close');
  await press('maps');
  await press('mode:'+mode);
  const stages=process.env.FAIR_ONLY ? MAPS.slice(5) : process.env.CAMPAIGN_ONLY ? MAPS.slice(0,5) : MAPS;
  for (const [i,m] of stages.entries()) {
    const history=[];
    const seed=mode==='committee'&&m.id==='vbs'?7:2;
    const run=play({map:m.id,mode,seed,history});
    assert.equal(run.phase,'won',m.id+' test strategy must be viable');
    await press('stage:'+m.id);
    assert.equal(await text('.location h2'),m.name);
    let before=[];
    for(const [j,rec] of history.entries()) {
      const actions=[];
      for(const u of rec.team) {
        const prev=before.find(v=>v.pad===u.pad);
        if (!prev) actions.push('pick:'+u.kind,'spot:'+u.pad);
        const lvl=prev?.level || 1;
        if (u.level>lvl) {
          actions.push('spot:'+u.pad);
          for(let k=lvl;k<u.level;k++) actions.push('upgrade:'+(k===1?u.path:0));
          actions.push('cancel');
        }
      }
      before=rec.team;
      actions.push('start');
      const snap=j===3 || j===history.length-1;
      const firstHalf=Math.floor(rec.ticks*0.42);
      const advance=async(from,to,cmds)=>page.evaluate(({from,to,cmds,bells})=>{
        for(const command of cmds) window.qaClick(command);
        let elapsed=from;
        for(const tick of bells) {
          if(tick<=from||tick>to)continue;
          window.qaAdvance(tick-elapsed);
          window.qaClick('bell');
          elapsed=tick;
        }
        window.qaAdvance(to-elapsed);
      },{from,to,cmds,bells:rec.bells});
      if(snap) {
        await advance(0,firstHalf,actions);
        await capture(m.id+'-wave-'+(j+1));
        await advance(firstHalf,rec.ticks,[]);
      } else await advance(0,rec.ticks,actions);
      if(rec.perk){
        if(j===1 || j===4)await capture(m.id+'-perk');
        await press('perk:'+rec.perk);
      }
      const actual=await page.evaluate(()=>['cookies','spirit'].map(id=>Number(document.getElementById(id).textContent)));
      assert.deepEqual(actual,[rec.cookies,rec.spirit],m.id+' wave '+(j+1)+' should match the simulation');
      if(m.id==='ludicrous' && (j+1)%25===0) console.log('Wave',j+1,'cookies',actual[0]);
    }
    assert.ok(await page.locator('.victory').count(),m.id+' victory screen');
    await capture(m.id+'-won');
    if(!i) {
      await press('trophies');
      assert.ok(await page.locator('.badge.earned').count()>0);
      await press('close');
    }
    console.log('PASS',m.name,'through',run.wave,'waves ·',run.cookies,'cookies ·',run.stats.stopped,'guests stopped');
    if (i===4) assert.equal(await text('#dialog-title'),'Campaign complete!');
    if(i===stages.length-1)await press('maps');
  }
  await capture('all-clear');
  await page.reload();
  await page.locator('.home').waitFor({timeout:15000});
  await press('maps');
  await press('trophies');
  assert.ok(await page.locator('.badge.earned').count()>0,'trophies survive reload');
  await capture('earned');
  await page.close();
}

async function checkLoss() {
  const {page,go,capture,text}=await pageFor(false);
  await installClock(page);await go();
  await page.evaluate(()=>{
    for(const a of ['settings','pace:3','close','maps','stage:lobby','pick:greeter','spot:11','start'])window.qaClick(a);
    window.qaAdvance(1200);
    window.qaClick('start');
    window.qaAdvance(1500);
    window.qaClick('perk:recipe');
    window.qaClick('start');
    window.qaAdvance(1500);
  });
  assert.ok(await page.locator('.defeat').count());
  await capture('lost');
  await page.evaluate(()=>window.qaClick('rewind'));
  assert.equal(await text('#wave-id'),'3');
  assert.equal(await text('#start'),'Next wave');
  await page.evaluate(()=>{window.qaClick('start');window.qaAdvance(1500);});
  assert.equal(await page.locator('dialog [data-act=rewind]').count(),0);
  await page.evaluate(()=>window.qaClick('retry'));
  assert.equal(await text('#wave-id'),'1');
  await page.close();
  console.log('PASS defeat, one rewind, stage restart');
}

async function tactics() {
  const {page,go,capture,text}=await pageFor(true);
  await installClock(page);
  await go();
  const run = (...commands) => page.evaluate(orders=>{
    for (const a of orders) {
      if(typeof a==='string') window.qaClick(a);
      else window.qaAdvance(a);
    }
  },commands);
  await run('settings','toggle:sound','toggle:auto','pace:3','close','maps','stage:lobby');
  await page.keyboard.press('2');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');
  assert.equal(await text('#spirit'),'150');
  await page.keyboard.press('Space');
  await run(30,'start');
  assert.equal(await text('#start'),'Resume');
  const field=await page.locator('#board').boundingBox();
  await page.touchscreen.tap(field.x+field.width*101/1100,field.y+field.height*217/660);
  await page.locator('#boss[aria-pressed=true]').waitFor();
  assert.equal(await page.locator('#boss').getAttribute('aria-pressed'),'true');
  assert.match(await text('#boss'),/Late Arrival/);
  await capture('focus');
  await run('focus');
  assert.equal(await page.locator('#boss').isVisible(),false);
  await page.keyboard.press('f');
  await run('pause','leave','home','resume');
  assert.equal(await page.locator('#boss').getAttribute('aria-pressed'),'true');
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#boss').isVisible(),false);
  await run('start',90,'start');
  const spirit=await text('#spirit');
  await run(900);
  assert.equal(await text('#spirit'),spirit,'planning stops simulation time');
  await run('start',700);
  assert.equal(await text('#wave-id'),'2');
  assert.match(await text('#start'),/Next in/);
  await run('scout',900,'close');
  assert.match(await text('#start'),/Next in/,'scouting suspends auto-start');
  await run('pick:coffee','spot:3',900);
  assert.equal(await text('#start'),'Next wave','recruitment cancels auto-start');
  await run('start',1400);
  assert.match(await text('#dialog-title'),/Pick a perk/);
  await page.reload();
  await page.locator('.home').waitFor({timeout:15000});
  await run('resume');
  assert.match(await text('#dialog-title'),/Pick a perk/);
  await run('perk:jar',480);
  assert.equal(await text('#start'),'Plan','auto-start launches after five real seconds');
  await page.close();
  console.log('PASS keyboard placement, touch focus, tactical pause, auto-start, perk restore');
}

try {
  if(!process.env.REPLAY_ONLY) {
    await interact(false,true);
    await interact(true,false);
    await checkLoss();
    await tactics();
  }
  if(!process.env.SMOKE_ONLY) await replay();
  assert.deepEqual(errors,[]);
  console.log('PASS',engine,mode,'no console errors or external requests');
} catch(e) {
  const pages=browser.contexts().flatMap(ctx=>ctx.pages());
  for(const [i,p] of pages.entries()) {
    if(p.isClosed()) continue;
    await p.screenshot({path:output+'/failure-'+i+'.png',animations:'disabled'}).catch(()=>{});
    console.error((await p.locator('body').innerText()).slice(-700));
  }
  throw e;
} finally {
  server.close();
  server.closeAllConnections();
  await browser.close();
}
