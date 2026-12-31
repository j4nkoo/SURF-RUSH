// Who wears which trail and aura, the thirty items, and how the Locker shows them
const T_ = 'trail', A_ = 'aura', DIRP = { 3: { co: 3500 }, 4: { sh: 90 }, 5: { sh: 180 } };
for (const [k, id, n, r, c] of [
  [T_, 'phoenix', 'Phoenix Flight', 5, 0xff7a1f], [T_, 'frozen', 'Frozen Kingdom', 4, 0x8fdcff], [T_, 'galaxy', 'Galaxy Ripple', 5, 0xb06aff], [T_, 'rainbow', 'Rainbow Rush', 3, 0xff5aa0], [T_, 'shark', 'Shark Attack', 4, 0x3aa0ff], [T_, 'lava', 'Lava Surge', 3, 0xff5a14], [T_, 'neonod', 'Neon Overdrive', 4, 0x18f0ff], [T_, 'cherry', 'Cherry Blossom', 3, 0xff9ac8], [T_, 'leviathan', 'Leviathan', 5, 0x2f8aff],
  [A_, 'dragon', 'Dragon Soul', 5, 0x2fe89a], [A_, 'solar', 'Solar Emperor', 5, 0xffa02a], [A_, 'lunar', 'Lunar Spirit', 4, 0xa8c8ff], [A_, 'phoenix', 'Phoenix Heart', 5, 0xff6a14], [A_, 'ice', 'Ice Monarch', 4, 0x8fdcff], [A_, 'butterfly', 'Butterfly Dream', 3, 0xff8ad8], [A_, 'blackhole', 'Black Hole', 5, 0x9a5aff], [A_, 'matrix', 'Neon Matrix', 3, 0x18f0ff], [A_, 'ocean', 'Ocean King', 4, 0x2fb0f0], [A_, 'guardian', 'Celestial Guardian', 5, 0xffd86a]
]) { const o = Object.assign({ t: 0, k, id, n, r, c, dir: 1 }, DIRP[r]); BPI.push(o); if (k == T_) BPT[id] = [n, c]; }
if (save.vip) bpOwnAll();
{ const td = SHOP.today; SHOP.today = function (c) { const r = td.call(this, c); return r || !!c.dir; }; } // these are always for sale in the Locker; the daily shop stays as it is
// ---------- auras ----------
const FXW = { tr: null, tid: '', off: 0, last: null, sp0: 0, inMenu: false, on: () => !!(FXW.tr && FXW.tr.fade > .3) };
const noRefDel = g => { const i = noRef.indexOf(g); if (i >= 0) noRef.splice(i, 1); };
function auraOff(r) { if (r && r.au) { noRefDel(r.au.g); r.au.free(); r.au = null; } }
function auraTick(r, dt) {
  const me = r === rider, id = r.auW && AL[r.auW] ? r.auW : ''; if (me && FXW.last !== r) { auraOff(FXW.last); FXW.last = r; }
  if ((r.au ? r.au.id : '') != id) { auraOff(r); if (id && r.g.parent && FX.ready()) { r.au = new Aura(id, r, { lite: !me }); r.g.parent.add(r.au.g); noRef.push(r.au.g); } }
  const A = r.au; if (!A) return; if (A.g.parent !== r.g.parent && r.g.parent) r.g.parent.add(A.g); const pv = me && G.pv, run = G.s == 'run' && !(G.on && G.on.pod); A.g.visible = r.g.visible && !(me && P.dead) && !(me && G.cin >= 0 && G.s == 'run' && 0); if (!A.g.visible) { A.fade = 0; return; }
  const air = me ? pv ? !!pv.air : run && P.air : run && r.g.parent && r.g.parent.position.y > .75; A.tick(dt, pv ? pv.an == 'surf' ? pv.boost > 0 ? 1.15 : .75 : 0 : run ? Math.min(1.1, .35 + G.sp / 70) : 0, air);
}
FX.ready = () => typeof BPG !== 'undefined' && !!window.ready;
{ const gt = gearTick; gearTick = function (r, dt) { gt(r, dt); auraTick(r, dt); }; }
// ---------- trails ----------
const swayX = t => Math.sin(t * .85) * .85 + Math.sin(t * .37 + 1) * .35, hopY = u => u > 0 && u < 1.1 ? Math.sin(u / 1.1 * 3.1416) * 1.35 : 0, HOP = 6.5;
function trailOn(id, show) { trailOff(); FXW.tr = new Trail(id, { show }); FXW.tid = id; scene.add(FXW.tr.g); noRef.push(FXW.tr.g); }
function trailOff() { const T = FXW.tr; if (!T) return; T.dead = 1; noRefDel(T.g); T.free(); FXW.tr = null; FXW.tid = ''; }
function trailStep(dt, run) {
  FX.T.value += dt; const pv = G.pv, sh = pv && pv.k == 'trail' && BP.on && !RV.on, id = pv ? sh ? pv.id : '' : G.s == 'run' || G.s == 'pause' ? bpLook().trail || '' : '', want = id && TL[id] ? id : ''; if (pv && pv.boost > 0) pv.boost -= dt;
  if (want != FXW.tid || FXW.tr && FXW.show != !!sh) { FXW.show = !!sh; if (want) trailOn(want, sh); else trailOff(); } const T = FXW.tr;
  if (sh) { FXW.pre = 1; const b = pv.boost > 0; G.sp += ((b ? 27 : 14) - (G.sp || 0)) * Math.min(1, dt * 3); } else if (FXW.pre) { FXW.pre = 0; if (G.s == 'menu') G.sp = 9; }
  if (!T) return; const wet = !underNow() || sh;
  if (sh) { const u = (pv.tt = (pv.tt || 0) + dt) % HOP - (HOP - 1.6); pv.air = u > 0 && u < 1.1; T.fade = Math.min(1, T.fade + dt * 2); T.tick(dt, swayX(pv.tt), hopY(u), .95, G.sp, pv.boost > 0, pv.air, (x, z) => waveH(x, z, G.D, G.t)); return; }
  const pod = G.on && G.on.pod, vis = run && !P.dead && G.cin < 0 && !pod && hero.visible, high = P.y > .3 || P.air || !wet; T.fade += ((vis ? 1 : 0) - T.fade) * Math.min(1, dt * (vis ? 3 : 7)); T.g.visible = T.fade > .02; if (!run) dt = 0;
  T.tick(dt, P.x, Math.max(0, P.y), .95, G.sp, G.fx.rocket > 0 || G.fx.star > 0 || RUSH.t > 0, high, (x, z) => waveH(x, z, G.D, G.t));
}
{ const ps = plusStep; plusStep = function (dt, run) { ps(dt, run); trailStep(dt, run); }; }
// the others: a light version, and only close ones
{ const st = stepRems, re = raceEnd; stepRems = function (dt) {
    st(dt); const pod = G.on && G.on.pod; let n = 0; for (const v of rems.values()) { const id = v.p.x && v.p.x.trail, p = v.g.position, ok = !!id && TL[id] && !v.gone && v.g.visible && !pod && TI > 1 && Math.abs(p.z) < 45 && G.s == 'run' && n < 3; if (ok) n++; if (v.tr && (!ok || v.tr.id != id)) { noRefDel(v.tr.g); v.tr.free(); v.tr = null; } if (!ok) continue; if (!v.tr) { v.tr = new Trail(id, { lite: true }); scene.add(v.tr.g); noRef.push(v.tr.g); } const w = waveH(p.x, p.z, G.D, G.t), y = Math.max(0, p.y - w); v.tr.tick(dt, p.x, y > .3 ? y : 0, p.z + .95, G.sp, false, y > .5 || underNow(), (x, z) => waveH(x, z, G.D, G.t)); } };
  raceEnd = function (q) { for (const v of rems.values()) { if (v.tr) { noRefDel(v.tr.g); v.tr.free(); v.tr = null; } if (v.rd) auraOff(v.rd); } return re(q); }; }
// ---------- the Locker: a trail is seen from behind while the surfer rides, an aura from every side ----------
{ const bf = boardFx; let n = 0; boardFx = function (dt, w, low) { if (G.pv && G.pv.k == 'trail' && n++ % 3) return; bf(dt, w, low); }; }
{ const cam = BP.cam, step = BP.step, stage = BP.stage, act = BP.act, close = BP.close;
  BP.step = function (dt) { step.call(this, dt); const v = G.pv; if (!v || v.k != 'trail') return; const t = v.tt || 0, x = swayX(t), u = t % HOP - (HOP - 1.6), d = Math.cos(t * .85) * .72; hero.position.x = x; hero.position.y += hopY(u); P.roll = -d * .32; hero.rotation.z = 0; };
  BP.cam = function (tp, tl) { const r = cam.call(this, tp, tl), v = G.pv; if (!v || v.k != 'trail') { if (hero.position.x && v) hero.position.x = 0; return r; }
    const [a, b] = this.box(), tn = Math.tan(camera.fov * Math.PI / 360), W = innerWidth / (innerHeight + seaGap), f = Math.max(.12, b - a), d = Math.max(4.7 / (2 * tn * f), 4.6 / (2 * tn * W)) / v.zoom, x = swayX(v.tt || 0) * .55, el = .50 + v.rx * .7, off = (1 - (a + b)) * tn * d; hero.rotation.set(0, 0, 0);
    tl.set(x, .62 - off, 2.0); tp.set(x + Math.sin(v.ry) * Math.cos(el) * d, .62 - off + Math.sin(el) * d, 2.0 - Math.cos(v.ry) * Math.cos(el) * d); return true; };
  BP.stage = function () { const c = this.sel; let h = stage.call(this); if (c.k == 'trail') h = h.replace(/<div class="act">/, '<div class="ans"><button class="bst" data-p="bst">Boost</button></div><div class="act">'); if (c.k == 'aura') h = h.replace(/(data-v="surf"[^>]*>Surf<\/button>)/, '$1<button class="bst" data-p="brs">Burst</button>'); return h; };
  BP.act = async function (a, v) { if (a == 'bst') { Snd.init(); Snd.play('power'); if (G.pv) G.pv.boost = 2.6; const T = FXW.tr; if (T) { const q = T.H[0]; T.s.go(q.x, q.y + .09, q.z - .5, 2.4, T.d.shk || 0, T.d.a, T.d.b, .9); T.puffs(26, 2.8); } return; } if (a == 'brs') { Snd.init(); Snd.play('power'); if (rider && rider.au) rider.au.burst(1); return; } return act.call(this, a, v); };
  BP.close = function () { hero.position.x = 0; P.roll = 0; return close.call(this); }; }
// ---------- the pictures ----------
const FXPIC = {}; ['divine', 'spirit', 'wake', 'ghostship', 'ink', 'foam', 'phoenix', 'frozen', 'galaxy', 'rainbow', 'shark', 'lava', 'neonod', 'cherry', 'leviathan'].forEach((id, i) => { FXPIC['trail' + id] = i; }); ['divine', 'royal', 'storm', 'abyss', 'gold', 'dragon', 'solar', 'lunar', 'phoenix', 'ice', 'butterfly', 'blackhole', 'matrix', 'ocean', 'guardian'].forEach((id, i) => { FXPIC['aura' + id] = 15 + i; });
{ const pic = bpPic; bpPic = function (c) { const i = FXPIC[c.k + c.id]; return i === undefined ? pic(c) : `<span class="fxi" style="background-position:${i % 8 / 7 * 100}% ${(i / 8 | 0) / 3 * 100}%"></span>`; }; }
