// SURF RUSH - opening film: the surfer rides in with dolphins, the shark breaks the surface, the title lands. Tap to skip
const NAME = ["M4.5 96.5V50.4Q4.5 49.8 13.6 49.8Q22.6 49.8 22.6 50.3V103.6Q22.6 111 16.5 115.3Q10.3 119.7 1.1 119.7Q-11.8 119.7 -11.8 110.7Q-11.8 107.7 -10.8 105.7Q-9.9 105.8 -8.3 105.8Q-1 105.8 1.8 103.5Q4.5 101.2 4.5 96.5ZM4.5 44.5V30.1Q4.5 29.1 13.6 29.1Q22.6 29.1 22.6 29.7V44.4Q22.6 45.1 13.6 45.1Q4.5 45.1 4.5 44.5Z", "M81.8 70.1Q82.8 70.1 82.8 77.7Q82.8 85.2 81.8 85.2L75.2 85.3V97.9Q75.2 99 71.1 99.5Q67 100 64 100L59.9 99.8Q54.8 99.4 54.8 98V85.6H34.9Q32.3 83 30.2 78.8Q28.1 74.7 28.1 72.8Q28.1 71 28.7 69.9L50.6 31.1Q51 30.3 56.8 29.9Q62.5 29.5 68.8 29.5Q75.1 29.5 75.1 30L75.2 70.1ZM57.7 70.2V49.3L46 70.2Z", "M112.3 99.4Q112.3 100.1 105.1 100.1Q95.1 99.8 95.1 99V66.6H92.5Q89.9 66.6 89.1 62.2Q88.9 60.9 88.9 59.6Q88.9 56.5 90.1 53.4Q91.9 49 95.7 49Q99.5 49 102.5 50.8Q105.5 52.6 106.5 54.4Q112.8 49 121.5 49Q130.2 49 134.1 53.7Q138 58.4 138 69.1V99.1Q138 100.3 129.4 100.3Q120.9 100.3 120.9 99.1V70.2Q120.9 65.2 117.4 65.2Q116.4 65.2 114.6 66Q112.8 66.9 112.3 67.3Z", "M146.5 30.8Q146.5 29.2 155.6 29.2Q164.1 29.5 164.1 30.5V68.9L174 50.6Q174.7 49.1 182.5 49.1Q190.3 49.1 192.5 50.1L179.5 71.3L194.5 99.4Q194.7 99.8 190.8 100Q186.8 100.3 184.2 100.3Q174.6 100.3 173.9 99.4L164 77.2V99.3Q164 100.6 155.2 100.6Q146.5 100.6 146.5 99.4Z", "M203.9 94.1Q197.7 87.2 197.7 75Q197.7 62.8 203.9 55.9Q210.2 49 220.8 49Q231.4 49 237.6 55.9Q243.8 62.8 243.8 75Q243.8 87.2 237.6 94.1Q231.4 101 220.8 101Q210.2 101 203.9 94.1ZM220.8 65.7Q215.2 65.7 215.2 74.9Q215.2 84.1 220.8 84.1Q226.5 84.1 226.5 74.9Q226.5 65.7 220.8 65.7Z", "M255.2 94.1Q249 87.2 249 75Q249 62.8 255.2 55.9Q261.5 49 272.1 49Q282.7 49 288.9 55.9Q295.1 62.8 295.1 75Q295.1 87.2 288.9 94.1Q282.7 101 272.1 101Q261.5 101 255.2 94.1ZM272.1 65.7Q266.5 65.7 266.5 74.9Q266.5 84.1 272.1 84.1Q277.8 84.1 277.8 74.9Q277.8 65.7 272.1 65.7Z"]; // j4nkoo, drawn as shapes so that no phone cuts its edges
const ITR = { t: -1, len: 7.1, sh: null, cut: 0 };
{
  const s = document.createElement('style'); s.textContent = `
#itro{position:fixed;inset:0;z-index:15;color:#fff;text-align:center;overflow:hidden;touch-action:none;transition:opacity .6s}#itro>i{position:absolute;left:0;right:0;height:9%;background:#04121f;top:0;transition:transform .5s}#itro>i+i{top:auto;bottom:0}
#itro .cr{position:absolute;left:12px;right:12px;top:17%;font-family:var(--d);opacity:0;transition:opacity .45s}#itro .cr.on{opacity:1}#itro .cr small{display:block;font-size:clamp(20px,6vw,28px);line-height:1.2;text-shadow:0 2px 0 #0a5f96,0 2px 14px #0b2f4e}
#itro .cr svg{display:block;margin:0 auto;width:min(74vw,400px);overflow:visible}#itro .cr path{opacity:0;transform:translateY(46px) rotate(9deg) scale(.6);transform-box:fill-box;transform-origin:50% 50%;stroke-linejoin:round}#itro .cr .s1{fill:#084a78;stroke:#084a78;stroke-width:16;translate:0 6px}#itro .cr .s2{fill:#0a5f96;stroke:#0a5f96;stroke-width:16}#itro .cr .s3{fill:#fff}#itro .cr.on path{animation:itl .55s cubic-bezier(.2,1.7,.4,1) forwards}
@keyframes itl{to{opacity:1;transform:none}}#itro .fl{position:absolute;inset:0;background:#fff;opacity:0}#itro .sk{position:absolute;left:0;right:0;bottom:calc(9% + 12px);font-size:15px;text-shadow:0 1px 4px #0b2f4e}
@keyframes slam{0%{transform:scale(2.6);opacity:0}55%{transform:scale(.93);opacity:1}75%{transform:scale(1.05)}100%{transform:scale(1)}}#logo.slam{animation:slam .7s cubic-bezier(.3,.9,.4,1)}`; document.head.append(s);
}
function startIntro() {
  const d = document.createElement('div'); d.id = 'itro'; d.innerHTML = `<i></i><i></i><div class="cr"><small>Created by</small><svg viewBox="-9 14 316 118" role="img" aria-label="j4nkoo">${['s1', 's2', 's3'].map(k => `<g>${NAME.map((d, i) => `<path class="${k}" d="${d}" style="animation-delay:${(.12 + i * .075).toFixed(2)}s"/>`).join('')}</g>`).join('')}</svg></div><div class="fl"></div><div class="sk">${L('Prek ekranin për ta kaluar', 'Tap to skip')}</div>`;
  document.body.append(d); ITR.el = d; d.addEventListener('pointerdown', () => { Snd.init(); endIntro(); });
  Object.assign(ITR, { t: 0, cut: 0, br: 0, sl: 1, on: 0 }); G.s = 'intro'; G.sp = 30; G.D = 0; $('menu').hidden = true; Object.assign(P, { x: 0, y: 0, vy: 0, air: false, lane: 1, spin: 0, duck: 0, dead: 0 }); lifeT = 99;
  for (let i = 0; i < 3; i++) life.push({ k: 'dolphin', m: take('dolphin'), x: -2.7 - i * 1.0, z: 5 + i * 1.8, t: -i * .28 + .3, v: -4.6, up: 0 }); if (calm) ITR.len = 2.6; else { ITR.sh = take('shark'); ITR.sh.scale.setScalar(4.3); ITR.sh.position.set(0, -7, 15); } // waits deep under water, ready, so nothing stops when it comes up
}
function endIntro() {
  if (ITR.t < 0) return; ITR.t = -1; if (ITR.sh) { give(ITR.sh); ITR.sh = null; } P.sp1 = false; P.spin = 0; P.turns = 0; const d = ITR.el; toMenu(); UI.menu(); cp.set(1.4, 1.95, -6); cl.set(0, 1.2, 0);
  for (const s of [-1, 1]) splash(s * 1.4, -.4, 2.4, 1.3); const lg = $('logo'); lg.classList.add('slam'); setTimeout(() => lg.classList.remove('slam'), 900); d.style.pointerEvents = 'none'; d.querySelector('.fl').style.opacity = calm ? 0 : .9; for (const e of d.querySelectorAll('.cr,.sk,i')) e.remove(); requestAnimationFrame(() => { d.style.opacity = 0; }); setTimeout(() => d.remove(), 700); Snd.play('win');
}
// returns the slowed clock for this frame
function stepIntro(rdt) {
  rdt = Math.min(rdt, .05); const c = ITR.t += rdt, q = s => ITR.el.querySelector(s); q('.cr').classList.toggle('on', c > .45 && c < (calm ? 9 : 2.8)); if (c >= ITR.len) { endIntro(); return rdt; } if (calm) return rdt;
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
