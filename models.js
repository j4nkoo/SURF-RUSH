// SURF RUSH - all 3D models, built in code. Every model is merged into one or two meshes with vertex colours.

// Gentle planet curve: applied to every built-in material
THREE.ShaderChunk.project_vertex = THREE.ShaderChunk.project_vertex.replace(
  'gl_Position = projectionMatrix * mvPosition;',
  'if (projectionMatrix[3][3] < .5) mvPosition.y -= mvPosition.z * mvPosition.z * 0.0005; // not in the shadow camera\ngl_Position = projectionMatrix * mvPosition;');

// shadows on models: 5 turned samples instead of 17
THREE.ShaderChunk.shadowmap_pars_fragment = THREE.ShaderChunk.shadowmap_pars_fragment.replace(/#if defined\( SHADOWMAP_TYPE_PCF \)[\s\S]*?#elif defined\( SHADOWMAP_TYPE_PCF_SOFT \)/, `#if defined( SHADOWMAP_TYPE_PCF )
  float sj = 6.283 * fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))); vec2 sv = vec2(cos(sj), sin(sj)) * shadowRadius / shadowMapSize; vec2 sw = vec2(-sv.y, sv.x);
  shadow = ( texture2DCompare(shadowMap, shadowCoord.xy, shadowCoord.z) + texture2DCompare(shadowMap, shadowCoord.xy + sv, shadowCoord.z) + texture2DCompare(shadowMap, shadowCoord.xy - sv * .7, shadowCoord.z) + texture2DCompare(shadowMap, shadowCoord.xy + sw * .85, shadowCoord.z) + texture2DCompare(shadowMap, shadowCoord.xy - sw, shadowCoord.z) ) * .2;
#elif defined( SHADOWMAP_TYPE_PCF_SOFT )`);

// colours are authored in sRGB and lit in linear space
const gl2ok = !!document.createElement('canvas').getContext('webgl2');
const lin = h => new THREE.Color(h).convertSRGBToLinear();

// Roughness map: tileable noise with worn patches and fine scratches. Also used as a light bump map.
const roughMap = (() => {
  const N = 256, a = new Float32Array(N * N), d = new Uint8Array(N * N * 4), h = (x, y, s) => { const q = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5; return q - Math.floor(q); };
  for (const [f, w] of [[4, .34], [9, .26], [32, .22], [96, .18]]) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const u = x / N * f, v = y / N * f, i = Math.floor(u), j = Math.floor(v), s = t => t * t * (3 - 2 * t), p = s(u - i), q = s(v - j), H = (m, n) => h(m % f, n % f, f);
    a[y * N + x] += w * ((H(i, j) * (1 - p) + H(i + 1, j) * p) * (1 - q) + (H(i, j + 1) * (1 - p) + H(i + 1, j + 1) * p) * q);
  }
  for (let k = 0; k < 46; k++) { let x = h(k, 1, 1) * N, y = h(k, 2, 1) * N; const r = h(k, 3, 1) * 6.28, n = 20 + h(k, 4, 1) * 60; for (let i = 0; i < n; i++) { x += Math.cos(r); y += Math.sin(r); a[((y | 0) + N * 4) % N * N + ((x | 0) + N * 4) % N] += .16; } }
  for (let i = 0; i < N * N; i++) { const v = Math.max(0, Math.min(1, .5 + (a[i] - .5) * 1.7)); d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = 90 + v * 165; d[i * 4 + 3] = 255; }
  const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
})();

// Subsurface scattering for leaves, ice, waves and tentacles. Light wraps past the shadow edge and
// also passes through from behind; the scattered light takes the deeper colour of the material itself.
const SSS = new Map([[0x36b34a, .9], [0x1f8f45, .9], [0xffffff, .12], [0xbfefff, .4], [0x6fd0ee, .6], [0xcdf3ff, .35], [0x82d3ee, .6], [0x8a2be2, .75], [0x7423c4, .75], [0x9b3cf0, .7], [0xffb3dc, .9], [0xc77dff, .8],
  [0x7ff0ea, 1], [0x19b8cf, 1], [0xa8f7f0, 1], [0x2cc7d6, 1], [0x1293ba, .9], [0x0c6a9c, .8]]);
function addSSS(s) {
  s.vertexShader = 'attribute float sss; varying float vSss;\n' + s.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\nvSss = sss;');
  s.fragmentShader = 'varying float vSss;\n' + s.fragmentShader.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
  #if NUM_DIR_LIGHTS > 0
  if (vSss > .01) {
    vec3 sL = directionalLights[0].direction, sV = normalize(vViewPosition); float nl = dot(normal, sL);
    float wrap = max((nl + .55) / 1.55, 0.); wrap = wrap * wrap - max(nl, 0.) * .45;
    float thru = pow(max(dot(sV, -normalize(sL + normal * .35)), 0.), 2.5);
    vec3 dc = diffuseColor.rgb, sc = dc * dc / max(max(dc.r, max(dc.g, dc.b)), .02);
    reflectedLight.directDiffuse += vSss * directionalLights[0].color * sc * (max(wrap, 0.) * .55 + thru * 1.1);
  }
  #endif`);
}
const pbr = o => { const m = new THREE.MeshStandardMaterial(Object.assign({ vertexColors: true, side: THREE.DoubleSide, roughnessMap: roughMap, bumpMap: roughMap, bumpScale: .012, roughness: .85, metalness: 0 }, o)); m.onBeforeCompile = s => addSSS(s); return m; };
const texd = o => { const m = pbr(o); if (gl2ok) { m.roughnessMap = m.bumpMap = null; m.onBeforeCompile = s => { addSSS(s); addTex(s); }; } return m; };
const MAT = texd({ roughness: .55 }), GLOSS = pbr({ roughness: .3, bumpScale: 0, metalness: .05 }), GOLD = pbr({ roughness: .4, metalness: .45, bumpScale: 0, emissive: lin(0xffb000), emissiveIntensity: .55 });
const GLOW = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
const tentacleTime = { value: 0 };
const TENT = texd({ roughness: .4 });
const tentDepth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide });
const sway = s => {
  s.uniforms.uT = tentacleTime;
  s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>',
    'vec3 transformed = position; float ty = max(position.y, 0.0); transformed.x += sin(uT*2.2 + ty*.7)*ty*.11; transformed.z += cos(uT*1.7 + ty*.6)*ty*.09;');
};
TENT.onBeforeCompile = s => { sway(s); addSSS(s); if (gl2ok) { s.vertexShader = s.vertexShader.replace('vec3 transformed = position;', '#include <begin_vertex>'); addTex(s); } }; tentDepth.onBeforeCompile = s => sway(s);

// Ambient occlusion, baked once per model: the model is voxelised, then short rays from every vertex
// measure how enclosed it is. No cost while playing, unlike screen-space AO.
const AO_DIRS = Array.from({ length: 16 }, (_, i) => { const y = 1 - (i + .5) / 8, r = Math.sqrt(1 - y * y), a = i * 2.39996; return [Math.cos(a) * r, y, Math.sin(a) * r]; });
function bakeAO(t) {
  const p = t.p, n = t.n, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < p.length; i++) { const k = i % 3; if (p[i] < lo[k]) lo[k] = p[i]; if (p[i] > hi[k]) hi[k] = p[i]; }
  const big = Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]); if (big > 60) return;
  const v = Math.max(.035, big / 44), X = Math.ceil((hi[0] - lo[0]) / v) + 3, Y = Math.ceil((hi[1] - lo[1]) / v) + 3, Z = Math.ceil((hi[2] - lo[2]) / v) + 3, G = new Uint8Array(X * Y * Z);
  const at = (x, y, z) => { const i = Math.floor((x - lo[0]) / v) + 1, j = Math.floor((y - lo[1]) / v) + 1, k = Math.floor((z - lo[2]) / v) + 1; return i < 0 || j < 0 || k < 0 || i >= X || j >= Y || k >= Z ? -1 : i + X * (j + Y * k); };
  for (let i = 0; i < p.length; i += 9) {
    const e = Math.max(Math.hypot(p[i] - p[i + 3], p[i + 1] - p[i + 4], p[i + 2] - p[i + 5]), Math.hypot(p[i] - p[i + 6], p[i + 1] - p[i + 7], p[i + 2] - p[i + 8]), Math.hypot(p[i + 3] - p[i + 6], p[i + 4] - p[i + 7], p[i + 5] - p[i + 8])), m = Math.max(1, Math.ceil(e / v));
    for (let a = 0; a <= m; a++) for (let b = 0; a + b <= m; b++) { const s = a / m, q = b / m, r = 1 - s - q, g = at(p[i] * r + p[i + 3] * s + p[i + 6] * q, p[i + 1] * r + p[i + 4] * s + p[i + 7] * q, p[i + 2] * r + p[i + 5] * s + p[i + 8] * q); if (g >= 0) G[g] = 1; }
  }
  const occ = (i, sg) => {
    const nx = n[i] * sg, ny = n[i + 1] * sg, nz = n[i + 2] * sg; let o = 0, w = 0;
    for (const d of AO_DIRS) { let c = d[0] * nx + d[1] * ny + d[2] * nz, s = 1; if (c < 0) { s = -1; c = -c; } w += c; for (let k = 1; k <= 5; k++) { const l = k * v * 1.35, g = at(p[i] + nx * v * 1.6 + d[0] * s * l, p[i + 1] + ny * v * 1.6 + d[1] * s * l, p[i + 2] + nz * v * 1.6 + d[2] * s * l); if (g >= 0 && G[g]) { o += c * (1.1 - k * .15); break; } } }
    return o / w;
  };
  const seen = new Map();
  for (let i = 0; i < p.length; i += 3) {
    const key = ((p[i] * 200 | 0) * 73856093 ^ (p[i + 1] * 200 | 0) * 19349663 ^ (p[i + 2] * 200 | 0) * 83492791) + ',' + (n[i] * 9 | 0) + (n[i + 1] * 9 | 0) + (n[i + 2] * 9 | 0);
    let a = seen.get(key); if (a === undefined) { a = 1 - .8 * Math.min(occ(i, 1), occ(i, -1)); seen.set(key, a); }
    t.c[i] *= a; t.c[i + 1] *= a; t.c[i + 2] *= a;
  }
}

// boxes get small bevelled edges that catch the light
const box = (w, h, d) => {
  const m = Math.min(w, h, d); if (m < .1) return new THREE.BoxGeometry(w, h, d);
  const r = Math.min(.05, m * .14), X = w / 2, Y = h / 2, Z = d / 2, x = X - r, y = Y - r, z = Z - r, t = [], q = (a, b, c, e) => t.push(...a, ...b, ...c, ...a, ...c, ...e);
  for (const s of [-1, 1]) { const f = (a, b, c, e) => s > 0 ? q(a, b, c, e) : q(e, c, b, a); f([s * X, -y, -z], [s * X, y, -z], [s * X, y, z], [s * X, -y, z]); f([-x, s * Y, z], [x, s * Y, z], [x, s * Y, -z], [-x, s * Y, -z]); f([-x, -y, s * Z], [x, -y, s * Z], [x, y, s * Z], [-x, y, s * Z]);
    for (const k of [-1, 1]) { const g = s * k > 0 ? q : (a, b, c, e) => q(e, c, b, a); g([s * X, k * y, z], [s * X, k * y, -z], [s * x, k * Y, -z], [s * x, k * Y, z]); g([s * X, -y, k * z], [s * X, y, k * z], [s * x, y, k * Z], [s * x, -y, k * Z]); g([-x, s * y, k * Z], [x, s * y, k * Z], [x, s * Y, k * z], [-x, s * Y, k * z]);
      for (const e of [-1, 1]) { const a = [s * X, k * y, e * z], b = [s * x, k * Y, e * z], c = [s * x, k * y, e * Z]; s * k * e > 0 ? t.push(...a, ...b, ...c) : t.push(...c, ...b, ...a); } } }
  return geoFrom(t);
};
const cyl = (a, b, h, s = 18) => new THREE.CylinderGeometry(a, b, h, s);
const sph = (r, a = 18, b = 12) => new THREE.SphereGeometry(r, a, b);
const cone = (r, h, s = 8) => new THREE.ConeGeometry(r, h, s);
const tor = (r, t, a = 8, b = 20, arc = 6.2832) => new THREE.TorusGeometry(r, t, a, b, arc);
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const pick = a => a[Math.random() * a.length | 0];

class Build {
  constructor() { this.a = { p: [], n: [], c: [], s: [], l: [] }; this.b = { p: [], n: [], c: [], s: [], l: [] }; this.tex = -1; }
  // surface material for the parts that follow; a function picks one per triangle
  t(k) { this.tex = typeof k == 'function' ? k : k ? TX[k] : -1; return this; }
  // col: hex or (x,y,z) => hex in the primitive's own space
  add(geo, col, pos = [0, 0, 0], rot = [0, 0, 0], scl = 1, opt = {}) {
    let g = geo.index ? geo.toNonIndexed() : geo.clone();
    const raw = g.attributes.position.array.slice(), rn = g.attributes.normal.array.slice();
    const s = Array.isArray(scl) ? scl : [scl, scl, scl];
    g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...pos),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), new THREE.Vector3(...s)));
    if (opt.flat) g.computeVertexNormals();
    const t = opt.glow ? this.b : this.a, p = g.attributes.position.array, n = g.attributes.normal.array, c = new THREE.Color();
    let ss = SSS.get(col) || 0; if (typeof col !== 'function') c.set(col).convertSRGBToLinear();
    for (let i = 0; i < p.length; i += 3) {
      if (typeof col === 'function') { const h = col(raw[i], raw[i + 1], raw[i + 2], rn[i + 1]); ss = SSS.get(h) || 0; c.set(h).convertSRGBToLinear(); }
      t.p.push(p[i], p[i + 1], p[i + 2]); t.n.push(n[i], n[i + 1], n[i + 2]); t.c.push(c.r, c.g, c.b); t.s.push(ss); const f = i - i % 9; t.l.push(typeof this.tex == 'function' ? TX[this.tex((raw[f] + raw[f + 3] + raw[f + 6]) / 3, (raw[f + 1] + raw[f + 4] + raw[f + 7]) / 3, (raw[f + 2] + raw[f + 5] + raw[f + 8]) / 3, (rn[f + 1] + rn[f + 4] + rn[f + 7]) / 3)] : this.tex);
    }
    return this;
  }
  glow(g, c, p, r, s) { return this.add(g, c, p, r, s, { glow: true }); }
  flat(g, c, p, r, s) { return this.add(g, c, p, r, s, { flat: true }); }
  static geo(t) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(t.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(t.n, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(t.c, 3));
    const uv = new Float32Array(t.p.length / 3 * 2); // box projection for the roughness map
    for (let i = 0, j = 0; i < t.p.length; i += 3) { const x = Math.abs(t.n[i]), y = Math.abs(t.n[i + 1]), z = Math.abs(t.n[i + 2]); uv[j++] = (x > y && x > z ? t.p[i + 2] : t.p[i]) * .4; uv[j++] = (y > x && y > z ? t.p[i + 2] : t.p[i + 1]) * .4; }
    g.setAttribute('tl', new THREE.Float32BufferAttribute(t.l, 1));
    g.setAttribute('sss', new THREE.Float32BufferAttribute(t.s, 1));
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    return g;
  }
  done(mat = MAT) {
    const o = new THREE.Group();
    if (this.a.p.length) {
      bakeAO(this.a); const m = new THREE.Mesh(Build.geo(this.a), mat); m.castShadow = m.receiveShadow = true; if (mat === TENT) m.customDepthMaterial = tentDepth; o.add(m);
    }
    if (this.b.p.length) o.add(new THREE.Mesh(Build.geo(this.b), GLOW));
    return o;
  }
}

// smooth tube along a path; r is a radius or a function of 0..1
function tube(pts, r, seg = 8, n = 20) { const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), g = new THREE.TubeGeometry(c, n, 1, seg), p = g.attributes.position, q = new THREE.Vector3(); for (let i = 0; i <= n; i++) { c.getPointAt(i / n, q); const k = typeof r == 'function' ? r(i / n) : r; for (let j = 0; j <= seg; j++) { const a = i * (seg + 1) + j; p.setXYZ(a, q.x + (p.getX(a) - q.x) * k, q.y + (p.getY(a) - q.y) * k, q.z + (p.getZ(a) - q.z) * k); } } return g; }
const lathe = (pts, s = 24) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), s);
// 3D noise for rocks and terrain
const n3h = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
function n3(x, y, z) { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = t => t * t * (3 - 2 * t), u = f(x - i), v = f(y - j), w = f(z - k), l = (a, b, t) => a + (b - a) * t; return l(l(l(n3h(i, j, k), n3h(i + 1, j, k), u), l(n3h(i, j + 1, k), n3h(i + 1, j + 1, k), u), v), l(l(n3h(i, j, k + 1), n3h(i + 1, j, k + 1), u), l(n3h(i, j + 1, k + 1), n3h(i + 1, j + 1, k + 1), u), v), w); }
const ridge = (x, y, z, o = 4) => { let s = 0, a = .5; for (let i = 0; i < o; i++) { s += a * (1 - Math.abs(n3(x, y, z) * 2 - 1)); x *= 2.1; y *= 2.1; z *= 2.1; a *= .5; } return s; };
// a boulder: every vertex pushed out by f(direction), with exact smooth normals
function boulder(det, f) { const g = new THREE.IcosahedronGeometry(1, det * 3 - 1), p = g.attributes.position, n = g.attributes.normal, d = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), P = (v, o) => { v.normalize(); return o.copy(v).multiplyScalar(f(v.x, v.y, v.z)); }, u = new THREE.Vector3(), w = new THREE.Vector3(), o = new THREE.Vector3(), q = new THREE.Vector3(), r = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { d.fromBufferAttribute(p, i).normalize(); u.set(-d.z, .001, d.x + .0001).normalize(); w.crossVectors(d, u).normalize(); P(a.copy(d), o); P(a.copy(d).addScaledVector(u, .03), q).sub(o); P(b.copy(d).addScaledVector(w, .03), r).sub(o); q.cross(r).normalize(); if (q.dot(d) < 0) q.negate(); p.setXYZ(i, o.x, o.y, o.z); n.setXYZ(i, q.x, q.y, q.z); } return g; }
// island ground from a height function h(x, z)
function terrain(R, h, rings = 22, seg = 44) { const p = [], n = [], P = (i, j) => { const r = R * i / rings, a = j / seg * 6.28318; return [Math.cos(a) * r, Math.sin(a) * r]; }, V = ([x, z]) => { p.push(x, h(x, z), z); const e = .12, a = h(x + e, z) - h(x - e, z), b = h(x, z + e) - h(x, z - e), l = Math.hypot(a, 2 * e, b); n.push(-a / l, 2 * e / l, -b / l); }; for (let i = 0; i < rings; i++) for (let j = 0; j < seg; j++) { const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1); V(a); V(d); V(c); if (i) { V(a); V(c); V(b); } else { V(a); V(c); V(b); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); return g; }
function geoFrom(tris) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(tris, 3));
  g.computeVertexNormals();
  return g;
}

// Boat hull, bow towards +z (towards the player)
function hull(len, w, h, rise = .5, full = 2.2) {
  const rings = [], N = 14;
  for (let i = 0; i <= N; i++) {
    const t = i / N, k = Math.max(0, (t - .4) / .6), ww = Math.max(.02, w / 2 * Math.sqrt(1 - Math.pow(k, full))) * (.88 + .12 * Math.min(1, t * 4));
    const y = h + rise * t * t, z = (t - .5) * len, cut = .13 * len * t * t * t;
    rings.push([[-ww, y, z], [-ww * .84, y * .35, z - cut * .6], [0, -.5, z - cut], [ww * .84, y * .35, z - cut * .6], [ww, y, z]]);
  }
  const s = [], d = [], q = (o, a, b, c, e) => o.push(...a, ...b, ...c, ...a, ...c, ...e);
  for (let i = 0; i < N; i++) {
    const a = rings[i], b = rings[i + 1];
    for (let j = 0; j < 4; j++) q(s, a[j], a[j + 1], b[j + 1], b[j]);
    const lo = p => [p[0] * .93, p[1] - .12, p[2]];
    q(d, lo(a[0]), lo(b[0]), lo(b[4]), lo(a[4]));
  }
  const r = rings[0];
  q(s, r[0], r[4], r[3], r[1]); s.push(...r[1], ...r[3], ...r[2]);
  return [geoFrom(s), geoFrom(d)];
}

const WOOD = 0x9a5b2e, WOOD2 = 0x7b4221, WOOD3 = 0xc98a4b;
const MODELS = {
  pylon() {
    const b = new Build().t('steel');
    b.add(cyl(.55, .85, 3.2, 6), 0x221a4d, [0, 1.3, 0]).add(cyl(1, 1.05, .5, 6), 0x372a78, [0, .2, 0]);
    for (const [y, c] of [[.7, 0xff2fd0], [1.5, 0x26f3ff], [2.3, 0xff2fd0]]) b.glow(tor(.8 - y * .1, .07, 6, 6), c, [0, y, 0], [1.571, 0, .52]);
    b.glow(sph(.42, 20, 14), 0x26f3ff, [0, 3.3, 0]);
    return b.done();
  },
  gate() {
    const b = new Build().t('steel');
    for (const x of [-3.9, 3.9]) b.add(cyl(.35, .5, 4, 6), 0x221a4d, [x, 1.4, 0]).glow(tor(.45, .07, 6, 6), 0x26f3ff, [x, 1, 0], [1.571, 0, 0]).glow(sph(.4, 8, 6), 0xff2fd0, [x, 3.5, 0]);
    for (let i = 0; i < 4; i++) b.glow(box(7.6, .09, .09), i % 2 ? 0x26f3ff : 0xff2fd0, [0, 1.4 + i * .5, 0]);
    return b.done();
  },
  wave() {
    const b = new Build(), pr = [[1.6, -.4], [1, .05], [.45, .45], [.1, .85], [.15, 1.12], [.5, 1.2], [.2, 1.32], [-.4, 1.15], [-1.1, .5], [-1.9, -.4]], t = [];
    const n = 18, W = 9, f = i => .72 + .28 * Math.cos((i / n - .5) * 2.6);
    for (let i = 0; i < n; i++) for (let j = 0; j < pr.length - 1; j++) { const P = (a, k) => [-W / 2 + a * W / n, pr[k][1] * f(a), pr[k][0]]; const a = P(i, j), c = P(i + 1, j), d = P(i + 1, j + 1), e = P(i, j + 1); t.push(...a, ...c, ...d, ...a, ...d, ...e); }
    b.add(geoFrom(t), (x, y) => y > .84 ? 0xffffff : y > .5 ? 0x7ff0ea : 0x19b8cf);
    for (let i = 0; i < 16; i++) b.add(sph(.2 + (i % 3) * .06, 8, 6), 0xffffff, [-4 + i * .53, 1.05 * f(i / 16 * n), .35]);
    return b.done();
  },
  kraken() {
    const b = new Build().t('hide');
    b.add(sph(6, 48, 32), (x, y) => y > 2 ? 0x9b3cf0 : 0x7423c4, [0, 4, 0], [0, 0, 0], [1, 1.25, .9]);
    for (const x of [-1, 1]) b.t('gel').add(sph(1.25, 28, 20), (x, y, z) => Math.hypot(x, y) > 1.12 ? 0xd98a1a : 0xffe14d, [x * 2.5, 4.4, 4.5]).add(sph(.6), 0x14051f, [x * 2.4, 4.3, 5.4], [0, 0, 0], [.5, 1.5, .5]).add(box(3, .7, 1), 0x5a16a0, [x * 2.6, 6, 4.8], [0, 0, x * .35]);
    for (let i = 0; i < 9; i++) b.add(sph(.4 + (i % 3) * .2, 8, 6), 0xc77dff, [Math.sin(i * 2.1) * 3.6, 8.2 + Math.cos(i * 1.7) * 1.6, 3 + Math.cos(i) * .6]);
    return b.done();
  },
  ball() { return new Build().t('steel').add(sph(.5), 0x20232b).glow(sph(.2), 0xff8a1f, [0, .45, .1]).done(); },
  coin() {
    const b = new Build();
    b.add(cyl(.36, .36, .1, 18), 0xffc21a, [0, 0, 0], [1.571, 0, 0]).add(tor(.34, .06, 6, 18), 0xffe680, [0, 0, 0]);
    b.add(cone(.17, .2, 3), 0xfff3b0, [0, .02, .05], [0, 0, 0], [1, 1, .4]).add(cone(.17, .2, 3), 0xfff3b0, [0, .02, -.05], [0, 0, 0], [1, 1, .4]);
    return b.a;
  },
  gem() { return new Build().glow(new THREE.OctahedronGeometry(.42), (x, y) => y > .1 ? 0xb8fbff : x > 0 ? 0x2fd8ff : 0x12a5f0, [0, 0, 0], [0, 0, 0], [.85, 1.15, .85]).done(); },
  magnet() { const b = new Build(); b.add(tor(.3, .12, 8, 14, Math.PI), 0xff3d57, [0, .02, 0]); for (const x of [-.3, .3]) b.add(cyl(.12, .12, .22, 10), 0xff3d57, [x, -.09, 0]).add(cyl(.125, .125, .16, 10), 0xffffff, [x, -.27, 0]); return bubble(b, 0xff8d9d); },
  x2() { const b = new Build(); b.add(box(.13, .55, .13), 0xffffff, [-.2, 0, 0], [0, 0, .65]).add(box(.13, .55, .13), 0xffffff, [-.2, 0, 0], [0, 0, -.65]); for (const [x, y, w, h] of [[.24, .25, .34, .1], [.36, .13, .1, .24], [.24, 0, .34, .1], [.12, -.13, .1, .24], [.24, -.25, .34, .1]]) b.add(box(w, h, .13), 0xffe14d, [x, y, 0]); return bubble(b, 0x9b6bff); },
  rocket() { const b = new Build(); b.add(cyl(.16, .18, .5, 12), 0xffffff).add(cone(.17, .28, 12), 0xff3d57, [0, .39, 0]).add(sph(.09), 0x2fb6ff, [0, .08, .14]).glow(cone(.13, .3, 8), 0xffa51f, [0, -.4, 0], [Math.PI, 0, 0]); for (const a of [0, 2.1, 4.2]) b.add(box(.05, .24, .22), 0xff3d57, [Math.sin(a) * .2, -.18, Math.cos(a) * .2], [0, a, 0]); return bubble(b, 0xffa94d); },
  shield() { const b = new Build(); b.add(cyl(.34, .34, .14, 6), 0x2f8dff, [0, .04, 0], [1.571, 0, 0]).add(cone(.3, .3, 6), 0x2f8dff, [0, -.3, 0], [Math.PI, 0, 0], [1, 1, .24]).add(cyl(.22, .22, .2, 6), 0xffffff, [0, .04, 0], [1.571, 0, 0]); return bubble(b, 0x5fb4ff); },
  star() { const b = new Build(); for (let i = 0; i < 5; i++) b.glow(cone(.15, .32, 4), 0xffe14d, [Math.sin(i * 1.2566) * .24, Math.cos(i * 1.2566) * .24, 0], [0, 0, -i * 1.2566], [1, 1, .6]); b.glow(sph(.19), 0xfff3a0); return bubble(b, 0xffe680); },
  boxy() { const b = new Build(); b.add(box(.75, .6, .75), 0x9b3cf0).add(box(.85, .2, .85), 0xb868ff, [0, .36, 0]).add(box(.16, .63, .78), 0xffe14d).add(box(.78, .63, .16), 0xffe14d).add(tor(.13, .05, 6, 12), 0xffe14d, [.13, .55, 0]).add(tor(.13, .05, 6, 12), 0xffe14d, [-.13, .55, 0]); return b.done(); },
  tsunami() {
    const pr = [[14, -4], [6, 0], [1, 4], [-1.5, 9], [-1, 14], [2, 18.5], [6, 21], [9.5, 20.5], [7, 23], [1, 23.4], [-6, 19], [-16, 8], [-26, -4]], t = [], n = 30, W = 170;
    const P = (a, k) => { const u = a / n - .5; return [u * W, pr[k][1] * (1 - u * u * .7) + Math.sin(a * 1.3) * .5, pr[k][0] + u * u * 26]; };
    for (let i = 0; i < n; i++) for (let j = 0; j < pr.length - 1; j++) { const a = P(i, j), c = P(i + 1, j), d = P(i + 1, j + 1), e = P(i, j + 1); t.push(...a, ...c, ...d, ...a, ...d, ...e); }
    const b = new Build(); b.add(geoFrom(t), (x, y) => y > 19 ? 0xffffff : y > 15 ? 0xa8f7f0 : y > 9 ? 0x2cc7d6 : y > 3 ? 0x1293ba : 0x0c6a9c);
    for (let i = 0; i < 46; i++) { const a = i / 46 * n, u = a / n - .5; b.add(sph(1.1 + (i % 4) * .4, 8, 6), 0xffffff, [u * W, 21 * (1 - u * u * .7), 8 + u * u * 26]); }
    return b.done();
  }
};
function bubble(b, c) {
  const o = b.done(); o.children.forEach(m => m.scale.setScalar(1.15));
  const m = new THREE.Mesh(sph(.72, 18, 12), new THREE.MeshBasicMaterial({ color: lin(c), transparent: true, opacity: .28, depthWrite: false })); o.add(m); return o;
}

// ---------- scenery ----------
const SCENERY = { // the other islands are in models-hd.js
  neontower() { const b = new Build().t('steel'), cs = [0xff2fd0, 0x26f3ff, 0xa6ff3d, 0xffb52e]; for (let i = 0; i < 4; i++) { const h = rnd(8, 22), w = rnd(2.4, 4), x = -7 + i * 4.6, z = rnd(-4, 3), c = cs[i]; b.add(box(w, h, w), 0x1d1647, [x, h / 2 - 1, z]); for (let y = 1.4; y < h - 2; y += 1.5) b.glow(box(w * .8, .3, .1), y % 3 < 1.5 ? c : 0xffe9a8, [x, y, z + w / 2 + .03]); for (const s of [-1, 1]) b.glow(box(.14, h, .14), c, [x + s * w / 2, h / 2 - 1, z + w / 2]); b.glow(sph(.35, 8, 6), c, [x, h - .4, z]); } b.add(cyl(11, 12, 1, 6), 0x2a1f63, [0, 0, 0]).glow(tor(11.2, .16, 6, 6), 0x26f3ff, [0, .6, 0], [1.571, 0, .52]); return b.done(); },
};

// ---------- characters (their bodies are in riders.js and rider-*.js) ----------
const RIDERS = [
  { id: 'kai', n: 'Kai', cost: 0, sq: 'Lundërza surfiste, gjithmonë e para në ujë.', en: 'The surfer otter, always first in the water.' },
  { id: 'reef', n: 'Reef', cost: 0, sq: 'Peshkaqen me buzëqeshje të madhe dhe zemër të butë.', en: 'A shark with a big grin and a soft heart.' },
  { id: 'rio', n: 'Rio', cost: 10000, sq: 'Papagall që e do ritmin më shumë se frenat.', en: 'A macaw who loves the beat more than the brakes.' },
  { id: 'ruby', n: 'Ruby', cost: 12000, sq: 'Flamingo me stil, edhe mbi një këmbë.', en: 'A flamingo with style, even on one leg.' },
  { id: 'ziggy', n: 'Ziggy', cost: 14000, sq: 'Iguanë me ngjyra e me shumë energji.', en: 'A colourful iguana who never sits still.' },
  { id: 'rex', n: 'Rex', gems: 110, sq: 'Krokodil me syze dhe dhëmbë për çdo valë.', en: 'A croc in goggles with teeth for every wave.' },
  { id: 'luna', n: 'Luna', cost: 800, sq: 'Me lule në vesh dhe pa frikë nga valët.', en: 'A flower by her ear and no fear of waves.' },
  { id: 'bora', n: 'Pirate', cost: 2500, sq: 'Kapiten me një sy dhe shumë thesare.', en: 'A one-eyed captain with plenty of treasure.' },
  { id: 'nuk', n: 'Nuk', cost: 5000, sq: 'Xhup, shall dhe kapelë për oqeanin e ngrirë.', en: 'Parka, scarf and hat for the frozen ocean.' },
  { id: 'vex', n: 'Vex', gems: 50, sq: 'DJ i qytetit neon, i shpejtë si drita.', en: 'Neon city DJ, quick as light.' },
  { id: 'kraken', n: 'Kraken', gems: 80, sq: 'Tentakula, dy sy të verdhë dhe shumë humor.', en: 'Tentacles, two yellow eyes and a sense of humour.' },
  { id: 'nerea', n: 'Nerea', gems: 110, sq: 'Sundon një qytet të zhytur në ar.', en: 'Rules a sunken city of gold.' },
  { id: 'ninja', n: 'Shin', cost: 7000, sq: 'Nuk e sheh kur vjen, vetëm kur iku.', en: 'You never see him arrive, only leave.' },
  { id: 'astro', n: 'Orion', gems: 65, sq: 'Ka surfuar unazat e Saturnit.', en: 'Has surfed the rings of Saturn.' },
  { id: 'skeleton', n: 'Bones', gems: 90, sq: 'Vetëm kocka, por balancë perfekte.', en: 'All bones, perfect balance.' },
  { id: 'ghost', n: 'Ghost', gems: 130, sq: 'Rri pezull mbi dërrasë dhe nuk lag putrat.', en: 'Floats above the board, paws always dry.' },
  { id: 'santa', n: 'Niko', cost: 5000, sq: 'Sjell dhurata edhe mbi valë.', en: 'Delivers presents, even over waves.' },
  { id: 'frost', n: 'Frost', cost: 8000, sq: 'Dhelpër arktike me xhaketë dimri.', en: 'An arctic fox in full winter gear.' },
  { id: 'shade', n: 'Shadow', gems: 80, sq: 'E sheh vetëm kur i ndriçojnë sytë.', en: 'You only see the glowing eyes.' },
  { id: 'robo', n: 'Bot X', gems: 150, sq: 'I ndërtuar për valë, i mbushur me rrymë.', en: 'Built for waves, fully charged.' },
  { id: 'captain', n: 'Captain Blacktail', r: 3, bp: 1, sq: '', en: 'An old pirate captain. The sea took his tail and gave him a ghost for it.' },
  { id: 'abyssal', n: 'Abyssal Fox', r: 4, bp: 25, sq: '', en: 'It came up from where no light has ever been, and brought its own.' },
  { id: 'coral', n: 'Coral Emperor', r: 5, bp: 50, sq: '', en: 'His throne sank long ago. The reef grew back as his armour.' },
  { id: 'storm', n: 'Storm Sovereign', r: 7, bp: 75, sq: '', en: 'Every thunderstorm at sea is only his shadow passing.' },
  { id: 'aether', n: 'Aetherion', r: 6, bp: 100, sq: '', en: 'God of the Ocean. Nine tails, one for every sea.' },
  // two forms, sold in the Item Shop: the second one comes with the first
  { id: 'angel', n: 'Angel Fox', r: 5, bp: -1, sh: 160, to: 'demon', sq: '', en: 'Light wings for the sky, and another pair for when nobody looks.' },
  { id: 'demon', n: 'Demon Fox', r: 5, bp: -1, of: 'angel', sq: '', en: 'The other half of Angel Fox.' },
  { id: 'icedrag', n: 'Ice Dragon', r: 5, bp: -1, sh: 180, to: 'firedrag', sq: '', en: 'Breathes winter. Until it changes its mind.' },
  { id: 'firedrag', n: 'Fire Dragon', r: 5, bp: -1, of: 'icedrag', sq: '', en: 'The other half of Ice Dragon.' },
  { id: 'cyberx', n: 'Cyber Fox', r: 6, bp: -1, sh: 200, to: 'corrupt', sq: '', en: 'Runs on clean code, with one file it never opens.' },
  { id: 'corrupt', n: 'Corrupted Fox', r: 6, bp: -1, of: 'cyberx', sq: '', en: 'The file is open.' },
  { id: 'oceang', n: 'Ocean God', r: 7, bp: -1, sh: 260, to: 'abyssgod', sq: '', en: 'Rules the bright water, and the dark water under it.' },
  { id: 'abyssgod', n: 'Abyss God', r: 7, bp: -1, of: 'oceang', sq: '', en: 'What the Ocean God becomes below the light.' },
  // mastery: never sold, only earned
  { id: 'champ', n: 'Grand Champion', r: 4, bp: -1, mas: ['w', 100, 'Win 100 online races'], sq: '', en: 'One hundred wins, and every one of them was earned.' },
  { id: 'million', n: 'Golden Million', r: 6, bp: -1, mas: ['p', 1000000, 'Score 1,000,000 points in total'], sq: '', en: 'Made of gold, one point at a time.' },
  { id: 'endless', n: 'Endless Rider', r: 7, bp: -1, mas: ['g', 500, 'Finish 500 online races'], sq: '', en: 'Still riding. Still not tired.' },
  // the prize of the crate event: found in the crate, or bought with a Kitsune Card
  { id: 'kitsune', n: 'Jade Kitsune', r: 7, bp: -1, ev: 1, sq: '', en: 'Nine tails, nine fires, and only a few surfers ever meet it.' }
];
