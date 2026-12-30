'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {CHARS,world,step}=require('../public/sim');
const input=()=>({E:{}});
function cast(id,move='sp',block=false) {
  const w=world(CHARS.find(c=>c.id===id),CHARS[0],350);
  w.f[0].x=100;w.f[1].x=850;w.f[0].mv=move;w.f[0].t=0;
  const effects=new Set();
  for(let frame=0;frame<210;frame++) {step(w,input(),{E:{},...(block?{r:1}:{})});for(const p of w.pr)if(p.effect)effects.add(p.effect);}
  return {w,effects:[...effects]};
}
test('all five spirit projectiles cause actual damage at 750 units on a mobile-sized arena',()=>{
  for(const id of ['kinh','duong','tuan','hiep','ninh']) {
    const run=cast(id);assert.ok(run.w.f[1].hp<100,id);assert.ok(run.w.f[1].hp>0,id);
    assert.ok(run.w.f[1].x-run.w.f[0].x>650,'arena must not drag distant fighters together');
    assert.equal(JSON.stringify(run.w),JSON.stringify(cast(id).w),'deterministic projectiles');
    assert.ok(cast(id,'sp',true).w.f[1].hp>run.w.f[1].hp,'guard must reduce damage');
  }
  assert.deepEqual(cast('tuan').effects,['crescent']);assert.deepEqual(cast('hiep').effects,['palm']);
});
test('ranged ultimates and sword formation survive serialization and expire normally',()=>{
  for(const id of ['kinh','tuan','hiep','ninh'])assert.ok(cast(id,'ult').w.f[1].hp<100,id);
  const w=world(CHARS[17],CHARS[0]);w.f[0].mv='skill';w.f[0].x=100;w.f[1].x=900;
  for(let i=0;i<20;i++)step(w,input(),input());
  assert.equal(w.pr[0].effect,'lotus');assert.equal(w.pr[0].life<=180,true);
  const copy=structuredClone(w);assert.equal(copy.pr[0].o,copy.f[0]);
  for(let i=0;i<210;i++)step(copy,input(),input());assert.equal(copy.pr.length,0);
});
test('ordinary qi dissipates in a clash; ultimate qi cannot be cancelled by ordinary shots',()=>{
  const make=(ultimate)=>{const w=world(CHARS[13],CHARS[15]);w.f[0].x=100;w.f[1].x=900;w.pr=[0,1].map(i=>({k:'orb',effect:'sword',o:w.f[i],x:500,y:-70,vx:0,vy:0,g:0,r:20,life:30,ultimate:i===0&&ultimate,m:{dmg:3,stun:10,kb:2}}));return w;};
  const normal=make(false);step(normal,input(),input());assert.equal(normal.pr.length,0);
  const ult=make(true);step(ult,input(),input());assert.equal(ult.pr.length,2);
});
