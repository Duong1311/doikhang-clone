'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {CHARS,world,step}=require('../public/sim');
const blank=()=>({E:{}});
const VARIANTS=[['kinh','kinhRush'],['duong','duongRush'],['tuan','tuanRush'],['hiep','hiepRush'],['ninh','ninhRush']];
function arena(id='tuan',left=false,gap=70) {
  const w=world(CHARS.find(c=>c.id===id),CHARS[0]);
  w.f[0].x=left?500:430;w.f[1].x=left?500-gap:430+gap;w.f[0].face=left?-1:1;
  return w;
}
function tick(w,a={},b={}) {step(w,{E:{},...a},{E:{},...b});}
function until(w,fn,input={},other={},limit=80) {for(let i=0;i<limit&&!fn();i++)tick(w,input,other);assert.ok(fn(),'expected state was not reached');}

test('neutral U stays each custom fighter skill; S+U selects its branch in both facings',()=>{
  for(const [id,move] of VARIANTS) {
    const neutral=arena(id);tick(neutral,{s:1});assert.equal(neutral.f[0].mv,'sp',id);
    for(const left of [false,true]) {
      const w=arena(id,left);tick(w,{s:1,d:1});
      assert.equal(w.f[0].mv,move,id);assert.equal(w.f[0].energy,80,id);assert.equal(w.f[0].cd.sp,65,id);
    }
  }
  const ambiguous=arena();tick(ambiguous,{s:1,l:1,r:1});assert.equal(ambiguous.f[0].mv,'sp');
  for(const c of CHARS.filter(c=>!c.custom)) {const w=arena(c.id);tick(w,{s:1,d:1});assert.equal(w.f[0].mv,'sp',c.id);}
});

test('five U variants have distinct hit behavior using their existing combat rules',()=>{
  const cases=[
    ['kinh',0,70,f=>assert.ok(f.vx>0&&f.vx<3,'short poke uses a light push')],
    ['duong',-55,70,f=>assert.ok(f.fall&&f.vy<0,'high palm pops an airborne target')],
    ['tuan',0,70,f=>assert.ok(f.vx>6,'advancing kick sends the target away')],
    ['hiep',0,70,f=>assert.ok(f.fall&&f.vy<0,'low earth strike knocks down')],
    ['ninh',0,140,f=>assert.ok(f.vx<0,'frost hit pulls the target toward the attacker')],
  ];
  for(const [id,y,gap,check] of cases) {
    const w=arena(id,false,gap),a=w.f[0],d=w.f[1],x=a.x;
    d.y=y;d.vy=0;tick(w,{s:1,d:1});until(w,()=>a.did===1,{r:1});
    assert.ok(d.hp<d.c.hp,id);check(d);if(id==='kinh')assert.ok(a.x>x,'sword poke steps forward');
    if(id==='duong')assert.ok(a.x===x,'golden palm stays planted');
  }
  const guard=arena('hiep');tick(guard,{s:1,d:1},{r:1,d:1});until(guard,()=>guard.f[0].did===2,{}, {r:1,d:1});
  assert.ok(guard.f[1].hp<guard.f[1].c.hp,'crouch blocks the low strike with chip damage');
  const jump=arena('hiep');jump.f[1].y=-160;jump.f[1].vy=-4;tick(jump,{s:1,d:1});until(jump,()=>jump.f[0].t>=24);assert.equal(jump.f[1].hp,jump.f[1].c.hp,'jump clears the low earth strike');
});

test('all branches cancel from confirmed grounded normals only and cannot cancel themselves',()=>{
  for(const [id,move] of VARIANTS) {
    const hit=arena(id);tick(hit,{p:1});until(hit,()=>hit.f[0].did===1);tick(hit,{p:1});until(hit,()=>hit.f[0].mv==='p2');
    until(hit,()=>hit.f[0].did===1);tick(hit,{s:1,d:1});until(hit,()=>hit.f[0].mv===move);assert.equal(hit.f[0].energy,80,id);
    tick(hit,{s:1,u:1});for(let i=0;i<12;i++)tick(hit);assert.equal(hit.f[0].mv,move,id);
    const superMove=arena(id);superMove.f[0].rage=100;tick(superMove,{s:1,d:1});until(superMove,()=>superMove.f[0].did===1,{d:1});tick(superMove,{x:1});for(let i=0;i<12;i++)tick(superMove);assert.equal(superMove.f[0].mv,move,id);

    const blocked=arena(id);tick(blocked,{p:1},{d:1});until(blocked,()=>blocked.f[0].did===2,{}, {d:1});
    tick(blocked,{s:1,d:1},{d:1});for(let i=0;i<12;i++)tick(blocked,{}, {d:1});
    assert.notEqual(blocked.f[0].mv,move,id);assert.equal(blocked.f[0].energy,100,id);

    const miss=arena(id);miss.f[1].x=850;tick(miss,{p:1});until(miss,()=>miss.f[0].t>=5);tick(miss,{s:1,d:1});
    assert.equal(miss.f[0].mv,'p1',id);assert.equal(miss.f[0].energy,100,id);
  }
});

test('all branches share the existing U resource and cannot start in air or without readiness',()=>{
  for(const [id,move] of VARIANTS) {
    const w=arena(id);tick(w,{s:1,d:1});assert.equal(w.f[0].mv,move,id);assert.equal(w.f[0].energy,80,id);assert.equal(w.f[0].cd.sp,65,id);
    const poor=arena(id);poor.f[0].energy=10;tick(poor,{s:1,d:1});assert.equal(poor.f[0].mv,null,id);
    const cooldown=arena(id);cooldown.f[0].cd.sp=20;tick(cooldown,{s:1,d:1});assert.equal(cooldown.f[0].mv,null,id);
    const air=arena(id);air.f[0].y=-50;air.f[0].vy=0;tick(air,{s:1,d:1});assert.notEqual(air.f[0].mv,move,id);
  }
});
