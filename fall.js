// The wipeout: a hit, a slow somersault through the air, a big splash, and the surfer comes up again, dizzy but smiling.
// P.dead is the time since the hit in real seconds; everything here is worked out from it, so a slow phone sees the same scene
const FALL = 3.05, F_FLY = .11, F_IN = 1.14, F_UP = 1.62;
const fall = { side: 1, y0: 0, x: 0, ev: 0, star: null, pow: null, by: 0, wet: 0 };
function fallProps() { // little gold stars for the head, a cartoon flash for the hit
  if (fall.star) return; const pt5 = (n, a, b, w = 0) => { const s = new THREE.Shape(); for (let i = 0; i < n * 2; i++) { const r = (i % 2 ? b : a) * (1 + (w ? Math.sin(i * 7.3) * w : 0)), q = i / n * Math.PI; s[i ? 'lineTo' : 'moveTo'](Math.sin(q) * r, Math.cos(q) * r); } return s; };
  const ex = (s, d) => { const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g; }, mk = c => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).convertSRGBToLinear(), side: THREE.DoubleSide, fog: false });
  const S = fall.star = new THREE.Group(), g1 = ex(pt5(5, .105, .047), .03), g2 = ex(pt5(5, .135, .066), .012), m1 = mk(0xffd62e), m2 = mk(0xff8a1f); for (let i = 0; i < 5; i++) { const q = new THREE.Group(), b = new THREE.Mesh(g2, m2); q.add(new THREE.Mesh(g1, m1), b); S.add(q); }
  const W = fall.pow = new THREE.Group(), l = [[1.25, .72, 0xff5a1f, 0], [1.02, .56, 0xffd23f, .02], [.72, .36, 0xffffff, .04]]; for (const [a, b, c, z] of l) { const m = new THREE.Mesh(new THREE.ShapeGeometry(pt5(11, a, b, .16)), mk(c)); m.position.z = z; m.renderOrder = 3; W.add(m); }
  for (const o of [S, W]) { o.visible = false; scene.add(o); noRef.push(o); }
}
function fallStart() {
  fallProps(); Object.assign(fall, { side: P.x > .5 ? -1 : P.x < -.5 ? 1 : Math.random() < .5 ? -1 : 1, y0: Math.max(0, P.y), x: P.x, ev: 0 }); G.dd = G.D; P.dv = fall.side; P.spin = 0; P.duck = 0; P.air = false; hadVP = false;
  G.sp = -Math.min(9, 3 + Math.abs(G.sp) * .12); G.shake = .55; Snd.playing = false; Snd.play('bonk'); $('ban').hidden = $('tip').hidden = true; $('pop').replaceChildren(); // nothing over the picture buzz([70, 30, 40]);
  burst(P.x, P.y + 1, -.5, 16, [0xffd62e, 0xff8a1f, 0xffffff], 9, .34, .6, 6); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; puff(P.x, P.y + 1, -.3, Math.cos(a) * 11, Math.sin(a) * 9, 1, 0xffffff, .5, .3, 0, 2); }
  if (boardPivot.parent !== scene) scene.add(boardPivot);
}
function fallEnd() { if (boardPivot.parent === scene) { hero.add(boardPivot); boardPivot.rotation.set(0, 0, 0); boardPivot.position.set(0, 0, 0); } if (fall.star) fall.star.visible = fall.pow.visible = false; if (P.dead == 0) P.x = Math.max(-LANE, Math.min(LANE, P.x)); }
const fallSkip = () => { if (G.s == 'run' && P.dead > .75) P.dead = Math.max(P.dead, FALL); };
// how far through the air: quick off the board, slow at the top, quick again into the water
const fallU = T => { const s = Math.max(0, Math.min(1, (T - F_FLY) / (F_IN - F_FLY))); return s + .62 * Math.sin(6.2832 * s) / 6.2832; };
let fallW = 0; const _fc = new THREE.Vector3(0, .82, 0), _fv = new THREE.Vector3();
function stepFall(dt) {
  const T = P.dead, t = G.t, S = fall.side, foam = cur.foam.getHex(), shal = cur.shal.getHex(), u = fallU(T), w = waveH(P.x, 0, G.D, t);
  if (T < F_IN) { // through the air
    const y = fall.y0 * (1 - u) + 11.5 * u * (1 - u) - .5 * u * u, z = 1.1 * Math.sin(Math.min(1, u) * 1.57); P.x = fall.x + S * .55 * u; P.y = y;
    hero.rotation.set(u * 7.6, S * u * 1.5, S * Math.sin(u * 3.14) * .5); hero.position.set(P.x, w + y + .12, z).add(_fc).sub(_fv.copy(_fc).applyEuler(hero.rotation));
    if (T > F_FLY && Math.random() < dt * 70) puff(P.x + rnd(-.4, .4), w + y + rnd(.3, 1.3), z + rnd(-.3, .3), rnd(-.6, .6), rnd(-1.5, .5), rnd(-.5, .5), pick([foam, 0xffffff, shal]), rnd(.14, .32), .7, 7, 0);
  } else { // under, then up like a cork, facing the player
    const q = Math.max(0, T - F_UP), up = T < F_UP ? 0 : 1 - Math.exp(-6.2 * q) * Math.cos(9.5 * q), y = T < F_UP ? -3 : -2.5 + 1.34 * up; P.y = Math.min(0, y); const bob = Math.sin(t * 2.3) * .035;
    hero.rotation.set(-.10 + Math.sin(t * 1.9) * .04, Math.PI - S * .16, Math.sin(t * 1.6) * .06 * S); hero.position.set(P.x, w + y + bob, 1.05);
  }
  { // the board flies its own way, slaps down and floats beside
    const b = Math.max(0, Math.min(1, (T - .04) / 1.32)), bx = P.x - S * (T < F_IN ? 0 : 0), X = fall.x - S * 1.12 * Math.min(1, b * 1.15), wb = waveH(X, .1, G.D, t); if (b < 1) { boardPivot.position.set(X, wb + fall.y0 * (1 - b) + 13 * b * (1 - b), .1 - b * .15); boardPivot.rotation.set(b * 12.566, S * b * 2.4, -S * b * 6.283); }
    else { const e = Math.exp(-(T - 1.36) * 3.2); boardPivot.position.set(X, wb + .02 + Math.sin(t * 2.1 + 1) * .03 - e * .1 * Math.cos((T - 1.36) * 12), -.05); boardPivot.rotation.set(Math.sin(t * 1.7) * .05 + e * .4 * Math.sin((T - 1.36) * 11), S * 2.4, Math.sin(t * 2) * .06 + e * .35 * Math.cos((T - 1.36) * 11)); } }
  // moments, each once
  const at = (n, s) => fall.ev < n && T >= s && (fall.ev = n);
  if (at(1, F_FLY)) Snd.play('fall');
  if (at(2, F_IN - .02)) {
    Snd.play('bigsplash'); buzz([110, 40, 60]); G.shake = .5; ringWave(P.x, 1, .85); splash(P.x, 1, 2.1, 1.5); fall.wet = 1; if (!calm) wetLens();
    const N = TI < 2 ? 26 : 46; for (let i = 0; i < N; i++) { const a = i / N * 6.283, r = rnd(.8, 1.1); puff(P.x + Math.cos(a) * .5, w + .1, 1 + Math.sin(a) * .5, Math.cos(a) * 4.4 * r, rnd(5, 7.6), Math.sin(a) * 3.2 * r, foam, rnd(.5, .85), rnd(.9, 1.3), 12, 0); } // the crown
    for (let i = 0; i < N * .5; i++) puff(P.x + rnd(-.25, .25), w, 1 + rnd(-.25, .25), rnd(-.7, .7), rnd(7, 12), rnd(-.6, .6), i % 3 ? foam : 0xffffff, rnd(.45, .8), rnd(1, 1.5), 13, i % 4 ? 0 : 2); // the column
  }
  if (at(3, 1.36)) { Snd.play('slap'); const X = boardPivot.position.x; ringWave(X, .4, .7); for (let i = 0; i < 16; i++) puff(X + rnd(-.4, .4), w + .1, .4 + rnd(-1, 1), rnd(-2.4, 2.4), rnd(1.5, 3.6), rnd(-1, 1), foam, rnd(.3, .55), .8, 10, 0); }
  if (T > F_IN + .12 && T < F_UP && Math.random() < dt * 60) puff(P.x + rnd(-.5, .5), w + .05, 1 + rnd(-.4, .4), rnd(-.4, .4), rnd(.4, 1.4), rnd(-.3, .3), 0xffffff, rnd(.18, .4), .5, 1, 0);
  if (at(4, F_UP)) { Snd.play('pop'); ringWave(P.x, 1, .9); splash(P.x, 1, .85, .8); }
  const H = rider.J.head; if (T > F_UP + .1) { hero.updateMatrixWorld(true); _fv.setFromMatrixPosition(H.matrixWorld); }
  if (T > F_UP + .28 && T < F_UP + .85 && Math.random() < dt * 90) { const a = rnd(6.28); puff(_fv.x + Math.cos(a) * .3, _fv.y + rnd(.1, .4), _fv.z + Math.sin(a) * .3, Math.cos(a) * rnd(2, 4.5), rnd(.5, 2.4), Math.sin(a) * 3, pick([0xffffff, foam]), rnd(.10, .22), .6, 9, 0); } // shakes the water off
  if (T > F_UP + .95 && T < F_UP + 1.32) { if (at(5, F_UP + .95)) Snd.play('spit'); for (let i = 0; i < 3; i++) if (Math.random() < dt * 70) puff(_fv.x - S * .16, _fv.y - .03, _fv.z + .34, -S * rnd(1.7, 2.0), rnd(1.7, 2.1), .7, i ? 0xffffff : 0xc9f6ff, rnd(.05, .10), .7, 8.5, 3); } // and spits a little fountain
  // props
  const st = fall.star, on = T > F_UP + .32; st.visible = on; if (on) { const k = Math.min(1, (T - F_UP - .32) * 4), e = 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2); const hy = (rider.Q.cm ? rider.Q.cm.top * rider.inner.scale.y : .4) + .13; st.children.forEach((c, i) => { const a = t * 3.1 + i * 1.2566; c.position.set(_fv.x + Math.cos(a) * .44, _fv.y + hy + Math.sin(a * 2 + i) * .035 + Math.sin(a) * .05, _fv.z + Math.sin(a) * .40); c.rotation.set(0, t * 2.6 + i, Math.sin(t * 4 + i) * .3); c.scale.setScalar(Math.max(.01, e)); }); if (Math.random() < dt * 9) { const c = pick(st.children).position; puff(c.x, c.y, c.z, 0, .25, 0, 0xffe680, .13, .5, 0, 3); } }
  const pw = fall.pow, pq = T / .24; pw.visible = pq < 1; if (pw.visible) { pw.position.set(fall.x, w + fall.y0 + .95, .7); pw.quaternion.copy(camera.quaternion); pw.rotateZ(S * .2 + pq * .25); pw.scale.setScalar(.30 + .55 * (1 - Math.pow(1 - Math.min(1, pq * 1.7), 3)) - (pq > .7 ? (pq - .7) * 2.5 : 0)); }
}
// water on the glass, sliding down
function wetLens() {
  let d = $('wet'); if (!d) { d = document.createElement('div'); d.id = 'wet'; d.setAttribute('aria-hidden', 'true'); d.style.cssText = 'position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:1'; const s = document.createElement('style'); s.textContent = '@keyframes wd{0%{opacity:0;transform:scale(.3)}9%{opacity:.95;transform:scale(1.08)}22%{transform:scale(1)}100%{opacity:0;transform:translateY(var(--y)) scale(.8,1.25)}}#wet i{position:absolute;border-radius:50% 50% 50% 50%/42% 42% 58% 58%;background:radial-gradient(circle at 32% 26%,#fffd 0 9%,#fff0 20%),radial-gradient(circle at 60% 78%,#ffffff8c,#fff0 46%),#bff2ff30;box-shadow:inset 0 -3px 7px #ffffff8c,inset 0 3px 6px #0a5f9640;animation:wd var(--t) cubic-bezier(.5,0,.8,.6) both}'; document.head.append(s); $('sea').after(d); }
  d.replaceChildren(); const n = TI < 2 ? 9 : 16; for (let i = 0; i < n; i++) { const e = document.createElement('i'), r = 12 + Math.pow(Math.random(), 2) * 46; e.style.cssText = `width:${r}px;height:${r * 1.12}px;left:${Math.random() * 94}%;top:${4 + Math.random() * 76}%;--y:${40 + Math.random() * 150}px;--t:${1.1 + Math.random() * 1.3}s;animation-delay:${Math.random() * .12}s`; d.append(e); } clearTimeout(fall.wt); fall.wt = setTimeout(() => d.replaceChildren(), 2700);
}
// what the body does; the springs in animate() turn these targets into movement
function fallPose(t) {
  const T = P.dead, S0 = -fall.side, k = Math.sin(t * 15), o = { h: .72, pitch: -.35, aL: [-.5, .5, .05], aR: [.5, .5, -.1], st: .2, smile: 0, gasp: 1, brow: 1, yaw: -1.12, ty: .2, tx: .3, tz: 0, sq: 0, kick: 1 };
  if (T < F_FLY) return o;
  if (T < F_IN) { const u = fallU(T); if (u > .25 && u < .72) { o.h = .46; o.pitch = 1.0; o.aL = [-.42, -.1 + k * .2, -.3]; o.aR = [.42, -.05 - k * .2, -.25]; o.tx = .1; } else { o.aL = [-.56, .42 + k * .16, -.05]; o.aR = [.56, .42 - k * .16, .02]; o.st = .3; } return o; } // tucks for the somersault, flails before and after
  const q = T - F_UP, sh = q > .25 && q < .88 ? Math.sin((q - .25) * 31) : 0; o.yaw = 0; o.kick = .5; o.h = .80; o.pitch = .05; o.st = .22; o.ty = sh * .75; o.tx = -.06; o.tz = sh * .22; const pd = Math.sin(t * 4.2) * .09;
  o.aL = [-.54, .02 + pd, -.20]; o.aR = [.54, .02 - pd, -.20]; o.gasp = q < .25 ? .9 : .05; o.brow = .6; o.smile = .3;
  if (sh) { o.sq = .85; o.gasp = .1; } else if (q > .88 && q < 1.34) { o.gasp = .32; o.smile = 0; o.sq = 0; o.tx = .12; o.ty = -S0 * .42; o.brow = .9; } else if (q >= 1.34) { o.smile = 1; o.gasp = .22; o.tz = Math.sin(t * 2.4) * .16; o.ty = Math.sin(t * 1.7) * .16; o.sq = 0; const lg = Math.sin(t * 1.1) > .2; if (lg) o.aR = [.40, .42 + Math.sin(t * 8) * .05, -.22]; }
  return o;
}
function fallCam() { // low and close, so the face is seen
  const T = P.dead, S = fall.side; if (T < F_FLY) return 9; fallW = waveH(P.x, 1, G.D, G.t); // the camera rides the same swell
  if (T < F_IN) { tp.set(fall.x - S * .9, 2.5 + P.y * .22, 6.3); tl.set(P.x, 1.0 + P.y * .72, .2); return 6.5; }
  if (G.s == 'over') { tp.set(P.x - S * .35, 1.35 + fallW, 4.9); tl.set(P.x, -.72 + fallW, .5); return 3.2; }
  tp.set(P.x - S * .55, 1.10 + fallW, 4.15); tl.set(P.x - S * .16, .58 + fallW, .9); return T < F_UP ? 5 : 4.2;
}
