// Fair play. Rides and rewards are compared with what is possible in the game; the limits are two to three times above the best simulated rides
const FAIR = {
  t0: 0, g0: 0, last: { c: save.coins, g: save.gems }, al: { c: 0, g: 0 }, win: [], hits: 0, note: '',
  secs() { return Math.max((performance.now() - this.t0) / 1000, G.t - this.g0); },
  // the most a ride of this length can bring
  max(D, ev, T) { const d = 100 + T * 132 + T * D * .006, q = Math.max(0, Math.min(D, d)); return { D: d, c: 600 + q * 1.5 + ev * (800 + q / 8), g: 12 + q / 250 + ev * 16, s: 15000 + q * 12 * (1 + level() * .05) + ev * 6000 }; },
  ride() { const D = Math.max(G.D, G.dd || 0), T = this.secs(), ev = Math.min(G.evn || 0, 2 + T / 12), m = this.max(D, ev, T), n = v => Number.isFinite(v) ? v : 0; let bad = 0;
    if (!(D <= m.D)) { G.D = m.D; G.dd = 0; bad = 1; } if (!(G.got <= m.c)) { G.got = Math.floor(Math.min(m.c, n(G.got))); bad = 1; } if (!(G.gemsGot <= m.g)) { G.gemsGot = Math.floor(Math.min(m.g, n(G.gemsGot))); bad = 1; } if (!(G.score <= m.s)) { G.score = n(G.score); bad = 1; } if (bad) { G.score = Math.min(G.score, m.s, save.best); this.hits++; } return bad; },
  // coins and diamonds outside a ride: no single reward and no ten minutes bring more than this
  purse() { const t = Date.now(), c = save.coins - this.last.c - this.al.c, g = save.gems - this.last.g - this.al.g; this.al.c = this.al.g = 0; this.win = this.win.filter(w => t - w[0] < 6e5); let C = 0, D = 0; for (const w of this.win) { C += w[1]; D += w[2]; }
    if (!(save.coins >= 0) || c > 40000 || C + Math.max(0, c) > 250000) { save.coins = this.last.c; this.hits++; } if (!(save.gems >= 0) || g > 4000 || D + Math.max(0, g) > 12000) { save.gems = this.last.g; this.hits++; } if (c > 0 || g > 0) this.win.push([t, Math.max(0, save.coins - this.last.c), Math.max(0, save.gems - this.last.g)]); this.last = { c: save.coins, g: save.gems }; },
  // rows of the shared rankings, written by every player
  row(k, r) { const now = Date.now() / 1000 + 86400; if (r[6] > now) return false; return k == 'r' ? r[3] <= Math.min(4000, 1000 + 36 * r[5]) && r[4] <= r[5] : r[4] <= 300000 && r[3] <= 20000 + r[4] * 30; }
};
{ const sr = startRun; startRun = function (...a) { FAIR.t0 = performance.now(); FAIR.g0 = G.t; return sr.apply(this, a); };
  const st = store; window.store = store = function () { FAIR.purse(); st(); };
  const fin = finish; finish = function () { FAIR.ride(); FAIR.al.c = Math.max(0, G.got || 0); FAIR.al.g = Math.max(0, G.gemsGot || 0); fin(); keepCopy(); };
  const mg = lbMerge; lbMerge = function (k, ...L) { return mg(k, ...L.map(a => (Array.isArray(a) ? a : []).filter(r => Array.isArray(r) && FAIR.row(k, r.map((v, i) => i > 2 ? +v || 0 : v))))); };
  const mv = raceMove; raceMove = function (id, s) { const a = String(s).split(',').map(Number); if (a.length >= 8 && a.every(isFinite)) { a[1] = Math.min(a[1], 60 + Math.max(0, a[0]) * 95); a[6] = Math.min(a[6], 60 + Math.max(0, a[1]) * 3); s = a.join(','); } return mv(id, s); };
  if (savedBack) setTimeout(() => UI.toast('Progress restored', 'Your saved game was changed, so we loaded the last good one'), 3500); }
