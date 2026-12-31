// Luật đối kháng, không đụng DOM. 60 bước mỗi giây. Mặt đất y=0, lên trên là số âm.
const CHARS = [
  // Custom fighters stay at the end so saved character indices remain valid.
  { id:'xanh', name:'Mặt Xanh', hp:100, spd:2.5, back:2.1, sp:'Quăng gạch', ult:'Gào khóc ăn vạ' },
  { id:'do', name:'Anh Đơ', hp:100, spd:2.8, back:2.3, sp:'Bắn tim', ult:'Cả làng ra đấm' },
  // q: đòn thường ra sớm hơn f khung, tầm và lực nhân theo rx, dmg
  { id:'meo', name:'Mèo Chói', hp:92, spd:3.3, back:2.8, sp:'Giơ mặt phản đòn', ult:'Tia sáng chân lý', q:{ f:2, rx:.9, dmg:1.05 } },
  { id:'cam', name:'Mèo Cam', hp:100, spd:3, back:2.6, sp:'Lách người móc hàm', ult:'Bảy cú vào mỏ', q:{ f:2, rx:1, dmg:1.08 } },
  { id:'ca', name:'Mèo Cá', hp:100, spd:2.7, back:2.3, sp:'Tay dài lôi cổ', ult:'Quẩy cá tơi bời' },
  { id:'ly', name:'Hải Ly', hp:105, spd:2.9, back:2.4, sp:'Thôi xin đấy', ult:'Đập tiền vào mặt' },
  { id:'u', name:'Mèo Ú', hp:102, spd:2.2, back:1.9, sp:'Quăng bánh cá', ult:'Xe lu mèo ú' },
  { id:'vang', name:'Thỏ Vàng', hp:106, spd:3.2, back:2.7, sp:'Phi thân xoay vòng', ult:'Xe tải mất phanh' },
  { id:'hong', name:'Thỏ Hồng', hp:103, spd:2.7, back:2.3, sp:'Chỉ mặt đặt tên', ult:'Hào quang cực gắt' },
  { id:'cho', name:'Chó Chi', hp:109, spd:3.2, back:2.7, sp:'Tông xe trượt', ult:'Chó điên mất xích' },
  { id:'gau', name:'Gấu Trúc', hp:110, spd:2.9, back:2.5, sp:'Bạt tai', ult:'Vả cho tỉnh ngủ', q:{ f:2, rx:1.05, dmg:1.08 } },
  { id:'vit', name:'Vịt Mài Dao', hp:105, spd:2.9, back:2.5, sp:'Chém gió', ult:'Mài xong rồi đó', q:{ f:1, rx:1.04, dmg:1.06 } },
  { id:'rach', name:'Chó Rách', hp:104, spd:2.8, back:2.4, sp:'Ném dép tổ ong', ult:'Cả xóm góp gạo' }, // dưới 30% máu thì đánh đau hơn 15%
  { id:'kinh', name:'Phú', custom:1, hp:100, spd:2.9, back:2.5, sp:'Hộ thể kiếm khí', ult:'Cửu ảnh kiếm quyết' },
  { id:'duong', name:'Dương', custom:1, hp:105, spd:2.6, back:2.2, sp:'Đại kim quang chưởng', ult:'Hoàng kim pháp vực' },
  { id:'tuan', name:'Tuấn', custom:1, hp:94, spd:3.5, back:2.9, sp:'Tử nguyệt kiếm khí', ult:'Tam trảm phá không' },
  { id:'hiep', name:'Anh Hiệp', custom:1, hp:115, spd:2.4, back:2, sp:'Cự linh thần chưởng', ult:'Địa long song chấn' },
  { id:'ninh', name:'Ninh', custom:1, hp:96, spd:2.8, back:2.5, sp:'Huyền băng phi kiếm', ult:'Thiên kiếm trường hồng' },
  { id:'yasuo', name:'Yasuo', hp:96, spd:3.1, back:2.5, sp:'Bão kiếm', ult:'Trăn trối' },
];
// f: [đến khung, dáng]. on..off: khung gây sát thương. rx: tầm. hy: độ cao đòn. lv: low phải ngồi đỡ, high phải đứng đỡ.
// next: phím nối đòn, chỉ nối được khi đòn trước đã chạm đối thủ.
const MV = {
  p1:{ f:[[4,'pw'],[10,'punch'],[99,'pf']], on:5, off:8, end:17, dmg:4, rx:84, hy:-72, stun:18, kb:2.6, next:{ p:'p2' } },
  p2:{ f:[[4,'pw'],[10,'punch'],[99,'pf']], on:5, off:8, end:18, dmg:4, rx:88, hy:-72, stun:20, kb:2.6, next:{ p:'p3' } },
  p3:{ f:[[5,'crouch'],[20,'upper'],[99,'idle']], on:6, off:12, end:32, dmg:8, rx:74, hy:-80, stun:20, kb:1.6, lift:9.5, big:1 },
  up:{ f:[[4,'crouch'],[20,'upper'],[99,'idle']], on:5, off:13, end:35, dmg:8, rx:70, hy:-95, tall:1, stun:20, kb:1.6, lift:9.5, big:1 },
  sw:{ f:[[6,'crouch'],[17,'sweep'],[99,'crouch']], on:7, off:11, end:28, dmg:6, rx:104, hy:-14, lv:'low', stun:18, kb:2.5, lift:4, duck:1 },
  jp:{ f:[[99,'punch']], on:4, off:14, end:99, dmg:6, rx:80, hy:-50, lv:'high', stun:20, kb:2.5, air:1 },
  jk:{ f:[[99,'kick']], on:5, off:16, end:99, dmg:7, rx:88, hy:-45, lv:'high', stun:21, kb:3, air:1 },
  kinhRush:{ f:[[3,'tw'],[10,'throw'],[99,'idle']], on:7, off:9, end:21, dmg:6, rx:88, hy:-74, stun:18, kb:1.4, sp:1 },
  duongRush:{ f:[[6,'tw'],[14,'throw'],[99,'idle']], on:11, off:14, end:27, dmg:7, rx:96, hy:-116, tall:1, lv:'high', stun:22, kb:1.6, lift:7, sp:1 },
  tuanRush:{ f:[[4,'crouch'],[13,'kick'],[99,'idle']], on:10, off:12, end:30, dmg:9, rx:76, hy:-80, stun:24, kb:8, big:1, sp:1 },
  hiepRush:{ f:[[9,'crouch'],[19,'sweep'],[25,'idle'],[99,'idle']], on:16, off:19, end:40, dmg:8, rx:132, hy:-14, lv:'low', stun:22, kb:10, lift:5, big:1, sp:1 },
  ninhRush:{ f:[[4,'tw'],[12,'throw'],[16,'idle'],[99,'idle']], on:10, off:12, end:28, dmg:6, rx:158, hy:-72, stun:20, kb:-4, sp:1 },
  skill:{ f:[[8,'tw'],[26,'throw'],[99,'idle']], end:38, sp:1 },
  evade:{ f:[[99,'dash']], end:16 },
  sp:{ f:[[13,'tw'],[27,'throw'],[99,'idle']], end:36, sp:1 },
  ult:{ end:110, sp:1 },
  slap:{ f:[[14,'slap'],[99,'idle']], on:2, off:8, end:26, dmg:14, rx:130, hy:-72, stun:24, kb:7, lift:6, big:1, sp:1 }, // tát trả sau khi Ăn trọn
};
const RUSH = {
  kinh:{move:'kinhRush',start:3,end:8,speed:3.5,range:110}, duong:{move:'duongRush',start:0,end:0,speed:0,range:110},
  tuan:{move:'tuanRush',start:5,end:12,speed:7.5,range:110}, hiep:{move:'hiepRush',start:8,end:15,speed:1.8,range:140},
  ninh:{move:'ninhRush',start:0,end:0,speed:0,range:175},
};
const RUSH_MOVE = Object.fromEntries(Object.values(RUSH).map(r => [r.move,r]));
// Combo đấm bốc của Mèo Cam, nhịp lấy theo GIF gốc (1 khung GIF = 4 bước). [bước, dáng, sát thương nếu là đòn]
const BOX = [[0, 'idle'], [8, 'duck'], [16, 'wind'], [26, 'hookR', 5], [36, 'wind'], [46, 'upper', 5], [55, 'wind'], [60, 'hookR', 5], [70, 'duck'], [76, 'hookL', 5], [84, 'duck'], [88, 'upper', 5], [96, 'wind'], [100, 'hookL', 5], [109, 'wind'], [116, 'hay', 12], [130, 'idle']];
// Mèo Cá: độ dài cánh tay ở bước t của chiêu Tay dài, và các bước con cá quét trúng khi Cá quay (mỗi vòng 12 bước)
const armL = t => t < 14 || t > 32 ? 0 : t <= 20 ? (t - 13) * 33 : t <= 23 ? 231 : (32 - t) * 25;
const SPIN = [20, 32, 44, 56, 68, 80, 92];
const LECH = [0, -34, 30, 0, 38, -26, 14, -38, 24, 0]; // Mưa tiền: cọc tiền thứ n rơi lệch bao nhiêu so với đối thủ
const MUA = p => p.ultimate || p.k === 'man' || p.k === 'tien' || p.k === 'gao'; // vật bay thuộc tuyệt chiêu: không bị triệt tiêu, không dội được
const TUNE = {}; // bảng đòn đã chỉnh cho nhân vật có q, tính một lần
const mvOf = (c, k) => { const b = MV[k]; if (!c.q || !b.dmg || b.air || k === 'slap') return b; const t = TUNE[c.id] ||= {}; return t[k] ||= { ...b, on:Math.max(3, b.on - c.q.f), off:b.off - c.q.f, end:b.end - c.q.f * 3, rx:b.rx * c.q.rx, dmg:b.dmg * c.q.dmg }; };
// Nhân tay thay vì dùng luỹ thừa để mọi trình duyệt ra đúng một số (hai máy online phải tính giống hệt nhau)
const SCALE = [1]; for (let i = 1; i < 10; i++) SCALE.push(SCALE[i - 1] * .87);
const STAGE = 1000, G = .55;

const SKILL2 = { yasuo:{name:'Phong trảm',color:'#5befff'}, kinh:{name:'Ảnh độn kiếm trảm',color:'#b3bfff'}, duong:{name:'Thiên giáng kim ấn',color:'#ffd44d'}, tuan:{name:'Thăng long ảnh cước',color:'#c59cff'}, hiep:{name:'Chấn địa phá thủ',color:'#ffa259'}, ninh:{name:'Lục mang kiếm trận',color:'#76efff'} };
const skillOf = c => SKILL2[c.id] || {name:'Bộc phát phá thủ',color:'#e3c7ff'};
const readySkill = (A,k) => A.energy >= (k === 'sp' ? 20 : 35) && !A.cd[k];
const mk = (c, x, face) => ({ c, x, y:0, vx:0, vy:0, face, hp:c.hp, rage:0, energy:100, cd:{sp:0,skill:0,evade:0}, evadeBuffer:0, escapeBuffer:0, ju:0, jumps:0, mv:null, t:0, did:0, stun:0, bs:0, down:0, fall:false, inv:0, combo:0, cdmg:0, jug:0, duck:false, walk:0, pv:{}, inp:{}, name:'' });
const world = (a, b, view = 640) => ({ t:0, stop:0, dark:0, f:[mk(a, STAGE/2 - 85, 1), mk(b, STAGE/2 + 85, -1)], pr:[], ev:[], time:60 * 60, over:false, view });
const ev = (w, t, o = {}) => w.ev.push({ t, ...o });
const idx = (w, f) => w.f.indexOf(f);
const bodyH = D => D.duck || D.bs && D.inp.d ? 74 : 112;

const ngheo = f => f.c.id === 'rach' && f.hp > 0 && f.hp < f.c.hp * .3; // Chó Rách: càng thảm càng đau
function land(w, A, D, m, o = {}) { // đòn chạm đối thủ
  if (D.c.id === 'kinh' && D.hp > 0 && !D.down && D.mv === 'sp' && D.t >= 4 && D.t <= 20 && !o.ult && m.lv !== 'low') {
    D.rage = Math.min(100, D.rage + 12); D.mv = null; D.t = 0; D.inv = 8;
    A.stun = 0; A.mv = null; A.inv = 0; ev(w, 'parry', {x:D.x, y:-75, who:idx(w,D)});
    if (Math.abs(D.x - A.x) < 145) land(w, D, A, {dmg:13, stun:28, kb:7, big:1, hy:-70, sp:1}, {ult:1}); return 0;
  }
  if (D.inv > 0 || D.down > 0 || D.hp <= 0 || (D.fall && D.jug >= 5 && !o.ult)) return 0;
  if (D.mv === 'sp' && D.c.id === 'meo' && D.t >= 3 && D.t <= 21 && D.y === 0 && m.lv !== 'low' && !o.ult) { // Ăn trọn: nhận đòn không mất máu, được nộ, tát trả. Đòn thấp và tuyệt chiêu thì không ăn được
    D.rage = Math.min(100, D.rage + 22); D.inv = 18; w.stop = 10; ev(w, 'parry', { x:D.x, y:D.y - 80, who:idx(w, D) });
    if (o.proj) D.t = 26; else { D.face = Math.sign(A.x - D.x) || D.face; D.mv = 'slap'; D.t = 0; D.did = 0; }
    return 2;
  }
  const dir = o.dir || Math.sign(D.x - A.x) || A.face;
  if (!o.guardBreak && D.y === 0 && !D.mv && !D.stun && D.inp.d && D.face === -dir) {
    D.bs = 13; D.duck = !!D.inp.d; D.vx = dir * 3; D.rage = Math.min(100, D.rage + 2.5); A.rage = Math.min(100, A.rage + 2);
    if (m.sp || o.ult) D.hp = Math.max(1, D.hp - m.dmg * .18);
    if (!o.proj && !m.air) A.vx = -dir * 1.6;
    w.stop = 4; ev(w, 'block', { x:D.x - dir * 26, y:D.y - 72 }); return 2;
  }
  if (D.flow >= 100 && !o.ult) {
    D.flow=0; D.inv=7; ev(w,'block',{x:D.x,y:D.y-70}); return 2;
  }
  const hurtNow = D.stun > 0 || D.fall; if (!hurtNow) { D.combo = 0; D.cdmg = 0; D.jug = 0; }
  const counter = D.mv && !hurtNow;
  D.combo++; if (D.fall) D.jug++;
  let dmg = m.dmg * (o.ult ? 1 : Math.max(.4, SCALE[Math.min(9, D.combo - 1)])) * (counter ? 1.2 : 1) * (A.c.pow || 1) * (ngheo(A) ? 1.15 : 1); // pow: trùm đánh đau hơn
  D.hp = Math.max(0, D.hp - dmg); D.cdmg += dmg;
  if (!o.ult) A.rage = Math.min(100, A.rage + dmg * 1.05);
  D.rage = Math.min(100, D.rage + dmg * .95); // ăn đòn cũng tích nộ
  D.mv = null; D.stun = m.stun; D.vx = dir * m.kb;
  if (m.lift || D.fall || D.y < 0 || D.hp <= 0) { D.fall = true; D.vy = -(m.lift || 4.5) * (D.jug > 1 ? .8 : 1) - (D.hp <= 0 ? 2 : 0); D.y = Math.min(D.y, -1); }
  if (!o.proj && !m.air && (D.x < 60 || D.x > STAGE - 60)) A.vx = -dir * 4;
  w.stop = m.big ? 9 : 6;
  ev(w, 'hit', { x:D.x - dir * 16, y:Math.min(D.y - 30, o.y ?? A.y + (m.hy || -70)), big:!!m.big || dmg > 8, who:idx(w, D), combo:D.combo, counter });
  return 1;
}

// During an attack keep the full return animation queued. It starts on recovery.
const SHEATHE_FRAMES = 16;
function start(w, A, k) {
  if (A.c.id==='yasuo' && k!=='evade') {
    // Alternate only on actual openers, including whiffs. Rollback keeps this per fighter.
    if(k==='p1') A.horizontal=!A.horizontal;
    if (!A.mv && (!A.blade || A.blade<=SHEATHE_FRAMES/2)) { A.flash=5; ev(w,'steel'); }
    A.blade=SHEATHE_FRAMES;
  }
  A.mv = k; A.t = 0; A.did = 0; A.duck = !!MV[k].duck; A.q?.shift(); ev(w, 'move', { k, who:idx(w, A) }); }
// Đọc phím thành chiêu. Trả về tên đòn hoặc null
function command(w, A, e) {
  if (e.s && e.modU) return readySkill(A,'skill') ? 'skill' : null;
  if (e.s && e.modD && A.y === 0 && RUSH[A.c.id] && readySkill(A,'sp')) return RUSH[A.c.id].move;
  if (e.s && A.y === 0 && readySkill(A,'sp') && !w.pr.some(p => p.o === A && !MUA(p))) return 'sp';
  if (A.y < 0) return e.s ? 'jk' : e.p ? 'jp' : null;
  if (e.x && A.rage >= 100 && (A.c.id!=='yasuo' || airborne(w.f[1-idx(w,A)]))) return 'ult';
  if (e.p && e.modU) return 'up';
  if (e.p && e.modD) return 'sw';
  if (e.p) return 'p1';
  return null;
}

const lan = f => (f.c.id==='yasuo' && f.mv==='evade') || f.c.id === 'u' && f.mv === 'ult' && f.t > 14 && f.t < 122 && f.n < 5; // đang lăn thì đi xuyên qua đối thủ
const dung = (A, D) => { if (A.did === 1 && D.hp > 0) { D.y = 0; D.vy = 0; D.fall = false; } }; // giữ đối thủ đứng để dính trọn chuỗi
const het = (A, k, m) => { // bước kết thúc đòn
  if (k !== 'ult') return m.end; const id = A.c.id, d = A.did;
  return id === 'cam' ? (d === 1 ? 136 : 58) : id === 'u' ? (A.n > 4 ? Math.min(126, A.ht + 24) : 126) : id === 'vang' ? (d === 1 ? 112 : d === 2 ? A.ht + 22 : 72) : id === 'hong' ? 94 : id === 'rach' ? 118 : id === 'vit' ? (d === 1 ? 128 : 68) : ['cho', 'gau'].includes(id) ? (d === 1 ? 116 : 56) : m.end;
};
function lao(w, A, D, t, dx) {
  const bark = A.c.id === 'cho' ? 'bark' : 'swing'; if (t === 14) ev(w, bark); if (t >= 16 && t <= 30 && !A.did && dx > 52) A.vx = A.face * 10;
  if (!A.did && t >= 19 && t <= 32 && dx > -14 && dx < 92 && D.y > -80) A.did = land(w, A, D, { dmg:5, stun:30, kb:0, sp:1, hy:-50 }, { ult:1 });
  if (A.did === 1) {
    A.inv = Math.max(A.inv, 2); if (D.hp > 0 && t < 100) A.vx = Math.max(-9, Math.min(9, (dx - 60) * .3)) * A.face;
    if (t === 100 || t >= 36 && t <= 92 && (t - 36) % 8 === 0) { const last = t === 100; dung(A, D); if (!last && t % 16 === 4) ev(w, bark); land(w, A, D, { dmg:last ? 10 : 2.8, stun:30, kb:last ? 10 : .5, lift:last ? 9 : 0, big:last, sp:1, hy:-50 }, { ult:1 }); }
  }
}

function qiShot(w,A,{effect='sword',color='#b9c9ff',speed=10,damage=9,r=20,range=850,y=-72,vy=0,ultimate=false,direction=A.face,x=A.x+direction*48}={}) {
  w.pr.push({k:'orb',effect,color,o:A,x,y:A.y+y,vx:direction*speed,vy,g:0,r,remaining:range,life:speed||vy?Math.ceil(range/Math.max(Math.abs(speed),Math.abs(vy)))+2:180,ultimate,m:{dmg:damage,stun:22,kb:effect==='palm'?8:4,lift:effect==='wave'?3:0,big:1,sp:1}});
  ev(w,'throw');
}
function customAct(w,A,D,k,t,dx) {
  const id=A.c.id, ultimate=k==='ult';
  if(!ultimate) {
    if(id==='kinh') { if(t===4)ev(w,'taunt'); if(t===20)qiShot(w,A,{effect:'sword',speed:11,damage:7}); }
    else if(id==='duong'&&t===16)qiShot(w,A,{effect:'palm',color:'#ffd44d',speed:7,damage:12,r:28});
    else if(id==='tuan') { if(t>=6&&t<=10)A.vx=A.face*4; if(t===10)qiShot(w,A,{effect:'crescent',color:'#bd92ff',speed:13,damage:9,r:25}); }
    else if(id==='hiep'&&t===18)qiShot(w,A,{effect:'palm',color:'#ffae61',speed:5.5,damage:17,r:34,range:900});
    else if(id==='ninh'&&t===10)qiShot(w,A,{effect:'sword',color:'#76efff',speed:12,damage:8,r:17,range:920});
  } else if(id==='kinh'&&[18,38,58].includes(t)) {
    for(const y of [-112,-72,-32])qiShot(w,A,{effect:'sword',speed:12,damage:4,r:14,y,ultimate:true,range:920});
  } else if(id==='duong'&&[30,48,66].includes(t)) {
    ev(w,'boom',{x:A.x});
    if(Math.abs(dx)<420&&D.y>-110)land(w,A,D,{dmg:t===66?15:9,stun:26,kb:t===66?12:.5,lift:t===66?8:0,big:1,sp:1},{ult:1,dir:D.x>=A.x?1:-1,y:D.y-65});
  } else if(id==='tuan'&&[14,38,62].includes(t)) {
    qiShot(w,A,{effect:'crescent',color:'#bd92ff',speed:14,damage:t===62?14:10,r:32,range:920,ultimate:true});
  } else if(id==='hiep'&&[28,60].includes(t)) {
    ev(w,'boom',{x:A.x});
    for(const direction of [-1,1])qiShot(w,A,{effect:'wave',color:'#ffae61',speed:8,damage:t===60?20:12,r:36,y:-32,range:850,ultimate:true,direction});
  } else if(id==='ninh') {
    if(t===24)ev(w,'beam');
    if(t>=28&&t<=76&&(t-28)%12===0&&dx>0&&dx<900&&!D.duck&&D.y>-95)land(w,A,D,{dmg:t===76?12:6,stun:26,kb:t===76?10:.6,lift:t===76?6:0,big:1,sp:1},{ult:1,y:D.y-65});
  }
}
function advancedSkill(w,A,D,t) {
  const id=A.c.id, color=skillOf(A.c).color;
  A.vx*=.7;
  if (id === 'kinh') {
    if (t === 7) { A.x=Math.max(36,Math.min(STAGE-36,D.x+A.face*66)); A.face=D.x>=A.x?1:-1; A.inv=5; ev(w,'dash',{x:A.x}); }
    if(t===11)qiShot(w,A,{effect:'crescent',speed:13,damage:12,r:24});
  } else if (id === 'duong' || id === 'ninh') {
    if (t === 12) {
      const mine=id === 'ninh';
      if(mine)qiShot(w,A,{effect:'lotus',color,speed:0,damage:14,r:38,x:A.x+A.face*160,y:-38,range:900});
      else for(const offset of [-65,0,65])qiShot(w,A,{effect:'seal',color,speed:0,vy:10,damage:8,r:24,x:Math.max(36,Math.min(STAGE-36,D.x+offset)),y:-280,range:320});
      ev(w,'throw');
    }
  } else if (id === 'tuan') {
    if(t===8)qiShot(w,A,{effect:'sword',color,speed:11,vy:-2,damage:8,r:20,range:700});
    if (t === 6) { A.vy=-9; A.y=Math.min(-1,A.y); A.vx=A.face*5; ev(w,'jump',{x:A.x}); }
    if (!A.did && t>=7 && t<=19 && Math.abs(D.x-A.x)<95 && Math.abs(D.y-A.y)<115) A.did=land(w,A,D,{dmg:10,stun:30,kb:1.5,lift:12,big:1,sp:1,hy:-85});
  } else if (t === 20) {
    const ground=id === 'hiep'; ev(w,'boom',{x:A.x});
    if (Math.abs(D.x-A.x)<(ground?330:115) && (ground?D.y>-20:Math.abs(D.y-A.y)<100)) land(w,A,D,{dmg:ground?15:12,stun:30,kb:8,lift:8,big:1,sp:1,hy:-40,lv:ground?'low':undefined},{guardBreak:1,dir:D.x>=A.x?1:-1,y:D.y-50});
  }
}
const airborne = f => f.fall && f.y<0 && f.hp>0 && !f.inv;
function windStrike(w,A,D,spin=false) {
  const charged=A.stacks===2;
  if(charged) A.stacks=0;
  if(charged && !spin) {
    qiShot(w,A,{effect:'gust',color:'#76edff',speed:9,r:42,damage:11});
    Object.assign(w.pr.at(-1).m,{lift:12,kb:1});
    return;
  }
  const dx=(D.x-A.x)*A.face;
  if((spin?Math.abs(dx)<145:dx>=0&&dx<182) && Math.abs(D.y-A.y)<95) {
    const hit=land(w,A,D,{dmg:spin?10:8,sp:1,kb:2,stun:18,lift:charged?12:0});
    if(hit===1 && !charged) { A.stacks=(A.stacks||0)+1; A.stackTime=360; }
  }
}
function windMove(w,A,D,e,k,t,dx) {
  A.vx*=.65;
  if(k!=='ult' && e.x && A.rage>=100 && airborne(D)) return fire(w,A,'ult');
  if(k==='sp' && t===6) {
    if(A.wallCast) { A.wallX=A.x+74*A.face; A.wall=150; }
    else windStrike(w,A,D);
  }
  if(k==='skill' && t===9 && dx>=0 && dx<165 && D.y>-165)
    land(w,A,D,{dmg:10,lift:13,stun:30,kb:1,big:1,sp:1});
  if(k==='ult') {
    if(t<=23 && airborne(D)) {
      A.x=D.x+(D.x>STAGE/2?-62:62); A.face=Math.sign(D.x-A.x);
      A.y=D.y; A.vy=0; A.inv=3;
      if([1,8,15,23].includes(t)) {
        const last=t===23;
        land(w,A,D,{dmg:last?12:6,stun:18,kb:last?7:0,lift:last?-12:2,big:last},{ult:1});
      }
    }
  }
  if(t>=(k==='ult'?39:k==='skill'?30:22)) A.mv=null;
}

function act(w, A, D, e) {
  const m = mvOf(A.c, A.mv), t = ++A.t, k = A.mv, dx = (D.x - A.x) * A.face;
  if(A.c.id==='yasuo') {
    if(['sp','skill','ult'].includes(k)) return windMove(w,A,D,e,k,t,dx);
    if(k==='evade') {
      if(e.s && readySkill(A,'sp') && !A.spin) {
        A.energy-=20; A.cd.sp=65; A.q.shift(); A.spin=1; A.blade=SHEATHE_FRAMES;
      }
      if(A.spin && !A.did && t>=8) { windStrike(w,A,D,true); A.did=1; }
      A.vx=A.evadeDir*(t<14?16:4);
      if(t>=16) A.mv=null;
      return;
    }
  }
  if (k === 'evade') {
    A.vx = A.evadeDir * (A.y < 0 ? 8 : 10); if (t < 9) A.inv = Math.max(A.inv,2);
  } else if (k === 'skill') {
    advancedSkill(w,A,D,t);
  } else if (k === 'sp') {
    A.vx *= .7;
    if (A.c.custom) customAct(w, A, D, k, t, dx);
    else if (A.c.id === 'meo') { if (t === 2) ev(w, 'taunt'); }
    else if (A.c.id === 'cam') { // cúi né (không trúng đòn), rồi lao vào móc
      A.duck = t < 10; if (t >= 2 && t <= 15) A.inv = Math.max(A.inv, 1); if (t === 9) ev(w, 'dash', { x:A.x });
      if (t >= 9 && t <= 17 && !A.did) A.vx = A.face * 7.5;
      if (!A.did && t >= 11 && t <= 18 && dx > -14 && dx < 84 && D.y > -70) A.did = land(w, A, D, { dmg:9, stun:24, kb:6, lift:5, big:1, sp:1, hy:-62 });
    }
    else if (A.c.id === 'ly') { // xua tay: dội ngược gạch và tim, đẩy lùi người đứng gần
      if (t === 9) ev(w, 'palm', { x:A.x + A.face * 58, y:-72 });
      if (t >= 5 && t <= 22) for (const p of w.pr) if (p.o === D && !MUA(p) && !p.did && (p.x - A.x) * A.face > -20 && (p.x - A.x) * A.face < 92) { p.o = A; p.d = A.face; p.n = 0; p.vx = A.face * 8; p.y = -76; p.vy = p.g ? -1.6 : 0; p.life = 120; ev(w, 'parry', { x:p.x, y:p.y, who:idx(w, A) }); }
      if (!A.did && t >= 9 && t <= 14 && dx > -14 && dx < 100 && -74 > D.y - bodyH(D) - 10 && -74 < D.y + 14) A.did = land(w, A, D, { dmg:8, stun:24, kb:11, big:1, sp:1, hy:-74 });
    }
    else if (A.c.id === 'u') { if (t === 14) { w.pr.push({ k:'banh', o:A, x:A.x + A.face * 44, y:-58, vx:A.face * 5, vy:-3, g:.3, r:14, life:130, m:{ dmg:8, stun:24, kb:4, big:1, sp:1 } }); ev(w, 'throw'); } } // bánh cá nảy trên sàn
    else if (A.c.id === 'rach') { if (t === 14) { w.pr.push({ k:'dep', o:A, d:A.face, n:0, x:A.x + A.face * 50, y:-66, vx:A.face * 8.4, vy:0, g:0, r:15, life:140, m:{ dmg:6, stun:22, kb:3, big:1, sp:1 } }); ev(w, 'throw'); } } // dép bay ra rồi quay về, mỗi lượt trúng được một lần
    else if (A.c.id === 'vit') { if (t === 14) { w.pr.push({ k:'gio', o:A, x:A.x + A.face * 58, y:-62, vx:A.face * 6.5, vy:0, g:0, r:18, life:90, m:{ dmg:8, stun:24, kb:4, big:1, sp:1 } }); ev(w, 'swing'); } } // luồng gió bay nhanh nhưng không hết màn
    else if (A.c.id === 'vang') { // nhảy xoay tới trước: qua được đòn thấp, ngồi xuống là né được
      if (t === 6) { A.vy = -7.5; A.y = -1; ev(w, 'jump', { x:A.x }); } if (t >= 6 && A.y < 0) A.vx = A.face * 4.6;
      if (!A.did && t >= 8 && t <= 26 && dx > -20 && dx < 82 && A.y - 50 > D.y - bodyH(D) - 10 && A.y - 50 < D.y + 14) A.did = land(w, A, D, { dmg:9, stun:24, kb:6, lift:5, big:1, sp:1, hy:-55 });
    }
    else if (A.c.id === 'hong') { // chỉ tay: trúng rất xa, phải đứng đỡ hoặc nhảy qua
      if (t === 13) ev(w, 'point', { x:A.x });
      if (!A.did && t >= 14 && t <= 17 && dx > -14 && dx < 250 && D.y > -46) A.did = land(w, A, D, { dmg:8, stun:22, kb:5, big:1, sp:1, lv:'high', hy:-60 });
    }
    else if (A.c.id === 'gau') { // bước tới vả một phát thật đau, ra đòn chậm
      if (t === 10) ev(w, 'swing'); if (t >= 6 && t <= 12) A.vx = A.face * 3.6;
      if (!A.did && t >= 12 && t <= 17 && dx > -14 && dx < 104 && D.y > -70) A.did = land(w, A, D, { dmg:11, stun:26, kb:8, lift:4, big:1, sp:1, hy:-74 });
    }
    else if (A.c.id === 'cho') { // lướt xe trượt tông thẳng
      if (t === 7) ev(w, 'dash', { x:A.x }); if (t >= 7 && t <= 25 && !A.did) A.vx = A.face * 8.6;
      if (!A.did && t >= 8 && t <= 25 && dx > -14 && dx < 76 && D.y > -58) A.did = land(w, A, D, { dmg:8, stun:24, kb:7, lift:5, big:1, sp:1, hy:-40 });
    }
    else if (A.c.id === 'ca') { // tay dài: trúng thì kéo đối thủ lại sát mình; ngồi xuống là né được
      if (t === 14) ev(w, 'arm');
      if (!A.did && t >= 14 && t <= 23 && dx > -14 && dx < armL(t) + 30 && -84 > D.y - bodyH(D) && -84 < D.y + 14) { A.did = land(w, A, D, { dmg:7, stun:27, kb:0, sp:1, hy:-78 }); if (A.did === 1) D.vx = -A.face * Math.max(0, dx - 68) * .14; }
    }
    else if (t === 14) { w.pr.push(A.c.id === 'xanh' ? { k:'brick', o:A, x:A.x + A.face*34, y:-92, vx:A.face*6, vy:-3.6, g:.2, r:13, life:120, m:{ dmg:8, stun:24, kb:4, big:1, sp:1 } } : { k:'heart', o:A, x:A.x + A.face*62, y:-78, vx:A.face*5, vy:0, g:0, r:16, life:150, m:{ dmg:8, stun:24, kb:4, big:1, sp:1 } }); ev(w, A.c.id === 'xanh' ? 'throw' : 'heart'); }
  } else if (k === 'ult') {
    A.vx = 0; A.inv = Math.max(A.inv, t < 14 ? 2 : 0);
    if (A.c.custom) customAct(w, A, D, k, t, dx);
    else if (A.c.id === 'xanh') {
      if (t === 16) ev(w, 'wail');
      if (t >= 18 && t <= 90 && (t - 18) % 8 === 0 && Math.abs(dx) < 235) { const last = t >= 90; land(w, A, D, { dmg:last ? 6 : 3.4, stun:22, kb:last ? 9 : 1.2, lift:last ? 9 : 0, big:last }, { ult:1, y:D.y - 70 }); }
    } else if (A.c.id === 'cam') { // đòn đầu trúng thì ra cả chuỗi; bị đỡ hoặc hụt thì dừng
      if (t === 16) ev(w, 'dash', { x:A.x });
      if (t >= 16 && t <= 28 && !A.did && dx > 58) A.vx = A.face * 9.5;
      if (!A.did && t >= 26 && t <= 30 && dx > -14 && dx < 96 && D.y > -110) A.did = land(w, A, D, { dmg:5, stun:30, kb:1, sp:1, hy:-70 }, { ult:1 });
      if (A.did === 1) {
        A.inv = Math.max(A.inv, 2); if (D.hp > 0 && t < 118) A.vx = Math.max(-9, Math.min(9, (dx - 62) * .3)) * A.face;
        const b = t > 30 && BOX.find(q => q[0] === t && q[2]);
        if (b) { const last = b[1] === 'hay'; if (D.hp > 0) { D.y = 0; D.vy = 0; D.fall = false; } land(w, A, D, { dmg:b[2], stun:30, kb:last ? 10 : 1, lift:last ? 9 : 0, big:last || b[1] === 'upper', sp:1, hy:b[1] === 'upper' ? -96 : -70 }, { ult:1 }); }
      }
    } else if (A.c.id === 'rach') { // ngồi chìa bát, cả xóm phía sau quăng đồ tới chỗ đối thủ: chạy hoặc đỡ
      if (t === 6) ev(w, 'call');
      if (t >= 20 && t <= 92 && (t - 20) % 8 === 0) { const n = (t - 20) / 8, last = n === 9; w.pr.push({ k:'gao', o:A, n, x:D.x - A.face * 150, y:-260, vx:A.face * 5, vy:2, g:.3, r:last ? 30 : 18, life:90, m:{ dmg:last ? 9 : 3, stun:28, kb:last ? 8 : .4, lift:last ? 9 : 0, big:last } }); if (n % 2 === 0) ev(w, 'swing'); }
    } else if (A.c.id === 'ly') { // cọc tiền rơi từ trên trời theo chỗ đối thủ đang đứng: chạy hoặc đỡ
      if (t === 10) ev(w, 'cash');
      if (t >= 16 && t <= 88 && (t - 16) % 8 === 0) { const n = (t - 16) / 8, last = n === 9; w.pr.push({ k:'tien', o:A, n, x:D.x + LECH[n], y:-330, vx:0, vy:7, g:.25, r:last ? 34 : 20, life:90, m:{ dmg:last ? 9 : 3, stun:28, kb:last ? 8 : .4, lift:last ? 9 : 0, big:last } }); }
    } else if (A.c.id === 'u') { // cuộn tròn lăn qua lăn lại, lượt trúng thứ năm hất tung. Nhảy qua là né được, đỡ được thì dừng
      if (t === 1) { A.rd = A.face; A.n = 0; A.ht = -99; } if (t === 14) ev(w, 'roll');
      if (lan(A)) {
        const s = (D.x - A.x) * A.rd; if (s < -84 || (A.rd > 0 ? A.x > STAGE - 40 : A.x < 40)) { A.rd = -A.rd; ev(w, 'dash', { x:A.x }); }
        A.vx = A.rd * 10;
        if (t - A.ht > 12 && Math.abs(dx) < 58 && D.y > -72) { const last = A.n === 4; dung(A, D); const z = land(w, A, D, { dmg:last ? 10 : 6.5, stun:30, kb:last ? 10 : 0, lift:last ? 11 : 0, big:1, sp:1 }, { ult:1, dir:A.rd, y:D.y - 50 }); if (z) { A.ht = t; A.n = z === 2 ? 5 : A.n + 1; A.did = z; } }
      }
      if (A.did === 1) A.inv = Math.max(A.inv, 2);
    } else if (A.c.id === 'vang') { // lái xe tải tông, trúng thì ủi đối thủ đi rồi hất tung
      if (t === 1) A.ht = 0; if (t === 12) ev(w, 'horn');
      if (t >= 18 && t < (A.did === 1 ? 92 : 62) && A.did !== 2) A.vx = A.face * (A.did === 1 ? 6 : 11);
      if (!A.did && t >= 18 && t < 62 && dx > -14 && dx < 98 && D.y > -84) { A.did = land(w, A, D, { dmg:8, stun:30, kb:0, big:1, sp:1 }, { ult:1, y:D.y - 60 }); A.ht = t; }
      if (A.did === 1) {
        A.inv = Math.max(A.inv, 2); if (t <= 92 && D.hp > 0) { D.x += (A.x + A.face * 86 - D.x) * .5; D.vx = 0; }
        if (t > A.ht && (t === 92 || t < 88 && (t - A.ht) % 10 === 0)) { const last = t === 92; dung(A, D); land(w, A, D, { dmg:last ? 10 : 3, stun:30, kb:last ? 11 : 0, lift:last ? 10 : 0, big:last, sp:1 }, { ult:1, y:D.y - 50 }); }
      }
    } else if (A.c.id === 'hong') { // tụ rồi nổ bốn đợt quanh người: lùi ra xa hoặc đỡ
      A.inv = Math.max(A.inv, t < 34 || A.did === 1 ? 2 : 0); if (t === 14) ev(w, 'charge');
      if (t >= 36 && t <= 72 && (t - 36) % 12 === 0) { const last = t === 72; ev(w, 'boom', { x:A.x }); if (Math.abs(dx) < 205) { dung(A, D); const z = land(w, A, D, { dmg:last ? 13 : 8, stun:26, kb:last ? 11 : .6, lift:last ? 10 : 0, big:1, sp:1 }, { ult:1, y:D.y - 60 }); if (z) A.did = z; } }
    } else if (['cho', 'gau', 'vit'].includes(A.c.id)) { // lao vào cắn (hoặc vả, chém), trúng cú đầu thì dính liên tục. Vịt ngồi mài dao thêm 12 bước rồi mới lao
      const vit = A.c.id === 'vit'; if (vit) { if (t < 26) A.inv = Math.max(A.inv, 2); if (t === 3 || t === 10 || t === 17) ev(w, 'mai', { x:A.x + A.face * 34 }); } lao(w, A, D, vit ? t - 12 : t, dx);
    } else if (A.c.id === 'ca') { // cầm con cá to xoay vòng, vừa xoay vừa lấn tới: trúng cả hai bên, nhảy cao hoặc lùi xa là né được
      if (t > 14 && t < 92) { A.vx = Math.abs(dx) > 70 ? Math.sign(D.x - A.x) * 2.6 : 0; if ((t - 14) % 12 === 1) ev(w, 'swing'); }
      if (A.did === 1) A.inv = Math.max(A.inv, 2);
      if (SPIN.includes(t) && Math.abs(dx) < 138 && D.y > -92) { const last = t === 92; if (A.did === 1 && D.hp > 0 && D.y > -40) { D.y = 0; D.vy = 0; D.fall = false; } const z = land(w, A, D, { dmg:last ? 10 : 4.5, stun:24, kb:last ? 12 : .8, lift:last ? 10 : 0, big:last, sp:1 }, { ult:1, y:D.y - 60 }); if (z) A.did = z; }
    } else if (A.c.id === 'meo') { // tia sáng ngang tầm đầu, dài hết màn hình: ngồi xuống hoặc nhảy cao là né được
      if (t === 16) ev(w, 'beam');
      if (t >= 20 && t <= 80 && (t - 20) % 10 === 0 && dx > 0 && D.y - bodyH(D) < -88 && D.y > -96) { const last = t >= 80; land(w, A, D, { dmg:last ? 10 : 5, stun:22, kb:last ? 9 : 1.2, lift:last ? 9 : 0, big:last, sp:1 }, { ult:1, y:D.y - 80 }); }
    } else {
      if (t === 8) ev(w, 'call');
      if (t >= 14 && t <= 84 && (t - 14) % 10 === 0) { const n = (t - 14) / 10; w.pr.push({ k:'man', o:A, n, x:A.x - A.face * 190, y:-70, vx:A.face*9, vy:0, g:0, r:20, life:110, m:{ dmg:n === 7 ? 7 : 4, stun:26, kb:n === 7 ? 9 : 1, lift:n === 7 ? 9 : 0, big:n === 7 } }); }
    }
  } else {
    if (RUSH_MOVE[k]) { const r=RUSH_MOVE[k]; if (t>=r.start&&t<=r.end) A.vx=A.face*r.speed; else A.vx*=.82; }
    else if (!m.air) { A.vx *= .82; if (t === m.on - 1) A.vx += A.face * (m.big ? 3 : 1.8); }
    const h = A.y + m.hy;
    if (!A.did && t >= m.on && t <= m.off && dx > -14 && dx < m.rx && h > D.y - bodyH(D) - (m.tall ? 70 : 10) && h < D.y + 14) { A.did = land(w, A, D, m); A.hitT = t; }
    if (A.did === 1 && ['up','p3'].includes(k) && e.j && A.energy >= 10) {
      A.energy-=10; A.vy=-10.8; A.y=-1; A.jumps=1; A.vx=Math.max(-6,Math.min(6,(D.x-A.x)*.12)); A.ju=0; start(w,A,'jp'); return;
    }
    if (A.did === 1 && m.air && e.s && k === 'jp') { start(w,A,'jk'); return; }
    if (A.did && !m.air) { // huỷ đòn: nối combo hoặc chuyển sang chiêu
      const c = command(w, A, e);
      if (!RUSH_MOVE[k] && (c && MV[c].sp && k !== 'p3' && k !== 'up' && (!RUSH_MOVE[c] || A.did === 1) || c === 'ult')) { fire(w, A, c); return; } // chiêu và nộ huỷ được đòn thường
      const n = m.next && (e.p && e.modD ? 'sw' : e.p ? m.next.p : null); if (n) { start(w, A, n); return; }
    }
  }
  if (m.air ? A.y >= 0 : t >= het(A, k, m)) { A.mv = null; A.duck = false; }
}
function fire(w, A, c) {
  if (c === 'sp' || c === 'skill' || RUSH_MOVE[c]) {
    const resource = RUSH_MOVE[c] ? 'sp' : c;
    if (!readySkill(A,resource)) return;
    A.energy -= resource === 'sp' ? 20 : 35; A.cd[resource] = resource === 'sp' ? 65 : 160;
  }
  if(A.c.id==='yasuo' && c==='sp') A.wallCast=!!A.q[0]?.modD;
  start(w, A, c);
  if (c === 'ult') { A.q=[]; A.rage = 0; A.vx = 0; w.stop = 46; w.dark = 46; ev(w, 'ult', { who:idx(w, A) }); }
}

// Đọc phím cả khi hình đang khựng, nếu không phím bấm nhanh sẽ bị nuốt. Phím đòn bấm sớm xếp hàng tối đa 14 khung.
function read(w, A, raw) {
  const p = A.pv, on = k => raw[k] && (!p[k] || raw.E?.[k]); A.inp = raw; A.pv = raw; A.q ||= [];
  for (const k of ['p', 's', 'x']) if (on(k) && A.q.length < 4) A.q.push({ k, n:14, modU:!!raw.u, modD:!!raw.d });
  if (on('j')) A.ju = 3;
  if (on('v')) A.evadeBuffer = 3;
  if (on('o')) A.escapeBuffer = 3;
}
function stepF(w, A, D, raw) {
  read(w, A, raw); const B = A.face > 0 ? 'l' : 'r', e = {};
  for (const z of A.q) z.n--; A.q = A.q.filter(z => z.n > 0); if (A.q.length) { const q=A.q[0]; e[q.k]=true; e.modU=q.modU; e.modD=q.modD; } if (A.ju > 0) { A.ju--; e.j = true; } e.v=A.evadeBuffer>0; if(A.evadeBuffer>0) A.evadeBuffer--; e.o=A.escapeBuffer>0; if(A.escapeBuffer>0) A.escapeBuffer--;
  if(A.c.id==='yasuo') {
    if(A.wall>0) A.wall--;
    if(A.flash>0) A.flash--;
    if(A.stackTime>0 && !--A.stackTime) A.stacks=0;
    if(A.mv && (A.mv!=='evade'||A.spin)) A.blade=SHEATHE_FRAMES;
    else if(A.blade>0 && !--A.blade && !A.stun && !A.down) ev(w,'steel');
    if(A.mv!=='evade') A.spin=0;
    if(A.mv==='evade' && A.spin && A.t===0) ev(w,'steel');
    if(!A.stun && !A.down && !A.fall && (!A.mv || A.mv==='evade'))
      A.flow=Math.min(100,(A.flow||0)+Math.abs(A.vx)/6);
  }
  if (A.inv > 0) A.inv--;
  const alive = A.hp > 0 && !w.over;
  for (const key of Object.keys(A.cd)) if (A.cd[key]>0) A.cd[key]--;
  if (alive) A.energy=Math.min(100,A.energy+.12);
  if (alive && e.o && !A.down && (A.stun || A.fall) && !A.cd.evade && A.energy >= 40) {
    A.energy-=40; A.cd.evade=150;
    A.stun=0; A.fall=false; A.bs=0; A.combo=0; A.jug=0; A.evadeDir=raw[B]?-A.face:A.face;
    A.vy=0; start(w,A,'evade'); A.q=[]; A.inv=9; ev(w,'dash',{x:A.x}); return;
  }
  if (alive && e.v && !A.down && !A.stun && !A.fall && !A.bs && !A.mv && !A.cd.evade && A.energy>=25) {
    if(A.c.id==='yasuo' && e.s && !A.cd.sp && A.energy>=45) {
      A.spin=1; A.energy-=20; A.cd.sp=65; A.blade=SHEATHE_FRAMES;
    }
    A.energy-=25; A.cd.evade=65; A.evadeDir=raw[B]?-A.face:A.face;
    A.vy=0; start(w,A,'evade'); A.q=[]; A.inv=9; ev(w,'dash',{x:A.x}); return;
  }
  if (A.down > 0) { A.vx *= .85; if (A.hp > 0 && --A.down === 0) A.inv = 16; }
  else if (A.stun > 0 || A.fall) { if (A.stun > 0) A.stun--; }
  else if (A.bs > 0) { A.bs--; }
  else if (A.mv) act(w, A, D, e);
  else if (alive) {
    if (A.y === 0) {
      A.combo = 0; A.face = D.x >= A.x ? 1 : -1; A.duck = !!raw.d;
      const c = command(w, A, e);
      if (c) fire(w, A, c);
      else if (e.j) { A.ju=0; A.jumps=1; A.vy = -10.2; A.y = -1; A.vx = ((raw.r ? 1 : 0) - (raw.l ? 1 : 0)) * 3.2; A.duck = false; ev(w, 'jump', { x:A.x }); }
      else {
        const dir = (raw.r ? 1 : 0) - (raw.l ? 1 : 0), fw = dir * A.face;
        let v = A.duck ? 0 : dir * (fw > 0 ? A.c.spd : A.c.back);
        A.vx += (v - A.vx) * .5; if (dir && !A.duck) A.walk += A.c.id==='yasuo' ? A.vx*A.face/12 : .13*fw;
      }
    } else {
      if (e.j && A.jumps<2) { A.jumps++; A.ju=0; A.vy=-9; ev(w,'jump',{x:A.x}); }
      const c = command(w, A, e); if (c) fire(w, A, c);
    }
  }
  A.x += A.vx; if (A.y < 0 || A.vy < 0) { A.y += A.vy; A.vy += G; }
  if (A.y >= 0) { const f = A.fall; A.y = 0; A.vy = 0; A.jumps=0; if (f) { A.fall = false; A.stun = 0; A.down = A.hp > 0 ? 34 : 999; A.vx *= .5; ev(w, 'thud', { x:A.x }); } }
  if (A.stun || A.bs || !alive) A.vx *= .86;
}

function step(w, i0, i1) {
  if (w.dark > 0) w.dark--; if (w.stop > 0) { w.stop--; read(w, w.f[0], i0); read(w, w.f[1], i1); return; }
  w.t++; if (!w.over) w.time--;
  const [A, B] = w.f;
  if (w.t % 2) { stepF(w, A, B, i0); stepF(w, B, A, i1); } else { stepF(w, B, A, i1); stepF(w, A, B, i0); }
  const gap = B.x - A.x, s = Math.sign(gap) || 1, min = 54;
  if (Math.abs(gap) < min && Math.abs(A.y - B.y) < 80 && !lan(A) && !lan(B) && !A.down && !B.down) { const q = (min - Math.abs(gap)) / 2 * s; A.x -= q; B.x += q; }
  const far = STAGE - 72; // Camera zooms out to keep long-range fights visible.
  if (Math.abs(B.x - A.x) > far) { const q = (Math.abs(B.x - A.x) - far) / 2 * Math.sign(B.x - A.x); A.x += q; B.x -= q; }
  for (const f of w.f) f.x = Math.max(36, Math.min(STAGE - 36, f.x));
  for (const p of w.pr) {
    const D = p.o === A ? B : A; p.life--; p.x += p.vx; p.y += p.vy; p.vy += p.g;
    if(D.wall>0 && !MUA(p) && p.y>-200 && Math.abs(p.x-D.wallX)<=p.r+Math.abs(p.vx)){
      p.life=0; ev(w,'block',{x:D.wallX,y:p.y}); continue;
    }
    if(Number.isFinite(p.remaining)){p.remaining-=Math.max(Math.abs(p.vx),Math.abs(p.vy));if(p.remaining<0){p.life=0;continue;}}
    if(p.effect==='seal'&&p.y>-8){p.life=0;ev(w,'boom',{x:p.x});continue;}
    if (p.k === 'banh' && p.y > -14) { p.y = -14; p.vy = -4.8; }
    if (p.k === 'dep') { const cu = p.vx * p.d; p.vx -= p.d * .19; if (cu > 0 && p.vx * p.d <= 0) { p.did = 0; p.n = 1; p.m = { ...p.m, dmg:4 }; } if (p.n && (p.x - p.o.x) * p.d < 14) { p.life = 0; continue; } } // tới đầu đường thì quay lại tay chủ
    if ((p.k === 'brick' || p.k === 'tien' || p.k === 'gao') && p.y > -8) { p.life = 0; ev(w, 'crack', { x:p.x }); continue; }
    if (!p.did && Math.abs(D.x - p.x) < p.r + 24 && p.y + p.r > D.y - bodyH(D) && p.y - p.r < D.y) {
      const r = land(w, p.o, D, p.m, { proj:1, ult:MUA(p), dir:p.k === 'dep' ? p.d : Math.sign(p.vx), y:p.y }); if (r) { p.did = 1; if (p.k !== 'man' && p.k !== 'dep') p.life = 0; }
    }
  }
  const sh = w.pr.filter(p => !MUA(p) && p.life > 0); // hai chiêu chạm nhau thì triệt tiêu
  for(let i=0;i<sh.length;i++)for(let j=i+1;j<sh.length;j++)if(sh[i].life>0&&sh[j].life>0&&sh[i].o!==sh[j].o&&Math.abs(sh[i].x-sh[j].x)<sh[i].r+sh[j].r&&Math.abs(sh[i].y-sh[j].y)<sh[i].r+sh[j].r){sh[i].life=sh[j].life=0;ev(w,'block',{x:(sh[i].x+sh[j].x)/2,y:(sh[i].y+sh[j].y)/2});}

  w.pr = w.pr.filter(p => p.life > 0 && p.x > -260 && p.x < STAGE + 260);
  if (!w.over && (A.hp <= 0 || B.hp <= 0 || w.time <= 0)) { w.over = true; w.win = Math.abs(A.hp - B.hp) < .01 ? -1 : A.hp > B.hp ? 0 : 1; if(w.f[w.win]?.c.id==='yasuo') { w.f[w.win].blade=30; w.f[w.win].mv=null; } ev(w, 'ko', { win:w.win, time:A.hp > 0 && B.hp > 0 }); }
}

function horizontalCut(f) {
  return f.mv==='p1' ? f.horizontal : !f.horizontal;
}
function pose(w, f) {
  if(f.c.id==='yasuo' && f.hp>0 && !f.down && !f.fall && !f.stun && !f.bs) {
    if(w.over && w.win===idx(w,f)) return f.blade>10?'lower':f.blade?'insert':'win';
    if(f.flash>3 && f.mv && f.mv!=='ult' && f.mv!=='p1') return 'insert';
    // Contact at ticks 5, 5 and 6 respectively. Keep recovery out of the windup.
    const t=f.t;
    if(f.mv==='p1'||f.mv==='p2') {
      const opening=f.mv==='p1';
      if(horizontalCut(f)) {
        if(t<3) return opening?'grip':'angleHigh';
        if(t<5) return opening?'drawSide':'angleMid';
        return t<8?'sideCut':t<12?'sideEnd':t<15?'sideCut':'angleMid';
      }
      if(t<3) return opening?'grip':'sideEnd';
      return t<5?'angleLow':t<7?'angleMid':t<12?'angleHigh':t<15?'angleMid':'sideCut';
    }
    if(f.mv==='sp') return f.wallCast?'block':t<4?'low':t<6?'rise':t<11?'punch':t<15?'cut':t<18?'rise':'ready';
    if(f.mv==='p3'||f.mv==='up'||f.mv==='skill') {
      const phase=t-(f.mv==='skill'?9:f.mv==='up'?5:6);
      return phase< -3?'coilLow':phase<0?'low':phase<2?'rise':phase<7?'lift':phase<11?'upper':phase<15?'high':'ready';
    }
    if(f.mv==='sw') return t<5?'coilLow':t<7?'low':t<12?'sweep':t<17?'finish':'crouch';
    if(f.mv==='jp'||f.mv==='jk') return t<3?'coil':t<5?'high':t<8?'cut':t<13?'finish':'jump';

    if(f.mv==='ult') return t>=25?'ready':['coil','high','cut','finish','low','rise','lift','upper'][t%8];
    if(f.mv==='evade') return f.spin?'throw':'dash';
    if(!f.mv && !f.y && !f.duck && Math.abs(f.vx)>.8)
      return f.blade>SHEATHE_FRAMES/2?'armedRun':'walk';
    if(!f.mv && f.blade && !f.duck && !f.y)
      return f.blade>SHEATHE_FRAMES/2?'lower':'insert';
  } // dáng cần vẽ
  if (f.mv === 'skill') return f.c.id === 'tuan' ? 'upper' : f.t<10?'tw':'throw';
  if (f.mv === 'evade') return 'dash';
  if (f.down || (f.hp <= 0 && f.y === 0)) return 'ko'; if (f.fall || f.stun) return 'hurt'; if (f.bs) return 'block';
  if (f.c.custom && f.mv === 'sp') return f.c.id === 'kinh' ? 'block' : f.c.id === 'tuan' ? (f.t < 6 ? 'crouch' : 'kick') : f.t < (f.c.id === 'hiep' ? 18 : 10) ? 'tw' : 'throw';
  if (f.c.custom && f.mv === 'ult') return f.t < 18 ? 'crouch' : f.c.id === 'tuan' ? 'kick' : 'ult';
  if (f.mv === 'ult') switch (f.c.id) {
    case 'u': return f.t <= 14 ? 'crouch' : lan(f) ? 'ball' : 'idle';
    case 'vang': return f.t < 12 ? 'win' : 'throw';
    case 'hong': return f.t < 34 ? 'crouch' : 'win';
    case 'gau': return f.t < 15 ? 'tw' : f.did === 1 ? (f.t < 104 ? (f.t >> 2 & 1 ? 'slap' : 'punch') : 'win') : f.t < 34 ? 'slap' : 'idle';
    case 'rach': return 'xin';
    case 'vit': return f.t < 24 ? 'mai' : f.t < 27 ? 'tw' : f.did === 1 ? (f.t < 116 ? (f.t >> 2 & 1 ? 'throw' : f.t >> 3 & 1 ? 'upper' : 'tw') : 'win') : f.t < 46 ? 'throw' : 'idle';
    case 'cho': return f.t < 15 ? 'tw' : f.did === 1 ? (f.t < 104 ? 'mad' : 'idle') : f.t < 34 ? 'mad' : 'crouch';
  }
  if (f.mv === 'sp') switch (f.c.id) {

    case 'vang': return f.t < 6 ? 'crouch' : f.y < 0 ? 'spin' : 'crouch';
    case 'hong': return f.t < 12 ? 'tw' : f.t < 28 ? 'point' : 'idle';
    case 'gau': return f.t < 12 ? 'tw' : f.t < 27 ? 'slap' : 'idle';
    case 'cho': return f.t < 6 ? 'crouch' : f.t < 28 ? 'scoot' : 'idle';
  }
  if (f.mv === 'ult' && f.c.id !== 'cam') return f.c.id === 'xanh' ? (f.t < 16 || f.t > 98 ? 'breath' : 'ult') : 'ult';
  if (f.c.id === 'meo' && f.mv === 'sp') return f.t <= 24 ? 'meme' : 'idle';
  if (f.c.id === 'ly' && f.mv === 'sp') return f.t < 5 ? 'tw' : f.t < 28 ? 'throw' : 'idle';
  if (f.c.id === 'cam') {
    if (f.mv === 'ult') { if (f.t > 38 && f.did !== 1) return 'duck'; let p = 'idle'; for (const q of BOX) if (f.t >= q[0]) p = q[1]; return p; }
    if (f.mv === 'sp') return f.t < 9 ? 'duck' : f.t < 11 ? 'wind' : f.t < 26 ? 'hookR' : 'idle';
    if (f.mv === 'p2' && f.t > 4 && f.t <= 10) return 'hookL';
  }
  if (f.mv) return MV[f.mv].f.find(([n]) => f.t <= n)[1];
  if (w.over && w.win === idx(w, f)) return 'win'; if (f.y < 0) return 'jump'; if (f.duck) return 'crouch';
  if (Math.abs(f.vx) > .8) return 'walk'; return 'idle';
}

// Máy: xếp hàng một chuỗi phím như người chơi. lv 0 dễ, 1 vừa, 2 khó
function bot(lv, rnd = Math.random) {
  let q = [], wait = 0; const T = [24, 12, 5][lv], aggr = [.4, .7, .92][lv], grd = [.18, .5, .8][lv];
  const tap = (k, n = 8, o = {}) => [[2, { ...o, [k]:1 }], [n, { ...o }]];
  return (w, me) => {
    const A = w.f[me], D = w.f[1 - me], F = A.face > 0 ? 'r' : 'l', B = A.face > 0 ? 'l' : 'r', d = Math.abs(D.x - A.x);
    const cat = A.c.id === 'meo', dodge = cat || A.c.id === 'cam' || A.c.id === 'ly';
    const out = o => { const r = {}; for (const k in o) r[k === 'F' ? F : k === 'B' ? B : k] = o[k]; return r; };
    if (lv && (A.stun || A.fall) && !A.down && A.energy>=40 && !A.cd.evade && rnd()<.08) return {o:1};
    if (A.stun || A.fall || A.down) q = [];
    if (!q.length && wait-- <= 0) {
      wait = rnd() * T | 0; const r = rnd();
      const shot = w.pr.some(p => p.o === D && Math.abs(p.x - A.x) < 150), dmv = D.mv && MV[D.mv];
      const leap = [[2, { j:1, F:1 }], [20, {}]];
      if ((shot || (dmv && d < 125) || D.mv === 'ult') && rnd() < grd) q = dodge && shot && D.mv !== 'ult' ? leap : D.mv === 'ult' || !shot || rnd() < .6 ? [[D.mv === 'ult' ? 40 : 14, { d:1 }]] : leap;
      else if (A.rage >= 100 && (A.c.id!=='yasuo'||airborne(D)) && r < aggr * .6 && d < 200) q = [[2, { x:1 }], [10, {}]];
      else if (A.energy<25 && d>160) q = [[35,{}]];
      else if (readySkill(A,'skill') && d<230 && r<aggr*.4) q = [[2,{u:1,s:1}],[20,{}]];
      else if (A.y===0 && RUSH[A.c.id] && readySkill(A,'sp') && d<RUSH[A.c.id].range && r<aggr*.8) q = [[2,{d:1,s:1}],[20,{}]];
      else if (D.y < -30 && d < 90 && r < aggr) q = [[2, { u:1 }], [2, { u:1, p:1 }], [20, {}]];
      else if (A.c.id === 'ca' && d > 110 && d < 245 && !D.duck && r < aggr * .35) q = leap;
      else if (A.c.id === 'ly' && d < 96 && r > 1 - aggr * .12) q = leap;
      else if (A.c.id === 'vang' && d > 70 && d < 150 && !D.duck && r < aggr * .28) q = leap;
      else if (A.c.id === 'hong' && d > 100 && d < 245 && r < aggr * .32) q = leap;
      else if (['gau', 'tuan', 'hiep'].includes(A.c.id) && d > 40 && d < 104 && r < aggr * .4) q = leap;
      else if (A.c.id === 'cho' && d > 80 && d < 190 && r < aggr * .28) q = leap;
      else if (A.c.id === 'cam' && d > 80 && d < 150 && r < aggr * .3) q = leap;
      else if (cat && d < 130 && !D.mv && r > 1 - grd * .2) q = leap;
      else if (d < (cat ? 76 : 88) && r < aggr) {
        const c = rnd();
        q = c < .25 ? [...tap('p'), ...tap('p'), ...tap('p', 20)] : c < .45 ? [...tap('p'), ...tap('p'), ...tap('p', 18)] : c < .6 ? [...tap('p'), ...tap('p', 10, {d:1})]
          : c < .75 && lv && !cat ? [...tap('p'), ...tap('p', 4), ...[[2,{u:1,p:1}],[20,{}]]] : c < .88 ? [[3, { d:1 }], [2, { d:1, p:1 }], [20, {}]] : [...tap('p', 14)];
      }
      else if (d > 170 && r < aggr * .45) q = [[2, { F:1 }], [2, {}], [2, { F:1 }], [2, { F:1, p:1 }], [20, {}]];
      else if (d > 110 && d < 230 && r < aggr * .3) q = [[2, { F:1 }], [2, {}], [2, { F:1 }], [2, { F:1, p:1 }], [20, {}]];
      else if (d < 190 && r < aggr * .4) q = [[3, { j:1, F:1 }], [16, { F:1 }], [2, { p:1 }], [12, {}]];
      else if (cat && d < 100) q = [[4, { F:1 }]]; // tay ngắn nên phải áp sát thêm
      else q = [[8 + rnd() * 14 | 0, rnd() < .74 ? { F:1 } : { B:1 }]];
    }
    if (!q.length) return {}; const o = q[0][1]; if (--q[0][0] <= 0) q.shift(); return out(o);
  };
}
// Trùm thứ n (tính từ 0) của chế độ đánh boss: nhân vật k nhưng trâu hơn và đánh đau hơn, càng về sau càng gắt
const trum = (k, n) => ({ ...CHARS[k], name:'Trùm ' + CHARS[k].name, hp:Math.min(400, 140 + n * 20), pow:Math.min(1.8, 1 + n * .06), lv:Math.min(2, n / 3 | 0), boss:1 }); // lv: độ khôn của máy cầm trùm
if (typeof module !== 'undefined') module.exports = { skillOf, CHARS, MV, world, step, bot, pose, trum };
