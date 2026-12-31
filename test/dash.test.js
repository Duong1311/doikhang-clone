'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {CHARS,world,step}=require('../public/sim');
function arena(index=13){const w=world(CHARS[index],CHARS[0]);w.f[0].x=100;w.f[1].x=750;return w;}
function tick(w,a={},b={}){step(w,{E:{},...a},{E:{},...b});}

test('L is a normal dash with the old normal cost/cooldown and optional direction',()=>{
  for(let index=0;index<CHARS.length;index++) {
    const w=arena(index);tick(w,{v:1});assert.equal(w.f[0].mv,'evade');assert.equal(w.f[0].energy,75);assert.equal(w.f[0].cd.evade,65);
  }
  const forward=arena();tick(forward,{v:1});tick(forward);assert.equal(forward.f[0].x,110);
  const backward=arena();backward.f[0].x=400;tick(backward,{v:1,l:1});tick(backward);assert.equal(backward.f[0].x,390);
  const repeated=arena();tick(repeated,{r:1});tick(repeated,{r:1});assert.notEqual(repeated.f[0].mv,'evade');assert.equal(repeated.f[0].dash,undefined);
});

test('O alone escapes hitstun with the old escape cost/cooldown; L cannot escape',()=>{
  for(const state of [{stun:20},{fall:true,y:-45,vy:-2}]) {
    const w=arena();Object.assign(w.f[0],state);tick(w,{o:1});assert.equal(w.f[0].mv,'evade');assert.equal(w.f[0].stun,0);assert.equal(w.f[0].fall,false);assert.equal(w.f[0].energy,60);assert.equal(w.f[0].cd.evade,150);
  }
  const normal=arena();tick(normal,{o:1});assert.equal(normal.f[0].mv,null);assert.equal(normal.f[0].energy,100);
  const dash=arena();dash.f[0].stun=20;tick(dash,{v:1});assert.ok(dash.f[0].stun>0);assert.notEqual(dash.f[0].mv,'evade');
  const busy=arena();busy.f[0].mv='ult';tick(busy,{v:1});assert.equal(busy.f[0].mv,'ult');assert.equal(busy.f[0].energy,100);
});

test('removed aliases and W alone cannot trigger old controls or manual teleport',()=>{
  for(const key of ['k','c','g','t','u']) {
    const w=arena();w.f[0].energy=50;tick(w,{[key]:1});assert.equal(w.f[0].mv,null,key);assert.ok(w.f[0].energy<51,key);
  }
  const w=arena();tick(w,{t:1});assert.equal(w.f[0].mv,null);assert.equal(w.f[0].x,100);assert.equal(w.f[0].cd.blink,undefined);assert.equal(w.f[0].blinkFrom,undefined);
});

test('W+J launches, S+J sweeps, U+J air chains use the new keys without J+K super shortcuts',()=>{
  const launch=world(CHARS[0],CHARS[0]);launch.f[0].x=430;launch.f[1].x=500;tick(launch,{u:1,p:1});assert.equal(launch.f[0].mv,'up');
  const sweep=world(CHARS[0],CHARS[0]);sweep.f[0].x=430;sweep.f[1].x=500;tick(sweep,{d:1,p:1});assert.equal(sweep.f[0].mv,'sw');
  const air=world(CHARS[0],CHARS[0]);air.f[0].y=-60;air.f[0].vy=0;tick(air,{s:1});assert.equal(air.f[0].mv,'jk');
  const shortcut=arena();shortcut.f[0].rage=100;tick(shortcut,{j:1,p:1});assert.notEqual(shortcut.f[0].mv,'ult');assert.notEqual(shortcut.f[0].rage,0);
  const superMove=arena();superMove.f[0].rage=100;tick(superMove,{x:1});assert.equal(superMove.f[0].mv,'ult');assert.equal(superMove.f[0].rage,0);
});
