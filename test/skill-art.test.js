'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {teleportVfx,spiritBeam,combatZoom,skillFrame,skillVfx,projectileVfx,impactVfx}=require('../public/skill-art');
const {CHARS,world}=require('../public/sim');

test('new sprite phases stay inside the sixteen cells and follow active skill timings',()=>{
  for(const c of CHARS.filter(c=>c.custom)) {
    const f=world(c,CHARS[0]).f[0], seen=new Set();
    for(const mv of ['sp','skill','ult','evade','blink','jk',null]) {
      f.mv=mv;f.inp.g=!mv;
      for(let t=0;t<120;t++) {f.t=t;const cell=skillFrame(f,t);assert.ok(Number.isInteger(cell)&&cell>=0&&cell<16);seen.add(cell);}
    }
    assert.equal(seen.size,16,c.name);
    f.stun=3;assert.equal(skillFrame(f,20),null);
    f.stun=0;f.hp=0;assert.equal(skillFrame(f,20),null);
  }
  const gold=world(CHARS[14],CHARS[0]).f[0];gold.mv='sp';gold.t=15;assert.equal(skillFrame(gold),1);gold.t=16;assert.equal(skillFrame(gold),2);
  assert.equal(skillFrame(world(CHARS[0],CHARS[1]).f[0]),null);
});

test('skill and projectile effects use valid canvas geometry and never mutate simulation state',()=>{
  let depth=0,calls=0;
  const context=new Proxy({}, {get:(_,key)=> (...args)=>{
    if(key==='save')depth++;if(key==='restore')depth--;
    assert.ok(depth>=0);
    for(const arg of args)if(typeof arg==='number')assert.ok(Number.isFinite(arg),key);
    calls++;
  },set:()=>true});
  for(const c of CHARS.filter(c=>c.custom)) {
    const f=world(c,CHARS[0]).f[0];
    for(const mv of ['sp','skill','ult','evade',null])for(const reduced of [false,true])for(let t=0;t<110;t+=7) {
      f.mv=mv;f.t=t;f.inp.g=!mv;f.face=t%2?1:-1;
      const before=JSON.stringify(f);
      skillVfx(context,f,400,300,t,reduced);
      for(const vy of [0,9])projectileVfx(context,{k:'orb',o:f,r:15,vx:0,vy,color:'#fff'},400,230,t,reduced);
      for(const effect of ['sword','palm','crescent','wave','seal','lotus']) assert.equal(projectileVfx(context,{k:'orb',effect,o:f,r:25,vx:f.face*8,vy:0,color:'#fff'},400,230,t,reduced),true);
      impactVfx(context,{id:c.id,t:t%20,life:22,big:1},400,230);
      spiritBeam(context,f,400,230,t,reduced);
      const portalState={...f,mv:'blink',blinkFrom:{x:100,y:0}};teleportVfx(context,portalState,0,300,reduced);
      assert.equal(JSON.stringify(f),before);assert.equal(depth,0);
    }
  }
  assert.ok(calls>1000);
});

test('long-range camera keeps both fighters visible on desktop and narrow phones',()=>{
  const w=world(CHARS[13],CHARS[14]);w.f[0].x=36;w.f[1].x=964;
  for(const width of [320,350,390,640,800]) {
    const zoom=combatZoom(w,width);assert.ok(zoom>0&&zoom<=1);
    assert.ok((928+120)*zoom<=width-72+.001);
  }
  w.f[1].x=100;assert.equal(combatZoom(w,800),1);
});
