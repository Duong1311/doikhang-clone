'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const { setTimeout: pause } = require('node:timers/promises');
const fs = require('node:fs');
const path = require('node:path');
const net = require('node:net');
const vm = require('node:vm');
const { webcrypto } = require('node:crypto');
const { WebSocket } = require('ws');
const { createGameServer } = require('../server');

for (const [id, name, index] of [['kinh', 'Phú', 13], ['duong', 'Dương', 14], ['tuan', 'Tuấn', 15], ['hiep', 'Anh Hiệp', 16], ['ninh', 'Ninh', 17]]) test(name + ': special and ultimate damage, recover, and stay deterministic', () => {
  const { CHARS, world, step, pose } = require('../public/sim');
  const fighter = CHARS.find(c => c.id === id);
  assert.ok(fighter);
  assert.equal(CHARS[index], fighter);
  assert.equal(fighter.name, name);
  for (const move of ['sp', 'ult']) {
    const run = () => {
      const w = world(fighter, CHARS[0]);
      w.f[0].x = 450; w.f[1].x = 520;
      w.f[0].mv = move; w.f[0].t = 0;
      for (let i = 0; i < 180; i++) {
        if (id === 'kinh' && move === 'sp' && i === 6) { w.f[1].mv = 'p1'; w.f[1].t = 0; }
        step(w, { E:{} }, { E:{} });
        assert.ok(['idle', 'walk', 'jump', 'crouch', 'pw', 'punch', 'pf', 'kick', 'sweep', 'upper', 'tw', 'throw', 'block', 'hurt', 'ko', 'win', 'breath', 'ult', 'dash', 'slap'].includes(pose(w, w.f[0])));
      }
      assert.ok(w.f[1].hp < CHARS[0].hp);
      assert.notEqual(w.f[0].mv, move);
      return JSON.stringify(w);
    };
    assert.equal(run(), run());
  }
});

async function until(check) {
  const deadline = Date.now() + 6000;
  while (!check()) { assert.ok(Date.now() < deadline, 'Timed out'); await pause(10); }
}

test('Custom skills have different reach, timing, projectiles and counter rules', () => {
  const { CHARS, world, step } = require('../public/sim');
  const run = (id, move, distance = 70, duck = false, incoming = null) => {
    const hero = CHARS.find(c => c.id === id), w = world(hero, CHARS[0]);
    w.f[0].x = 400; w.f[1].x = 400 + distance;
    w.f[0].mv = move; w.f[0].t = 0;
    const trace = [], projectiles = new Set();
    for (let i = 0; i < 180; i++) {
      if (incoming && i === 6) { w.f[1].mv = incoming; w.f[1].t = 0; }
      step(w, {E:{}}, {E:{}, ...(duck ? {d:1} : {})});
      for (const p of w.pr) projectiles.add(p.k);
      if (i % 10 === 0) trace.push([w.f[0].x, w.f[1].hp]);
    }
    return { w, trace:JSON.stringify(trace), projectiles:[...projectiles] };
  };
  for (const move of ['sp', 'ult']) {
    const traces = ['kinh', 'duong', 'tuan', 'hiep', 'ninh'].map(id => run(id, move).trace);
    assert.equal(new Set(traces).size, 5, `${move} must have five distinct behaviors`);
  }
  const idleCounter = run('kinh', 'sp');
  assert.ok(idleCounter.w.f[1].hp < 100, 'Protective stance now releases sword qi after its parry window');
  const counter = run('kinh', 'sp', 70, false, 'p1');
  assert.equal(counter.w.f[0].hp, counter.w.f[0].c.hp);
  assert.ok(counter.w.f[1].hp < 100);
  assert.ok(run('kinh', 'sp', 70, false, 'sw').w.f[0].hp < 100, 'Low attacks bypass parry');
  assert.deepEqual(run('ninh', 'sp', 250).projectiles, ['orb']);
  assert.deepEqual(run('duong', 'sp', 250).projectiles, ['orb']);
  assert.ok(run('hiep', 'sp', 650).w.f[1].hp < 100, 'Spirit palm travels across the arena');
  assert.ok(run('ninh', 'ult', 350).w.f[1].hp < 100);
  assert.equal(run('ninh', 'ult', 350, true).w.f[1].hp, 100, 'Crouching avoids the beam');
  assert.ok(run('duong', 'ult', -100).w.f[1].hp < 100, 'Golden shockwaves hit behind the fighter');
  assert.deepEqual(run('duong', 'ult').projectiles, [], 'Golden ultimate must not fall back to summoned fighters');
});

test('LAN: static files, protocol validation, room lifecycle and two game clients', async t => {
  const { server, wss, rooms } = createGameServer();
  server.listen(0, '0.0.0.0');
  await once(server, 'listening');
  const base = `http://127.0.0.1:${server.address().port}`;
  const clients = [];
  t.after(async () => {
    for (const client of clients) client.terminate();
    for (const ws of wss.clients) ws.terminate();
    server.closeAllConnections();
    await new Promise(resolve => server.close(resolve));
  });
  assert.equal((await fetch(base)).status, 200);
  for (const sprite of ['anh-kinh', 'duong', 'tuan', 'hiep', 'ninh', 'kinh-skills', 'duong-skills', 'tuan-skills', 'hiep-skills', 'ninh-skills']) {
  const customSprite = await fetch(base + '/art/' + sprite + '.webp');
  assert.equal(customSprite.status, 200);
  assert.equal(Buffer.from(await customSprite.arrayBuffer()).toString('ascii', 8, 12), 'WEBP');
  }
  assert.match(await (await fetch(base)).text(), /Tìm kèo trong LAN/);
  assert.equal((await fetch(base + '/server.js')).status, 404);
  assert.equal((await fetch(base + '/..%5cserver.js')).status, 404);
  assert.equal((await fetch(base + '/%E0%A4%A')).status, 400);
  assert.equal((await fetch(base + '/%00.js')).status, 400);
  for (let i = 0; i < 40; i++) { // nâng cấp sai rồi ngắt đột ngột: máy chủ phải sống
    const raw = net.connect(server.address().port, '127.0.0.1'); raw.on('error', () => {});
    await once(raw, 'connect'); raw.write('GET /bad HTTP/1.1\r\nHost: x\r\nConnection: Upgrade\r\nUpgrade: websocket\r\n\r\n');
    setTimeout(() => raw.resetAndDestroy(), i % 5);
  }
  await pause(50);
  assert.equal((await fetch(base, { method: 'POST' })).status, 405);
  const info = await (await fetch(base + '/api/lan')).json();
  assert.equal(info.port, server.address().port);
  for (const url of info.urls) assert.match(url, /^http:\/\/\d+\.\d+\.\d+\.\d+:\d+$/);
  const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, '../sources.json'), 'utf8'));
  for (const file of manifest.files) {
    const response = await fetch(base + '/' + file.file.replace('public/', ''));
    assert.equal(response.status, 200, file.file);
    assert.equal(Number(response.headers.get('content-length')), file.bytes);
  }

  const connect = async (name, id, options) => {
    const client = new WebSocket(base.replace('http', 'ws') + `/ws/${name}?p=${id}`, options);
    clients.push(client); client.messages = [];
    client.on('message', data => client.messages.push(JSON.parse(data)));
    await once(client, 'open');
    return client;
  };
  const one = await connect('tran-test', 'a'.repeat(16));
  const two = await connect('tran-test', 'b'.repeat(16));
  one.send(JSON.stringify({ s: { g: { c: 4 } } }));
  await until(() => two.messages.some(m => m.s?.[1].g?.c === 4));
  one.send(JSON.stringify({ e: ['i', { frame: 100 }] }));
  await until(() => two.messages.some(m => m.e?.[2].frame === 100));
  assert.equal(two.messages.find(m => m.e).e[0], 'a'.repeat(16));
  const third = await connect('tran-test', 'c'.repeat(16));
  await until(() => third.messages.some(m => m.full));
  const again = await connect('tran-test', 'a'.repeat(16)); // nối lại cùng mã: thay kết nối cũ, không báo đầy
  await until(() => again.messages.some(m => m.all) && one.readyState === WebSocket.CLOSED);
  assert.ok(!again.messages.some(m => m.full) && !two.messages.some(m => m.x));
  again.close();
  await until(() => two.messages.some(m => m.x === 'a'.repeat(16)));
  two.send('{');
  await until(() => two.readyState === WebSocket.CLOSED);
  assert.equal(two._closeCode, 1007);
  await until(() => !rooms.has('tran-test'));
  for (const [name, id, options] of [
    ['bad-room', 'a'.repeat(16)],
    ['sanh', 'bad'],
    ['sanh', 'd'.repeat(16), { origin: 'http://untrusted.example' }],
  ]) {
    const invalid = new WebSocket(base.replace('http', 'ws') + `/ws/${name}?p=${id}`, options);
    clients.push(invalid);
    const [err] = await once(invalid, 'error');
    assert.match(err.message, /403/);
  }

  function gameClient(nick) {
    const owned = [];
    class TrackedSocket extends WebSocket { constructor(url) { super(url); owned.push(this); clients.push(this); } }
    const context = vm.createContext({
      crypto: webcrypto, WebSocket: TrackedSocket,
      location: { protocol: 'http:', host: `127.0.0.1:${server.address().port}` },
      setTimeout, clearTimeout, queueMicrotask, structuredClone, console,
    });
    context.window = context;
    for (const file of ['sim.js', 'mang.js', 'network.js']) vm.runInContext(fs.readFileSync(path.join(__dirname, '../public', file), 'utf8'), context);
    return { context, owned, nick, events: [] };
  }
  const a = gameClient('Bạn A'), b = gameClient('Bạn B');
  for (const c of [a, b]) {
    c.room = await c.context.claude.use('room');
    c.context.events = c.events;
    c.context.nickname = c.nick;
    c.context.testRoom = c.room;
    c.lobby = vm.runInContext('lobby(testRoom, () => nickname, (type, data) => events.push({type, data}))', c.context);
  }
  await until(() => a.room.connected() && b.room.connected() && a.room.peers().length === 2);
  a.lobby.room('abcde'); b.lobby.room('abcde');
  const poll = setInterval(() => { a.lobby.pull(); b.lobby.pull(); }, 10);
  t.after(() => clearInterval(poll));
  await until(() => a.events.some(e => e.type === 'match') && b.events.some(e => e.type === 'match'));
  const aHost = a.events.find(e => e.type === 'match').data.host;
  assert.notEqual(aHost, b.events.find(e => e.type === 'match').data.host);
  assert.equal(a.events.find(e => e.type === 'match').data.nick, 'Bạn B');
  await until(() => a.owned.length === 2 && b.owned.length === 2 && a.owned[1].readyState === 1 && b.owned[1].readyState === 1);
  a.lobby.send({ c: 2, rdy: 1 });
  await until(() => b.lobby.read()?.c === 2);
  for (const c of [a, b]) {
    c.context.me = c === a ? (aHost ? 0 : 1) : (aHost ? 1 : 0);
    c.rb = vm.runInContext('rollback(world(CHARS[13], CHARS[14]), me)', c.context);
    c.events.length = 0;
  }
  // Exercise the actual fast channel and rollback after deliberately different input.
  for (let frame = 0; frame < 180; frame++) {
    for (const c of [a, b]) {
      const special = ({50:{u:1,s:1},90:{d:1,s:1},125:{j:1},145:{v:1},160:{o:1}})[frame];
      c.rb.advance(special ? { ...special, E:special } : frame < 40 ? (c.context.me ? { l: 1 } : { r: 1 }) : { p: 1, E: frame % 18 === 0 ? { p: 1 } : {} });
      c.lobby.emit(c.rb.packet());
    }
    // Match packets are on the joined channel; consume events through the real lobby callback.
    await pause(2);
    for (const c of [a, b]) for (const event of c.events.splice(0)) if (event.type === 'pkt') c.rb.receive(event.data);
  }
  await until(() => {
    for (const c of [a, b]) for (const event of c.events.splice(0)) if (event.type === 'pkt') c.rb.receive(event.data);
    return a.rb.lag === -3 && b.rb.lag === -3;
  });
  assert.equal(a.rb.f, 180);
  assert.equal(JSON.stringify(a.rb.w), JSON.stringify(b.rb.w), 'Both players must see exactly the same world');
  assert.ok(a.rb.w.f.some(f => f.hp < f.c.hp), 'Players should deal damage');
  a.lobby.stop();
  await until(() => b.events.some(e => e.type === 'left'));
  b.lobby.stop();
  clearInterval(poll);
  await a.room.leave(); await b.room.leave();
});
