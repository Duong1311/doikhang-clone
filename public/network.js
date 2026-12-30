// Thay cho phòng của Claude artifact: cùng các hàm (peers, presence, emit, on, join…) nhưng chạy qua WebSocket tới máy chủ của game.
(() => {
  const ME = Array.from(crypto.getRandomValues(new Uint8Array(16)), b => 'abcdefghijklmnopqrstuvwxyz0123456789'[b % 36]).join(''), rooms = new Map();
  function mk(name) {
    let ws, open = false, dead = false, mine = {}, dirty = false, snap = null, wait = 0, lui = 1500, full = false; const others = new Map(), subs = {}, pf = new Set(), cf = new Set();
    const tell = () => { snap = null; if (wait) return; wait = 1; setTimeout(() => { wait = 0; const peers = api.peers(); pf.forEach(f => { try { f({ peers, joined:[], left:[], updated:[] }); } catch {} }); }, 0); };
    const flush = () => { dirty = false; if (open) ws.send(JSON.stringify({ s:mine })); };
    const con = v => { open = v; cf.forEach(f => { try { f(v); } catch {} }); };
    function connect() {
      if (dead) return; ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws/${name}?p=${ME}`);
      ws.onopen = () => { con(true); flush(); tell(); };
      ws.onerror = () => {}; // onclose handles reconnects, including refused connections.
      ws.onmessage = ev => { let m; try { m = JSON.parse(ev.data); } catch { return; }
        if (m.e) return (subs[m.e[1]] || []).forEach(f => { try { f({ topic:m.e[1], data:m.e[2], peer:m.e[0], by:null, isMe:false, sameTab:false, kind:'viewer', guest:false }); } catch {} });
        if (m.full) { full = true; lui = 300000; return tell(); }
        if (m.all) { full = false; lui = 1500; others.clear(); for (const [p, s] of m.all) others.set(p, s || {}); } else if (m.s) others.set(m.s[0], m.s[1] || {}); else if (m.x) others.delete(m.x); tell(); };
      ws.onclose = () => { if (open) con(false); others.clear(); tell(); if (!dead) { setTimeout(connect, lui * (.8 + Math.random() * .4)); if (!full) lui = Math.min(60000, lui * 2); } }; // thử lại thưa dần để khỏi dội máy chủ
    }
    const api = { name, connected:() => open, get full() { return full; },
      peers() { return snap ||= [{ peer:ME, by:null, isMe:true, sameTab:true, kind:'viewer', guest:false, presence:mine }, ...[...others].map(([peer, presence]) => ({ peer, by:null, isMe:false, sameTab:false, kind:'viewer', guest:false, presence }))]; },
      async presence(patch) { mine = { ...mine }; for (const k in patch) if (patch[k] == null) delete mine[k]; else mine[k] = patch[k]; snap = null; if (!dirty) { dirty = true; queueMicrotask(flush); } },
      async emit(t, d) { if (open) ws.send(JSON.stringify({ e:[t, d] })); },
      on(t, f) { (subs[t] ||= []).push(f); return () => { subs[t] = subs[t].filter(g => g !== f); }; },
      onPeers(f) { pf.add(f); tell(); return () => pf.delete(f); }, onConnection(f) { cf.add(f); queueMicrotask(() => f(open)); return () => cf.delete(f); },
      async join(n) { let r = rooms.get(n); if (!r) rooms.set(n, r = mk(n)); return r; },
      async leave() { dead = true; rooms.delete(name); pf.clear(); cf.clear(); try { ws.close(1000); } catch {} } };
    connect(); return api;
  }
  let lobby; window.claude = { use:async n => n === 'room' ? (lobby ||= mk('sanh')) : null };
})();
