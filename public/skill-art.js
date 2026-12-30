'use strict';
// Animation follows simulation frames; visuals never change the combat state.
const SKILL_COLORS = {kinh:'#b9c9ff',duong:'#ffd45d',tuan:'#be9bff',hiep:'#ffad67',ninh:'#7befff'};
function skillFrame(f,time=0) {
  if (!SKILL_COLORS[f.c.id] || f.hp<=0 || f.down || f.stun || f.fall || f.bs) return null;
  const t=f.t, id=f.c.id;
  if (f.mv==='evade'||f.mv==='blink') return 14;
  if (!f.mv && f.inp.g && f.y===0) return 12 + (Math.floor(time/12)%2);
  if (f.mv==='jk') return 15;
  if (f.mv==='sp') {
    if(id==='kinh') return t<4?0:t<8?1:t<12?2:t<=20?3:1;
    const timing={kinh:[4,20,27],duong:[10,16,25],tuan:[6,10,18],hiep:[12,18,24],ninh:[5,10,21]}[id];
    return t<timing[0]?0:t<timing[1]?1:t<timing[2]?2:3;
  }
  if (f.mv==='skill') {
    const timing={kinh:[7,11,23],duong:[7,12,25],tuan:[6,10,23],hiep:[9,20,28],ninh:[6,12,24]}[id];
    return 4+(t<timing[0]?0:t<timing[1]?1:t<timing[2]?2:3);
  }
  if (f.mv==='ult') {
    if (id==='kinh') return t<18?8:t<25?9:t<35?10:11;
    if (id==='duong') return t<18?8:t<30?9:(t-30)%18<7?10:11;
    if (id==='tuan') return t<14?8:t>=62?11:8+Math.min(2,Math.floor(((t-14)%24)/7));
    if (id==='hiep') return t<18?8:t<36?9:t<58?10:11;
    return t<20?8:t<28?9:t<=76?10:11;
  }
  return null;
}

function skillVfx(g,f,x,ground,time,reduced=false) {
  const color=SKILL_COLORS[f.c.id];
  if (!color || f.hp<=0 || f.down || f.stun || f.fall) return;
  const active=['sp','skill','ult','evade'].includes(f.mv), charge=!f.mv&&f.inp.g&&f.y===0;
  if (!active&&!charge) return;
  const t=f.t, id=f.c.id, y=ground+f.y-65, clock=reduced?0:time;
  g.save();g.translate(x,y);g.scale(f.face,1);g.strokeStyle=color;g.fillStyle=color;g.lineWidth=2;
  const ring=(cx,cy,rx,ry,alpha=.7)=>{g.globalAlpha=alpha;g.beginPath();g.ellipse(cx,cy,rx,ry,0,0,Math.PI*2);g.stroke();};
  const rune=(cx,cy,r,rotation=0)=>{
    g.globalAlpha=.8;g.beginPath();for(let i=0;i<=6;i++){const a=i*Math.PI/3+rotation;g.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r);}g.stroke();
    ring(cx,cy,r*.65,r*.65,.45);
  };
  if(charge || f.mv==='ult') {g.globalAlpha=.6;spiritSeal(g,0,60,f.mv==='ult'?75:45,clock);}
  if(charge) {
    ring(0,58,38+(clock%20),10+(clock%20)*.25,.5);
    for(let i=0;i<6;i++){const q=(clock*2+i*17)%100;g.globalAlpha=1-q/100;g.fillRect((i%2?1:-1)*(20+i*4),55-q,2,9);}
  } else if(f.mv==='evade') {
    for(let i=0;i<4;i++){g.globalAlpha=.6/(i+1);g.fillRect(-35-i*20,-25+i*12,30,2);}
  } else if(id==='kinh') {
    if(f.mv==='sp') {
      g.globalAlpha=.9;g.beginPath();g.moveTo(3,-38);g.lineTo(30,-45);g.moveTo(17,-54);g.lineTo(17,-29);g.stroke();
      if(t>=4&&t<=20){g.globalAlpha=.45;g.beginPath();g.arc(30,0,48,-1.5,1.5);g.stroke();}
    } else if(f.mv==='skill') {ring(0,0,30,70);ring(-42,0,20,54,.3);}
    else if(t>=18&&t<=36){for(let i=0;i<5;i++){g.globalAlpha=.7-i*.12;g.fillRect(-30-i*20,-30+i*12,45,3);}}
  } else if(id==='duong') {
    if(f.mv==='skill') {rune(0,-88,27,clock*.025);g.globalAlpha=.3;g.fillRect(-18,-150,36,65);}
    else if(f.mv==='ult'&&t>=26){const q=reduced?8:(t-26)%18;rune(0,50,45+q*20,0);ring(0,56,45+q*22,13+q*4,.8-q*.035);}
    else if(t>=10){ring(40,-8,18,23);rune(44,-8,12,clock*.04);}
  } else if(id==='tuan') {
    g.globalAlpha=.7;g.lineWidth=5;g.beginPath();
    if(f.mv==='skill'){g.arc(5,10,65,-Math.PI,0);g.stroke();}
    else{g.arc(25,-5,55,-1.3,.9);g.stroke();g.lineWidth=2;g.beginPath();g.arc(25,-5,68,-1.1,.7);g.stroke();}
  } else if(id==='hiep') {
    if(f.mv==='skill'&&t>=18||f.mv==='ult'&&t>=26){
      const q=reduced?8:(f.mv==='skill'?t-18:(t-26)%32);
      ring(0,62,f.mv==='skill'&&t>=20?330+(t-20)*2:38+q*7,f.mv==='skill'&&t>=20?65:9+q,.8-Math.min(.7,q*.025));
      for(let i=0;i<7;i++){g.globalAlpha=.65;const rx=(i-3)*22,ry=58-Math.sin((q+i)*.3)*15;g.beginPath();g.moveTo(rx,ry);g.lineTo(rx+8,ry-12);g.lineTo(rx+16,ry);g.closePath();g.fill();}
    } else if(t>=14){g.globalAlpha=.8;g.lineWidth=4;g.beginPath();g.arc(45,5,28,-1.4,1.4);g.stroke();}
  } else if(id==='ninh') {
    if(f.mv==='skill'){rune(50,55,20+(clock%10)*.4,clock*.025);}
    else if(f.mv==='ult'){rune(45,-5,t<24?15+t*.6:32,-clock*.04);rune(45,-5,20,clock*.04);}
    else if(t>=5){rune(40,-8,13+Math.min(t,14)*.6,clock*.06);}
  }
  g.restore();
}

function combatZoom(w,width) {return Math.min(1,Math.max(.22,(width-72)/(Math.abs(w.f[0].x-w.f[1].x)+120)));}
function spiritBeam(g,f,x,y,time,reduced=false) {
  g.save();g.translate(x,y);g.scale(f.face,1);g.fillStyle='#76efff';
  for(const [height,alpha] of [[25,.15],[14,.35],[5,.9]]) {
    g.globalAlpha=alpha;g.beginPath();g.moveTo(25,-height);g.lineTo(845,-height*.6);g.lineTo(900,0);g.lineTo(845,height*.6);g.lineTo(25,height);g.lineTo(40,0);g.closePath();g.fill();
  }
  g.globalAlpha=.9;g.strokeStyle='#efffff';g.lineWidth=2;g.beginPath();g.moveTo(30,0);g.lineTo(885,0);g.stroke();g.strokeRect(15,-26,7,52);
  for(let i=0;i<4;i++){const offset=80+((reduced?0:time*9)+i*180)%720;g.globalAlpha=.7;g.beginPath();g.moveTo(offset+22,-18);g.lineTo(offset-10,-22);g.lineTo(offset-5,-18);g.lineTo(offset-10,-14);g.closePath();g.fill();}
  g.restore();
}
function spiritSeal(g,x,y,r,time) {
  g.save();g.translate(x,y);g.scale(1,.32);g.rotate(time*.015);g.lineWidth=2;
  for(const size of [r,r*.8]){g.beginPath();g.arc(0,0,size,0,Math.PI*2);g.stroke();}
  g.beginPath();for(let i=0;i<=8;i++){const a=i*Math.PI*3/4;g.lineTo(Math.cos(a)*r*.73,Math.sin(a)*r*.73);}g.stroke();
  for(let i=0;i<8;i++){g.save();g.rotate(i*Math.PI/4);g.strokeRect(r*.83,-4,7,8);g.restore();}
  g.restore();
}
function drawQi(g,p,x,y,time,reduced) {
  const r=p.r, clock=reduced?0:time, dir=Math.sign(p.vx)||p.o.face;
  g.save();g.translate(x,y);g.scale(dir,1);g.strokeStyle=p.color;g.fillStyle=p.color;g.lineWidth=3;
  if(!reduced){g.shadowColor=p.color;g.shadowBlur=18;}
  if(p.effect==='sword') {
    for(let i=4;i>0;i--){g.globalAlpha=.11*(5-i);g.fillRect(-i*18,-2-i,22,4+i*2);}
    g.globalAlpha=1;g.beginPath();g.moveTo(r+12,0);g.lineTo(-30,-7);g.lineTo(-23,0);g.lineTo(-30,7);g.closePath();g.fill();
    g.strokeRect(-38,-12,5,24);g.fillRect(-53,-3,17,6);g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.moveTo(-26,0);g.lineTo(r+7,0);g.stroke();
  } else if(p.effect==='palm') {
    for(const scale of [1.4,1.1]){g.globalAlpha=.2;g.beginPath();g.ellipse(-8,0,r*scale,r*1.4*scale,0,0,Math.PI*2);g.fill();}
    g.globalAlpha=.9;g.lineWidth=7;g.lineCap='round';g.beginPath();g.ellipse(0,4,r*.45,r*.65,0,0,Math.PI*2);g.stroke();
    for(let i=0;i<4;i++){const fx=-r*.35+i*r*.23;g.beginPath();g.moveTo(fx,-r*.3);g.lineTo(fx,-r*(i===1?1.15:1));g.stroke();}
    g.beginPath();g.moveTo(r*.38,r*.25);g.lineTo(r*.7,-r*.2);g.stroke();g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.arc(0,4,r*.25,0,Math.PI*2);g.stroke();
  } else if(p.effect==='crescent') {
    for(const [width,alpha] of [[15,.15],[8,.45],[3,1]]){g.lineWidth=width;g.globalAlpha=alpha;g.beginPath();g.arc(-r*.5,0,r*1.4,-1.4,1.4);g.stroke();}
    g.globalAlpha=.6;for(let i=0;i<4;i++){g.beginPath();g.moveTo(-25-i*12,-r+i*12);g.lineTo(-5-i*8,-r+i*12);g.stroke();}
  } else if(p.effect==='wave') {
    g.globalAlpha=.65;g.beginPath();g.moveTo(-r*1.8,r*.6);g.quadraticCurveTo(-r,-r*1.9,r*.3,-r);g.lineTo(r*.8,r*.7);g.closePath();g.fill();
    g.strokeStyle='#fff4c7';g.lineWidth=3;g.beginPath();g.moveTo(-r*1.6,r*.5);g.quadraticCurveTo(-r,-r*1.6,r*.3,-r);g.stroke();
  } else if(p.effect==='seal') {
    g.rotate(clock*.035);g.globalAlpha=.8;g.strokeRect(-r,-r,r*2,r*2);g.rotate(Math.PI/4);g.strokeRect(-r*.7,-r*.7,r*1.4,r*1.4);g.fillRect(-3,-r,6,r*2);
  } else if(p.effect==='lotus') {
    spiritSeal(g,0,r*.5,r*1.4,clock);
    for(let i=0;i<6;i++){const a=i*Math.PI/3+clock*.025;g.save();g.translate(Math.cos(a)*r,Math.sin(a)*r*.4);g.rotate(-Math.PI/2);g.beginPath();g.moveTo(18,0);g.lineTo(-8,-4);g.lineTo(-8,4);g.closePath();g.fill();g.restore();}
  }
  g.restore();
}
function projectileVfx(g,p,x,y,time,reduced=false) {
  if(p.k!=='orb') return;
  if(p.effect){drawQi(g,p,x,y,time,reduced);return true;}
  const id=p.o.c.id, clock=reduced?0:time;
  g.save();g.translate(x,y);g.strokeStyle=p.color;g.fillStyle=p.color;g.lineWidth=2;g.globalAlpha=.75;
  if(id==='ninh') {
    g.rotate(clock*.04);g.beginPath();for(let i=0;i<=6;i++){const a=i*Math.PI/3;g.lineTo(Math.cos(a)*(p.r+7),Math.sin(a)*(p.r+7));}g.stroke();
    if(!p.vx){g.rotate(-clock*.08);g.strokeRect(-p.r,-p.r,p.r*2,p.r*2);}
  } else if(id==='duong') {
    if(p.vy){for(let i=1;i<=4;i++){g.globalAlpha=.5/i;g.fillRect(-p.r*.5,-i*14,p.r,16);}}
    else {g.beginPath();g.arc(0,0,p.r+6,0,Math.PI*2);g.stroke();g.rotate(clock*.05);g.strokeRect(-p.r*.6,-p.r*.6,p.r*1.2,p.r*1.2);}
  }
  g.restore();
}
function impactVfx(g,p,x,y) {
  const q=p.t/p.life, size=(p.big?34:24)*(1+q), color=SKILL_COLORS[p.id];
  if(!color) return;
  g.save();g.translate(x,y);g.globalAlpha=1-q;g.strokeStyle=color;g.fillStyle=color;g.lineWidth=3*(1-q)+1;
  if(p.id==='tuan') {
    for(let i=-1;i<=1;i++){g.beginPath();g.moveTo(-size+i*9,size*.6);g.lineTo(size+i*9,-size*.6);g.stroke();}
  } else if(p.id==='hiep') {
    for(let i=0;i<6;i++){const a=i*Math.PI/3,r=size*(.6+q);g.save();g.translate(Math.cos(a)*r,Math.sin(a)*r);g.rotate(a);g.fillRect(-4,-4,8,8);g.restore();}
  } else {
    const n=p.id==='ninh'?6:p.id==='duong'?8:4;
    g.beginPath();for(let i=0;i<=n*2;i++){const a=i*Math.PI/n,r=size*(i%2?.45:1);g.lineTo(Math.cos(a)*r,Math.sin(a)*r);}g.stroke();
    g.beginPath();g.arc(0,0,size*.65,0,Math.PI*2);g.stroke();
  }
  g.restore();
}
function teleportVfx(g,f,offset,ground,reduced=false) {
  if(f.mv!=='blink'||!f.blinkFrom||f.hp<=0) return;
  const progress=Math.min(1,f.t/14),color=SKILL_COLORS[f.c.id]||'#c6b6ff';
  g.save();g.strokeStyle=color;g.fillStyle=color;g.lineWidth=3;
  for(const [x,y,depart] of [[f.blinkFrom.x,f.blinkFrom.y,true],[f.x,f.y,false]]) {
    const radius=reduced?30:depart?28+progress*40:58-progress*22;
    g.globalAlpha=(1-progress)*(depart?.5:.9);g.beginPath();g.ellipse(x+offset,ground+y-60,radius*.5,radius,0,0,Math.PI*2);g.stroke();
    for(let i=0;i<6;i++){const a=i*Math.PI/3+(reduced?0:progress*2),dx=Math.cos(a)*radius,dy=Math.sin(a)*radius;g.fillRect(x+offset+dx-2,ground+y-60+dy-2,4,4);}
  }
  g.restore();
}
if(typeof module!=='undefined') module.exports={teleportVfx,spiritBeam,combatZoom,skillFrame,skillVfx,projectileVfx,impactVfx};
