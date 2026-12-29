// The pets: sculpted in advance (geo-p.js), with living eyes, soft skin and their own way of moving
const PGEO = {}, petCache = {}; let petLoad = null;
const petReady = id => { if (id == 'flurry') return true; if (BPPET[id]) return BPG.ready(); if (PGEO[id]) return true; if (!petLoad) petLoad = addScript('geo-p.js').catch(() => { petLoad = null; }); return false; };
// skin that lets a little light through and catches the sky along its edge
function petSkin(o, jelly) {
  const m = new THREE.MeshPhysicalMaterial(Object.assign({ vertexColors: true, side: THREE.DoubleSide, roughness: .50, clearcoat: .22, clearcoatRoughness: .38 }, o));
  m.onBeforeCompile = s => { addSSS(s); s.fragmentShader = s.fragmentShader.replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );', `float rm=1.-abs(dot(normalize(vViewPosition),normal)); rm*=rm;
    outgoingLight+=diffuseColor.rgb*${jelly ? '(.12+rm*.85)' : '(.015+rm*rm*.42)'}+${jelly ? 'vec3(.35,.55,.9)*rm*rm*.4' : 'vec3(.03,.05,.07)*rm*rm'}; ${jelly ? 'diffuseColor.a=mix(diffuseColor.a,1.,rm);' : ''} gl_FragColor = vec4( outgoingLight, diffuseColor.a );`); };
  m.customProgramCacheKey = () => 'pet' + (jelly ? 1 : 0); return m;
}
const PM = {}, petMat = k => PM[k] || (PM[k] = { skin: () => petSkin({}), wet: () => petSkin({ roughness: .30, clearcoat: .6, clearcoatRoughness: .16 }), shell: () => petSkin({ roughness: .36, clearcoat: .55, clearcoatRoughness: .18 }), horn: () => petSkin({ roughness: .34, clearcoat: .5, clearcoatRoughness: .2 }), glass: () => petSkin({ roughness: .06, clearcoat: 1, clearcoatRoughness: .02 }), metal: () => petSkin({ roughness: .22, metalness: .55, clearcoat: .6 }), glow: () => new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }), jelly: () => petSkin({ roughness: .16, clearcoat: 1, clearcoatRoughness: .06, transparent: true, opacity: .84, side: THREE.FrontSide }, true) }[k]());
// a big clear iris with depth: dark rim, bright lower half, wide pupil, window light
const petIris = {};
function irisTex(hex) {
  if (petIris[hex]) return petIris[hex]; const t = picTex('i-' + hex.toString(16).padStart(6, '0'), () => {
    const N = 512, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d', PAINTCTX), k = new THREE.Color(hex), H = {}; k.getHSL(H); const q = (l, a = 1, s = 1, dh = 0) => { const w = new THREE.Color().setHSL((H.h + dh + 1) % 1, Math.min(1, H.s * s), l); return `rgba(${w.r * 255 | 0},${w.g * 255 | 0},${w.b * 255 | 0},${a})`; }, C = 256, I = 172;
    let r = g.createRadialGradient(C, C, 90, C, C, 256); r.addColorStop(0, '#ffffff'); r.addColorStop(.70, '#fbfaf8'); r.addColorStop(1, '#d9c9cc'); g.fillStyle = r; g.fillRect(0, 0, N, N);
    r = g.createRadialGradient(C, C, I - 12, C, C, I + 14); r.addColorStop(0, q(.10, .55)); r.addColorStop(1, q(.10, 0)); g.fillStyle = r; g.beginPath(); g.arc(C, C, I + 14, 0, 7); g.fill(); g.save(); g.beginPath(); g.arc(C, C, I, 0, 7); g.clip();
    r = g.createLinearGradient(0, C - I, 0, C + I); r.addColorStop(0, q(.16, 1, 1.1, -.02)); r.addColorStop(.45, q(.36, 1, 1.15)); r.addColorStop(.8, q(.60, 1, 1.25, .02)); r.addColorStop(1, q(.72, 1, 1.25, .035)); g.fillStyle = r; g.fillRect(0, 0, N, N);
    for (let i = 0; i < 150; i++) { const a = i * .04189 + Math.sin(i * 7) * .02, b = 86 + 8 * Math.sin(i * 3.1), e = 128 + 30 * Math.abs(Math.sin(i * 1.7)); g.strokeStyle = i % 2 ? q(.80, .20, 1.1, .03) : q(.12, .20); g.lineWidth = 2.2; g.beginPath(); g.moveTo(C + Math.cos(a) * b, C + Math.sin(a) * b); g.lineTo(C + Math.cos(a) * e, C + Math.sin(a) * e); g.stroke(); }
    r = g.createRadialGradient(C, C, I - 46, C, C, I); r.addColorStop(0, q(.08, 0)); r.addColorStop(.75, q(.08, .62)); r.addColorStop(1, q(.05, .95)); g.fillStyle = r; g.fillRect(0, 0, N, N); r = g.createRadialGradient(C, C + 118, 8, C, C + 112, 96); r.addColorStop(0, q(.88, .75, 1, .04)); r.addColorStop(1, q(.75, 0)); g.fillStyle = r; g.fillRect(0, 0, N, N); g.restore();
    r = g.createRadialGradient(C, C, 74, C, C, 98); r.addColorStop(0, 'rgba(6,5,10,1)'); r.addColorStop(.55, 'rgba(6,5,10,.96)'); r.addColorStop(1, 'rgba(6,5,10,0)'); g.fillStyle = r; g.beginPath(); g.arc(C, C, 98, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,255,255,.97)'; g.beginPath(); g.ellipse(C - 62, C - 70, 44, 36, -.7, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(C + 66, C + 62, 17, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.arc(C + 88, C + 24, 8, 0, 7); g.fill();
    return c; }); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return petIris[hex] = t;
}
const ballG = (() => { const g = new THREE.SphereGeometry(1, 40, 30), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { const f = p.getZ(i) < 0; u.setXY(i, f ? .5 - p.getX(i) * .5 : .02, f ? .5 + p.getY(i) * .5 : .5); } return g; })(), lidG = new THREE.SphereGeometry(1.055, 32, 12, 0, 6.2832, 0, 1.5708);
function petEyes(par, E, lid) { // E: x, y, z, radius, iris, turn, tallness
  const [x, y, z, r, hex, yaw, tall, roll = -.05] = E, im = new THREE.MeshPhysicalMaterial({ map: irisTex(hex), roughness: .22, clearcoat: 1, clearcoatRoughness: .02, emissive: 0xffffff, emissiveMap: irisTex(hex), emissiveIntensity: .20 }), lm = petSkin({ vertexColors: false, color: lin(lid) }), o = [];
  lm.customProgramCacheKey = () => 'petlid'; lm.onBeforeCompile = () => { };
  for (const s of [1, -1]) { const g = new THREE.Group(), b = new THREE.Mesh(ballG, im), up = new THREE.Mesh(lidG, lm), lo = new THREE.Mesh(lidG, lm); g.position.set(s * x, y, z); g.rotation.y = -s * yaw; g.scale.set(r, r * tall, r); g.add(b, up, lo); par.add(g); o.push({ s, g, b, up, lo }); }
  let next = 1.5, bl = 9, lx = 0, ly = 0, gx = 0, gy = 0, look = 0, mood = 0;
  return (t, dt) => { // blinks, quick glances, and lids that rest a little on the eye
    if ((next -= dt) < 0) { bl = 0; next = Math.random() < .2 ? .32 : rnd(1.8, 4.6); } bl += dt; if ((look -= dt) < 0) { look = rnd(.9, 2.6); gx = rnd(-.20, .20); gy = rnd(-.10, .12); mood = Math.random() < .3 ? 1 : 0; } const q = 1 - Math.exp(-dt * 16); lx += (gx - lx) * q; ly += (gy - ly) * q;
    const c = bl < .075 ? bl / .075 : bl < .12 ? 1 : bl < .25 ? 1 - (bl - .12) / .13 : 0; pet.md = (pet.md || 0) + (mood - (pet.md || 0)) * Math.min(1, dt * 3);
    for (const e of o) { e.b.rotation.set(ly, lx, 0); e.up.rotation.set(mixn(1.02 + ly * .5, -.12, c), 0, e.s * roll); e.lo.rotation.set(Math.PI - mixn(1.02 - pet.md * .42, .10, c), 0, 0); }
  };
}
const PSET = {
  pip: { eye: ['body', .112, .205, .086, 0xc9731a, .22, 1.10], lid: 0x33479a, mats: { beak: 'horn' }, w: ['wing', .225, .06, .02, 12, .50, -.35] },
  shelly: { eye: ['body', .112, .245, .080, 0x8a3fd6, .26, 1.10], lid: 0x2fc592, mats: { shell: 'shell', body: 'wet', flip: 'wet', fin: 'wet' } },
  coco: { eye: ['body', .112, .215, .082, 0x1fa35a, .24, 1.10], lid: 0xe2202f, mats: { beak: 'horn' }, w: ['wing', .165, .02, .03, 9.5, .62, -.10], tail: [0, -.255, .17, -.55] },
  solar: { eye: ['body', .112, .215, .084, 0xd8361a, .24, 1.10], lid: 0xf86a1c, mats: { beak: 'horn' }, w: ['wing', .165, .02, .03, 6.5, .60, -.05], tail: [0, -.255, .17, -.35] },
  finn: { eye: ['body', .138, .115, .070, 0x1550c8, .50, 1.14, .50], lid: 0x1f84ee, mats: { body: 'wet', flip: 'wet', fluke: 'wet' } },
  nibble: { eye: ['body', .165, .165, .086, 0x0f9ac2, .55, 1.12, .46, .09], lid: 0x3570dc, mats: { body: 'wet', pec: 'wet', tail: 'wet', teeth: 'horn' } },
  ember: { eye: ['body', .125, .290, .092, 0xf2a01c, .26, 1.12, .50, .04], lid: 0xe8301e, mats: { horn: 'horn', flame: 'glow' }, w: ['wing', .115, .02, .175, 8, .55, .12] },
  luma: { eye: ['bell', .108, .150, .076, 0x7a2fff, .30, 1.14, .66], lid: 0xf050d4, mats: { bell: 'jelly', arm: 'jelly' } },
  gizmo: { mats: { body: 'shell', visor: 'glass', ant: 'metal', ball: 'glow' } }
};
function petModel(id) {
  if (petCache[id]) return petCache[id];
  if (BPPET[id]) { const o = new THREE.Group(), body = new THREE.Group(), an = []; o.add(body); BPPET[id](o, body, an); let lt = 0; o.tick = t => { const dt = Math.max(0, Math.min(.05, t - lt)); lt = t; for (const f of an) f(t, dt); }; return petCache[id] = o; }
  const S = PSET[id], G = PGEO[id], o = new THREE.Group(), body = new THREE.Group(), an = []; o.add(body);
  const part = (n, par = body) => { const g = typeof G[n] == 'string' ? G[n] = geoIn(G[n]) : G[n], m = new THREE.Mesh(g, petMat((S.mats || {})[n] || 'skin')); m.castShadow = true; par.add(m); return m; }, piv = (x, y, z, par = body) => { const g = new THREE.Group(); g.position.set(x, y, z); par.add(g); return g; };
  const both = (n, x, y, z, f) => { for (const s of [1, -1]) { const g = piv(s * x, y, z); g.scale.x = s; part(n, g); an.push(t => f(g, t, s)); } };
  if (id != 'luma') part('body');
  for (const n of ['beak', 'feet', 'shell', 'teeth', 'horn', 'mouth', 'visor', 'ant', 'ball', 'ring']) if (G[n] && !(id == 'luma')) part(n);
  if (S.w) { const [n, x, y, z, sp, am, r] = S.w; both(n, x, y, z, (g, t, s) => { const k = t * sp, f = Math.sin(k); g.rotation.set(Math.cos(k) * .16, s * (.10 + Math.cos(k) * .10), s * (r + f * am)); }); an.push(t => { body.position.y = -Math.sin(t * sp) * .022; }); }
  if (S.tail) { const g = piv(S.tail[0], S.tail[1], S.tail[2]); part('tail', g); an.push(t => g.rotation.set(-S.tail[3] + Math.sin(t * 2.2) * .12, Math.sin(t * 1.5) * .16, 0)); }
  if (id == 'shelly') { both('flip', .275, -.015, -.215, (g, t, s) => g.rotation.set(Math.cos(t * 3) * .30, s * (.05 + Math.cos(t * 3) * .14), s * Math.sin(t * 3) * .42)); both('fin', .25, -.02, .34, (g, t, s) => g.rotation.set(0, s * -.25, s * Math.sin(t * 3 + 1.2) * .25)); }
  if (id == 'finn') { both('flip', .195, -.085, -.10, (g, t, s) => g.rotation.set(.1, 0, s * (-.45 + Math.sin(t * 5) * .16))); const f = piv(0, .115, .56); part('fluke', f); an.push(t => { f.rotation.x = Math.sin(t * 5.5) * .38; body.rotation.x = Math.sin(t * 5.5 + 1) * .04; }); }
  if (id == 'nibble') { both('pec', .235, -.095, -.07, (g, t, s) => g.rotation.set(.1, 0, s * (-.38 + Math.sin(t * 4.4) * .15))); const f = piv(0, .12, .55); part('tail', f); an.push(t => { f.rotation.y = Math.sin(t * 7) * .42; body.rotation.y = Math.sin(t * 7 + 1) * .05; }); }
  if (id == 'ember') { const g = piv(0, -.245, .185), f = piv(0, .055, .475, g); part('tail', g); part('flame', f); an.push(t => { g.rotation.set(Math.sin(t * 2) * .10, Math.sin(t * 2.7) * .38, 0); f.scale.set(1 + Math.sin(t * 17) * .08, 1 + Math.sin(t * 13) * .16 + Math.sin(t * 29) * .06, 1); }); }
  if (id == 'gizmo') { const c = new THREE.MeshBasicMaterial({ color: 0x4df0ff }), eg = sph(1, 24, 18), E = [1, -1].map(s => { const m = new THREE.Mesh(eg, c); m.position.set(s * .092, .105, G.z[0] - .002); m.rotation.y = -s * .34; body.add(m); return m; }), mo = new THREE.Mesh(tube([[-.050, 0, .010], [-.024, -.022, 0], [.024, -.022, 0], [.050, 0, .010]], .0085, 8, 18), c); mo.position.set(0, .012, G.z[1] - .003); body.add(mo); let nx = 2, bl = 9;
    const blade = new Build(); for (const a of [0, 1.571]) blade.add(ext([[-.125, 0], [-.05, .010], [.05, .010], [.125, 0], [.05, -.004], [-.05, -.004]], .034, .004), 0x2b3a55, [0, 0, 0], [0, a, 0]); for (const s of [1, -1]) { const p = piv(s * .56, .285, 0); p.add(blade.done(GLOSS)); an.push(t => { p.rotation.y = t * 31 * s; }); }
    an.push((t, dt) => { if ((nx -= dt) < 0) { nx = rnd(1.6, 4.4); bl = 0; } bl += dt; const c = bl < .16 ? Math.abs(bl - .08) / .08 : 1, h = Math.sin(t * .7) > .82 ? .45 : 1; for (const e of E) e.scale.set(.040, .062 * Math.max(.08, c * h), .010); body.rotation.z = Math.sin(t * 2.1) * .06; }); }
  if (id == 'luma') { const b = part('bell'); b.renderOrder = 3; part('mouth', b).renderOrder = 4; const core = new THREE.Mesh(sph(.13, 24, 18), new THREE.MeshBasicMaterial({ color: 0xffc9f6, transparent: true, opacity: .5, blending: THREE.AdditiveBlending, depthWrite: false })); core.position.y = .12; core.renderOrder = 4; body.add(core); for (let i = 0; i < 7; i++) { const a = i * .8976 + .4, g = piv(Math.cos(a) * .175, -.03, Math.sin(a) * .165); g.rotation.y = -a; const m = part('arm', g); m.scale.setScalar(.85 + (i % 3) * .16); an.push(t => { g.rotation.z = Math.sin(t * 2.1 + i * .9) * .24 + .10; m.rotation.x = Math.cos(t * 1.7 + i) * .22; }); } an.push(t => { const q = Math.sin(t * 2.6), k = Math.max(0, q); b.scale.set(1 - k * .07, 1 + k * .08, 1 - k * .07); core.scale.setScalar(1 + Math.sin(t * 3) * .12); }); }
  if (S.eye) { const [n, x, y, r, hex, yaw, tall, dp = .46, roll] = S.eye; an.push(petEyes(body, [x, y, G.z[0] + r * dp, r, hex, yaw, tall, roll], S.lid)); }
  let lt = 0; o.tick = t => { const dt = Math.max(0, Math.min(.05, t - lt)); lt = t; for (const f of an) f(t, dt); if (id != 'luma') body.scale.set(1 - Math.sin(t * 2.4) * .006, 1 + Math.sin(t * 2.4) * .014, 1); }; return petCache[id] = o;
}
