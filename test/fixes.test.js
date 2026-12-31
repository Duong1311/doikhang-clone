'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {CHARS,world,step,bot}=require('../public/sim');
const {rollback}=require('../public/mang');
const char=id=>CHARS.find(c=>c.id===id);

test('unusable skill or ultimate does not delay the next punch',()=>{
  for(const first of ['s','x']) {
    const w=world(char('do'),char('xanh'));w.f[0].energy=0;w.f[0].x=100;
    step(w,{[first]:1},{});step(w,{},{});step(w,{p:1},{});
    assert.equal(w.f[0].mv,'p1',first);
  }
});
test('bot uses its neutral skill and dash',()=>{
  let seed=7;const rnd=()=>(seed=(seed*1103515245+12345)&0x7fffffff)/0x7fffffff;
  for(const c of CHARS) {
    const moves=new Set();let dashes=0;
    for(let g=0;g<60&&!(moves.has('sp')&&dashes);g++) {
      const w=world(c,CHARS[1]),a=bot(2,rnd),b=bot(1,rnd);
      for(let i=0;i<4500&&!w.over;i++) {const input=a(w,0);if(input.v)dashes++;step(w,input,b(w,1));for(const e of w.ev)if(e.t==='move'&&e.who===0)moves.add(e.k);w.ev=[];}
    }
    assert.ok(moves.has('sp'),c.name+' U');assert.ok(dashes>0,c.name+' L');
  }
});
test('training dummy can never be knocked out',()=>{
  const w=world(char('cam'),char('do'));w.train=true;w.f[1].hp=2;w.f[0].x=430;w.f[1].x=500;
  for(let i=0;i<60;i++)step(w,i===0?{p:1}:{},{});
  assert.equal(w.f[1].hp,1);assert.equal(w.over,false);
});
test('rollback keeps the state at the end of a round',()=>{
  global.step=step;
  const w=world(char('do'),char('xanh'));w.time=20;const g=rollback(w,0);
  for(let i=0;i<200;i++){g.advance({});g.receive({f:i,i:[0],a:0,d:0});}
  assert.equal(g.final,true);assert.equal(g.end.t,20);
});
