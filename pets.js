// The pets: one finished 3D model each, with a few joints for wings, fins, tail and head, and lids that blink
const PT3 = {}, petCache = {}, petIn = {}, petPics = {};
const petReady = id => {
  if (petPics[id]) return true; if (!PETS.some(p => p.id == id)) return false;
  if (!petIn[id]) { const T = (n, c) => new Promise((ok, no) => { const t = new THREE.TextureLoader().load(n, () => ok(t), undefined, no); t.flipY = false; if (c) t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; }); petIn[id] = Promise.all([addScript('pt-' + id + '.js'), T('pt-' + id + '-a.webp', 1), T('pt-' + id + '-n.webp')]).then(a => { petPics[id] = a.slice(1); }).catch(() => { delete petIn[id]; }); }
  return false;
};
function petMat(id) {
  const D = PT3[id], [a, n] = petPics[id], M = new THREE.MeshStandardMaterial({ map: a, normalMap: n, roughness: .60, envMapIntensity: .8, skinning: true, color: id == 'frost' ? 0xd6e2ee : 0xf0f0f0 }), U = { uBk: { value: 0 } }, e = D.e.map(x => x.toFixed(4)), c = new THREE.Color(D.lid).convertSRGBToLinear(), L = `vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`; M.userData.U = U;
  M.onBeforeCompile = s => { s.uniforms.uBk = U.uBk; s.uniforms.uT = tentacleTime; s.vertexShader = 'varying vec3 vRp;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvRp = position;'); s.fragmentShader = 'varying vec3 vRp; uniform float uBk, uT;\n' + s.fragmentShader
    .replace('#include <map_fragment>', `#include <map_fragment>
      if(uBk>.02&&vRp.z<-.05){ vec2 e=vec2((abs(vRp.x)-${e[0]})/${e[2]},(vRp.y-(${e[1]}))/${e[3]}); float r=dot(e,e); if(r<1.12){ float yl=mix(1.05,-.88+.38*e.x*e.x,uBk); diffuseColor.rgb=mix(diffuseColor.rgb,mix(${L},${L}*.10,smoothstep(.16,.06,e.y-yl)),smoothstep(yl-.03,yl+.03,e.y)*smoothstep(1.12,1.0,r)); } }`)
    .replace('#include <emissivemap_fragment>', id == 'lumi' ? '{ float q=smoothstep(.22,.75,diffuseColor.g)*smoothstep(.10,.45,diffuseColor.b-diffuseColor.r); totalEmissiveRadiance+=diffuseColor.rgb*q*(.30+.20*sin(uT*2.+vRp.z*7.)); }' : ''); };
  M.customProgramCacheKey = () => 'pt3' + id; return M;
}
// how each one moves: wg wings or fins, tl tail, fa/fb front and back feet, er ears or eye stalks, hd head
const PMOVE = {
  bloop: (B, t, w) => { w('wg', (b, s) => b.rotation.set(0, s * (.10 + Math.sin(t * 9) * .34), s * Math.sin(t * 9 + 1) * .30)); w('tl', b => b.rotation.y = Math.sin(t * 6) * .30); w('tl2', b => b.rotation.y = Math.sin(t * 6 - .9) * .34); return [Math.sin(t * 6 + 1) * .05, Math.sin(t * 1.7) * .05]; },
  pico: (B, t, w) => petFlap(w, t, 10, .52, .10),
  puff: (B, t, w) => { w('er', (b, s) => b.rotation.z = s * (Math.sin(t * 2.2) * .07 + Math.max(0, Math.sin(t * .9) - .8) * 1.2 * Math.sin(t * 14))); return petFlap(w, t, 8.5, .48, .08); },
  sol: (B, t, w) => { petRun(w, t, 4.2, .24); w('tl', b => b.rotation.set(Math.sin(t * 2.1) * .14, Math.sin(t * 1.6) * .26, 0)); w('tl2', b => b.rotation.set(Math.sin(t * 2.1 - 1) * .20, Math.sin(t * 1.6 - 1) * .34, 0)); return petFlap(w, t, 6.4, .42, .02); },
  frost: (B, t, w) => { petRun(w, t, 3.4, .20); w('tl', b => b.rotation.set(Math.sin(t * 2.3) * .16, Math.sin(t * 1.7) * .24, 0)); w('tl2', b => b.rotation.set(Math.sin(t * 2.3 - 1.1) * .24, Math.sin(t * 1.7 - 1.1) * .30, 0)); return petFlap(w, t, 7.6, .46, .05); },
  kiwi: (B, t, w) => { w('fa', (b, s) => b.rotation.x = Math.sin(t * 2.6 + s * .5) * .14); w('fa2', b => b.rotation.x = Math.sin(t * 2.6 - .7) * .22); w('fb', (b, s) => b.rotation.x = Math.sin(t * 2.6 + 2 + s * .5) * .14); w('fb2', b => b.rotation.x = Math.sin(t * 2.6 + 1.2) * .22); return petFlap(w, t, 15, .30, -.04); },
  mango: (B, t, w) => { w('tl', b => b.rotation.set(Math.sin(t * 1.9) * .16 + .10, Math.sin(t * 1.4) * .22, 0)); w('tl2', b => b.rotation.set(Math.sin(t * 1.9 - 1) * .20, Math.sin(t * 1.4 - 1) * .26, 0)); w('er', (b, s) => b.rotation.z = s * -(Math.sin(t * 2.4) * .06 + Math.max(0, Math.sin(t * 1.1) - .8) * Math.sin(t * 16) * .9)); return petFlap(w, t, 3.4, .26, .06); },
  nori: (B, t, w) => { w('wg', (b, s) => b.rotation.set(Math.cos(t * 3) * .22, s * Math.cos(t * 3) * .20, s * (.10 + Math.sin(t * 3) * .42))); w('wg2', (b, s) => b.rotation.z = s * Math.sin(t * 3 - .9) * .30); w('fb', (b, s) => b.rotation.set(Math.sin(t * 3 + 1.4) * .18, s * -.10, s * Math.sin(t * 3 + 1.4) * .22)); return [0, Math.sin(t * 1.5) * .06, -Math.sin(t * 3) * .02]; },
  pearl: (B, t, w) => { w('tl', b => b.rotation.x = Math.sin(t * 4) * .16); w('tl2', b => b.rotation.x = Math.sin(t * 4 - 1) * .30); w('wg', (b, s) => b.rotation.set(Math.cos(t * 4) * .14, 0, s * (.06 + Math.sin(t * 4) * .30))); return [0, Math.sin(t * 1.3) * .08, Math.sin(t * 4 + 1) * .015]; },
  lumi: (B, t, w) => { w('tl', b => b.rotation.x = Math.sin(t * 3) * .17); w('tl2', b => b.rotation.x = Math.sin(t * 3 - 1) * .36); w('wg', (b, s) => b.rotation.set(Math.cos(t * 3) * .16, 0, s * (.10 + Math.sin(t * 3) * .34))); w('tp', b => { b.rotation.z = Math.sin(t * 2.7) * .10; b.scale.y = 1 + Math.sin(t * 5.4) * .08; }); return [0, Math.sin(t * 1.1) * .10, Math.sin(t * 3 + 1) * .02]; },
  snap: (B, t, w) => { const h = Math.max(0, Math.sin(t * .8) - .55) * 2.2; w('wg', (b, s) => b.rotation.z = s * (Math.sin(t * 3.2 + s * .6) * .10 + h * .16)); w('wg2', (b, s) => b.rotation.z = s * (Math.sin(t * 3.2 - .6 + s * .6) * .12 - h * .22 * Math.abs(Math.sin(t * 13)))); w('er', (b, s) => b.rotation.set(Math.sin(t * 2.1 + s) * .07, 0, Math.sin(t * 1.7) * .08)); w('fa', (b, s) => b.rotation.z = Math.sin(t * 9 + s * 1.6) * .15); w('fb', (b, s) => b.rotation.z = Math.sin(t * 9 + 3.1 + s * 1.6) * .15); return [Math.sin(t * 1.3) * .10, Math.sin(t * 4.5) * .05, Math.abs(Math.sin(t * 4.5)) * .02]; }
};
function petFlap(w, t, sp, am, base) { const k = t * sp, f = Math.sin(k); w('wg', (b, s) => b.rotation.set(Math.cos(k) * .14, s * Math.cos(k) * .10, s * (base + f * am))); w('wg2', (b, s) => b.rotation.z = s * Math.sin(k - .95) * am * .62); w('tl', b => { if (sp > 8) b.rotation.x = Math.sin(t * 2.4) * .12; }); return [0, Math.sin(t * 1.3) * .05, -f * .035 * Math.min(1, 9 / sp)]; }
function petRun(w, t, sp, am) { w('fa', (b, s) => b.rotation.x = Math.sin(t * sp + s * .7) * am); w('fb', (b, s) => b.rotation.x = Math.sin(t * sp + 2.6 + s * .7) * am); }
function petModel(id) {
  if (petCache[id]) return petCache[id]; const D = PT3[id], o = new THREE.Group(), by = (s, T) => new T(b64(s).buffer), q = new THREE.BufferGeometry(), at = (n, a, k, z) => q.setAttribute(n, new THREE.BufferAttribute(a, k, z));
  at('position', Float32Array.from(by(D.p, Int16Array), x => x * D.s), 3); at('normal', by(D.m, Int8Array), 3, true); at('uv', by(D.u, Uint16Array), 2, true); at('skinIndex', by(D.si, Uint8Array), 4); at('skinWeight', by(D.sw, Uint8Array), 4, true); q.setIndex(new THREE.BufferAttribute(by(D.i, Uint16Array), 1)); const l = shareGeo(q, by(D.l, Uint16Array)); LO.set(q, l); HI.set(l, q); D.p = D.m = D.u = D.si = D.sw = D.i = D.l = 0;
  const B = {}, L = D.B.map(([n, p, at]) => { const b = new THREE.Bone(), r = p < 0 ? [0, 0, 0] : D.B[p][2]; b.position.set(at[0] - r[0], at[1] - r[1], at[2] - r[2]); b.userData.s = Math.sign(at[0]); b.userData.y = b.position.y; return B[n] = b; }); D.B.forEach(([, p], i) => { if (p >= 0) L[p].add(L[i]); });
  const mat = petMat(id), m = new THREE.SkinnedMesh(q, mat); o.add(m, L[0]); o.updateMatrixWorld(true); m.bind(new THREE.Skeleton(L)); m.frustumCulled = false; m.castShadow = true;
  const w = (n, f) => { if (B[n]) return f(B[n], 0); const d = n.slice(-1) == '2', r = d ? n.slice(0, -1) : n, a = B[r + 'L' + (d ? '2' : '')], b = B[r + 'R' + (d ? '2' : '')]; if (a) { f(a, -1); f(b, 1); } }, bk = mat.userData.U.uBk; let lt = 0, nx = 1.4, bl = 9, lk = 0, gx = 0, gy = 0, hx = 0, hy = 0;
  o.tick = t => {
    const dt = Math.max(0, Math.min(.05, t - lt)); lt = t; const [ry, rz, y = 0] = PMOVE[id](B, t, w), br = Math.sin(t * 2.4); L[0].rotation.set(0, ry, rz); L[0].position.y = y; L[0].scale.set(1 - br * .006, 1 + br * .012, 1);
    if ((nx -= dt) < 0) { bl = 0; nx = Math.random() < .2 ? .34 : rnd(1.8, 4.6); } bl += dt; bk.value = bl < .075 ? bl / .075 : bl < .12 ? 1 : bl < .25 ? 1 - (bl - .12) / .13 : 0;
    if (B.head) { if ((lk -= dt) < 0) { lk = rnd(1.1, 3); gx = rnd(-.10, .10); gy = rnd(-.24, .24); } const k = 1 - Math.exp(-dt * 6); hx += (gx - hx) * k; hy += (gy - hy) * k; B.head.rotation.set(hx, hy, hy * -.3); }
  };
  return petCache[id] = o;
}
