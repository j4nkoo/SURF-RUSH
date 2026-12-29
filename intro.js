// SURF RUSH - opening film: the surfer rides in with dolphins, the shark breaks the surface, the title lands. Tap to skip
const ITR = { t: -1, len: 7.1, sh: null, cut: 0 };
{
  const s = document.createElement('style'); s.textContent = `
#itro{position:fixed;inset:0;z-index:15;color:#fff;text-align:center;overflow:hidden;touch-action:none;transition:opacity .6s}#itro>i{position:absolute;left:0;right:0;height:9%;background:#04121f;top:0;transition:transform .5s}#itro>i+i{top:auto;bottom:0}
#itro .cr{position:absolute;left:12px;right:12px;top:17%;font-family:var(--d);opacity:0;transition:opacity .45s}#itro .cr.on{opacity:1}#itro .cr small{display:block;font-size:clamp(20px,6vw,28px);line-height:1.2;text-shadow:0 2px 0 #0a5f96,0 2px 14px #0b2f4e}
#itro .cr b{display:flex;justify-content:center;font-weight:400;font-size:clamp(62px,20vw,104px);line-height:1.05;margin-top:2px}#itro .cr b span{-webkit-text-stroke:12px #0a5f96;paint-order:stroke fill;filter:drop-shadow(0 5px 0 #084a78);opacity:0;transform:translateY(46px) rotate(9deg) scale(.6)}#itro .cr.on b span{animation:itl .55s cubic-bezier(.2,1.7,.4,1) forwards}
@keyframes itl{to{opacity:1;transform:none}}#itro .fl{position:absolute;inset:0;background:#fff;opacity:0}#itro .sk{position:absolute;left:0;right:0;bottom:calc(9% + 12px);font-size:15px;text-shadow:0 1px 4px #0b2f4e}
@keyframes slam{0%{transform:rotate(-2deg) skewX(-7deg) scale(2.6);opacity:0}55%{transform:rotate(-2deg) skewX(-7deg) scale(.93);opacity:1}75%{transform:rotate(-2deg) skewX(-7deg) scale(1.05)}100%{transform:rotate(-2deg) skewX(-7deg) scale(1)}}#logo.slam{animation:slam .7s cubic-bezier(.3,.9,.4,1)}`; document.head.append(s);
}
function startIntro() {
  const d = document.createElement('div'); d.id = 'itro'; d.innerHTML = `<i></i><i></i><div class="cr"><small>Created by</small><b aria-label="j4nkoo">${[...'j4nkoo'].map((c, i) => `<span aria-hidden="true" style="animation-delay:${(.12 + i * .075).toFixed(2)}s">${c}</span>`).join('')}</b></div><div class="fl"></div><div class="sk">${L('Prek ekranin për ta kaluar', 'Tap to skip')}</div>`;
  document.body.append(d); ITR.el = d; d.addEventListener('pointerdown', () => { Snd.init(); endIntro(); });
  Object.assign(ITR, { t: 0, cut: 0, br: 0 }); G.s = 'intro'; G.sp = 30; G.D = 0; $('menu').hidden = true; Object.assign(P, { x: 0, y: 0, vy: 0, air: false, lane: 1, spin: 0, duck: 0, dead: 0 }); lifeT = 99;
  for (let i = 0; i < 3; i++) life.push({ k: 'dolphin', m: take('dolphin'), x: -2.7 - i * 1.0, z: 5 + i * 1.8, t: -i * .28 + .3, v: -4.6, up: 0 }); if (calm) ITR.len = 2.6;
}
function endIntro() {
  if (ITR.t < 0) return; ITR.t = -1; if (ITR.sh) { give(ITR.sh); ITR.sh = null; } P.sp1 = false; P.spin = 0; P.turns = 0; const d = ITR.el; toMenu(); UI.menu(); cp.set(1.4, 1.95, -6); cl.set(0, 1.2, 0);
  for (const s of [-1, 1]) splash(s * 1.4, -.4, 2.4, 1.3); const lg = $('logo'); lg.classList.add('slam'); setTimeout(() => lg.classList.remove('slam'), 900); d.style.pointerEvents = 'none'; d.querySelector('.fl').style.opacity = calm ? 0 : .9; for (const e of d.querySelectorAll('.cr,.sk,i')) e.remove(); requestAnimationFrame(() => { d.style.opacity = 0; }); setTimeout(() => d.remove(), 700); Snd.play('win');
}
// returns the slowed clock for this frame
function stepIntro(rdt) {
  const c = ITR.t += rdt, q = s => ITR.el.querySelector(s); q('.cr').classList.toggle('on', c > .45 && c < (calm ? 9 : 2.8)); if (c >= ITR.len) { endIntro(); return rdt; } if (calm) return rdt;
  let dt = rdt; P.lane = c > 2.7 && c < 3.5 ? 2 : c >= 3.5 && c < 4.3 ? 0 : 1; const tx = (P.lane - 1) * .9; ITR.vx = tx;
  if (c > 4.95 && ITR.cut < 1) { ITR.cut = 1; P.vy = 11; P.air = true; P.turns = P.tn = 1; P.spin = 1; P.spr = .92; P.trk = 0; splash(0, .3, 2.2); Snd.play('jump'); }
  if (P.air) { dt *= .62; P.vy -= 18 * dt; P.y += P.vy * dt; if (P.y <= 0) { P.y = 0; P.air = false; P.squash = .24; splash(0, .3, 2.6, 1.4); } }
  if (c > 5.0) { // the hunter comes up behind
    if (!ITR.sh) { ITR.sh = take('shark'); ITR.sh.scale.setScalar(3.4); splash(0, 11, 5, 2.6); splash(2, 11, 4, 2); splash(-2, 11, 4, 2); ringWave(0, 11, 1.4); G.shake = .5; Snd.play('boom'); }
    const k = Math.min(1, (c - 5) / 1.9), e = sst(0, 1, k); ITR.sh.position.set(Math.sin(c * 3) * .2, -4.6 + 6.0 * Math.sin(Math.min(1, k * 1.15) * 1.571), mixn(13, 4.6, e)); ITR.sh.rotation.set(.46 * (1 - e) - .10, Math.PI + Math.sin(c * 17) * .05, Math.sin(c * 14) * .09); if (Math.random() < rdt * 40) splash(rnd(-2.4, 2.4), mixn(12, 4, e), 2, 1);
  }
  q('.fl').style.opacity = Math.max(0, (c - 6.72) / .38).toFixed(2); return dt;
}
function introCam(dt) {
  const c = ITR.t; if (calm) { cp.set(1.6, 1.8, -6); cl.set(0, 1.2, 0); }
  else if (c < 2.65) { const k = sst(0, 2.8, c); cp.set(mixn(2.9, 1.3, k), mixn(.75, 1.15, k), mixn(-19, -5.6, k)); cl.set(-.25, mixn(1.5, 1.75, k), 0); }
  else if (c < 4.9) { const k = (c - 2.65) / 2.25, a = mixn(.75, 2.75, sst(-.1, 1.1, k)), r = mixn(3.5, 4.6, k); cp.set(Math.sin(a) * r, mixn(.85, 1.9, k), -Math.cos(a) * r); cl.set(0, 1.25, 0); }
  else { const k = sst(4.9, 6.9, c); cp.set(mixn(1.5, .5, k), mixn(.75, 1.0, k), mixn(-6.6, -5.2, k)); cl.set(0, 1.5 + P.y * .55, 2); }
  camera.position.copy(cp); if (G.shake > 0) { G.shake = Math.max(0, G.shake - dt * 1.1); if (!calm) { camera.position.x += rnd(-1, 1) * G.shake * .12; camera.position.y += rnd(-1, 1) * G.shake * .12; } } camera.position.y = Math.max(camera.position.y, waveH(camera.position.x, camera.position.z, G.D, G.t) + .35); camera.lookAt(cl); camera.fov = innerWidth / innerHeight < .8 ? 62 : 46; camera.updateProjectionMatrix();
}
