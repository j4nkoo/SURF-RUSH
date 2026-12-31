// SURF RUSH - opening film: the surfer rides in with dolphins, the shark breaks the surface, the title lands. Tap to skip
const ITR = { t: -1, len: 7.1, sh: null, cut: 0 };
{
  const s = document.createElement('style'); s.textContent = `
#itro{position:fixed;inset:0;z-index:15;color:#fff;text-align:center;overflow:hidden;touch-action:none;transition:opacity .6s}#itro>i{position:absolute;left:0;right:0;height:9%;background:#04121f;top:0;transition:transform .5s}#itro>i+i{top:auto;bottom:0}
#itro .fl{position:absolute;inset:0;background:#fff;opacity:0}#itro .sk{position:absolute;left:0;right:0;bottom:calc(9% + 12px);font-size:15px;text-shadow:0 1px 4px #0b2f4e}
@keyframes slam{0%{transform:scale(2.6);opacity:0}55%{transform:scale(.93);opacity:1}75%{transform:scale(1.05)}100%{transform:scale(1)}}#logo.slam{animation:slam .7s cubic-bezier(.3,.9,.4,1)}`; document.head.append(s);
}
function startIntro() {
  const d = document.createElement('div'); d.id = 'itro'; d.innerHTML = `<i></i><i></i><small class="by">Created by j4nkoo</small><div class="fl"></div><div class="sk">${L('Prek ekranin për ta kaluar', 'Tap to skip')}</div>`;
  document.body.append(d); ITR.el = d; d.addEventListener('pointerdown', () => { Snd.init(); endIntro(); });
  Object.assign(ITR, { t: 0, cut: 0, br: 0, sl: 1, on: 0 }); G.s = 'intro'; G.sp = 30; G.D = 0; $('menu').hidden = true; Object.assign(P, { x: 0, y: 0, vy: 0, air: false, lane: 1, spin: 0, duck: 0, dead: 0 }); lifeT = 99;
  for (let i = 0; i < 3; i++) life.push({ k: 'dolphin', m: take('dolphin'), x: -2.7 - i * 1.0, z: 5 + i * 1.8, t: -i * .28 + .3, v: -4.6, up: 0 }); if (calm) ITR.len = 2.6; else { ITR.sh = take('shark'); ITR.sh.scale.setScalar(4.3); ITR.sh.position.set(0, -7, 15); } // waits deep under water, ready, so nothing stops when it comes up
}
function endIntro() {
  if (ITR.t < 0) return; ITR.t = -1; if (ITR.sh) { give(ITR.sh); ITR.sh = null; } P.sp1 = false; P.spin = 0; P.turns = 0; const d = ITR.el; toMenu(); UI.menu(); cp.set(1.4, 1.95, -6); cl.set(0, 1.2, 0);
  for (const s of [-1, 1]) splash(s * 1.4, -.4, 2.4, 1.3); const lg = $('logo'); lg.classList.add('slam'); setTimeout(() => lg.classList.remove('slam'), 900); d.style.pointerEvents = 'none'; d.querySelector('.fl').style.opacity = calm ? 0 : .9; for (const e of d.querySelectorAll('.by,.sk,i')) e.remove(); requestAnimationFrame(() => { d.style.opacity = 0; }); setTimeout(() => d.remove(), 700); Snd.play('win');
}
// returns the slowed clock for this frame
function stepIntro(rdt) {
  rdt = Math.min(rdt, .05); const c = ITR.t += rdt, q = s => ITR.el.querySelector(s); if (c >= ITR.len) { endIntro(); return rdt; } if (calm) return rdt;
  let dt = rdt; P.lane = c > 2.5 && c < 3.4 ? 2 : c >= 3.4 && c < 4.3 ? 0 : 1; const tx = (P.lane - 1) * .7; ITR.vx = tx;
  if (c > 4.95 && ITR.cut < 1) { ITR.cut = 1; P.vy = 9.6; P.air = true; P.turns = P.tn = 1; P.spin = 1; P.spr = .92; P.trk = 0; splash(0, .3, 2.2); Snd.play('jump'); }
  ITR.sl = (ITR.sl ?? 1) + ((P.air ? .66 : 1) - (ITR.sl ?? 1)) * (1 - Math.exp(-rdt * 7)); dt *= ITR.sl; if (P.air) { P.vy -= 18 * dt; P.y += P.vy * dt; if (P.y <= 0) { P.y = 0; P.air = false; P.squash = .24; splash(0, .3, 2.6, 1.4); } }
  if (c > 5.0) { // the hunter comes up behind
    if (ITR.cut < 2) { ITR.cut = 2; splash(0, 11, 5, 2.6); splash(2, 11, 4, 2); splash(-2, 11, 4, 2); ringWave(0, 11, 1.4); G.shake = .5; Snd.play('boom'); }
    const k = Math.min(1, (c - 5) / 1.9), e = sst(0, 1, k); ITR.sh.position.set(Math.sin(c * 3) * .2, -5.4 + 7.0 * Math.sin(Math.min(1, k * 1.15) * 1.571), mixn(15, 8.6, e)); ITR.sh.rotation.set(.46 * (1 - e) - .10, Math.PI + Math.sin(c * 17) * .05, Math.sin(c * 14) * .09); if (Math.random() < rdt * 40) splash(rnd(-2.4, 2.4), mixn(13, 7, e), 2, 1);
  }
  q('.fl').style.opacity = Math.max(0, (c - 6.72) / .38).toFixed(2); return dt;
}
function introCam(dt) {
  const c = ITR.t; if (calm) { cp.set(1.6, 1.8, -6); cl.set(0, 1.2, 0); }
  else { // one long move: in over the water, round the surfer, and back to the front before the shark comes up. No cuts
    const a = .23 + 1.25 * sst(2.3, 3.9, c) - 1.36 * sst(4.0, 5.4, c), R = c < 2.7 ? mixn(19.2, 5.9, sst(-.4, 2.7, c)) : 5.9 - .7 * sst(2.7, 3.6, c) + 1.3 * sst(4.0, 5.3, c), h = mixn(.8, 1.35, sst(0, 2.7, c)) + .35 * sst(4.0, 5.4, c), k = 1 - Math.exp(-Math.min(dt, .05) * 9);
    tp.set(Math.sin(a) * R + P.x * .5, h, -Math.cos(a) * R); tl.set(P.x * .55 - .2 * (1 - sst(1, 3, c)), 1.12 + P.y * .72, .8 * sst(4.4, 5.6, c)); if (!ITR.on) { ITR.on = 1; cp.copy(tp); cl.copy(tl); hadVP = false; } else { cp.lerp(tp, k); cl.lerp(tl, k); }
  }
  camera.position.copy(cp); if (G.shake > 0) { G.shake = Math.max(0, G.shake - dt * 1.1); if (!calm) { camera.position.x += rnd(-1, 1) * G.shake * .12; camera.position.y += rnd(-1, 1) * G.shake * .12; } } camera.position.y = Math.max(camera.position.y, waveH(camera.position.x, camera.position.z, G.D, G.t) + .35); camera.lookAt(cl); camera.fov = innerWidth / innerHeight < .8 ? 62 : 46; camera.updateProjectionMatrix();
}
