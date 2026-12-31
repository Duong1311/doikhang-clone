'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { WebSocketServer, WebSocket } = require('ws');

const PUBLIC = path.join(__dirname, 'public');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.webp': 'image/webp', '.ttf': 'font/ttf' };

function createGameServer() {
  const rooms = new Map();
  const server = http.createServer((req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    if (!['GET', 'HEAD'].includes(req.method)) { res.writeHead(405).end(); return; }
    let pathname;
    try { pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); }
    catch { res.writeHead(400).end(); return; }
    if (pathname.includes('\0')) { res.writeHead(400).end(); return; } // fs.stat ném lỗi ngay với byte null
    if (pathname === '/api/lan') {
      const port = server.address().port;
      const virtual = name => /vethernet|virtual|docker|wsl|vpn|tailscale/i.test(name);
      const interfaces = Object.entries(os.networkInterfaces()).sort(([a], [b]) => Number(virtual(a)) - Number(virtual(b)));
      const urls = [...new Set(interfaces.flatMap(([, entries]) => entries).filter(n => n && n.family === 'IPv4' && !n.internal && !n.address.startsWith('169.254.')).map(n => `http://${n.address}:${port}`))];
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(req.method === 'HEAD' ? undefined : JSON.stringify({ urls, port }));
      return;
    }
    const file = path.resolve(PUBLIC, '.' + (pathname === '/' ? '/index.html' : pathname));
    if (!file.startsWith(PUBLIC + path.sep) || !MIME[path.extname(file)]) { res.writeHead(404).end(); return; }
    fs.stat(file, (err, stat) => {
      if (err || !stat.isFile()) { res.writeHead(404).end(); return; }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(file)], 'Content-Length': stat.size, 'Cache-Control': 'no-cache' });
      if (req.method === 'HEAD') res.end();
      else fs.createReadStream(file).on('error', () => res.destroy()).pipe(res);
    });
  });
  const wss = new WebSocketServer({ noServer: true, maxPayload: 32768, perMessageDeflate: false });
  server.on('upgrade', (req, socket, head) => {
    socket.on('error', () => {}); // máy khách ngắt đột ngột thì không được làm sập máy chủ
    let url;
    try { url = new URL(req.url, 'http://localhost'); } catch { socket.destroy(); return; }
    const name = url.pathname.slice(4), peer = url.searchParams.get('p');
    let sameOrigin = true;
    try { if (req.headers.origin) sameOrigin = new URL(req.headers.origin).host === req.headers.host; } catch { sameOrigin = false; }
    if (!url.pathname.startsWith('/ws/') || !/^(sanh|tran-[a-z0-9]{1,64})$/.test(name) || !/^[a-z0-9]{16}$/.test(peer || '') || !sameOrigin || wss.clients.size >= 256) {
      socket.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n'); return;
    }
    wss.handleUpgrade(req, socket, head, ws => wss.emit('connection', ws, name, peer));
  });
  function send(ws, data) {
    if (ws.readyState !== WebSocket.OPEN) return;
    if (ws.bufferedAmount > 1048576) { ws.terminate(); return; }
    ws.send(JSON.stringify(data));
  }
  wss.on('connection', (ws, name, peer) => {
    let room = rooms.get(name);
    if (!room) rooms.set(name, room = new Map());
    const old = room.get(peer);
    if (!old && room.size >= (name === 'sanh' ? 64 : 2)) { send(ws, { full: true }); ws.close(1008, 'Room full'); return; }
    if (old) { room.delete(peer); old.terminate(); } // rớt mạng rồi nối lại: thay kết nối cũ chưa kịp dọn
    ws.state = {}; ws.alive = true;
    const broadcast = data => { for (const other of room.values()) if (other !== ws) send(other, data); };
    send(ws, { all: [...room].map(([id, client]) => [id, client.state]) });
    room.set(peer, ws);
    broadcast({ s: [peer, {}] });
    let count = 0, since = Date.now();
    ws.on('message', (raw, binary) => {
      if (Date.now() - since >= 1000) { count = 0; since = Date.now(); }
      if (binary || ++count > 240) { ws.close(1008, 'Invalid or excessive messages'); return; }
      let message;
      try { message = JSON.parse(raw); } catch { ws.close(1007, 'Invalid JSON'); return; }
      if (!message || typeof message !== 'object' || Array.isArray(message)) { ws.close(1008, 'Invalid message'); return; }
      if (Object.hasOwn(message, 's')) {
        if (!message.s || typeof message.s !== 'object' || Array.isArray(message.s)) { ws.close(1008, 'Invalid presence'); return; }
        ws.state = message.s;
        broadcast({ s: [peer, ws.state] });
      } else if (Array.isArray(message.e) && message.e.length === 2 && message.e[0] === 'i') {
        broadcast({ e: [peer, 'i', message.e[1]] });
      } else ws.close(1008, 'Unknown message');
    });
    ws.on('pong', () => { ws.alive = true; });
    ws.on('error', () => {});
    ws.on('close', () => {
      if (room.get(peer) !== ws) return;
      room.delete(peer); broadcast({ x: peer });
      if (!room.size) rooms.delete(name);
    });
  });
  const heartbeat = setInterval(() => {
    for (const ws of wss.clients) { if (!ws.alive) ws.terminate(); else { ws.alive = false; ws.ping(); } }
  }, 15000);
  heartbeat.unref();
  server.on('close', () => { clearInterval(heartbeat); wss.close(); });
  return { server, wss, rooms };
}

if (require.main === module) {
  const port = Number(process.env.PORT || 3000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('PORT phải từ 1 đến 65535.');
  const { server, wss } = createGameServer();
  server.on('error', err => { console.error(`Không mở được máy chủ: ${err.message}`); process.exitCode = 1; });
  server.listen(port, '0.0.0.0', () => {
    console.log(`Meme đối kháng LAN: http://localhost:${port}`);
    for (const n of Object.values(os.networkInterfaces()).flat()) if (n && n.family === 'IPv4' && !n.internal && !n.address.startsWith('169.254.')) console.log(`Bạn cùng LAN mở: http://${n.address}:${port}`);
    console.log('Giữ cửa sổ này mở khi chơi. Ctrl+C để dừng.');
  });
  process.on('SIGINT', () => { for (const ws of wss.clients) ws.terminate(); server.close(); });
}
module.exports = { createGameServer };
