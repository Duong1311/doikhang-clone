'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {CHARS,world,step}=require('../public/sim');
function arena(index=13){const w=world(CHARS[index],CHARS[0]);w.f[0].x=100;w.f[1].x=750;return w;}
function tick(w,a={},b={}){step(w,{E:{},...a},{E:{},...b});}

test('every fighter can blink forward, backward and behind the enemy with a fixed resource cost',()=>{
  for(let index=0;index<CHARS.length;index++) {
    const w=arena(index);tick(w,{t:1});assert.equal(w.f[0].x,340);assert.equal(w.f[0].energy,65);assert.equal(w.f[0].cd.blink,180);assert.equal(w.f[0].mv,'blink');assert.deepEqual(w.f[0].blinkFrom,{x:100,y:0});
  }
  const back=arena();back.f[0].x=400;tick(back,{t:1,l:1});assert.equal(back.f[0].x,160);
  const behind=arena();tick(behind,{t:1,r:1});assert.equal(behind.f[0].x,822);assert.equal(behind.f[0].face,-1);
  const mirrored=arena();mirrored.f[0].x=850;mirrored.f[0].face=-1;mirrored.f[1].x=200;tick(mirrored,{t:1,l:1});assert.equal(mirrored.f[0].x,128);assert.equal(mirrored.f[0].face,1);
});
test('blink is bounded by the arena, avoids occupied landing positions, and has limited protection',()=>{
  const wall=arena();wall.f[1].x=964;tick(wall,{t:1,r:1});assert.equal(wall.f[0].x,892);assert.ok(wall.f[1].x-wall.f[0].x>=54);
  const airborne=arena();airborne.f[0].y=-80;tick(airborne,{t:1});assert.equal(airborne.f[0].y,-80);
  const w=arena();tick(w,{t:1});for(let i=0;i<20;i++)tick(w,{t:1});assert.equal(w.f[0].x,340);assert.equal(w.f[0].inv,0);assert.equal(w.f[0].mv,null);
  tick(w);tick(w,{t:1});assert.equal(w.f[0].x,340,'cooldown prevents a second activation');
  const both=arena();tick(both,{t:1,r:1},{t:1,l:1});assert.ok(Math.abs(both.f[0].x-both.f[1].x)>=54);for(const f of both.f)assert.ok(f.x>=36&&f.x<=964);
});
test('teleport cannot bypass resource, stun, knockdown or ultimate restrictions',()=>{
  for(const patch of [{energy:20},{stun:20},{down:20},{fall:true,y:-40},{mv:'ult'},{hp:0}]) {
    const w=arena();Object.assign(w.f[0],patch);tick(w,{t:1,r:1});assert.equal(w.f[0].cd.blink,0);assert.notEqual(w.f[0].mv,'blink');
  }
  const w=arena();w.stop=2;tick(w,{t:1});tick(w);tick(w);assert.equal(w.f[0].mv,'blink','input survives hitstop');
  const blocked=arena();blocked.f[0].x=964;blocked.f[0].face=-1;blocked.f[1].x=400;tick(blocked,{t:1,r:1});assert.equal(blocked.f[0].energy,100,'a blocked boundary blink does not spend energy');
});
