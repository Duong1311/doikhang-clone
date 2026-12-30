'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {CHARS,world,step,pose}=require('../public/sim');
const {enc,dec}=require('../public/mang');
const blank=()=>({E:{}});
function arena(id='tuan') {const w=world(CHARS.find(c=>c.id===id),CHARS[0]);w.f[0].x=430;w.f[1].x=500;return w;}
function tick(w,input={},other={}) {step(w,{E:{},...input},{E:{},...other});}
function advance(w,n) {for(let i=0;i<n;i++)tick(w);}

test('extended input codec preserves held and edge keys without predicting edges',()=>{
  for(const key of 'lrudpkxscvgt') {
    assert.deepEqual(dec(enc({[key]:1,E:{[key]:1}})),{[key]:1,E:{[key]:1}});
  }
  assert.equal(enc(Object.fromEntries([...'lrudpkxscvgt'].map(k=>[k,1]))),4095);
  const code=['sim.js','mang.js'].map(file=>require('node:fs').readFileSync(require('node:path').join(__dirname,'../public',file),'utf8')).join('\n');
  const game=require('node:vm').runInNewContext(code+';rollback(world(CHARS[15],CHARS[0]),0)',{structuredClone});
  game.receive({f:0,i:[enc({c:1,E:{c:1}})],a:0});
  for(let i=0;i<6;i++)game.advance(blank());
  assert.equal(game.w.f[1].cd.skill>0,true);
  assert.ok(game.w.f[1].energy>60,'predicted held input must not repeatedly spend energy');
});

test('skill buttons spend energy once, respect cooldown and cannot cast with insufficient energy',()=>{
  const w=arena();tick(w,{s:1});assert.equal(w.f[0].mv,'sp');assert.equal(w.f[0].cd.sp,65);assert.equal(w.f[0].energy,80);
  advance(w,45);tick(w,{s:1});assert.notEqual(w.f[0].mv,'sp');
  const empty=arena();empty.f[0].energy=0;tick(empty,{c:1});assert.equal(empty.f[0].mv,null);assert.equal(empty.f[0].cd.skill,0);
  const charged=arena();charged.f[0].energy=10;for(let i=0;i<60;i++)tick(charged,{g:1});assert.ok(charged.f[0].energy>65);assert.equal(charged.f[0].x,430);
});

test('holding jump does not auto double-jump; a second press jumps and a third cannot',()=>{
  const w=arena();tick(w,{u:1});assert.equal(w.f[0].jumps,1);
  for(let i=0;i<4;i++)tick(w,{u:1});assert.equal(w.f[0].jumps,1);
  tick(w);tick(w,{u:1});assert.equal(w.f[0].jumps,2);assert.ok(w.f[0].vy<-8);
  tick(w);const vy=w.f[0].vy;tick(w,{u:1});assert.equal(w.f[0].jumps,2);assert.ok(w.f[0].vy>vy);
});

test('escape works during hitstop and with queued attacks, but needs energy and cooldown',()=>{
  const w=arena();w.stop=2;w.f[0].stun=25;w.f[0].q=[{k:'p',n:14}];
  tick(w,{v:1});tick(w);tick(w);assert.equal(w.f[0].mv,'evade');assert.equal(w.f[0].stun,0);assert.ok(w.f[0].energy<61);assert.equal(w.f[0].cd.evade,150);
  const poor=arena();poor.f[0].stun=20;poor.f[0].energy=30;tick(poor,{v:1});assert.ok(poor.f[0].stun>0);assert.notEqual(poor.f[0].mv,'evade');
  advance(w,20);tick(w,{v:1});assert.notEqual(w.f[0].mv,'evade');
});

test('confirmed launcher can chase upward; missed launcher cannot, and air punch chains to kick',()=>{
  const w=arena();tick(w,{d:1,p:1});
  let guard=0;while(w.f[0].did!==1&&guard++<40)tick(w);assert.equal(w.f[0].did,1);
  tick(w,{u:1});while(w.stop>0)tick(w,{u:1});tick(w,{u:1});
  assert.equal(w.f[0].mv,'jp');assert.ok(w.f[0].y<0);assert.ok(w.f[0].energy<92);
  const air=arena();air.f[0].y=-45;air.f[0].mv='jp';air.f[0].t=5;air.f[0].did=1;tick(air,{k:1});assert.equal(air.f[0].mv,'jk');
  const miss=arena();miss.f[1].x=800;tick(miss,{d:1,p:1});advance(miss,8);tick(miss,{u:1});assert.notEqual(miss.f[0].mv,'jp');
});

test('all fighters support skill I with valid poses; five new skills have distinct behavior',()=>{
  const signatures=[];
  for(const c of CHARS) {
    const w=arena(c.id);tick(w,{c:1});assert.equal(w.f[0].energy,65);assert.equal(w.f[0].cd.skill,160);
    const trace=[];
    for(let i=0;i<100;i++) {tick(w);assert.ok(typeof pose(w,w.f[0])==='string');if(i%5===0)trace.push([w.f[0].x,w.f[0].y,w.f[1].hp,w.pr.length]);}
    assert.notEqual(w.f[0].mv,'skill');if(c.custom)signatures.push(JSON.stringify(trace));
  }
  assert.equal(new Set(signatures).size,5);
});
