import test from 'node:test';
import assert from 'node:assert/strict';
import { MAPS, maps, pointAt, WIDTH, HEIGHT } from '../src/maps.js';
import { CREW, GUESTS, MODES, PERKS, attributes, guests, price } from '../src/roster.js';
import { WAVES } from '../src/waves.js';
import { atPad, beginWave, createGame, cycleTarget, focusGuest, formation, guestStats, maxLevel, perkChoices,
  recruit, refund, rewindWave, ringBell, sell, stars, step, takePerk, upgrade, waveFor } from '../src/engine.js';
import { checkpoint, readProfile, writeProfile, unlocked, validSave } from '../src/profile.js';
import { play } from './player.js';
import { TROPHIES } from '../src/trophies.js';
import { remainingByKind, inspector } from '../src/battle-ui.js';

function tick(s,n) { for (let i=0;i<n;i++) step(s); }
function clear(s) {
  for (let i=0; i<3600 && s.phase==='live'; i++) step(s);
  assert.notEqual(s.phase,'live','Wave timed out');
}
function wallet(map) {
  const s=createGame(map);
  s.spirit=50000;
  return s;
}

test('every route, turn, occupied pad and wave stays on the playable field', () => {
  assert.deepEqual(Object.values(WAVES).map(a=>a.length),[7,8,9,10,11,100]);
  for (const m of MAPS) {
    const samples = [];
    for (const path of m.paths) {
      assert.ok(path.length>1200);
      assert.deepEqual(path.dots.at(-1).x,m.paths[0].dots.at(-1).x);
      assert.deepEqual(path.dots.at(-1).y,m.paths[0].dots.at(-1).y);
      for (let d=0;d<path.length;d+=4) {
        const p = pointAt(path,d);
        assert.ok(p.x>=0 && p.y>=140 && p.x<WIDTH && p.y<HEIGHT);
        samples.push(p);
      }
    }
    for (const a of m.pads) {
      const nearest=Math.min(...samples.map(b=>Math.hypot(a.x-b.x,a.y-b.y)));
      assert.ok(nearest>62 && nearest<132, m.id+' pad '+a.id+' must be usable by melee');
      assert.ok(a.x>44 && a.x<WIDTH-44 && a.y>145 && a.y<=HEIGHT-36);
      for (const b of m.pads) if (a!==b) assert.ok(Math.hypot(a.x-b.x,a.y-b.y)>80);
    }
    const waves=WAVES[m.id];
    assert.ok(waves.at(-1).counts.boss>0);
    for (const w of waves) {
      assert.ok(w.hp>0 && w.speed>0 && w.queue.length>0);
      for (const [i, e] of w.queue.entries()) {
        assert.ok(guests[e.kind] && m.paths[e.lane],m.id+' '+w.name);
        if (i) assert.ok(e.at>=w.queue[i-1].at);
      }
    }
  }
});

test('recruitment validates funds, open slots, capacity, active status and duplicates',()=>{
  const s=createGame();
  assert.equal(recruit(s,'fake',1),false);
  assert.equal(recruit(s,'pk',2),false);
  assert.equal(recruit(s,'greeter',100),false);
  assert.equal(recruit(s,'greeter',-1),false);
  assert.equal(recruit(s,'greeter',1),true);
  assert.equal(recruit(s,'coffee',1),false);
  assert.equal(s.spirit,170);
  s.spirit=5000;
  assert.ok(recruit(s,'greeter',2) && recruit(s,'greeter',3));
  assert.equal(recruit(s,'greeter',4),false);
  assert.ok(recruit(s,'organizer',4));
  assert.equal(recruit(s,'organizer',5),false);
  s.phase='lost';
  assert.equal(recruit(s,'pk',6),false);
  assert.equal(sell(s,2),false);
  assert.equal(upgrade(s,1),false);
  assert.equal(beginWave(s),false);
});

test('both specialties and the final upgrade have real effects on each volunteer',()=>{
  for(const c of CREW) {
    const paths = [attributes(c.id,2,0),attributes(c.id,2,1)];
    assert.notDeepEqual(...paths);
    for(const path of [0,1]) {
      const s=wallet();
      recruit(s,c.id,2);
      const before=formation(s);
      assert.ok(upgrade(s,2,path));
      assert.notEqual(formation(s),before);
      assert.equal(atPad(s,2).path,path);
      assert.ok(upgrade(s,2));
      assert.equal(atPad(s,2).path,path);
      assert.equal(upgrade(s,2),false);
      assert.equal(atPad(s,2).spent,price(c.id)+price(c.id,2)+price(c.id,3));
      assert.notDeepEqual(attributes(c.id,3,path),paths[path]);
      assert.ok(sell(s,2));
      assert.equal(s.spirit,50000);
    }
  }
});

test('no free planning income or mid-wave resale arbitrage',()=>{
  const s=createGame();
  recruit(s,'organizer',1);
  assert.equal(beginWave(s),false);
  tick(s,18000);
  assert.equal(s.spirit,120);
  recruit(s,'handout',3);
  assert.ok(beginWave(s));
  assert.equal(beginWave(s),false);
  assert.equal(refund(s.team[1]),73);
  clear(s);
  assert.equal(s.team[0].paid,35);
  assert.equal(s.lastBonus,95);
  const cash=s.spirit;
  tick(s,18000);
  assert.equal(s.spirit,cash);
  assert.ok(beginWave(s));
  assert.ok(recruit(s,'greeter',2));
  assert.equal(refund(atPad(s,2)),59);
  const paid = wallet();
  recruit(paid,'hypeman',2);
  beginWave(paid);
  recruit(paid,'organizer',1);
  clear(paid);
  assert.equal(atPad(paid,1).paid,0);
});

test('support auras respect position, use the strongest of each type and disappear on sale',()=>{
  const s=wallet();
  recruit(s,'handout',1);
  const before=formation(s).attackers[0];
  recruit(s,'soundbooth',2);
  const faster=formation(s).attackers[0];
  assert.ok(faster.cooldown<before.cooldown);
  recruit(s,'soundbooth',8);
  assert.equal(formation(s).attackers[0].cooldown,faster.cooldown);
  recruit(s,'snackrunner',6);
  assert.ok(formation(s).attackers[0].power>before.power);
  upgrade(s,2,1);
  assert.ok(formation(s).attackers[0].range>before.range);
  for(const pad of [2,8,6])sell(s,pad);
  assert.equal(formation(s).attackers[0].cooldown,before.cooldown);
  assert.equal(formation(s).attackers[0].range,before.range);
});

test('bell can’t be wasted on an empty field, freezes movement, and resets between waves',()=>{
  const s=createGame();
  recruit(s,'handout',1);
  assert.equal(ringBell(s),false);
  beginWave(s);
  assert.equal(ringBell(s),false);
  step(s);
  const x=s.guests[0].x;
  assert.ok(ringBell(s));
  assert.equal(ringBell(s),false);
  tick(s,51);
  assert.equal(x,s.guests[0].x);
  tick(s,6);
  assert.ok(x<s.guests[0].x);
  clear(s);
  assert.equal(s.bells,1);
  assert.equal(s.rally,0);
  assert.equal(s.freeze,0);
  assert.equal(s.stats.bells,1);
});

test('picks are offered once, have a real effect and cannot be bought twice',()=>{
  const s=createGame();
  recruit(s,'handout',1);
  recruit(s,'coffee',3);
  for(let w=0;w<2;w++){beginWave(s);clear(s);}
  assert.equal(s.phase,'pick');
  assert.equal(beginWave(s),false);
  const before=formation(s).attackers[0].power;
  assert.equal(takePerk(s,'chorus'),false);
  assert.ok(takePerk(s,'recipe'));
  assert.equal(takePerk(s,'recipe'),false);
  assert.ok(formation(s).attackers[0].power>before);
  for (let i=0;i<40;i++) {
    s.phase='pick';
    const choices=perkChoices(s);
    assert.equal(new Set(choices).size,3);
    assert.ok(choices.every(c=>PERKS[c]));
    assert.ok(takePerk(s,choices[i%3]));
  }
  assert.ok(s.bells<=2);
  assert.ok(s.cookies<=s.maxCookies);
});

test('two lanes really spawn, and target priority cycles without affecting auras',()=>{
  const s=wallet('sanctuary');
  recruit(s,'handout',6);
  recruit(s,'talker',8);
  beginWave(s);
  tick(s,38);
  assert.deepEqual(s.guests.map(e=>e.lane),[0,1]);
  assert.notEqual(s.guests[0].y,s.guests[1].y);
  for (const target of ['Strong','Fast','Last','First']) {
    assert.ok(cycleTarget(s,6));
    assert.equal(atPad(s,6).target,target);
  }
  assert.equal(cycleTarget(s,8),false);
});

test('final boss leak is defeat only, even on the last tick, with no extra bounty or clear',()=>{
  const s=createGame('lobby');
  s.wave=WAVES.lobby.length-1;
  recruit(s,'greeter',6);
  beginWave(s);
  tick(s,91);
  const boss=s.guests.find(e=>e.kind==='boss');
  assert.equal(boss.bite,s.maxCookies);
  s.cursor=waveFor(s).queue.length;
  boss.distance=maps.lobby.paths[0].length-.1;
  s.guests=[boss];
  const cash=s.spirit;
  tick(s,10);
  assert.equal(s.phase,'lost');
  assert.equal(stars(s),0);
  assert.equal(s.wave,6);
  assert.equal(s.spirit,cash);
  assert.equal(s.cookies,0);
});

test('survival applies both scaling factors to actual spawns and ends on wave 100',()=>{
  const s=createGame('ludicrous');
  const early=guestStats(s,'late');
  s.wave=99;
  recruit(s,'pk',11);
  beginWave(s);
  step(s);
  const e=s.guests[0];
  assert.equal(e.hp,guestStats(s,e.kind).maxHp);
  assert.ok(e.speed>1.4*guests[e.kind].speed);
  assert.ok(guestStats(s,'late').maxHp>early.maxHp*100);
  assert.ok(WAVES.ludicrous.at(-1).counts.boss>=2);
  assert.ok(maxLevel(s,'pk')>3);
});

test('a reload during projectile flight resumes an identical simulation',()=>{
  const s=createGame('lobby');
  recruit(s,'coffee',0);
  recruit(s,'handout',1);
  beginWave(s);
  for(let i=0;i<450&&!s.shots.length;i++) step(s);
  assert.ok(s.shots.length);
  const restored=JSON.parse(JSON.stringify(s));
  assert.ok(validSave(restored));
  clear(restored);
  clear(s);
  assert.deepEqual(JSON.parse(JSON.stringify(s)),restored);
});

test('wins, stars and unlocks persist across stages, difficulties and retries',()=>{
  let value = '';
  const storage={getItem:()=>value, setItem:(_,v)=>{value=v;}};
  const profile=readProfile(storage);
  assert.ok(!unlocked(profile,maps.parking));
  const s=play({map:'fellowship',seed:2});
  assert.equal(s.phase,'won');
  checkpoint(profile,s);
  checkpoint(profile,createGame('parking','committee'));
  assert.ok(writeProfile(profile,storage));
  const read=readProfile(storage);
  assert.ok(unlocked(read,maps.parking));
  assert.ok(!unlocked(read,maps.vbs));
  assert.equal(read.latest,'parking-committee');
  assert.equal(read.scores['fellowship-classic'].stars,3);
  s.phase='lost';
  checkpoint(read,s);
  assert.equal(read.scores['fellowship-classic'].stars,3);
  const bad = JSON.parse(value);
  bad.saves['parking-committee'].team=[{kind:'bad'}];
  value=JSON.stringify(bad);
  assert.equal(readProfile(storage).latest,null);
  assert.equal(readProfile(storage).scores['fellowship-classic'].stars,3);
  assert.equal(writeProfile(profile,{ setItem(){ throw new Error('blocked'); } }),false);
});

test('healing restores the plate but never earns a flawless badge',()=>{
  const s=createGame();
  s.phase='won';
  assert.equal(stars(s),3);
  s.stats.leaks=1;
  assert.equal(stars(s),2);
  s.cookies=3;
  assert.equal(stars(s),1);
});

test('every campaign difficulty has a reproducible winning run on every stage',()=>{
  for(const m of MAPS.slice(0,5)) for(const mode of Object.keys(MODES)){
    const seeds=m.id==='vbs' && mode==='committee'?[3,7]:[2,3,4];
    const won=seeds.some(seed=>play({map:m.id,mode,seed}).phase==='won');
    assert.ok(won,mode+' '+m.id);
  }
  assert.ok(GUESTS.length===8 && CREW.length===10);
});

test('a fair can be finished with ordinary inputs, even on Committee',()=>{
  for(const mode of Object.keys(MODES)){
    const s=play({map:'ludicrous',build:'mixed',mode,seed:2});
    assert.equal(s.phase,'won',mode+' wave '+s.wave);
    assert.equal(s.wave,100);
    assert.equal(s.perks.length,19);
  }
});

test('bad placement can lose and each difficulty rewards effective spending',()=>{
  const weak = play({map:'lobby',mode:'classic',planner:s=>{if(!s.team.length)recruit(s,'greeter',11);},bell:false});
  assert.equal(weak.phase,'lost');
  assert.equal(weak.cookies,0);
  assert.ok(weak.wave<7);
  for(const mode of Object.keys(MODES)){
    const s=play({map:'lobby',mode,build:'ranged',seed:2});
    assert.equal(s.phase,'won');
  }
});

test('a second chance restores purchases, funds and wave state without duplicate loot',()=>{
  const s = createGame();
  s.cookies=1;
  recruit(s,'greeter',11);
  const before = structuredClone(s);
  beginWave(s);
  recruit(s,'handout',9);
  sell(s,9);
  clear(s);
  assert.equal(s.phase,'lost');
  const second=rewindWave(s);
  assert.deepEqual(second, {...before,canRetry:false});
  assert.equal(rewindWave(s),null);
  beginWave(second);
  clear(second);
  assert.equal(second.phase,'lost');
  assert.equal(rewindWave(second),null);
});

test('the fair recharges exactly one second chance after each tenth wave',()=>{
  const s=wallet('ludicrous');
  s.wave=8;
  s.canRetry=false;
  for(const id of [1,5,7]){
    recruit(s,'pk',id);
    for(let i=1;i<16;i++)upgrade(s,id);
  }
  beginWave(s);
  clear(s);
  assert.equal(s.canRetry,false);
  beginWave(s);
  clear(s);
  assert.equal(s.canRetry,true);
  assert.equal(s.wave,10);
  assert.equal(s.rewind,null);
});

test('the manual mark redirects the next volley only when in range and clears on departure',()=>{
  const s=createGame();
  recruit(s,'handout',0);
  assert.equal(focusGuest(s,1),false);
  beginWave(s);
  s.team[0].cooldown=2; // Let both guests enter before the first bulletin.
  tick(s,39);
  const [first,second]=s.guests;
  assert.ok(first && second);
  assert.equal(focusGuest(s,999),false);
  assert.ok(focusGuest(s,second.id));
  s.team[0].cooldown=0;
  let aimed;
  step(s,(kind,a,b)=>{if(kind==='attack') aimed=b.id;});
  assert.equal(aimed,second.id);
  assert.equal(s.team[0].target,'First');
  const loaded = JSON.parse(JSON.stringify(s));
  assert.equal(loaded.focusId,second.id);
  assert.ok(validSave(loaded));
  assert.ok(focusGuest(s,second.id));
  assert.equal(s.focusId,null);
  assert.ok(focusGuest(s,second.id));
  second.distance=maps.lobby.paths[0].length-100;
  s.team[0].cooldown=0;
  step(s,(kind,a,b)=>{if(kind==='attack') aimed=b.id;});
  assert.equal(aimed,first.id);
  clear(s);
  assert.equal(s.focusId,null);
});

test('Relaxed can withstand one final boss but normal play must stop him',()=>{
  for (const m of MAPS) for(const mode of Object.keys(MODES)) {
    const s=createGame(m.id,mode);
    s.wave=WAVES[m.id].length-1;
    assert.equal(guestStats(s,'boss').bite, mode==='relaxed'?Math.ceil(s.maxCookies/2):s.maxCookies);
  }
});

test('all plan and perk checkpoints, including nested wave retries, can reload',()=>{
  for(const map of MAPS) {
    const s=play({map:map.id,mode:'classic',seed:2,report:state=>{
      if(state.phase==='won')return;
      const clone=JSON.parse(JSON.stringify(state));
      assert.equal(validSave(clone),true,map.name+' wave '+state.wave);
      if(clone.phase==='pick')takePerk(clone,perkChoices(clone)[0]);
      assert.ok(beginWave(clone));
      tick(clone,3);
      assert.equal(validSave(JSON.parse(JSON.stringify(clone))),true,map.name+' live wave '+state.wave);
    }});
    assert.equal(s.phase,'won',map.name);
  }
});


test('descriptions and support counts change when neighbors and specialties change',()=>{
  const s=wallet();
  recruit(s,'coffee',1);
  recruit(s,'soundbooth',2);
  const coffee=atPad(s,1), sound=atPad(s,2);
  assert.match(inspector(s,coffee),/Slows by 20%/);
  assert.match(inspector(s,sound),/1 attacker in range/);
  upgrade(s,1,1);
  assert.match(inspector(s,coffee),/Slows by 40%/);
  assert.doesNotMatch(inspector(s,coffee),/Slows by 20%/);
  sell(s,1);
  assert.match(inspector(s,sound),/0 attackers in range/);
});

test('book guards absorb exactly two hits, then health and credit change',()=>{
  const s=createGame();
  s.wave=3;
  recruit(s,'hypeman',0);
  beginWave(s);
  let blocks=0;
  for(let i=0;i<100;i++) {
    step(s,(event,g)=>{if(event==='block' && g.kind==='asker')blocks++;});
    if (s.guests[0].hp < s.guests[0].maxHp) break;
    assert.equal(s.team[0].damage,0);
  }
  assert.equal(blocks,2);
  assert.equal(s.guests[0].guard,0);
  assert.equal(s.team[0].damage,13);
});

test('Double Dippers and Aunt Marge spawn children with accurate remaining counts',()=>{
  for(const [kind,map,wave,children] of [['twins','fellowship',1,2],['aunt','lobby',4,3]]) {
    const s=wallet(map);
    s.wave=wave;
    for (let pad=0;pad<3;pad++) {
      recruit(s,'handout',pad);
      upgrade(s,pad);upgrade(s,pad);
    }
    beginWave(s);
    const initial=waveFor(s).counts.vbs;
    let triggered = false;
    for(let i=0;i<1000 && !triggered;i++) {
      step(s,(event,g)=>{
        if(g?.kind===kind && event===(kind==='aunt'?'enrage':'stop')) triggered=true;
      });
    }
    assert.ok(triggered,kind);
    const counts=remainingByKind(s);
    assert.equal(counts.vbs,initial+children);
    assert.equal(Object.values(counts).reduce((a,b)=>a+b,0),waveFor(s).queue.length-s.cursor+s.guests.length);
    assert.equal(new Set(s.guests.map(g=>g.id)).size,s.guests.length);
  }
});

test('four volunteers and a full roster can each win and earn distinct permanent trophies',()=>{
  const profile=readProfile();
  const small=play({build:['handout','coffee','hypeman','greeter'],seed:1});
  const full=play({build:['handout','hypeman','coffee','talker','snackrunner','soundbooth','pk','greeter','usher','organizer'],map:'vbs',seed:1});
  assert.equal(small.phase,'won');
  assert.equal(full.phase,'won');
  assert.ok(checkpoint(profile,small).includes('small'));
  assert.ok(checkpoint(profile,full).includes('full'));
  assert.deepEqual(checkpoint(profile,full),[]);
  const restored=readProfile({getItem:()=>JSON.stringify(profile)});
  assert.deepEqual(new Set(restored.trophies),new Set(profile.trophies));
  assert.ok(restored.trophies.every(k=>TROPHIES[k]));
  assert.equal(restored.scores['vbs-classic'].chain,full.stats.bestChain);
});

test('campaign trophies support out-of-order clears and require one difficulty for the golden plate',()=>{
  const profile=readProfile();
  for(const m of [...MAPS.slice(1,5)].reverse()) {
    const won=play({map:m.id,mode:'classic',seed:2});
    assert.ok(!checkpoint(profile,won).includes('tour'));
  }
  const relaxed=play({map:'lobby',mode:'relaxed',seed:2});
  assert.ok(checkpoint(profile,relaxed).includes('tour'));
  assert.ok(!profile.trophies.includes('sweep'));
  const won=play({map:'lobby',mode:'classic',seed:2});
  assert.ok(checkpoint(profile,won).includes('sweep'));
});

test('storage errors and malformed slots are isolated from other saved runs',()=>{
  assert.equal(readProfile({getItem(){throw Error('Private window');}}).latest,null);
  assert.equal(readProfile({getItem:()=>'{'}).latest,null);
  const profile=readProfile();
  const good=createGame('sanctuary');
  const bad=createGame('lobby');
  recruit(good,'coffee',3);
  recruit(bad,'coffee',0);
  checkpoint(profile,good);
  checkpoint(profile,bad);
  bad.team.push({...bad.team[0]});
  profile.trophies=['unknown','first','first'];
  const saved=readProfile({getItem:()=>JSON.stringify(profile)});
  assert.equal(saved.latest,'sanctuary-classic');
  assert.equal(saved.saves['lobby-classic'],undefined);
  assert.equal(saved.saves['sanctuary-classic'].team.length,1);
  assert.deepEqual(saved.trophies,['first']);
});
