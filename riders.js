// SURF RUSH - how every surfer moves: full-body motion with springs, two-bone IK for arms and legs, and balance noise. The surfers themselves are in heroes.js and h-*.js.
const OUTFIT_DATA = {}, RIDER_DATA = OUTFIT_DATA, riderWait = {}, riderCache = {};
const addScript = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => { delete riderWait[src]; no(new Error(src)); }; document.head.append(s); });
const once = src => riderWait[src] || (riderWait[src] = addScript(src));
const loadRider = id => h3Load(id);

const BN = ['hips', 'spine', 'chest', 'neck', 'head', 'hair1', 'earL', 'earR', 'tail0', 'tail1', 'tail2', 'tail3', 'tail4', 'arL', 'elL', 'haL', 'arR', 'elR', 'haR', 'thL', 'knL', 'ftL', 'thR', 'knR', 'ftR'], BI = n => BN.indexOf(n);
const V3U = { uBk: { value: 0 } }, furW = { value: new THREE.Vector3(0, 0, .1) };
// ---------- motion ----------
// every channel is a damped spring, so limbs start late, overshoot a little and settle, the way captured motion does
function spr(o, k, target, f, z, dt) { const s = o[k] || (o[k] = { x: target, v: 0 }); const n = Math.max(1, Math.ceil(dt * f * 1.2)), h = dt / n; for (let i = 0; i < n; i++) { s.v += (f * f * (target - s.x) - 2 * z * f * s.v) * h; s.x += s.v * h; } return s.x; }
const nz = (t, s) => (Math.sin(t * 1.13 + s * 1.7) + Math.sin(t * 2.17 + s * 4.1) * .6 + Math.sin(t * 3.71 + s * 9.3) * .3) / 1.9;
const _m = new THREE.Matrix4(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _x = new THREE.Vector3(), _y = new THREE.Vector3(), _z = new THREE.Vector3(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _q3 = new THREE.Quaternion(), _e = new THREE.Euler();
const _bd = new THREE.Vector3(), _bx = new THREE.Vector3();
// Two-bone IK in the space of the rider: up = thigh or upper arm, lo = shin or forearm
function limb(par, pq, pp, up, lo, l1, l2, target, pole, arm) {
  _a.copy(up.userData.lp).applyQuaternion(pq).add(pp); _b.copy(target).sub(_a); let d = _b.length(); _b.normalize(); d = Math.min(d, (l1 + l2) * .995); d = Math.max(d, .12, Math.abs(l1 - l2) * 1.04);
  const ca = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), al = Math.acos(Math.max(-1, Math.min(1, ca))), ck = (l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2), kn = Math.acos(Math.max(-1, Math.min(1, ck)));
  _c.copy(pole).addScaledVector(_b, -pole.dot(_b)).normalize();
  { // elbows and knees swing round, they never jump to the other side
    const u = up.userData, dt = seaU.dt || .0167; if (u.bd && u.bt !== undefined && G.t - u.bt < .2 && G.t >= u.bt) { const q = _bd.copy(u.bd).addScaledVector(_b, -u.bd.dot(_b)); if (q.lengthSq() > 1e-5) { q.normalize(); const an = Math.acos(Math.max(-1, Math.min(1, q.dot(_c)))), mx = Math.max(.02, (G.t - u.bt)) * 9; if (an > mx) { const s = Math.sign(_bx.crossVectors(q, _c).dot(_b)) || 1; _c.copy(q).applyAxisAngle(_b, s * mx).normalize(); } } } (u.bd || (u.bd = new THREE.Vector3())).copy(_c); u.bt = G.t; }
  _y.copy(_b).multiplyScalar(Math.cos(al)).addScaledVector(_c, Math.sin(al)); // direction of the upper bone
  _z.copy(_c).multiplyScalar(Math.cos(al)).addScaledVector(_b, -Math.sin(al)); if (!arm) _z.negate(); _y.negate(); _x.crossVectors(_y, _z); _m.makeBasis(_x, _y, _z); _q.setFromRotationMatrix(_m); up.quaternion.copy(_q2.copy(pq).invert()).multiply(_q);
  const bend = arm ? Math.PI - kn : kn - Math.PI; lo.quaternion.setFromAxisAngle(_a.set(1, 0, 0), bend); return _q3.copy(_q).multiply(lo.quaternion);
}
const T3 = () => new THREE.Vector3(), ft = [T3(), T3()], hd = [T3(), T3()], pol = T3(), hp = T3(), hq = new THREE.Quaternion(), cp3 = T3(), cq = new THREE.Quaternion(), wq = new THREE.Quaternion();
function animate(r, dt) {
  const t = G.t, B = r.J, s = r.sp, Q = r.Q, menu = G.s == 'menu' && !(G.pvs && r === rider), fly = G.fx.rocket > 0 || G.fx.hover > 0, dead = P.dead > 0, X = (k, v, f = 11, z = .72) => spr(s, k, v, f, z, dt);
  const side = Math.max(-1, Math.min(1, ((P.lane - 1) * LANE - P.x) / 1.4)), ln = X('ln', side, 14, .8), vy = P.air && !dead ? Math.max(-1, Math.min(1, P.vy / 11)) : 0;
  // pose targets, as a performer would hit them: hips height, crouch pitch, arm targets
  let h = .70, pitch = .36, tw = 0, st = .3, sh = 0, aL = [-.5, .02, -.22], aR = [.5, .08, -.16], yaw = -1.12, chin = 0, smile = .35, gasp = 0, brow = .1, gz = 0, back = 0, dk = 0, fz = 0; const fp = dead ? fallPose(t) : null;
  if (dead) ({ h, pitch, aL, aR, st, smile, gasp, brow, yaw } = fp);
  else if (fly) { h = .66; pitch = .55; aL = [-.56, .16, .12]; aR = [.6, .1, .1]; smile = .9; brow = .5; }
  else if (G.cin >= 0) { // chased by the megalodon: glance back, panic, then push off
    const c = G.cin, look = c > .9 && c < 3.05; h = look ? .62 : .5; pitch = look ? .35 : .7; tw = look ? -.75 : 0; yaw = -1.2; back = look ? 1 : 0; gasp = c > 1.55 && c < 3.4 ? 1 : .25; smile = 0; brow = c > 1.2 ? 1 : .2; const f = c > 1.5 ? 1 : 0;
    aL = f ? [-.44, .42 + Math.sin(t * 15) * .1, -.1] : [-.5, .05, -.2]; aR = f ? [.5, .36 + Math.sin(t * 13 + 1) * .1, .05] : [.5, .1, -.1]; }
  else if (P.duck > 0) { h = .3; pitch = 1.95; yaw = -.9; aL = [-.34, -.1, -.34]; aR = [.46, .3, .1]; chin = .1; dk = 1; smile = 0; brow = -.2; gz = .02; }
  else if (P.air && P.spin > 0) { h = .5; pitch = .6; aL = [-.24, -.52, -.24]; aR = [.42, .52, .12]; smile = 1; brow = .8; } // grabs the rail
  else if (P.air) { if (P.vy > 0) { h = .56; pitch = .3; aL = [-.5, .42, -.06]; aR = [.52, .5, 0]; smile = .7; gasp = .15; brow = .7; } else { h = .8; pitch = .22; aL = [-.56, .22, -.1]; aR = [.56, .26, -.05]; brow = .3; } }
  else if (G.view == 'riders' && menu || menu) {
    const c = t % 11, wv = c > 1 && c < 4.6 ? 1 : 0, cr = c > 6 && c < 9 ? 1 : 0; h = .815 - cr * .05; pitch = .08; yaw = -.62; st = .24; smile = .75 + wv * .25; brow = .25 + wv * .4;
    aR = wv ? [.36 + Math.sin(t * 7.5) * .05, .5, -.2] : cr ? [.2, -.33, -.13] : [.33, -.4, -.12]; aL = cr ? [-.18, -.3, -.15] : [-.36, -.38, -.1]; tw = wv ? -.1 : 0;
  }
  if (G.stum > 4.3 && !menu) { aL = [-.5, .4, -.3]; aR = [.55, .35, .25]; gasp = .7; smile = 0; brow = 1; }
  let sq = fp ? fp.sq : 0; const hk = hunt.k; { // the face follows what happens: joy for coins, fear of the shark, focus at speed
    if (G.got > (r.lg || 0) && !menu) r.joy = .7; r.lg = G.got; r.joy = Math.max(0, (r.joy || 0) - dt); const cruise = !menu && !dead && !(G.cin >= 0) && !P.air && !(P.duck > 0);
    if (cruise && G.sp > 42) { sq = .16; brow -= .35; } if (cruise && r.joy > 0) { smile = 1; sq = .26; brow = .5; } if (!menu && !dead && hk > .3) { smile = 0; gasp = .35 + .3 * Math.sin(t * 11); brow = 1; sq = 0; aL[1] += .16; aR[1] += .16; } if (P.air && P.spin > 0) { smile = 1; gasp = .45; }
    if (menu) { const c = t % 17; if (c > 9.4 && c < 11.6) { sq = .34; smile = 1; brow = .7; } else if (c > 13 && c < 14.4) { brow = 1; gasp = .3; smile = .4; } const ch = t - (G.cheer ?? -9); if (ch < 1.7) { aL = [-.40, .62 + Math.sin(t * 14) * .08, -.12]; aR = [.40, .62 + Math.sin(t * 14 + 1) * .08, -.12]; smile = 1; gasp = .6; sq = .2; h = .76 + Math.abs(Math.sin(t * 8)) * .08; } } }
  let AQ = null; if (r.act) { AQ = actPose(r, t, dt); if (AQ) { h = AQ.h ?? h; pitch = AQ.pitch ?? pitch; yaw = AQ.yaw ?? (G.on && G.on.pod ? -.22 : yaw); tw = AQ.tw ?? tw; st = AQ.st ?? st; aL = AQ.aL || aL; aR = AQ.aR || aR; smile = AQ.smile ?? smile; gasp = AQ.gasp ?? gasp; brow = AQ.brow ?? brow; sq = AQ.sq ?? sq; chin = AQ.chin ?? chin; } }
  const sv = !menu && !dead && !AQ && !(G.cin >= 0) && surfLife(r, t, dt, fly); if (sv) { h += sv.h; pitch += sv.p; tw += sv.tw; yaw += sv.yw; aL = [aL[0] + sv.l[0], aL[1] + sv.l[1], aL[2] + sv.l[2]]; aR = [aR[0] + sv.r[0], aR[1] + sv.r[1], aR[2] + sv.r[2]]; if (sv.a) { const k = sv.a; aR = [mixn(aR[0], sv.ar[0], k), mixn(aR[1], sv.ar[1], k), mixn(aR[2], sv.ar[2], k)]; smile = Math.max(smile, k); } }
  { // fur layers: many in the menu, few in play
    const nF = 0, st2 = nF ? FN / nF : 1; r.fur.forEach((m, i) => { m.visible = false; }); if (r.fur.length) for (let i = 0; i < nF; i++) r.fur[Math.min(FN - 1, Math.floor((i + .999) * st2) - 1 < 0 ? 0 : Math.floor((i + 1) * st2) - 1)].visible = true; r.furF.forEach((m, i) => { m.visible = r.fur[i].visible && (menu || G.cin >= 0); }); }
  // weight shift: lean into the turn, chest leads, hips follow, arms trail behind
  const bal = menu ? .35 : 1, bp = (t * (menu ? .27 : .42)) % 1, br = bp < .4 ? 1 - 2 * Math.pow(1 - bp / .4, 2) : -1 + 2 * Math.pow(1 - (bp - .4) / .6, 1.6); // quicker in, slower out
  const vx = Math.max(-1, Math.min(1, dt > 0 ? (P.x - (r.px ?? P.x)) / dt / 14 : 0)); r.px = P.x; const vxs = X('vx', vx, 16, 1);
  if (r.wasAir && !P.air && !dead && s.h) { const k = Math.min(1, Math.abs(r.lvy || 0) / 11); s.h.v -= 2.1 * k; if (s.sp) s.sp.v += 3.2 * k; for (const a of ['ay0', 'ay1']) if (s[a]) s[a].v += 3.4 * k; if (s.tx1) for (let i = 0; i < 5; i++) s['tx' + i].v += 4.5 * k; if (s.eb) s.eb.v -= 5 * k; } // landing: sink, catch, recover
  r.wasAir = P.air; if (P.air) r.lvy = P.vy; const bmp = menu || P.air ? 0 : (waveH(P.x, -1, G.D, t) - waveH(P.x, 1, G.D, t)) * .35;
  const fs = dk || G.cin > 1.5 ? 1.75 : 1, hh = X('h', h + bmp * .3 + nz(t * 1.3, 1) * .012 * bal - Math.abs(ln) * .045 - P.squash * .32, 13 * fs, dk ? .85 : .62), pt = X('pt', pitch + Math.abs(ln) * .06 + ln * (menu ? 0 : .30), 9 * fs, dk ? .9 : .75), yw = X('yw', yaw + ln * .16, 9, .8), hx = X('hx', nz(t, 2) * .022 * bal + (menu ? Math.sin(t * .57) * .028 : 0) + (sv ? sv.x : 0), 7, .8), hz = X('hz', -ln * .105 + nz(t * .9, 3) * .015 * bal, 8, .7);
  r.g.rotation.set(0, yw, 0); r.inner.position.y = r.ghost ? .15 + Math.sin(t * 2.2) * .05 : 0;
  if (AQ) { const a = AQ.rx || 0; r.g.rotation.set(a, yw + (AQ.ry || 0), AQ.rz || 0); r.inner.position.y += AQ.y || 0; r.g.position.set(0, 1.15 - 1.15 * Math.cos(a), -1.15 * Math.sin(a) + (AQ.z || 0)); r.wasQ = 1; } else if (r.wasQ) { r.wasQ = 0; r.g.position.set(0, 0, 0); }
  h3Size(r);
  hp.set(hx, r.v4 ? Q.A[1] + Math.max(.18, (hh * .86 - .083) * h3Leg(Q)) : hh * .86 + .015, hz + .1 * pt); _e.set(-pt * .38, X('hy', tw + ln * .1, 8) + nz(t, 4) * .03, hx * -.9 + X('hr', ln * .1, 9), 'YXZ'); hq.setFromEuler(_e); B.hips.position.copy(hp); B.hips.quaternion.copy(hq);
  const sr = X('sr', -ln * .16 + nz(t * .8, 5) * .03 * bal, 7, .6), sy = X('sy', ln * .22 + nz(t * .7, 6) * .05 * bal, 6.5, .6), sp2 = X('sp', pt, 7.5 * fs * (dk ? 1.5 : 1), dk ? .9 : .62);
  B.spine.rotation.set(-sp2 * .32, sy * .4, hx * .7 + sr * .5, 'YXZ'); B.chest.rotation.set(-sp2 * .28 - br * .022, sy * .6, hx * .5 + sr * .5, 'YXZ'); B.chest.scale.set(1 + br * .010, 1 + br * .004, 1 + br * .018);
  // feet stay planted on the deck
  const lift = 0, fd = Math.max(-.6, Math.min(.6, (menu ? -.62 : -1.12) - yw)), fc = Math.cos(fd), fsn = Math.sin(fd), S0 = X('st', st * .98, 10), flo = [[-S0, .06, -.02, .3], [S0, .045, .015, -.22]];
  for (let i = 0; i < 2; i++) { const L = 'LR'[i], f0 = flo[i], sf = sv ? sv.f[i] : [0, 0, 0, 0], fx = f0[0] + sf[0], fz = f0[2] + sf[1], fy = f0[3] + sf[2]; ft[i].set((fx * fc + fz * fsn) * (r.v4 ? .85 : 1), Q.A[1] + lift + sf[3] + (dead ? .12 * fp.kick * Math.sin(t * 13 + i * 2) + .1 : 0), fz * fc - fx * fsn); pol.set(i ? .42 : -.42, .1, -1).normalize(); const w = limb(B.hips, hq, hp, B['th' + L], B['kn' + L], Q.lu || .355, Q.ll || .35, ft[i], pol, false); _q2.copy(w).invert(); _e.set(dead ? .5 : 0, fy + fd, 0); wq.setFromEuler(_e); B['ft' + L].quaternion.copy(_q2).multiply(wq); }
  // chest frame for the arms
  cq.copy(hq).multiply(B.spine.quaternion); cp3.copy(B.spine.userData.lp).applyQuaternion(hq).add(hp); _a.copy(B.chest.userData.lp).applyQuaternion(cq); cp3.add(_a); cq.multiply(B.chest.quaternion);
  for (let i = 0; i < 2; i++) {
    const L = 'LR'[i], k = i ? 1 : -1, a = i ? aR : aL, f = i ? 7.6 : 8.4, lag = -ln * .34 * bal; const px = spr(s, 'ax' + i, a[0] + nz(t * 1.1, 7 + i) * .03 * bal, f, .5, dt), py = spr(s, 'ay' + i, a[1] + nz(t * 1.25, 9 + i) * .045 * bal + k * lag - vy * .1, f, .48, dt), pz = spr(s, 'az' + i, a[2] + nz(t * .9, 11 + i) * .03 * bal, f, .5, dt);
    hd[i].set(px * .92, py * .9 + hp.y + .5 - .28 * pt, pz - .42 * pt); if (r.v4) { hd[i].set(px * 1.2, py * 1.12, pz * 1.1).applyQuaternion(cq).add(_c.set(0, Q.S[1] - Q.sk.chest, 0).applyQuaternion(cq)).add(cp3); h3Hand(Q, hd[i], cq, cp3); } pol.set(k * .5, -.75, .5).normalize(); h3P[i].copy(pol); const w = limb(B.chest, cq, cp3, B['ar' + L], B['el' + L], Q.au || .25, Q.al || .215, hd[i], pol, true); const vv = s['ay' + i].v; B['ha' + L].rotation.set(X('hw' + i, -.12 - vv * .06 + (menu && i && G.t % 11 > 1 && G.t % 11 < 4.6 ? .1 : 0), 13, .45), i && menu && t % 11 > 1 && t % 11 < 4.6 ? X('hs', 1.35, 9) : X('hs' + i, k * .35, 9), X('hv' + i, -k * .1 + nz(t * 1.6, 13 + i) * .1, 10, .5));
  }
  // head: steady eyes on the horizon or on the camera
  wq.copy(cq).invert(); let ty = -yw, tx = -.04 - chin * .2; if (menu) { _a.copy(camera.position); hero.worldToLocal(_a); ty = Math.atan2(-_a.x, -_a.z) - yw; tx = .02 + Math.sin(t * .6) * .03; const gl = t % 11 > 6.3 && t % 11 < 8.6 ? .6 : 0; ty += X('gl', gl, 5, .9); } else ty += -ln * .3; ty = Math.atan2(Math.sin(ty), Math.cos(ty)); if (dead) { ty = fp.ty; tx = fp.tx; fz = fp.tz; } if (back) ty = -1.35; if (sv && sv.look) ty += sv.look;
  _e.set(X('tx', tx + nz(t * .7, 15) * .02, 8, .75), X('ty', Math.max(-1.25, Math.min(1.25, ty)) + nz(t * .6, 16) * .03, dead ? 22 : 8, .7), X('tz', fz + ln * -.1 + (menu ? Math.sin(t * .5) * .06 : 0), 7, .6), 'YXZ'); _q.setFromEuler(_e); _q2.copy(wq).multiply(_q); B.neck.quaternion.identity().slerp(_q2, .42); B.head.quaternion.copy(_q3.copy(B.neck.quaternion).invert().multiply(_q2));
  h3Arms(r);
  // tail and ears follow late, each joint a little slower than the one before
  const wind = menu ? .05 : Math.min(.55, G.sp * .013), down = P.duck > 0 ? .55 : 0, scared = G.cin > 1.2 || dead ? 1 : 0;
  const sw = menu ? 0 : Math.min(1, G.sp / 55), aw = Math.atan2(Math.sin(-yw), Math.cos(-yw)) * .11 * sw; // the brush streams behind at speed, whips in turns, floats in the air
  for (let i = 0; i < 5; i++) { const f = 7.8 - i * 1.0, ph = t * (menu ? 1.55 : 3.2 + sw * 4) - i * .85, amp = menu ? .13 : .10 - sw * .045, sway = Math.sin(ph) * amp * (.6 + i * .16), rx = X('tx' + i, (i ? .015 : -.05) - vy * (.24 - i * .02) + down * (i ? .06 : .55) - sw * (i ? .045 : .20) + scared * .12 + Math.sin(ph * 1.31 + 1) * amp * .35, f, .36), ry = X('ty' + i, aw + vxs * (.30 + i * .05) + ln * .10 + sway * 1.15, f, .33), rz = X('tz' + i, sway * .4 + vxs * .12, f, .36); B['tail' + i].rotation.set(rx, ry + (i ? 0 : Q.ty || 0), rz); }
  furW.value.set(Math.sin(-yw), .12 - vy * .8, Math.cos(yw)).multiplyScalar(menu ? .16 : .15 + sw * .85); furW.value.x += vxs * -.4;
  const flt = sw * .045 * Math.sin(t * 34) * (.5 + .5 * nz(t * 2, 3)), eb = X('eb', (P.duck > 0 ? 1.15 : 0) + scared * .8 + wind * .7 - vy * .3, 11, .4), tw1 = Math.sin(t * .9) > .93 ? Math.sin(t * 22) * .16 : 0; B.earL.rotation.set(eb + tw1 + flt, nz(t * 1.3, 17) * .06, X('eL', .02 + ln * .16 + eb * .22, 9, .35)); B.earR.rotation.set(eb - flt * .8, nz(t * 1.1, 18) * .06, X('eR', -.02 + ln * .16 - eb * .22, 9, .35));
  B.hair1.rotation.set(-X('h1', wind * .5 - vy * .3 + nz(t * 3, 17) * .08, 7, .32), 0, X('h3', ln * .4 + nz(t * 2.9, 19) * .06, 6, .3));
  // face
  r.blink -= dt; if (r.blink < -.16) r.blink = rnd(1.6, 4.6); const bl = r.blink < 0 ? Math.sin(Math.min(1, -r.blink / .16) * Math.PI) : 0, I = r.face.morphTargetInfluences; I[0] = Math.max(bl, X('sq', sq, 10, .9)); I[1] = X('sm', smile, 8, .9); I[2] = X('gs', gasp, 13, .8); I[3] = X('bw', brow + nz(t * .5, 20) * .08, 9, .8);
  if (r.v4) { r.bk.value = I[0]; B.jaw.rotation.x = (.17 * Math.max(0, 1 - I[1] * 1.15) * (1 - I[2]) - .13 * I[2]) * (r.Q.jk ?? 1); }
  r.sac -= dt; if (r.sac < 0) { r.sac = rnd(.5, 2.2); r.look.set(rnd(-.09, .09), rnd(-.05, .05)); } r.eyes.forEach((e, i) => { e.rotation.set(X('ex', r.look.y, 40, 1), X('ey', r.look.x + (menu ? 0 : -ln * .3), 40, 1), 0); });
}
