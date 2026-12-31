const {test}=require('node:test');
const assert=require('node:assert/strict');
const {world,CHARS,step,pose}=require('../public/sim');
const arena=()=>world(CHARS.find(c=>c.id==='yasuo'),CHARS[0]);
function run(w,n,input={}) { step(w,input,{}); for(let i=1;i<n;i++)step(w,{},{}); }
test('sheathe immediately after a single attack, interrupt without delay',()=>{
  const w=arena(),a=w.f[0];
  run(w,1,{p:1});
  while(a.mv) run(w,1);
  assert.equal(pose(w,a),'lower');
  run(w,8); assert.equal(pose(w,a),'insert');
  const copy=structuredClone(w);
  run(copy,8);assert.equal(pose(copy,copy.f[0]),'idle');
  run(w,1,{p:1}); assert.equal(a.mv,'p1');
});
test('two thrusts charge tornado and airborne ultimate',()=>{
  const w=arena(),[a,b]=w.f;
  for(let i=1;i<=2;i++){
    b.x=a.x+95;run(w,78,{s:1});assert.equal(a.stacks,i);
  }
  b.x=a.x+350;run(w,40,{s:1});assert.ok(b.fall);assert.equal(a.stacks,0);
  a.rage=100; const hp=b.hp;run(w,130,{x:1});assert.equal(a.rage,0);assert.equal(hp-b.hp,30);
});
test('wall stops hostile projectiles',()=>{
  const w=arena(),[a,b]=w.f;
  run(w,10,{s:1,d:1});assert.ok(a.wall);
  w.pr.push({x:a.wallX+15,y:-70,o:b,vx:-10,vy:0,g:0,life:30,r:12});
  run(w,2);assert.equal(w.pr.length,0);
});
test('dash spin crosses opponent and strikes once',()=>{
  const w=arena(),[a,b]=w.f;
  b.x=a.x+100;run(w,30,{v:1,s:1});assert.ok(a.x>b.x);assert.equal(a.stacks,1);
});
test('ultimate requires airborne victim, rising slash allows cancel',()=>{
  const w=arena(),[a,b]=w.f;a.rage=100;b.x=a.x+110;
  run(w,16,{x:1});assert.equal(a.rage,100);
  run(w,12,{u:1,s:1});assert.ok(b.fall);
  run(w,15,{x:1});assert.equal(a.mv,'ult');
});
test('Yasuo uses both gait cycles and distinct attack contact poses',()=>{
  const w=arena(),a=w.f[0];
  run(w,1,{l:1});assert.equal(pose(w,a),'walk');
  run(w,1,{p:1});run(w,5);assert.equal(pose(w,a),'sideCut');
  run(w,14);run(w,1,{r:1});assert.equal(pose(w,a),'armedRun');
  a.mv='p2';a.t=5;assert.equal(pose(w,a),'angleMid');
  a.mv='p3';a.t=6;assert.equal(pose(w,a),'rise');
});

test('J chain draws once and sheathes only after the finisher',()=>{
  const w=arena(),[a,b]=w.f;
  b.x=a.x+56;
  run(w,1,{p:1});
  for(const next of ['p2','p3']) {
    run(w,6);
    run(w,1,{p:1});
    for(let n=0;n<15 && a.mv!==next;n++)run(w,1);
    assert.equal(a.mv,next);
    assert.equal(w.ev.filter(e=>e.t==='steel').length,1);
  }
  for(let n=0;n<80 && a.mv;n++)run(w,1);
  assert.equal(pose(w,a),'lower');
  run(w,16);assert.equal(a.blade,0);
  assert.equal(w.ev.filter(e=>e.t==='steel').length,2);
});
test('wind skills and dash spin return to sheath without idle delay',()=>{
  for(const input of [{s:1},{s:1,u:1},{s:1,d:1},{s:1,v:1}]) {
    const w=arena(),a=w.f[0];
    run(w,1,input);
    for(let n=0;n<90 && a.mv;n++)run(w,1);
    assert.equal(a.blade,16);
    for(let i=0;i<16;i++)run(w,1,{l:1});
    assert.equal(pose(w,a),'walk');
  }
});

test('J alternates horizontal and rising attacks deterministically in both directions',()=>{
  for(const face of [1,-1]){
    const w=arena(),[a,b]=w.f;
    b.x=a.x+face*240;
    for(const contact of ['sideCut','angleMid','sideCut']){
      run(w,1,{p:1});
      const copy=structuredClone(w);
      for(let t=1;t<=5;t++){
        run(w,1);run(copy,1);
        assert.equal(pose(w,a),pose(copy,copy.f[0]));
        assert.ok(!['coil','high'].includes(pose(w,a)));
      }
      assert.equal(pose(w,a),contact);
      run(w,30);assert.equal(a.blade,0);
    }
  }
});
