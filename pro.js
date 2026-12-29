// Season characters and objects: sculpted in high detail, detail painted into textures, drawn with light on every edge
const RIM = { value: new THREE.Color(.55, .75, 1) }, PGLOW = { value: 1 }, PROD = {}, proTex = {}, proMats = {};
function proGeo(o) {
  if (o.geo) return o.geo; const dec = (s, T) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < u.length; i++) u[i] = b.charCodeAt(i); return new T(u.buffer); }, n = o.n, g = new THREE.BufferGeometry(), q = dec(o.p, Uint16Array), P = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) P[i] = o.lo[i % 3] + q[i] / 65535 * o.sz[i % 3];
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(dec(o.N, Int8Array), 3, true)); const u = dec(o.u, Uint16Array), U = new Float32Array(n * 2); for (let i = 0; i < n * 2; i++) U[i] = u[i] / 65535; g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.setIndex(new THREE.BufferAttribute(dec(o.i, n < 65536 ? Uint16Array : Uint32Array), 1));
  if (o.si) { g.setAttribute('skinIndex', new THREE.BufferAttribute(dec(o.si, Uint8Array), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(dec(o.sw, Uint8Array), 4, true)); } for (const k of ['p', 'N', 'u', 'i', 'si', 'sw']) delete o[k]; return o.geo = g;
}
// pictures are made smaller on simple phones, and given back when nobody wears the skin
function proPic(f, srgb) {
  if (proTex[f]) return proTex[f]; const t = new THREE.Texture(new ImageData(new Uint8ClampedArray(f.endsWith('-n') ? [128, 128, 255, 255] : srgb ? [120, 130, 150, 255] : [0, 170, 0, 255]), 1, 1)); t.needsUpdate = true; CV.push(new WeakRef(t)); t.flipY = false; t.anisotropy = 4; if (srgb) t.encoding = THREE.sRGBEncoding; const im = new Image(); proTex[f] = t; t.ready = new Promise(ok => { im.onload = () => { const m = TI < 2 ? 768 : TI < 3 ? 1024 : 4096; if (im.width > m) { const c = document.createElement('canvas'); c.width = c.height = m; c.getContext('2d').drawImage(im, 0, 0, m, m); t.image = c; } else t.image = im; t.needsUpdate = true; ok(); }; im.onerror = ok; }); im.src = 'bp-' + f + '.webp'; return t;
}
function proMat(name, o = {}) {
  const key = name + JSON.stringify(o); if (proMats[key]) return proMats[key]; const m = new THREE.MeshStandardMaterial(Object.assign({ map: proPic(name + '-a', true), normalMap: proPic(name + '-n'), roughnessMap: proPic(name + '-m'), metalnessMap: proPic(name + '-m'), roughness: 1, metalness: 1, envMapIntensity: 1.15 }, o)); const U = m.userData.U = { uGl: { value: 1.6 }, uRim: RIM, uRk: { value: .55 } };
  m.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.fragmentShader = 'uniform float uGl,uRk; uniform vec3 uRim;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', 'float eM=texture2D(roughnessMap,vUv).r; eM*=eM; totalEmissiveRadiance+=diffuseColor.rgb*eM*uGl; diffuseColor.rgb*=1.-eM*.6;').replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );', `vec3 rV=normalize(vViewPosition); float rF=1.-max(dot(normal,rV),0.); rF=pow(rF,2.6); float rD=.35+.65*max(0.,(viewMatrix*vec4(0.,.55,.84,0.)).x*normal.x+(viewMatrix*vec4(0.,.55,.84,0.)).y*normal.y+(viewMatrix*vec4(0.,.55,.84,0.)).z*normal.z); outgoingLight+=uRim*rF*rD*uRk*(.35+diffuseColor.rgb); gl_FragColor = vec4( outgoingLight, diffuseColor.a );`); };
  m.customProgramCacheKey = () => 'pro'; return proMats[key] = m;
}
const proMesh = (o, name, opt) => { const m = new THREE.Mesh(proGeo(o), proMat(name, opt)); m.castShadow = true; return m; };
const BPR = ['captain', 'abyssal', 'coral', 'storm', 'aether'];
// eyes with lids for the new faces
function proEyes(head, E) {
  const [x, y, z, r, hex, yaw, lid, gl = 0, tall = 1, roll = .10, open = .72] = E, im = new THREE.MeshPhysicalMaterial({ map: irisTex(hex), roughness: .2, clearcoat: 1, clearcoatRoughness: .03, emissive: 0xffffff, emissiveMap: irisTex(hex), emissiveIntensity: .18 + gl }), lm = new THREE.MeshStandardMaterial({ color: lin(lid), roughness: .7 }), out = [];
  for (const s of [-1, 1]) { const g = new THREE.Group(), b = new THREE.Mesh(ballG, im), up = new THREE.Mesh(lidG, lm), lo = new THREE.Mesh(lidG, lm); g.position.set(s * x, y, z).sub(head.userData.rest); g.rotation.y = -s * yaw; g.scale.set(r, r * tall, r); g.add(b, up, lo); head.add(g); out.push({ s, g, b, up, lo, roll, open }); } return out;
}
function proRider(d) {
  const D = OUTFIT_DATA[d.id], Q = Object.assign({}, FOX_BASE.joints, D.joints), { S, E, W, H, K, A } = Q, g = new THREE.Group(), inner = new THREE.Group(); g.add(inner); inner.scale.setScalar(D.scale || 1.2); const B = {}, all = [];
  const bone = (n, par, x, y, z, rz = 0) => { const b = new THREE.Bone(); b.name = n; const wp = new THREE.Vector3(x, y, z); b.userData.rest = wp; b.userData.wq = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, rz)); if (par) { const iq = par.userData.wq.clone().invert(); b.position.copy(wp).sub(par.userData.rest).applyQuaternion(iq); b.quaternion.copy(iq).multiply(b.userData.wq); par.add(b); } else b.position.copy(wp); b.userData.lp = b.position.clone(); B[n] = b; all.push(b); return b; };
  bone('hips', null, 0, .82, 0); bone('spine', B.hips, 0, .95, .005); bone('chest', B.spine, 0, 1.09, .005); bone('neck', B.chest, 0, 1.36, .01); bone('head', B.neck, 0, 1.47, .0); bone('hair1', B.head, 0, Q.hy - .17, .02); for (const [s, k] of [['L', -1], ['R', 1]]) bone('ear' + s, B.head, k * Q.ear[0][0], Q.hy + Q.ear[0][1], Q.ear[0][2]); for (let i = 0; i < 5; i++) bone('tail' + i, i ? B['tail' + (i - 1)] : B.hips, ...Q.tail[i]);
  for (const [s, k] of [['L', -1], ['R', 1]]) { bone('ar' + s, B.chest, k * S[0], S[1], S[2], k * Q.at); bone('el' + s, B['ar' + s], k * E[0], E[1], E[2], k * Q.at); bone('ha' + s, B['el' + s], k * W[0], W[1], W[2], k * Q.at); } for (const [s, k] of [['L', -1], ['R', 1]]) { bone('th' + s, B.hips, k * H[0], H[1], H[2], k * Q.lt); bone('kn' + s, B['th' + s], k * K[0], K[1], K[2], k * Q.lt); bone('ft' + s, B['kn' + s], k * A[0], A[1], A[2], 0); }
  const m = new THREE.SkinnedMesh(proGeo(D.m), proMat('sk-' + d.id, { skinning: true })); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; inner.add(m, B.hips); g.updateMatrixWorld(true); m.bind(new THREE.Skeleton(all.sort((a, b) => BN.indexOf(a.name) - BN.indexOf(b.name)))); if (D.headScale) B.head.scale.setScalar(D.headScale);
  const r = { g, J: B, inner, eyes: [], face: { morphTargetInfluences: [0, 0, 0, 0] }, fur: [], furF: [], Q, ghost: false, sp: {}, blink: 2, look: new THREE.Vector2(), sac: 0, pro: d.id, mesh: m, mat: m.material, fx: [] }; r.lids = D.eye ? proEyes(B.head, D.eye) : []; r.eyes = r.lids.map(e => e.b); if (PFX[d.id]) PFX[d.id](r, D); return r;
}
// after the shared body motion: lids, tails, cloth, light
function proTick(r, dt, own) {
  const I = r.face.morphTargetInfluences, t = G.t; for (const e of r.lids) { const c = Math.min(1, I[0] * 1.05); e.up.rotation.set(mixn(e.open + I[3] * .32, -.10, c), 0, e.s * e.roll * (1 - I[3])); e.lo.rotation.set(Math.PI - mixn(e.open + .12 - I[1] * .30, .12, c), 0, 0); } for (const f of r.fx) f(t, dt, own);
}
const PFX = {};
