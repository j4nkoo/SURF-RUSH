// The beach: in the lobby, the Locker, the shop and the pass the surfer stands on warm sand. Boards are planted beside it, not under it
const BCH = {
  on: false, g: null, y: .12, drop: .40,
  h(x, z) { // height of the sand over the place where the surfer stands
    const r = Math.hypot(x, z), f = sst(1.5, 4, r), s = z - 2.6 - Math.sin(x * .21 + .6) * .7; let y = f * (.07 * Math.sin(x * 1.1 + z * .7) + .05 * Math.sin(x * .6 - z * 1.3)); y += sst(5, 13, Math.abs(x)) * .55 * (1 - sst(1, 6, z)); return y - (s > 0 ? .012 * s * s + .028 * s : 0);
  },
  tex() {
    const n = 512, c = document.createElement('canvas'); c.width = c.height = n; const d = c.getContext('2d'), I = d.createImageData(n, n), b = document.createElement('canvas'); b.width = b.height = n; const e = b.getContext('2d'), J = e.createImageData(n, n), W = 6.28318 / n;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = (y * n + x) * 4, u = x * W, v = y * W, w = .5 + .5 * Math.sin(v * 9 + 1.3 * Math.sin(u * 2) + .8 * Math.sin(u * 5 + v * 2)), m = .5 + .25 * Math.sin(u * 3 + Math.sin(v * 2) * 2) + .25 * Math.sin(v * 4 - u * 2 + 1), r = Math.random(), k = .86 + .07 * m + .045 * w + (r - .5) * .10 - (r > .992 ? .22 : 0), q = 90 + w * 95 + (r - .5) * 60; I.data.set([255 * Math.min(1, k), 255 * Math.min(1, k * .99), 255 * Math.min(1, k * .965), 255], i); J.data.set([q, q, q, 255], i); }
    { // real relief for the grains and ripples, so no pattern shows when you are close
      const q = J.data, H = new Float32Array(n * n), at = (x, y) => q[((y + n) % n * n + (x + n) % n) * 4]; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) H[y * n + x] = (at(x, y) * 4 + at(x + 1, y) * 2 + at(x - 1, y) * 2 + at(x, y + 1) * 2 + at(x, y - 1) * 2 + at(x + 1, y + 1) + at(x - 1, y - 1) + at(x + 1, y - 1) + at(x - 1, y + 1)) / 16; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = (y * n + x) * 4, u = (H[y * n + (x + 1) % n] - H[y * n + (x + n - 1) % n]) * .022, v = (H[(y + 1) % n * n + x] - H[(y + n - 1) % n * n + x]) * .022, l = 1 / Math.hypot(u, v, 1); q[i] = (-u * l * .5 + .5) * 255; q[i + 1] = (v * l * .5 + .5) * 255; q[i + 2] = (l * .5 + .5) * 255; } }
    d.putImageData(I, 0, 0); e.putImageData(J, 0, 0); return [c, b].map((q, i) => { const t = new THREE.CanvasTexture(q); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(.22, .22); t.anisotropy = 4; if (!i) t.encoding = THREE.sRGBEncoding; return t; });
  },
  grid(x0, z0, z1, nx, nz, up) { const G0 = new THREE.PlaneGeometry(1, 1, nx, nz), p = G0.attributes.position, u = G0.attributes.uv; for (let i = 0; i < p.count; i++) { const a = p.getX(i) * 2, x = Math.sign(a) * Math.pow(Math.abs(a), 1.7) * x0, z = z0 + (.5 - p.getY(i)) * (z1 - z0); p.setXYZ(i, x, this.h(x, z) + up, z); u.setXY(i, x, z); } G0.computeVertexNormals(); return G0; },
  build() {
    const g = this.g = new THREE.Group(), [m, b] = this.tex(), G0 = this.grid(60, -16, 14, 96, 84, 0), p = G0.attributes.position, C = new Float32Array(p.count * 3), dry = new THREE.Color(0xf2d3a0).convertSRGBToLinear(), wet = new THREE.Color(0xb98a5e).convertSRGBToLinear(), q = new THREE.Color();
    for (let i = 0; i < p.count; i++) { q.copy(dry).lerp(wet, sst(-.13, -.30, p.getY(i)) * sst(2, 4, p.getZ(i))); C.set([q.r, q.g, q.b], i * 3); } G0.setAttribute('color', new THREE.BufferAttribute(C, 3));
    const s = new THREE.Mesh(G0, new THREE.MeshStandardMaterial({ map: m, normalMap: b, normalScale: new THREE.Vector2(.9, .9), vertexColors: true, roughness: .96, metalness: 0, envMapIntensity: .55 })); s.receiveShadow = true; s.frustumCulled = false; g.add(s);
    // the water that runs up the sand and slides back
    const w = new THREE.Mesh(this.grid(60, 4, 14, 96, 40, .018), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: seaU.uT, uNs: seaU.uNs, uS: seaU.uShal }, vertexShader: 'varying vec3 p; void main(){ p=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec3 p; uniform float uT; uniform sampler2D uNs; uniform vec3 uS; void main(){ float n=texture2D(uNs,p.xz*.045+uT*.004).r, m=texture2D(uNs,p.xz*.16-uT*.010).g, k=.5+.5*sin(uT*.62+p.x*.10); float e=p.z-(6.4+.9*sin(p.x*.21+.6)-k*1.15+(n-.5)*1.9); float in_=smoothstep(0.,.10,e); float edge=in_*smoothstep(.75,.05,e+m*.35), lace=in_*smoothstep(.50,.72,m+n*.35)*smoothstep(3.2,.2,e); float f=clamp(edge+lace*.75,0.,1.); vec3 c=mix(uS*1.05,vec3(1.,.97,.93),f); gl_FragColor=vec4(c,max(f*.92,in_*.40)*smoothstep(7.4,4.,e)); }' })); w.frustumCulled = false; w.renderOrder = 2; g.add(w);
    // shells, a starfish and stones
    const B = new Build(), at = (x, z, y = 0) => [x, this.h(x, z) + y, z]; for (const [x, z, r, c] of [[1.55, 1.7, .10, 0xffe9dc], [-2.2, 2.6, .12, 0xffc9b4], [.9, 3.3, .09, 0xfff4e6], [-1.5, -1.3, .085, 0xffd9c4], [2.6, .4, .11, 0xf6b8a8]]) { for (let i = 0; i < 5; i++) { const a = (i - 2) * .36; B.add(sph(1, 12, 8), c, at(x + Math.sin(a) * r * .55, z - Math.cos(a) * r * .5, r * .16), [0, -a, 0], [r * .24, r * .26, r * .62]); } B.add(sph(1, 10, 8), c, at(x, z + r * .15, r * .14), [0, 0, 0], [r * .34, r * .22, r * .24]); }
    for (let i = 0; i < 5; i++) { const a = i * 1.2566 + .3; B.add(sph(1, 14, 8), 0xff7d4a, at(1.35 + Math.sin(a) * .10, -.75 + Math.cos(a) * .10, .022), [0, a, 0], [.040, .032, .125]); } for (const [x, z, r] of [[-3.7, 2.5, .34], [-4.2, 2.9, .5], [-3.3, 3.0, .2], [4.6, 1.6, .42], [4.1, 2.0, .22]]) B.add(boulder(3, (a, b, c) => r * (1 + .22 * n3(a * 2 + x, b * 2, c * 2 + z))), 0x9a8878, at(x, z, r * .25), [0, x, 0], [1.2, .75, 1]); g.add(B.done());
    if (LB.pl[0]) for (const [x, z, k, r] of [[5.6, 3.4, .92, .4], [-6.6, 4.0, 1.05, 2.2]]) { const o = LB.pl[0].clone(); o.position.set(x, this.h(x, z) - .15, z); o.scale.setScalar(k); o.rotation.set(0, r, 0); g.add(o); LB.pl.push(o); }
    { const c = document.createElement('canvas'); c.width = c.height = 64; const d = c.getContext('2d'), r = d.createRadialGradient(32, 32, 2, 32, 32, 32); r.addColorStop(0, 'rgba(60,32,14,.62)'); r.addColorStop(.45, 'rgba(60,32,14,.38)'); r.addColorStop(1, 'rgba(60,32,14,0)'); d.fillStyle = r; d.fillRect(0, 0, 64, 64); const o = this.sh = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.05), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false })); o.rotation.x = -Math.PI / 2; o.position.set(0, .012, .08); o.renderOrder = 2; g.add(o); } // a soft shadow for phones without real ones
    g.visible = false; scene.add(g); noRef.push(g);
  },
  // the glide and the trails are shown out on the water: there the board is what you look at
  sea() { const v = G.pv; return !!v && BP.on && (v.k == 'trail' || v.an == 'surf' && v.k != 'board'); },
  pre() {
    const on = G.s == 'menu' && LB.on && !RV.on && !this.sea() && !(CR.t >= 0 && CR.won); if (this.hid) { boardPivot.visible = true; this.hid = false; } if (on != this.on) { this.on = on; if (on && !this.g) this.build(); this.g.visible = on; beachK = on ? 1 : 0; if (LB.g) LB.g.position.y = on ? -this.drop : 0; } if (on) { this.sp = G.sp; G.sp = .5; }
  },
  post() {
    if (LB.on && CR.t >= 0 && CR.won) { sea.visible = false; LB.g.visible = false; this.cr = true; } else if (this.cr) { this.cr = false; if (worldI != DEEP) sea.visible = true; if (LB.on) LB.g.visible = true; }
    if (!this.on) return; if (G.sp < 1) G.sp = this.sp > 1 ? this.sp : 9; seaU.uAmp.value = .34; sea.position.y = -this.drop; trail.visible = false; const own = G.view == 'home' && !BP.on && !cer.on && !G.pv; this.g.position.y = this.y;
    if (own) { const F = boardD.id == 'sleigh'; boardPivot.position.set(F ? -1.75 : -1.02, F ? .10 : 1.02, F ? 1.5 : .95); boardPivot.rotation.set(F ? 0 : 1.36, F ? .5 : Math.PI - .16, F ? 0 : .10, 'YXZ'); boardPivot.scale.setScalar(F ? .9 : .96); } else if (rider && rider.g.visible) { boardPivot.visible = false; this.hid = true; }
    this.sh.visible = !sunL.castShadow && !!rider && rider.g.visible; blob.visible = false;
  }
};
{ const wh = waveH, up = update, sp = splash, fx = boardFx, rw = ringWave, ms = mapShow, cam = BP.cam;
  waveH = function (x, z, D, t) { return BCH.on ? z < 5 ? BCH.h(x, z) : wh(x, z, D, t) - BCH.drop : wh(x, z, D, t); };
  update = function (dt) { BCH.pre(); up(dt); BCH.post(); };
  splash = function (x, z, pw, wide = 1) { if (!BCH.on || z > 5) return sp(x, z, pw, wide); for (let i = 0; i < 8 + pw * 12; i++) { const a = rnd(6.28), q = rnd(.3, 1) * wide; puff(x + Math.cos(a) * q * .4, BCH.y + .06, z + Math.sin(a) * q * .4, Math.cos(a) * q * pw * 1.5, rnd(.5, 1.2) * pw * 2.2, Math.sin(a) * q * pw * 1.1, pick([0xf4d8a6, 0xe4bd84, 0xfff0cf]), rnd(.10, .30), rnd(.4, .8), 7, 0); } };
  boardFx = function (dt, w, low) { if (!BCH.on) fx(dt, w, low); }; ringWave = function (x, z, p) { if (!BCH.on) rw(x, z, p); };
  mapShow = function (i) { if (i == DEEP && BP.on && G.s == 'menu') { if (!LB.on) LB.show(); return; } return ms(i); };
  // the preview camera stays over the sand and looks a little down
  BP.cam = function (tp, tl) { const r = cam.call(this, tp, tl), v = G.pv; if (!LB.on || RV.on || !v || v.rush && v.k == 'board' || tp.x) return r; const [a, b] = this.box(), tn = Math.tan(camera.fov * Math.PI / 360), d = -tp.z, off = (1 - a - b) * tn * d, cy = tl.y + off, y = Math.max(BCH.on ? .45 : 1.35, cy + .55 + (tp.y - tl.y - .15)); tp.y = y; tl.y = y - Math.tan(Math.atan((y - cy) / d) + Math.atan((1 - a - b) * tn)) * d; return r; };
  if (LB.w) LB.w.am = .42; }
if (window.ready && G.s == 'menu') UI.menu();
