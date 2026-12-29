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
const BPR = ['captain', 'abyssal', 'coral', 'storm', 'aether', 'angel', 'demon', 'icedrag', 'firedrag', 'cyberx', 'corrupt', 'oceang', 'abyssgod', 'champ', 'million', 'endless', 'kitsune'];
// after the shared body motion: lids, tails, cloth, light
function proTick(r, dt, own) {
  const I = r.face.morphTargetInfluences, t = G.t; for (const e of r.lids) { const c = Math.min(1, I[0] * 1.05); e.up.rotation.set(mixn(e.open + I[3] * .32, -.10, c), 0, e.s * e.roll * (1 - I[3])); e.lo.rotation.set(Math.PI - mixn(e.open + .12 - I[1] * .30, .12, c), 0, 0); } for (const f of r.fx) f(t, dt, own);
}
const PFX = {};
