// The line between phones: a small MQTT client over a secure web socket, and rooms on top of it.
// Messages travel through free public message servers; what a private room says is encrypted with its own code.
const NET_URLS = window.NET_TEST || ['wss://broker.hivemq.com:8884/mqtt', 'wss://broker.emqx.io:8084/mqtt', 'wss://test.mosquitto.org:8081/mqtt', 'wss://mqtt.eclipseprojects.io:443/mqtt'], NROOT = 'srush1/';
const enc8 = new TextEncoder(), dec8 = new TextDecoder(), CODEA = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', rid = (n, a = CODEA) => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => a[b % a.length]).join('');
class Mq {
  constructor() { this.subs = new Map(); this.up = false; this.pid = 1; this.at = -1; this.buf = new Uint8Array(0); }
  static str(s) { const b = enc8.encode(s); return [b.length >> 8, b.length & 255, ...b]; }
  static pack(h, body) { const l = []; let n = body.length; do { let b = n % 128; n = n / 128 | 0; if (n) b |= 128; l.push(b); } while (n); const o = new Uint8Array(1 + l.length + body.length); o[0] = h; o.set(l, 1); o.set(body, 1 + l.length); return o; }
  open(i, will) { // one server; resolves when it has answered
    return new Promise((ok, no) => {
      let s, done = false; this.buf = new Uint8Array(0); const fail = e => { if (done) return; done = true; clearTimeout(tm); try { s && s.close(); } catch (x) { } no(e || new Error('net')); }, tm = setTimeout(fail, 6500);
      try { s = new WebSocket(NET_URLS[i], ['mqtt']); } catch (e) { return fail(e); } s.binaryType = 'arraybuffer';
      s.onopen = () => { const S = Mq.str, f = 2 | (will ? 4 | 32 * (will.retain ? 1 : 0) : 0), b = [...S('MQTT'), 4, f, 0, 25, ...S('sr' + rid(14))]; if (will) { b.push(...S(will.topic), will.data.length >> 8, will.data.length & 255); for (const x of will.data) b.push(x); } s.send(Mq.pack(0x10, b)); };
      s.onmessage = e => { if (done && this.s !== s) return; const a = new Uint8Array(e.data), b = new Uint8Array(this.buf.length + a.length); b.set(this.buf); b.set(a, this.buf.length); this.buf = b; this.read(c => { if (done) return; if (c) return fail(new Error('refused')); done = true; clearTimeout(tm); clearInterval(this.ping); this.s = s; this.at = i; this.up = true; this.ping = setInterval(() => this.raw(new Uint8Array([0xC0, 0])), 11000); this.heard = performance.now(); ok(i); }); };
      s.onerror = () => fail(); s.onclose = () => { fail(); if (this.s === s) this.drop(); };
    });
  }
  async any(first, will) { let er; const o = NET_URLS.map((_, i) => i); if (first > 0) { o.splice(o.indexOf(first), 1); o.unshift(first); } for (const i of o) { try { return await this.open(i, will); } catch (e) { er = e; } } throw er; }
  raw(b) { if (this.s && this.s.readyState == 1) { this.s.send(b); return true; } return false; }
  drop() { if (!this.up) return; this.up = false; clearInterval(this.ping); const f = this.onlost; this.s = null; if (f) f(); }
  close() { this.up = false; this.onlost = null; clearInterval(this.ping); if (this.s) { this.raw(new Uint8Array([0xE0, 0])); try { this.s.close(); } catch (e) { } this.s = null; } this.subs.clear(); this.buf = new Uint8Array(0); }
  sub(t, f) { this.subs.set(t, f); this.pid = this.pid % 65000 + 1; this.raw(Mq.pack(0x82, [this.pid >> 8, this.pid & 255, ...Mq.str(t), 0])); }
  resub() { for (const [t, f] of [...this.subs]) this.sub(t, f); }
  unsub(t) { this.subs.delete(t); this.pid = this.pid % 65000 + 1; this.raw(Mq.pack(0xA2, [this.pid >> 8, this.pid & 255, ...Mq.str(t)])); }
  pub(t, d, retain) { const p = typeof d == 'string' ? enc8.encode(d) : d, h = Mq.str(t), b = new Uint8Array(h.length + p.length); b.set(h); b.set(p, h.length); return this.raw(Mq.pack(0x30 | (retain ? 1 : 0), b)); }
  read(ack) {
    for (; ;) { const B = this.buf; if (B.length < 2) return; let n = 0, m = 1, q = 1, b; do { if (q >= B.length) return; b = B[q++]; n += (b & 127) * m; m *= 128; } while (b & 128 && q < 5); if (n > 300000) return this.close(); if (B.length < q + n) return; const h = B[0], d = B.subarray(q, q + n); this.buf = B.slice(q + n); this.heard = performance.now();
      if (h >> 4 == 2) ack(d[1]); else if (h >> 4 == 3) { const l = d[0] << 8 | d[1], t = dec8.decode(d.subarray(2, 2 + l)), o = 2 + l + ((h >> 1 & 3) ? 2 : 0), p = d.slice(o); for (const [k, f] of this.subs) if (Mq.fits(k, t)) try { f(t, p, h & 1); } catch (e) { console.warn('net', e); } } }
  }
  static fits(k, t) { if (k == t) return true; const a = k.split('/'), b = t.split('/'); if (a.length != b.length) return false; return a.every((x, i) => x == '+' || x == b[i]); }
}
// a room code: the first letter tells the server and the kind of room, the rest is random
const KINDS = ['p', 'q', 'r'], codeMake = (k, i) => CODEA[KINDS.indexOf(k) * 4 + i] + rid(5), codeRead = c => { c = String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); const n = CODEA.indexOf(c[0]); if (c.length != 6 || n < 0 || n > 11 || [...c].some(x => !CODEA.includes(x))) return null; return { c, k: KINDS[n >> 2], i: n % 4 }; };
const roomLink = c => location.origin + location.pathname + '?room=' + c, hexOf = b => Array.from(new Uint8Array(b), x => x.toString(16).padStart(2, '0')).join('');
async function lockFor(c, k) { // private rooms: hidden address, sealed messages
  if (k != 'p') return { id: c, seal: async o => enc8.encode(JSON.stringify(o)), open: async b => JSON.parse(dec8.decode(b)) };
  const h = await crypto.subtle.digest('SHA-256', enc8.encode('surfrush-room:' + c)), key = await crypto.subtle.importKey('raw', await crypto.subtle.digest('SHA-256', enc8.encode('surfrush-key:' + c)), 'AES-GCM', false, ['encrypt', 'decrypt']);
  return { id: hexOf(h).slice(0, 20), seal: async o => { const iv = crypto.getRandomValues(new Uint8Array(12)), d = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc8.encode(JSON.stringify(o)))), r = new Uint8Array(12 + d.length); r.set(iv); r.set(d, 12); return r; }, open: async b => JSON.parse(dec8.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.subarray(0, 12) }, key, b.subarray(12)))) };
}
const RMODES = { race: ['Race', 'First over the line wins'], coins: ['Coin Clash', 'Most coins at the line wins'], last: ['Last Surfer', 'One crash and you are out'] }, RDIST = [1000, 2000, 3000], RMAX = 6;
// ---------- a room. The host keeps the list; if the host leaves, the next in line takes over ----------
class Room {
  constructor(ev) { this.ev = ev; this.me = rid(8); this.st = null; this.host = false; this.mq = new Mq(); this.rtt = 160; this.seen = {}; this.dead = false; this.q = Promise.resolve(); this.pq = Promise.resolve(); }
  t(x) { return NROOT + this.k + '/' + this.L.id + '/' + x; }
  async start(k, i, code, prof) { // code: join that room; without it: open a new one
    this.k = k; this.prof = prof; const c = codeRead(code), first = c ? c.i : i; let at = first ?? 0;
    const link = async s => { this.code = code || codeMake(k, s); this.L = await lockFor(this.code, k); this.byeB = await this.L.seal({ t: 'bye', id: this.me }); return this.will(!code); };
    if (code) await this.mq.open(at, await link(at)); else { let ok = false, er; for (const s of [at, ...NET_URLS.map((_, n) => n).filter(n => n != at)]) try { await this.mq.open(s, await link(s)); at = s; ok = true; break; } catch (e) { er = e; } if (!ok) throw er; }
    if (this.dead) { this.mq.close(); throw new Error('gone'); } this.mq.onlost = () => { if (!this.dead) this.again(); };
    this.mq.sub(this.t('h'), (t, d) => { this.q = this.q.then(() => this.onHost(d)).catch(() => { }); }); this.mq.sub(this.t('c'), (t, d) => { this.q = this.q.then(async () => this.onClient(await this.L.open(d))).catch(() => { }); }); this.mq.sub(this.t('p/+'), (t, d) => this.ev.move && this.ev.move(t.split('/').pop(), dec8.decode(d)));
    if (!code) { this.host = true; this.st = { v: 1, h: this.me, k, map: 0, mode: 'race', dist: 1000, ph: 'lobby', n: 0, pl: [Object.assign({ id: this.me, sl: 0 }, prof)] }; this.push(); this.ev.state(this.st); }
    this.tm = setInterval(() => this.beat(), 3000); if (code) return new Promise((ok, no) => { const say = () => this.tell({ t: 'join', id: this.me, p: this.prof }); say(); const r = setInterval(say, 900), e = setTimeout(() => { clearInterval(r); this.ok = null; if (k != 'p') this.mq.pub(this.t('h'), new Uint8Array(0), true); this.stop(); no(new Error('empty')); }, k == 'p' ? 5200 : 2600); this.ok = er => { clearInterval(r); clearTimeout(e); this.ok = null; if (er) { this.stop(); no(new Error(er)); } else ok(this.st); }; });
  }
  // what the server says for this phone when its line breaks: 'w' means it may still come back
  async will(host) { return { topic: this.t(host ? 'h' : 'c'), data: host ? new Uint8Array(0) : await this.L.seal({ t: 'bye', id: this.me, w: 1 }), retain: host }; }
  async again() { // the line broke (a tunnel, Wi-Fi to mobile data, a phone call): keep the place and try for ten seconds
    const t0 = performance.now(); this.ev.wait && this.ev.wait();
    while (!this.dead && performance.now() - t0 < 10000) {
      try { await this.mq.open(this.mq.at, await this.will(this.host)); } catch (e) { await new Promise(r => setTimeout(r, 700)); continue; }
      if (this.dead) return this.mq.close(); const now = this.hs = performance.now(); if (this.st) for (const p of this.st.pl) this.seen[p.id] = now; this.back = now; this.mq.resub(); this.tell({ t: 'hb', id: this.me, at: Math.round(now) });
      if (this.host) setTimeout(() => { if (!this.dead && this.host) this.push(); }, 600); this.ev.back && this.ev.back(this); return;
    }
    if (!this.dead) { this.stop(); this.ev.lost(); }
  }
  soon() { clearTimeout(this.ht); this.ht = setTimeout(() => { if (!this.dead && !this.host && this.st && performance.now() - this.hs > 9000) this.heir(); }, 10500); } // the host's line broke: give it time to come back
  tell(o) { this.pq = this.pq.then(async () => { this.mq.pub(this.t('c'), await this.L.seal(o)); }).catch(() => { }); return this.pq; }
  push() { if (!this.host || this.dead) return; const s = JSON.parse(JSON.stringify(this.st)); s.n = ++this.st.n; this.pq = this.pq.then(async () => { this.mq.pub(this.t('h'), await this.L.seal(s), true); }).catch(() => { }); }
  beat() {
    const now = performance.now(); if (!this.mq.up) return; if (now - this.mq.heard > 8500) { const s = this.mq.s; this.mq.drop(); try { s.close(); } catch (e) { } return; } this.tell({ t: 'hb', id: this.me, at: Math.round(now) });
    if (this.host) { let ch = false; for (const p of [...this.st.pl]) if (p.id != this.me && now - (this.seen[p.id] || now) > 14000) { this.remove(p.id); ch = true; } if (ch) this.changed(); else this.push(); } else if (this.st && now - (this.hs || now) > 15000) this.heir();
  }
  changed() { this.push(); this.ev.state(this.st); }
  remove(id) { this.st.pl = this.st.pl.filter(p => p.id != id); this.ev.left && this.ev.left(id); }
  heir() { // the host is gone: everyone knows the list, the first one left on it goes on
    if (!this.st || this.host) return; const old = this.st.h; this.st.pl = this.st.pl.filter(p => p.id != old); this.ev.left && this.ev.left(old); if (!this.st.pl.length) return; this.st.h = this.st.pl[0].id; this.hs = performance.now(); if (this.st.h == this.me) { this.host = true; for (const p of this.st.pl) this.seen[p.id] = this.hs; this.push(); } this.ev.state(this.st);
  }
  async onHost(d) {
    if (!d.length) { if (!this.host && this.st) this.soon(); return; } const s = cleanState(await this.L.open(d), this.k); if (!s) return; if (this.host) { if (s.h != this.me && this.back && performance.now() - this.back < 5000) { if (s.pl.some(p => p.id == this.me)) { this.host = false; this.st = s; this.ev.state(s); } else { this.stop(); this.ev.kicked(); } } return; } // somebody else took over while this phone was away
    if (this.st && s.h != this.st.h && !this.st.pl.some(p => p.id == s.h)) return; this.hs = performance.now(); const inn = s.pl.some(p => p.id == this.me); if (!inn) { if (this.ok) { if (s.pl.length >= RMAX) this.ok('full'); else if (s.ph != 'lobby') this.ok('busy'); } else if (this.st) { this.stop(); this.ev.kicked(); } return; }
    const was = this.st; this.st = s; if (this.ok) this.ok(); if (was) for (const p of was.pl) if (!s.pl.some(q => q.id == p.id)) this.ev.left && this.ev.left(p.id); this.ev.state(s, was);
  }
  onClient(o) {
    if (!o || typeof o.id != 'string' || o.id.length > 12) return; const now = performance.now(); this.seen[o.id] = now;
    if (o.t == 'ping' && o.to == this.me) return this.tell({ t: 'pong', id: this.me, to: o.id, at: o.at }); if (o.t == 'pong' && o.to == this.me) { const r = now - o.at; if (r > 0 && r < 4000) this.rtt = Math.min(this.rtt * 1.2 + 5, r); return; }
    if (o.id == this.me) { if (o.t == 'hb') { const r = now - o.at; if (r > 0 && r < 4000) this.rtt += (r - this.rtt) * .4; } return; } if (this.ev.msg) this.ev.msg(o); if (!this.host) { if (o.t == 'bye' && this.st && o.id == this.st.h) o.w ? this.soon() : this.heir(); return; }
    const S = this.st, p = S.pl.find(q => q.id == o.id);
    if (o.t == 'join') { if (p) return this.push(); if (S.ph != 'lobby' || S.pl.length >= RMAX) return this.push(); const c = cleanP(o.p); if (!c) return; let sl = 0; while (S.pl.some(q => q.sl == sl)) sl++; S.pl.push(Object.assign({ id: o.id, sl }, c)); this.changed(); }
    else if (o.t == 'bye' && p && o.w) this.seen[o.id] = now - 3000; else if (o.t == 'bye' && p) { this.remove(o.id); this.changed(); } else if (o.t == 'look' && p) { const c = cleanP(o.p); if (c) { Object.assign(p, c); this.changed(); } } else if (o.t == 'rdy' && p) { p.rd = 1; this.changed(); }
  }
  async leave() { if (this.dead) return; if (this.host && this.st && this.st.pl.length > 1) { const s = JSON.parse(JSON.stringify(this.st)); await this.tell({ t: 'bye', id: this.me }); } else if (this.host) { await this.pq; this.mq.pub(this.t('h'), new Uint8Array(0), true); } else await this.tell({ t: 'bye', id: this.me }); this.stop(); }
  gone() { if (this.dead || !this.byeB) return; this.mq.pub(this.t('c'), this.byeB); if (this.host && this.st && this.st.pl.length < 2) this.mq.pub(this.t('h'), new Uint8Array(0), true); this.dead = true; clearInterval(this.tm); this.mq.close(); } // the page is being closed
  stop() { this.dead = true; clearTimeout(this.ht); clearInterval(this.tm); setTimeout(() => this.mq.close(), 60); }
}
// nothing that arrives is trusted: names, looks and numbers are checked before they are shown
function cleanP(p) { if (!p || typeof p != 'object') return null; const z = p.z && typeof p.z == 'object' ? p.z : {}; return { n: cleanN(p.n) || 'Surfer', c: /^[A-Z]{2}$/.test(p.c) ? p.c : '', r: RIDERS.some(r => r.id == p.r) ? p.r : 'reef', b: BOARDS.some(b => b.id == p.b) ? p.b : 'reef', e: num(p.e, 9999), l: num(p.l, 999), z: { h: HUES.includes(z.h) ? z.h : 0, m: MATS[z.m] ? z.m : '', n: z.n in NEON ? z.n : '' }, x: cleanX(p.x) }; }
function cleanState(s, k) { if (!s || !Array.isArray(s.pl) || s.pl.length > RMAX || typeof s.h != 'string') return null; const pl = []; for (const p of s.pl) { const c = cleanP(p); if (!c || typeof p.id != 'string' || p.id.length > 12) return null; pl.push(Object.assign(c, { id: p.id.replace(/\W/g, ''), sl: num(p.sl, 5), rd: p.rd ? 1 : 0 })); } return { v: 1, h: s.h, k, map: num(s.map, WORLDS.length - 1), mode: RMODES[s.mode] ? s.mode : 'race', dist: RDIST.includes(s.dist) ? s.dist : 1000, ph: ['lobby', 'load', 'count', 'race'].includes(s.ph) ? s.ph : 'lobby', n: num(s.n, 1e9), seed: num(s.seed, 4294967295), at: num(s.at, 60000), au: num(s.au, 60), pl }; }
// ---------- looking for a race: public rooms announce themselves, the best one is asked first ----------
async function findRooms(k, first, ms = 1500) {
  const m = new Mq(), found = new Map(); const at = await m.any(first ?? 0); await new Promise(ok => { m.sub(NROOT + k + '/+/h', (t, d) => { const c = t.split('/')[2]; if (!d.length) return found.delete(c); try { const s = cleanState(JSON.parse(dec8.decode(d)), k); if (s && codeRead(c)) found.set(c, s); } catch (e) { } }); setTimeout(ok, ms); }); m.close(); return { at, rooms: [...found].map(([c, s]) => ({ c, s })) };
}
// ---------- shared score table: every player keeps a copy, brings it along and puts the best of both back ----------
const LBMAX = 100, lbKeep = k => { const a = (save.lbc || {})[k]; return Array.isArray(a) ? a : []; };
function lbMerge(k, ...L) { const m = new Map(); for (const a of L) for (const r of a) { if (!Array.isArray(r)) continue; const e = [String(r[0] || '').replace(/\W/g, '').slice(0, 12), cleanN(r[1]) || 'Surfer', /^[A-Z]{2}$/.test(r[2]) ? r[2] : '', num(r[3], k == 'r' ? 9999 : 5e6), num(r[4], 1e6), num(r[5], 1e5), num(r[6], 4e9)]; if (!e[0] || !e[3]) continue; const o = m.get(e[0]); if (!o || (k == 'r' ? e[6] > o[6] : e[3] > o[3])) m.set(e[0], e); } return [...m.values()].sort((a, b) => b[3] - a[3]).slice(0, LBMAX); }
async function lbSync(k) {
  const now = Math.floor(Date.now() / 1000), o = save.on || {}, me = save.nm ? k == 'r' ? o.g > 0 ? [[save.uid, save.nm, save.cc, o.r, o.w, o.g, now]] : [] : save.best > 0 ? [[save.uid, save.nm, save.cc, Math.round(save.best), bestD(), save.rp, now]] : [] : [], m = new Mq(), T = NROOT + 'lb/' + k; let got = [];
  await m.any(0); await new Promise(ok => { const tm = setTimeout(ok, 1800); m.sub(T, (t, d) => { try { got = JSON.parse(dec8.decode(d)); if (!Array.isArray(got)) got = []; } catch (e) { } clearTimeout(tm); ok(); }); });
  const all = lbMerge(k, got, lbKeep(k), me), a = JSON.stringify(all); if (a != JSON.stringify(got)) m.pub(T, a, true); save.lbc = Object.assign(save.lbc || {}, { [k]: all }); store(); setTimeout(() => m.close(), 400); return all;
}
