// SURF RUSH - the fox: one skinned body shared by every outfit, fur shells, skin / cloth / fur materials, facial morphs,
// and full-body motion (springs, two-bone IK for arms and legs, balance noise). Meshes come from fox-base.js and fox-*.js.
let FOX_BASE = null; const OUTFIT_DATA = {}, RIDER_DATA = OUTFIT_DATA, riderWait = {}, riderCache = {};
const addScript = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => { delete riderWait[src]; no(new Error(src)); }; document.head.append(s); });
const once = src => riderWait[src] || (riderWait[src] = addScript(src));
const loadRider = id => Promise.all([once('fox-base.js'), once(BPR.includes(id) ? 'bp-' + id + '.js' : 'fox-' + id + '.js')]);

// detail map: R skin pores and fine lines, G woven cloth, B hair strands, A blotches
const detailMap = (() => {
  const N = 512, d = new Uint8Array(N * N * 4), h = (x, y, s) => { const q = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5; return q - Math.floor(q); }, pv = new Float32Array(48 * 48 * 2); for (let i = 0; i < pv.length; i++) pv[i] = h(i, 3, 1);
  const vn = (u, v, f, s) => { u *= f; v *= f; const i = Math.floor(u), j = Math.floor(v), e = t => t * t * (3 - 2 * t), p = e(u - i), q = e(v - j), H = (m, n) => h(m % f, n % f, s); return (H(i, j) * (1 - p) + H(i + 1, j) * p) * (1 - q) + (H(i, j + 1) * (1 - p) + H(i + 1, j + 1) * p) * q; };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const u = x / N, v = y / N, M = 48, a = u * M, b = v * M, I = Math.floor(a), J = Math.floor(b); let f1 = 9, f2 = 9;
    for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const m = ((I + i + M) % M + ((J + j + M) % M) * M) * 2, q = Math.hypot(I + i + pv[m] - a, J + j + pv[m + 1] - b); if (q < f1) { f2 = f1; f1 = q; } else if (q < f2) f2 = q; }
    const k = (y * N + x) * 4; d[k] = 255 * Math.min(1, Math.max(0, .25 + (f2 - f1) * 1.1 - Math.max(0, .16 - f1) * 3));
    const wx = x / 8 * Math.PI, wy = y / 8 * Math.PI, o = ((x >> 3) + (y >> 3)) & 1; d[k + 1] = 255 * (.35 + .6 * (o ? Math.abs(Math.sin(wx)) : Math.abs(Math.sin(wy)))) * (.86 + .14 * h(x, y, 5));
    d[k + 2] = 255 * (vn(u, v, 128, 6) * .15 + .5 * h(x >> 2, 0, 7) + .35 * vn(u, 0, 64, 8)); d[k + 3] = 255 * (vn(u, v, 6, 2) * .5 + vn(u, v, 17, 3) * .3 + vn(u, v, 44, 4) * .2);
  }
  const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
})();
function bodyMat(morph) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, bumpMap: detailMap, bumpScale: 1, skinning: true, morphTargets: !!morph });
  m.onBeforeCompile = s => {
    addSSS(s);
    s.vertexShader = s.vertexShader.replace('attribute float sss;', 'attribute vec4 mt; varying vec4 vMt; varying vec3 vUp;').replace('vSss = sss;', 'vMt = mt; vSss = min(1., mt.x * 2.);').replace('#include <defaultnormal_vertex>', '#include <defaultnormal_vertex>\nvUp = normalize((modelViewMatrix * skinMatrix * vec4(0., 1., 0., 0.)).xyz);');
    s.fragmentShader = 'varying vec4 vMt; varying vec3 vUp;\n#define CLO (vMt.y*(1.-step(.5,vMt.z)))\n' + s.fragmentShader
      .replace('#include <bumpmap_pars_fragment>', THREE.ShaderChunk.bumpmap_pars_fragment.replace('vec2 dHdxy_fwd()', 'float relief(vec2 u){ return texture2D(bumpMap,u*7.).r*.00015*step(.1,vMt.x)+texture2D(bumpMap,u*4.5).g*.0006*CLO+texture2D(bumpMap,vec2(u.x*7.,u.y*1.6)).b*.0005*vMt.z; }\nvec2 dHdxy_fwd()').replace(/texture2D\( bumpMap, (.*?) \)\.x/g, 'relief( $1 )'))
      .replace('#include <color_fragment>', `#include <color_fragment>
      float isSkin = step(.1, vMt.x), blot = texture2D(bumpMap, vUv*2.3).a, fine = texture2D(bumpMap, vUv*7.).r;
      diffuseColor.rgb *= mix(vec3(1.), vec3(.95,.89,.87) + vec3(.1,.22,.25)*blot, isSkin) * mix(1., .96+.06*fine, isSkin); // uneven skin tone, darker pores
      float fk = smoothstep(.60,.70,texture2D(bumpMap, vUv*15.+.37).a) * clamp((vMt.x-.5)*2.,0.,1.); diffuseColor.rgb *= mix(vec3(1.), vec3(.66,.5,.42), fk*.75); // freckles
      diffuseColor.rgb *= mix(1., .82+.3*texture2D(bumpMap, vUv*4.5).g, CLO*.6) * mix(1., .90+.18*texture2D(bumpMap, vec2(vUv.x*7.,vUv.y*1.6)).b, vMt.z);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(vMt.w + (blot-.5)*.22*isSkin - (fine-.5)*.12*isSkin, .16, 1.);')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      #if NUM_DIR_LIGHTS > 0
      { vec3 hL = directionalLights[0].direction, hV = normalize(vViewPosition), hH = normalize(hL + hV); float sh = texture2D(bumpMap, vec2(vUv.x*5.,vUv.y*.8)).b - .5;
        vec3 hT = normalize(vUp - normal*dot(vUp,normal) + normal*sh*.7); float th = dot(hT,hH), sn = sqrt(max(0.,1.-th*th)), lit = smoothstep(-.3,.6,dot(normal,hL)); // strand highlight along the hair
        reflectedLight.directSpecular += vMt.z * lit * directionalLights[0].color * (pow(sn,60.)*.05 + pow(sn,14.)*.10*diffuseColor.rgb*2.);
        float rim = pow(1.-max(dot(normal,hV),0.),3.5); reflectedLight.directDiffuse += (CLO*.16 + isSkin*.1 + vMt.z*.42) * rim * (diffuseColor.rgb*.6+.12) * directionalLights[0].color; } // peach fuzz and cloth sheen
      #endif`);
  };
  m.customProgramCacheKey = () => 'body' + !!morph; return m;
}
let bodyM, faceM, bodyArm;
// fur: thin layers over the body; each strand is a dot that survives up to its own height
const furTex = (() => { const N = 256, C = 64, d = new Uint8Array(N * N * 4), h = (x, y, s) => { const q = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5; return q - Math.floor(q); }; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let m = 0, id = 0; const u = x / N * C, v = y / N * C, i = Math.floor(u), j = Math.floor(v); for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const p = (i + a + C) % C, q = (j + b + C) % C, e = Math.hypot(i + a + .5 + (h(p, q, 1) - .5) * .8 - u, j + b + .5 + (h(p, q, 2) - .5) * .8 - v); const w = (.45 + .55 * h(p, q, 3)) * Math.max(0, 1 - e * e * 1.9); if (w > m) { m = w; id = h(p, q, 4); } } const k = (y * N + x) * 4; d[k] = d[k + 2] = m * 255; d[k + 1] = id * 255; d[k + 3] = 255; } const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t; })();
const furMats = [], FN = 16, furW = { value: new THREE.Vector3(0, 0, .1) };
// which way the coat lies: back over the skull, down the body, along the limbs, out to the tail tip
function furFlow(g, Q) {
  const p = g.attributes.position.array, n = p.length / 3, f = new Float32Array(n * 3), si = g.attributes.skinIndex.array, v = new THREE.Vector3(), T = Q.tail, S = Q.S, W = Q.W;
  for (let i = 0; i < n; i++) {
    const x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2], X = Math.abs(x), s = Math.sign(x) || 1, b = BN[si[i * 4]], q = y - Q.hy;
    if (/^ear/.test(b)) v.set(s * .45, .8, .2); else if (/^tail/.test(b)) { let m = 9, k = 0; for (let j = 0; j < T.length - 1; j++) { const d = Math.hypot(y - (T[j][1] + T[j + 1][1]) / 2, z - (T[j][2] + T[j + 1][2]) / 2); if (d < m) { m = d; k = j; } } const a = T[k], c = T[Math.min(T.length - 1, k + 1)]; v.set(x * .8, c[1] - a[1], c[2] - a[2]).normalize(); }
    else if (y > 1.42) { const ck = THREE.MathUtils.smoothstep(X, .07, .18) * THREE.MathUtils.smoothstep(-q, -.03, .1); v.set(s * (.25 + ck * .9) * Math.min(1, X * 14), -.12 - ck * .75 - (q < -.15 ? 1.2 : 0) + (z < -.2 ? .25 : 0), 1 - ck * .35 - (q < -.17 ? .8 : 0)); }
    else if (/^(ar|el|ha)/.test(b)) v.set(s * (W[0] - S[0]), W[1] - S[1], .03); else if (/^ft/.test(b)) v.set(0, -.25, -1); else if (/^(th|kn)/.test(b)) v.set(s * .08, -1, .12); else v.set(x * 1.2, -1, z > 0 ? .35 : .05);
    v.normalize(); f[i * 3] = v.x; f[i * 3 + 1] = v.y; f[i * 3 + 2] = v.z;
  }
  g.setAttribute('flow', new THREE.BufferAttribute(f, 3)); return g;
}
function furMat(i, morph) {
  const id = i + (morph ? 100 : 0); if (furMats[id]) return furMats[id]; const m = bodyMat(morph), was = m.onBeforeCompile, h = (i + 1) / FN;
  m.onBeforeCompile = s => { was(s); s.uniforms.uH = { value: h }; s.uniforms.uFur = { value: furTex }; s.uniforms.uW = furW; s.uniforms.uT = tentacleTime;
    s.vertexShader = 'uniform float uH, uT; uniform vec3 uW; attribute vec3 flow; varying vec3 vRp, vRn, vFl;\n' + s.vertexShader.replace('vec4(0., 1., 0., 0.)', 'vec4(flow, 0.)').replace('#include <begin_vertex>', `#include <begin_vertex>
      vRp = position; vRn = normal; vFl = flow; float fl = mt.y * step(.5, mt.z) * .040;
      vec3 lie = flow - normal * dot(flow, normal); float gust = .55 + .45 * sin(uT * 7. + position.y * 11. + position.z * 9.) * sin(uT * 3.1 + position.x * 13.); vec3 wd = uW * gust; wd -= normal * min(0., dot(wd, normal));
      transformed += fl * (normal * uH * .66 + (lie * .95 + wd) * uH * uH);`);
    s.fragmentShader = 'uniform float uH; uniform sampler2D uFur; varying vec3 vRp, vRn, vFl;\n' + s.fragmentShader.replace('#include <color_fragment>', `if (vMt.z < .5 || vMt.y < .05) discard;
      vec3 an = abs(vRn); vec2 fu = an.x > an.y && an.x > an.z ? vRp.zy : an.y > an.z ? vRp.xz + 3.7 : vRp.xy + 7.3;
      float px = max(length(dFdx(fu)), length(dFdy(fu))), furS = px > .0032 ? 1.9 : 5.1, nearF = 1. - smoothstep(.002, .006, px); vec4 fT = texture2D(uFur, fu * furS); float cl1 = texture2D(bumpMap, fu * vec2(2.6, 1.3)).a, cl2 = texture2D(uFur, fu * .62).g;
      if (fT.r * (.66 + .62 * cl1 + .12 * cl2) < uH * .93) discard;
      #include <color_fragment>
      float tone = mix(.99, .87 + .24 * fT.g, .35 + .65 * nearF); diffuseColor.rgb *= (.46 + .66 * uH) * tone * (.90 + .22 * cl2);
      diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(.42, .34, .32), step(fT.g, .05) * .45 * nearF);
      diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.16, 1.13, 1.05) + .035, step(.84, fT.g) * uH);`); };
  m.customProgramCacheKey = () => 'fur' + !!morph; return furMats[id] = m;
}
const eyeTex = (hex = 0xc8791c) => {
  const t = picTex('e-' + hex.toString(16).padStart(6, '0'), () => {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d', PAINTCTX), k = new THREE.Color(hex), css = (m, a = 1) => `rgba(${[k.r, k.g, k.b].map(v => Math.min(255, v * 255 * m) | 0)},${a})`; let r = g.createRadialGradient(128, 128, 40, 128, 128, 128); r.addColorStop(0, '#fbf7f1'); r.addColorStop(.62, '#efe3da'); r.addColorStop(1, '#c98f86'); g.fillStyle = r; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = 'rgba(190,60,50,.22)'; for (let i = 0; i < 22; i++) { const a = i * 2.4; g.lineWidth = 1; g.beginPath(); g.moveTo(128 + Math.cos(a) * 126, 128 + Math.sin(a) * 126); g.quadraticCurveTo(128 + Math.cos(a + .15) * 104, 128 + Math.sin(a + .15) * 104, 128 + Math.cos(a - .05) * 86, 128 + Math.sin(a - .05) * 86); g.stroke(); }
  const I = 82; r = g.createRadialGradient(128, 128, 30, 128, 128, I); r.addColorStop(0, css(.55)); r.addColorStop(.45, css(1.15)); r.addColorStop(.8, css(.85)); r.addColorStop(.93, css(.35)); r.addColorStop(1, 'rgba(20,20,30,.0)'); g.fillStyle = r; g.beginPath(); g.arc(128, 128, I, 0, 7); g.fill();
  for (let i = 0; i < 90; i++) { const a = i * .0698 + Math.sin(i * 7) * .03; g.strokeStyle = i % 2 ? css(1.7, .35) : css(.35, .35); g.lineWidth = 1.3; g.beginPath(); g.moveTo(128 + Math.cos(a) * 42, 128 + Math.sin(a) * 42); g.lineTo(128 + Math.cos(a) * (62 + 9 * Math.sin(i * 3)), 128 + Math.sin(a) * (62 + 9 * Math.sin(i * 3))); g.stroke(); }
  r = g.createRadialGradient(128, 128, 60, 128, 128, 84); r.addColorStop(0, 'rgba(20,8,2,0)'); r.addColorStop(.75, 'rgba(20,8,2,.75)'); r.addColorStop(1, 'rgba(20,8,2,0)'); g.fillStyle = r; g.beginPath(); g.arc(128, 128, 86, 0, 7); g.fill(); r = g.createRadialGradient(128, 160, 4, 128, 150, 60); r.addColorStop(0, css(2.2, .55)); r.addColorStop(1, css(2, 0)); g.fillStyle = r; g.fillRect(0, 0, 256, 256); g.fillStyle = '#050507'; g.beginPath(); g.ellipse(128, 128, 29, 40, 0, 0, 7); g.fill(); r = g.createLinearGradient(0, 60, 0, 120); r.addColorStop(0, 'rgba(40,15,15,.5)'); r.addColorStop(1, 'rgba(40,15,15,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.arc(104, 98, 15, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.arc(152, 156, 8, 0, 7); g.fill();
  return c; }); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return t;
};

const ixOf = b => { const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return new Uint16Array(u.buffer); };
function unpack(b64, hide, lo) {
  const s = atob(b64), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); const v = new DataView(u.buffer), n = v.getUint32(0, true), m = v.getUint32(4, true); let q = 8;
  const p = new Float32Array(n * 3), N = new Float32Array(n * 3), c = new Float32Array(n * 3), mt = new Float32Array(n * 4), ix = new Uint16Array(m), uv = new Float32Array(n * 2); for (let i = 0; i < n * 3; i++, q += 2) p[i] = v.getInt16(q, true) / 15000; for (let i = 0; i < m; i++, q += 2) ix[i] = v.getUint16(q, true);
  for (let i = 0; i < n * 3; i++) N[i] = v.getInt8(q++) / 127; for (let i = 0; i < n * 3; i++) c[i] = Math.pow(u[q++] / 255, 2.2); for (let i = 0; i < n * 4; i++) mt[i] = u[q++] / 255; for (let i = 0; i < n; i++, q++) { const k = mt[i * 4] > .1 ? .45 : mt[i * 4 + 2] > .5 ? .3 : 0, a = k + (1 - k) * u[q] / 255; c[i * 3] *= .25 * (mt[i * 4] > .1) + (mt[i * 4] > .1 ? .75 : 1) * a; c[i * 3 + 1] *= a; c[i * 3 + 2] *= a; } // occlusion on skin stays warm
  for (let i = 0; i < n; i++) { const x = Math.abs(N[i * 3]), y = Math.abs(N[i * 3 + 1]), z = Math.abs(N[i * 3 + 2]); uv[i * 2] = x > y && x > z ? p[i * 3 + 2] : p[i * 3]; uv[i * 2 + 1] = y > x && y > z ? p[i * 3 + 2] : p[i * 3 + 1]; }
  const hb = hide && atob(hide), H = i => hb.charCodeAt(i >> 3) >> (i & 7) & 1, cut = x => { if (!hide) return x; const o = []; for (let i = 0; i < x.length; i += 3) if (!(H(x[i]) && H(x[i + 1]) && H(x[i + 2]))) o.push(x[i], x[i + 1], x[i + 2]); return new Uint16Array(o); }, index = cut(ix);
  const g = new THREE.BufferGeometry(); g.setIndex(new THREE.BufferAttribute(index, 1)); g.userData.lo = lo ? cut(ixOf(lo)) : null; g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setAttribute('mt', new THREE.BufferAttribute(mt, 4)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return g;
}
const BN = ['hips', 'spine', 'chest', 'neck', 'head', 'hair1', 'earL', 'earR', 'tail0', 'tail1', 'tail2', 'tail3', 'tail4', 'arL', 'elL', 'haL', 'arR', 'elR', 'haR', 'thL', 'knL', 'ftL', 'thR', 'knR', 'ftR'], BI = n => BN.indexOf(n);
function skinWeights(g, Q, part, cape) { // blend by distance to each bone, only between neighbours on the same side
  const { S, E, W, H, K, A } = Q, R = [], mir = p => [-p[0], p[1], p[2]], hy = Q.hy, sm = THREE.MathUtils.smoothstep, seg = (n, a, b, r) => R.push([BI(n), a, b, r]);
  seg('hips', [-.06, .83, 0], [.06, .83, 0], .13); seg('spine', [0, .97, 0], [0, 1.07, 0], .11); seg('chest', [-.07, 1.23, 0], [.07, 1.23, 0], .12); seg('neck', [0, 1.36, .01], [0, 1.42, .01], .07); seg('head', [0, 1.6, 0], [0, 1.7, 0], .15);
  for (const [s, f] of [['R', p => p], ['L', mir]]) { seg('ar' + s, f(S), f(E), .05); seg('el' + s, f(E), f(W), .042); seg('ha' + s, f(W), f([W[0] + .07, W[1] - .12, W[2]]), .05); seg('th' + s, f(H), f(K), .085); seg('kn' + s, f(K), f(A), .058); seg('ft' + s, f([A[0], .06, .02]), f([A[0], .05, -.13]), .06); }
  const TL = Q.tail, [EB, ET] = Q.ear, ed = ET.map((v, i) => v - EB[i]), e2 = ed[0] ** 2 + ed[1] ** 2 + ed[2] ** 2;
  const p = g.attributes.position.array, n = p.length / 3, si = new Uint8Array(n * 4), sw = new Float32Array(n * 4), hd = BI('head');
  for (let i = 0; i < n; i++) {
    const x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2], X = Math.abs(x); let c = [], tb = 9, tt = 0;
    if (part == 'body' && z > .12 && y < 1.15 && y > .3) for (let k = 0; k < TL.length - 1; k++) { const a = TL[k], b = TL[k + 1], dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], h = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy + (z - a[2]) * dz) / (dx * dx + dy * dy + dz * dz))), d = Math.hypot(x - a[0] - dx * h, y - a[1] - dy * h, z - a[2] - dz * h); if (d < tb) { tb = d; tt = k + h; } }
    if (part == 'head' || part == 'face') { const t = part == 'head' ? sm(hy - .17 - y, 0, .2) : 0; c = [[hd, 1 - t], [BI('hair1'), t]]; }
    else if (tb < .24 && tt > .35) { const q = Math.min(4, Math.max(0, tt - .5)), k = Math.min(3, Math.floor(q)), f = q - k, w0 = sm(tt, .35, .9); c = [[BI('hips'), 1 - w0], [BI('tail' + k), w0 * (1 - f)], [BI('tail' + (k + 1)), w0 * f]]; }
    else if ((y > 1.475 || y > 1.36 && z < -.12) && X < .5) { const t = ((X - EB[0]) * ed[0] + (y - hy - EB[1]) * ed[1] + (z - EB[2]) * ed[2]) / e2, w = part == 'body' && y > hy + .08 && X > .11 ? sm(t, .0, .32) : 0; c = [[hd, 1 - w], [BI(x < 0 ? 'earL' : 'earR'), w]]; }
    else {
      // sleeves follow the arm only; capes and cloaks never do
      let sleeve = false, off = false, outer = false; const sh = cape && cape.length ? cape.charCodeAt(i) / 255 : -1; if (sh < 0 && cape) { const ta = ((X - S[0]) * (W[0] - S[0]) + (y - S[1]) * (W[1] - S[1])) / ((W[0] - S[0]) ** 2 + (W[1] - S[1]) ** 2), tc = Math.max(0, Math.min(1, ta)), da = Math.hypot(X - S[0] - (W[0] - S[0]) * tc, y - S[1] - (W[1] - S[1]) * tc, z); outer = X > S[0] + (W[0] - S[0]) * tc; sleeve = ta > .24 && (da < .105 || outer && !cape && da < .18) && !(cape && z > .07); off = cape ? da > .10 || z > .065 : da > .115 && !outer; }
      let mn = 9; const ds = R.map(([b, a, e, r]) => { const nm = BN[b]; if (nm.length == 3 && x * (nm[2] == 'L' ? -1 : 1) < -.004 && !(nm[0] == 't' && y > .715)) return 9; if (/^(th|kn|ft)/.test(nm) && y > .92) return 9; if (/^(ar|el|ha)/.test(nm) && (sh < 0 ? X < .085 || off : sh == 0)) return 9; if (sleeve && !/^(ar|el|ha)/.test(nm)) return 9; const ux = e[0] - a[0], uy = e[1] - a[1], uz = e[2] - a[2], t = Math.max(0, Math.min(1, ((x - a[0]) * ux + (y - a[1]) * uy + (z - a[2]) * uz) / (ux * ux + uy * uy + uz * uz))); const d = Math.hypot(x - a[0] - ux * t, y - a[1] - uy * t, z - a[2] - uz * t) - r; if (d < mn) mn = d; return d; });
      if (sh > 0) { const arm = k => /^(ar|el|ha)/.test(BN[R[k][0]]); let ma = 9, mo = 9; ds.forEach((d, k) => { if (arm(k)) ma = Math.min(ma, d); else mo = Math.min(mo, d); }); R.forEach(([b], k) => { const a = arm(k), w = 1 - (ds[k] - (a ? ma : mo)) / .07, v = (w > 0 ? w * w * (3 - 2 * w) : 0) * (a ? sh : 1 - sh); if (v > .002) c.push([b, v]); }); } else
      R.forEach(([b], k) => { const w = 1 - (ds[k] - mn) / .07; if (w > 0) c.push([b, w * w * (3 - 2 * w)]); });
    }
    c.sort((a, b) => b[1] - a[1]); c = c.slice(0, 4); const s = c.reduce((a, b) => a + b[1], 0) || 1; c.forEach(([b, w], k) => { si[i * 4 + k] = b; sw[i * 4 + k] = w / s; });
  }
  g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); return g;
}
function faceMorphs(g, Q) { // blink, smile, gasp, brows
  const p = g.attributes.position.array, n = p.length / 3, M = [0, 1, 2, 3].map(() => new Float32Array(p.length)), sm = THREE.MathUtils.smoothstep, [ex, ey, ez] = Q.eye;
  for (let i = 0; i < n; i++) {
    const x = p[i * 3], y = p[i * 3 + 1] - Q.hy, z = p[i * 3 + 2], X = Math.abs(x), s = Math.sign(x) || 1, set = (k, a, b, c) => { M[k][i * 3] += a; M[k][i * 3 + 1] += b; M[k][i * 3 + 2] += c; };
    const dx = X - ex, dy = y - ey, dz = z - ez, r = Math.hypot(dx, dy, dz);
    if (r < Q.er + .03 && z < ez + .01 && Math.abs(dx) < .075) {
      const top = dy > -.002, w = (top ? 1 - sm(dy, .06, .088) : 1 - sm(-dy, .052, .072)) * (1 - sm(Math.abs(dx), .056, .075)) * (1 - sm(r, Q.er + .014, Q.er + .03)), a = Math.atan2(dy, -dz), ra = Math.hypot(dy, dz) + .006 * w, na = a + (-.3 - a) * w * (top ? 1 : .85); set(0, 0, Math.sin(na) * ra - dy, -Math.cos(na) * ra - dz);
      const nb = a + (-.3 - a) * (top ? .05 : .3) * w; set(1, 0, Math.sin(nb) * ra - dy, -Math.cos(nb) * ra - dz);
    }
    const mo = Math.exp(-(((X - .1) / .04) ** 2 + ((y + .1) / .04) ** 2)) * (z < -.1 ? 1 : 0), my = -.136 + 3.4 * Math.min(X, .11) ** 2, lw = sm(my + .004 - y, 0, .016) * sm(-z, .1, .24) * (1 - sm(X, .09, .16));
    set(1, s * .010 * mo, .016 * mo, .004 * mo); set(2, -s * .004 * mo, -.046 * lw, .016 * lw); const br = Math.exp(-(((X - .095) / .06) ** 2 + ((y - .11) / .032) ** 2)) * (z < -.1 ? 1 : 0); set(3, 0, .022 * br, .004 * br); set(2, 0, .010 * br, 0);
  }
  g.morphTargetsRelative = true; g.morphAttributes.position = M.map(a => new THREE.BufferAttribute(a, 3)); return g;
}
const ACC = pbr({ roughness: .5, bumpScale: 0, metalness: .25 });
function accessories(d, head, neck, Q) { // heights are relative to the middle of the head
  const b = new Build(), n = new Build(), id = d.id;
  if (!true) for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const y = -.082 - (i % 3) * .017, z = -.335 + (i >> 1) * .022, L = .15 + .045 * ((i * 7) % 5) / 4, up = .012 - (i % 3) * .03; b.add(tube([[s * .046, y, z], [s * (.046 + L * .45), y + up * .8, z + .02], [s * (.046 + L), y + up * .6 - .02, z + .075]], t => .0013 * (1 - t * .8), 4, 10), i % 3 ? 0xf3ece4 : 0x8a7a70); }
  if (id == 'luna') { for (let i = 0; i < 5; i++) { const a = i * 1.2566; b.add(sph(.034, 12, 8), 0xff5f9e, [-.175 + Math.cos(a) * .036, .125 + Math.sin(a) * .036, -.135], [0, .5, a], [1.2, .72, .35]); } b.add(sph(.017, 10, 8), 0xffd23f, [-.18, .125, -.152]); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; n.add(sph(.021, 9, 7), [0xff5f9e, 0xffd23f, 0xffffff, 0xff8f4a][i % 4], [Math.sin(a) * .118, -.095 - Math.cos(a) * .035, -Math.cos(a) * .12], [0, 0, 0], [1, .75, 1]); } }
  if (id == 'bora') {
    const h = 0x241c30, t = 0xe0a03a, Y = .178, n1 = 54, T = [], P = (i, k) => { const a = i / n1 * 6.2832, w = .5 + .5 * Math.cos(a * 3), r = .135 + k * (.085 + .075 * w), up = k * k * (.125 - .11 * w); return [Math.sin(a) * r, Y + up, .02 - Math.cos(a) * r]; }; b.add(new THREE.SphereGeometry(.145, 26, 12, 0, 6.2832, 0, 1.6), h, [0, Y - .01, .02], [-.05, 0, 0], [1, .82, 1.08]).add(tor(.149, .014, 8, 34), 0x8c2230, [0, Y + .012, .02], [1.571, 0, 0], [1, 1.06, 1]);
    for (let i = 0; i < n1; i++) for (let k = 0; k < 4; k++) T.push(...P(i, k / 4), ...P(i + 1, k / 4), ...P(i + 1, (k + 1) / 4), ...P(i, k / 4), ...P(i + 1, (k + 1) / 4), ...P(i, (k + 1) / 4)); b.add(geoFrom(T), h); b.add(tube(Array.from({ length: n1 + 1 }, (_, i) => P(i, 1)), .009, 6, 110), t); b.add(sph(.028, 14, 10), 0xf3e6cf, [0, Y + .085, -.195], [0, 0, 0], [1, 1, .5]).add(box(.026, .02, .014), 0xf3e6cf, [0, Y + .062, -.198]); for (const s of [-1, 1]) b.add(sph(.008, 8, 6), 0x1a1422, [s * .010, Y + .087, -.209]);
    b.add(sph(.078, 22, 14), 0x16121e, [-Q.eye[0], Q.eye[1], Q.eye[2] - .017], [0, -.12, 0], [.98, .95, .92]); b.add(tube([[-.15, .05, -.165], [-.02, .085, -.215], [.1, .13, -.165], [.2, .16, -.02], [.17, .13, .15], [0, .08, .215], [-.17, .03, .13], [-.215, .02, -.02], [-.16, .02, -.155]], .007, 6, 60), 0x16121e); b.add(tor(.024, .005, 8, 18), t, [.262, .10, .02], [0, 1.2, 0]);
  }
  if (id == 'vex') { b.glow(new THREE.CylinderGeometry(.196, .205, .045, 34, 1, true, Math.PI - 1.0, 2), 0xff4fd8, [0, .122, .012], [.16, 0, 0]); for (const s of [-1, 1]) b.add(cyl(.062, .068, .042, 26), 0x161a2c, [s * .218, -.0, .045], [0, 0, 1.571]).glow(tor(.047, .006, 8, 26), 0x26f3ff, [s * .242, 0, .045], [0, 1.571, 0]); b.add(tube([[-.215, .02, .05], [-.16, .13, .10], [0, .195, .11], [.16, .13, .10], [.215, .02, .05]], .013, 8, 30), 0x161a2c).add(tube([[.22, -.03, .02], [.2, -.12, -.16], [.12, -.15, -.27]], .007, 6, 16), 0x161a2c).glow(sph(.014, 10, 8), 0x26f3ff, [.115, -.15, -.275]); }
  if (id == 'nerea') { const t = 0xf0bc3c, Y = .185; b.add(tor(.127, .011, 8, 40), t, [0, Y, -.01], [1.45, 0, 0]); for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283, h = Math.cos(a) > .8 ? .12 : .085; b.add(cone(.02, h, 6), t, [Math.sin(a) * .128, Y + h * .45, -.01 - Math.cos(a) * .128]).add(sph(.0105, 10, 8), 0xffffff, [Math.sin(a) * .13, Y + h * .95, -.01 - Math.cos(a) * .13]); } b.glow(new THREE.OctahedronGeometry(.024), 0x54ffd9, [0, Y + .02, -.147]); }
  if (id == 'kraken') for (const s of [-1, 1]) b.add(sph(.052, 20, 14), 0xffe14d, [s * .078, .335, -.10]).add(sph(.026, 12, 10), 0x12071c, [s * .083, .333, -.142], [0, 0, 0], [.55, 1.3, .5]).add(sph(.009, 8, 6), 0xffffff, [s * .07, .355, -.149]).add(tube([[s * .02, .372, -.135], [s * .08, .400, -.137], [s * .135, .378, -.105]], .012, 7, 12), 0x5a1fa8);
  if (id == 'shark') { for (const s of [-1, 1]) b.add(sph(.03, 16, 12), 0x0b0f16, [s * .128, .212, -.155]).add(sph(.009, 8, 6), 0xffffff, [s * .137, .222, -.18]); for (let i = 0; i < 9; i++) { const a = -1.2 + i * .3; b.add(cone(.0175, .046, 4), 0xffffff, [Math.sin(a) * .132, .148, -.12 - Math.cos(a) * .135], [Math.PI, a, 0], [1, 1, .5]); } }
  if (id == 'vamp') for (const s of [-1, 1]) b.add(cone(.011, .05, 7), 0xffffff, [s * .046, -.158, -.305], [Math.PI, 0, 0]); if (id == 'vamp') n.add(new THREE.OctahedronGeometry(.026), 0xe2303d, [0, -.13, -.135]).add(tor(.032, .007, 8, 20), 0xf0bc3c, [0, -.13, -.13]);
  if (id == 'astro') { const gl = new THREE.Mesh(new THREE.SphereGeometry(.50, 40, 28), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec3 n,p; void main(){ n=normalize(normalMatrix*normal); vec4 v=modelViewMatrix*vec4(position,1.); p=v.xyz; v.y-=v.z*v.z*.0005; gl_Position=projectionMatrix*v; }', fragmentShader: 'varying vec3 n,p; void main(){ vec3 N=normalize(n),V=normalize(-p); float f=pow(1.-abs(dot(N,V)),2.6); vec3 r=reflect(-V,N); float s=smoothstep(.86,.90,dot(r,normalize(vec3(.5,.7,.5))))*.75+smoothstep(.95,.97,dot(r,normalize(vec3(-.6,.5,.6))))*.4; gl_FragColor=vec4(mix(vec3(.55,.82,1.),vec3(1.),s),clamp(.07+f*.75+s,0.,.95)); }' })); gl.scale.set(.98, .96, 1.04); gl.position.set(0, Q.hy + .115, -.055).sub(head.userData.rest); gl.renderOrder = 4; head.add(gl); b.add(tube([[-.42, .30, .1], [-.52, .44, .12], [-.52, .58, .12]], .012, 7, 12), 0xc9d2db).glow(sph(.028, 14, 10), 0xff5a3c, [-.52, .60, .12]); }
  if (id == 'ninja') { const S0 = [.20, -.10, .15], S1 = [-.26, -.60, .165]; n.add(tube([S0, S1], .022, 10, 6), 0x16131c).add(tube([[.29, -.0, .147], S0], .019, 10, 6), 0xd62839).add(cyl(.05, .05, .014, 20), 0xf0bc3c, S0, [0, 0, -.744]); }
  if (id == 'skeleton') b.add(tube([[-.19, .115, -.02], [-.10, .165, -.14], [0, .175, -.175], [.10, .165, -.14], [.19, .115, -.02], [.12, .10, .16], [0, .09, .20], [-.12, .10, .16], [-.19, .115, -.02]], .021, 8, 60), 0x8f1fd0);
  if (id == 'ghost') { for (const s of [-1, 1]) for (let i = 0; i < 5; i++) n.add(tor(.024, .0075, 6, 14), 0x9aa9b8, [s * .13 + s * i * .012, -.10 - i * .042, -.12 - .006 * i], [i % 2 ? 1.571 : 0, i % 2 ? 0 : .6, 0], [1, 1.35, 1]); }
  if (id == 'toxic') for (const s of [-1, 1]) b.add(cyl(.050, .050, .055, 22), 0x3d4a36, [s * .085, -.135, -.335], [1.25, 0, s * -.75]).glow(cyl(.036, .036, .060, 22), 0x8dff3a, [s * .087, -.136, -.338], [1.25, 0, s * -.75]);
  if (id == 'royal') { const Y = .165; b.add(tor(.140, .018, 10, 40), 0xffcf4a, [0, Y, .0], [1.45, 0, 0]); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, h = i % 2 ? .10 : .14; b.add(cone(.030, h, 4), 0xffcf4a, [Math.sin(a) * .142, Y + h * .5, -Math.cos(a) * .142], [0, a, 0], [1, 1, .55]).glow(sph(.015, 10, 8), i % 2 ? 0x4df6ff : 0xff3d57, [Math.sin(a) * .146, Y + h, -Math.cos(a) * .146]); } b.glow(new THREE.OctahedronGeometry(.030), 0xff3d57, [0, Y + .03, -.158]); }
  if (id == 'robo') { b.add(cyl(.012, .016, .16, 10), 0x2b3a55, [.0, .27, .02]).glow(sph(.030, 16, 12), 0x26d9ff, [0, .365, .02]); for (const s of [-1, 1]) b.add(cyl(.070, .078, .04, 28), 0x2b3a55, [s * .212, -.01, .03], [0, 0, 1.571]).glow(tor(.046, .009, 8, 28), 0x26d9ff, [s * .235, -.01, .03], [0, 1.571, 0]); b.glow(new THREE.CylinderGeometry(.203, .203, .030, 34, 1, true, Math.PI - .9, 1.8), 0x26d9ff, [0, .090, .004]); }
  if (id == 'shade') { n.glow(new THREE.OctahedronGeometry(.024), 0xc07dff, [0, -.13, -.165]); }
  for (const [q, bone, oy] of [[b, head, Q.hy], [n, neck, 1.46]]) if (q.a.p.length || q.b.p.length) { const o = q.done(ACC); o.children.forEach(m => { m.position.set(0, oy, 0).sub(bone.userData.rest); }); bone.add(o); }
}
// see-through, glowing rim; used by the ghost
const ghostMat = morph => { const m = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, skinning: true, morphTargets: morph }); m.onBeforeCompile = s => { s.uniforms.uT = tentacleTime; s.vertexShader = 'uniform float uT; varying vec3 vGn, vGp; varying float vGy;\n' + s.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>\nvGy = position.y; mat4 gS = boneMatX*skinWeight.x + boneMatY*skinWeight.y + boneMatZ*skinWeight.z + boneMatW*skinWeight.w; vec3 gN = (bindMatrixInverse * gS * bindMatrix * vec4(normal, 0.)).xyz; vGn = normalize(normalMatrix * gN); vGp = mvPosition.xyz;').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.x += sin(uT*3.+position.y*9.)*.022*smoothstep(1.,.3,position.y); transformed.z += cos(uT*2.6+position.y*8.)*.022*smoothstep(1.,.3,position.y);');
  s.fragmentShader = 'uniform float uT; varying vec3 vGn, vGp; varying float vGy;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
  float gf = pow(1. - abs(dot(normalize(vGn), normalize(-vGp))), 1.7); vec3 gb = mix(vec3(.10,.20,.62), vec3(.62,.93,1.), gf); diffuseColor.rgb = mix(gb, diffuseColor.rgb * vec3(.55,.75,1.), .30) + gf * .22; diffuseColor.a = clamp(.68 + gf * .4, 0., 1.) * smoothstep(.02, .55, vGy + .05 * sin(uT * 4.));`); }; m.customProgramCacheKey = () => 'ghost' + morph; return m; }; const ghostM = ghostMat(false), ghostF = ghostMat(true);
const EYE = { luna: 0x2fae8a, nuk: 0x2f8fd8, vex: 0x22c8e8, kraken: 0xffb52e, nerea: 0x1f9fb8, ninja: 0xd63a2e, vamp: 0xd8202c, frost: 0x2f9be8, toxic: 0x6fd020, santa: 0x3f9a4a, shade: 0xa04dff, royal: 0x5a3fd0, robo: 0x18b8e8 };
const GOG = { kai: [0x2a2f3b, 0x1fd6c9, 0xff7a1a], frost: [0xf4fbff, 0x4dc8ff, 0x0e3f66], racer: [0x1c2030, 0xffc62e, 0xf6f3ec] };
let r_vox = null; // injection-moulded toy plastic: smooth, saturated, a clear shiny top coat
const plastic = morph => new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .58, metalness: 0, clearcoat: .22, clearcoatRoughness: .45, envMapIntensity: .95, skinning: true, morphTargets: !!morph }); let plA, plB; const EYEZ = -.232;
// the same sculpt in other colours: orange coat, white parts, dark ears and paws, hair
const FUR = { luna: { f: 0xff9d73, h: [0x8b3fe8, 0xff6fc0] }, nuk: { f: 0xc9d6e2, k: 0x54657a }, vex: { f: 0x6d5cff, w: 0xe9e4ff, k: 0x1a1440, h: [0xff3fd4, 0x2bf0ff] }, shark: { f: 0x7d95ab, w: 0xf2f6f9 }, kraken: { f: 0xb07cff, w: 0xffe0f2, k: 0x3a1c78 }, nerea: { f: 0xff9e3d, k: 0x0f5f78 }, ninja: { f: 0x4a5268, w: 0xdfe4ec, k: 0x14161f }, vamp: { f: 0xb9aac6, w: 0xf6f0fa, k: 0x2a1a33, h: [0x17131e, 0x9c1730] }, frost: { f: 0xf1f7fc, w: 0xffffff, k: 0x6db7e0, h: [0x3fb8f0, 0xdff6ff] }, racer: { f: 0xffb52e }, toxic: { f: 0x8f9a86, w: 0xe6efd8, k: 0x1c2218, h: [0x2fae2a, 0xb6ff3a] }, shade: { f: 0x2c2740, w: 0x8f84b5, k: 0x0f0c18 }, royal: { f: 0xf0d3a0, w: 0xfffaf0, k: 0x7a4e2c }, robo: { f: 0xff7a1a, w: 0xe9eef2, k: 0x2b3a55 } }, FL = {};
const lC = h => { const c = new THREE.Color(h).convertSRGBToLinear(); return [c.r, c.g, c.b]; };
function repaint(g, id) {
  const p = FUR[id]; if (!p || !g) return g; const c = g.attributes.color.array, f = lC(p.f), w = p.w && lC(p.w), k = p.k && lC(p.k);
  for (let i = 0; i < c.length; i += 3) { const r = c[i], G = c[i + 1], b = c[i + 2], mx = Math.max(r, G, b); if (mx < .004) continue; if (r == mx && b / r < .30 && G / r < .55) { c[i] = f[0] * r; c[i + 1] = f[1] * r; c[i + 2] = f[2] * r; } else if (w && b / r > .55 && G / r > .8 && r > .12) { c[i] = w[0] * r; c[i + 1] = w[1] * r; c[i + 2] = w[2] * r; } else if (k && r < .05 && b / r > .35 && b / r < .75 && G / r < .6) { const s = r / .0356; c[i] = k[0] * s; c[i + 1] = k[1] * s; c[i + 2] = k[2] * s; } } return g;
}
function dye(g, id, hy) { const h = FUR[id] && FUR[id].h; if (!h) return g; const a = lC(h[0]), b = lC(h[1]), c = g.attributes.color.array, p = g.attributes.position.array; for (let i = 0; i < c.length; i += 3) { const t = THREE.MathUtils.smoothstep(p[i + 1], 1.87, 2.0) , s = c[i] / 1.0; for (let q = 0; q < 3; q++) c[i + q] = (a[q] + (b[q] - a[q]) * t) * Math.min(1.1, s); } return g; }
function detailedRider(d, bare) {
  if (OUTFIT_DATA[d.id].pro) return proRider(d);
  const D = OUTFIT_DATA[d.id], F = FOX_BASE, Q = F.joints, { S, E, W, H, K, A } = Q; if (!bodyM) { bodyM = bodyMat(false); faceM = bodyMat(true); }
  const g = new THREE.Group(), inner = new THREE.Group(); g.add(inner); inner.scale.setScalar(1.2);
  const B = {}, all = []; const bone = (n, par, x, y, z, rz = 0) => { const b = new THREE.Bone(); b.name = n; const wp = new THREE.Vector3(x, y, z); b.userData.rest = wp; b.userData.wq = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, rz)); if (par) { const iq = par.userData.wq.clone().invert(); b.position.copy(wp).sub(par.userData.rest).applyQuaternion(iq); b.quaternion.copy(iq).multiply(b.userData.wq); par.add(b); } else b.position.copy(wp); b.userData.lp = b.position.clone(); B[n] = b; all.push(b); return b; };
  bone('hips', null, 0, .82, 0); bone('spine', B.hips, 0, .95, .005); bone('chest', B.spine, 0, 1.09, .005); bone('neck', B.chest, 0, 1.36, .01); bone('head', B.neck, 0, 1.47, .0); bone('hair1', B.head, 0, Q.hy - .17, .02);
  for (const [s, k] of [['L', -1], ['R', 1]]) bone('ear' + s, B.head, k * Q.ear[0][0], Q.hy + Q.ear[0][1], Q.ear[0][2]); for (let i = 0; i < 5; i++) bone('tail' + i, i ? B['tail' + (i - 1)] : B.hips, ...Q.tail[i]);
  for (const [s, k] of [['L', -1], ['R', 1]]) { bone('ar' + s, B.chest, k * S[0], S[1], S[2], k * Q.at); bone('el' + s, B['ar' + s], k * E[0], E[1], E[2], k * Q.at); bone('ha' + s, B['el' + s], k * W[0], W[1], W[2], k * Q.at); }
  for (const [s, k] of [['L', -1], ['R', 1]]) { bone('th' + s, B.hips, k * H[0], H[1], H[2], k * Q.lt); bone('kn' + s, B['th' + s], k * K[0], K[1], K[2], k * Q.lt); bone('ft' + s, B['kn' + s], k * A[0], A[1], A[2], 0); }
  if (!plA) { plA = plastic(false); plB = plastic(true); } const PL = !D.ghost, BM = D.ghost ? ghostM : PL ? plA : bodyM, gB = D.solo ? null : skinWeights(repaint(unpack(F.body, D.hide, F.bodyL), d.id), Q, 'body', bodyArm || (bodyArm = atob(F.arm))), gF = D.solo ? null : faceMorphs(skinWeights(repaint(unpack(F.face, 0, F.faceL), d.id), Q, 'face'), Q), parts = D.solo ? [[skinWeights(unpack(D.body, 0, D.bodyL), Q, 'body', D.arm ? atob(D.arm) : 0), BM]] : [[gB, BM], [gF, D.ghost ? ghostF : PL ? plB : faceM]]; if (!D.solo && D.body) parts.push([skinWeights(unpack(D.body, 0, D.bodyL), Q, 'cloth', D.arm ? atob(D.arm) : D.ghost), BM]); if (D.head) parts.push([skinWeights(unpack(D.head, 0, D.headL), Q, 'head'), BM]); if (D.hatless && (!D.head || d.id == 'toxic')) parts.push([skinWeights(dye(unpack(F.tuft, 0, F.tuftL), d.id), Q, 'face'), BM]);
  if (gB) { furFlow(gB, Q); furFlow(gF, Q); }
  for (const [q] of parts) if (q.userData.lo) { const l = shareGeo(q, q.userData.lo); LO.set(q, l); HI.set(l, q); q.userData.lo = null; }
  const ms = parts.map(([q, m]) => new THREE.SkinnedMesh(q, m)), fur = true ? [] : Array.from({ length: FN }, (_, i) => new THREE.SkinnedMesh(gB, furMat(i))), furF = true ? [] : Array.from({ length: FN }, (_, i) => new THREE.SkinnedMesh(gF, furMat(i, true))); inner.add(...ms, ...fur, ...furF, B.hips); g.updateMatrixWorld(true); const sk = new THREE.Skeleton(all.sort((a, b) => BI(a.name) - BI(b.name))); for (const m of [...ms, ...fur, ...furF]) { m.bind(sk); m.frustumCulled = false; m.receiveShadow = true; } ms.forEach(m => m.castShadow = true); [...fur, ...furF].forEach(m => { m.receiveShadow = true; m.visible = false; noRef.push(m); }); const face = D.solo ? { morphTargetInfluences: [0, 0, 0, 0] } : ms[1]; face.morphTargetInfluences = [0, 0, 0, 0]; furF.forEach(m => { m.morphTargetInfluences = face.morphTargetInfluences; }); B.head.scale.setScalar(D.vox ? .96 : .90); for (const k of ['haL', 'haR']) B[k].scale.setScalar(D.vox ? 1.22 : 1.24); if (D.ghost) ms.forEach((m, i) => { m.castShadow = i == 2; m.renderOrder = 3; });
  const em = D.solo ? new THREE.MeshBasicMaterial({ color: lin(0x7dff9b) }) : new THREE.MeshPhysicalMaterial({ map: eyeTex(D.eyes || EYE[d.id] || (D.ghost ? 0x2fd0ff : undefined)), roughness: .3, clearcoat: 1, clearcoatRoughness: .04 }), eg = sph(D.solo ? .026 : Q.er, 28, 20), ep = eg.attributes.position, eu = eg.attributes.uv; for (let i = 0; i < ep.count; i++) { const z = ep.getZ(i), k = z < 0 ? .5 / Q.er : 0; eu.setXY(i, k ? .5 - ep.getX(i) * k : .02, k ? .5 + ep.getY(i) * k : .5); }
  const eyes = [-1, 1].map(s => { const e = new THREE.Mesh(eg, em); e.position.set(s * Q.eye[0], Q.hy + Q.eye[1], Q.eye[2]).sub(B.head.userData.rest); B.head.add(e); return e; });
  if (D.vox) { // square cartoon eyes that slide and blink
    for (const e of eyes) e.visible = false; const v = D.vox, hs = B.head.userData.rest; r_vox = [-1, 1].map(s => { const g = new THREE.Group(), q = (w, h, z, c, x = 0, y = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, .012), new THREE.MeshStandardMaterial({ color: lin(c), roughness: .25 })); m.position.set(x, y, z); return m; }; const ir = new THREE.Group(); ir.add(q(v * 2.1, v * 3.0, -.010, 0xffa51f), q(v * 1.15, v * 2.1, -.017, 0x0c1022), q(v * .72, v * .72, -.024, 0xffffff, v * .55, v * .75)); g.add(q(v * 3.3, v * 3.4, 0, 0xffffff), ir); g.position.set(s * v * 2.55, Q.hy + .020, EYEZ).sub(hs); g.rotation.y = s * -.10; g.ir = ir; B.head.add(g); return g; }); }
  if (D.vox || GOG[d.id]) { const b = new Build(), y = Q.hy + .135, vx = D.vox || 0, [gA, gB, gC] = GOG[d.id] || [0x2a2f3b, 0x1fd6c9, 0xff7a1a]; // goggles pushed up on the forehead
    if (vx) { for (const s of [-1, 1]) b.add(new THREE.BoxGeometry(vx * 3.4, vx * 2.4, vx * 1.2), 0x2a2f3b, [s * vx * 2.1, y, -.205]).glow(new THREE.BoxGeometry(vx * 2.5, vx * 1.5, vx * .3), 0x1fd6c9, [s * vx * 2.1, y, -.205 - vx * .66]).add(new THREE.BoxGeometry(vx * .7, vx * 1.3, .40), 0xff7a1a, [s * .212, y, -.01]); b.add(new THREE.BoxGeometry(.43, vx * 1.3, vx * .8), 0xff7a1a, [0, y, .195]); }
    else { for (const s of [-1, 1]) b.add(tor(.058, .016, 12, 30), gA, [s * .068, y, -.188], [-.35, s * -.22, 0], [1.08, .86, 1]).glow(sph(.054, 20, 14), gB, [s * .068, y, -.184], [-.35, s * -.22, 0], [1.08, .86, .28]); b.add(tube([[-.13, y, -.165], [-.186, y - .012, -.05], [-.178, y - .025, .07], [0, y - .04, .178], [.178, y - .025, .07], [.186, y - .012, -.05], [.13, y, -.165]], .019, 8, 40), gC); }
    const o = b.done(ACC); o.children.forEach(m => m.position.set(0, 0, 0).sub(B.head.userData.rest)); B.head.add(o); }
  accessories(d, B.head, B.neck, Q); return { g, J: B, inner, eyes, face, fur, furF, Q, ghost: D.ghost, sp: {}, blink: 2, look: new THREE.Vector2(), sac: 0 };
}

// ---------- motion ----------
// every channel is a damped spring, so limbs start late, overshoot a little and settle, the way captured motion does
function spr(o, k, target, f, z, dt) { const s = o[k] || (o[k] = { x: target, v: 0 }); const n = Math.max(1, Math.ceil(dt * f * 1.2)), h = dt / n; for (let i = 0; i < n; i++) { s.v += (f * f * (target - s.x) - 2 * z * f * s.v) * h; s.x += s.v * h; } return s.x; }
const nz = (t, s) => (Math.sin(t * 1.13 + s * 1.7) + Math.sin(t * 2.17 + s * 4.1) * .6 + Math.sin(t * 3.71 + s * 9.3) * .3) / 1.9;
const _m = new THREE.Matrix4(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _x = new THREE.Vector3(), _y = new THREE.Vector3(), _z = new THREE.Vector3(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _q3 = new THREE.Quaternion(), _e = new THREE.Euler();
// Two-bone IK in the space of the rider: up = thigh or upper arm, lo = shin or forearm
function limb(par, pq, pp, up, lo, l1, l2, target, pole, arm) {
  _a.copy(up.userData.lp).applyQuaternion(pq).add(pp); _b.copy(target).sub(_a); let d = _b.length(); _b.normalize(); d = Math.min(d, (l1 + l2) * .995); d = Math.max(d, .12);
  const ca = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), al = Math.acos(Math.max(-1, Math.min(1, ca))), ck = (l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2), kn = Math.acos(Math.max(-1, Math.min(1, ck)));
  _c.copy(pole).addScaledVector(_b, -pole.dot(_b)).normalize(); _y.copy(_b).multiplyScalar(Math.cos(al)).addScaledVector(_c, Math.sin(al)); // direction of the upper bone
  _z.copy(_c).addScaledVector(_y, -_c.dot(_y)).normalize(); if (!arm) _z.negate(); _y.negate(); _x.crossVectors(_y, _z); _m.makeBasis(_x, _y, _z); _q.setFromRotationMatrix(_m); up.quaternion.copy(_q2.copy(pq).invert()).multiply(_q);
  const bend = arm ? Math.PI - kn : kn - Math.PI; lo.quaternion.setFromAxisAngle(_a.set(1, 0, 0), bend); return _q3.copy(_q).multiply(lo.quaternion);
}
const T3 = () => new THREE.Vector3(), ft = [T3(), T3()], hd = [T3(), T3()], pol = T3(), hp = T3(), hq = new THREE.Quaternion(), cp3 = T3(), cq = new THREE.Quaternion(), wq = new THREE.Quaternion();
function animate(r, dt) {
  const t = G.t, B = r.J, s = r.sp, Q = r.Q, menu = G.s == 'menu' && !(G.pvs && r === rider), fly = G.fx.rocket > 0 || G.fx.hover > 0, dead = P.dead > 0, X = (k, v, f = 11, z = .72) => spr(s, k, v, f, z, dt);
  const side = Math.max(-1, Math.min(1, ((P.lane - 1) * LANE - P.x) / 1.4)), ln = X('ln', side, 14, .8), vy = P.air && !dead ? Math.max(-1, Math.min(1, P.vy / 11)) : 0;
  // pose targets, as a performer would hit them: hips height, crouch pitch, arm targets
  let h = .70, pitch = .36, tw = 0, st = .3, sh = 0, aL = [-.5, .02, -.22], aR = [.5, .08, -.16], yaw = -1.12, chin = 0, smile = .35, gasp = 0, brow = .1, gz = 0, back = 0, dk = 0, fz = 0; const fp = dead ? fallPose(t) : null;
  if (dead) ({ h, pitch, aL, aR, st, smile, gasp, brow, yaw } = fp);
  else if (fly) { h = .66; pitch = .55; aL = [-.56, .16, .12]; aR = [.6, .1, .1]; smile = .9; brow = .5; }
  else if (G.cin >= 0) { // chased by the megalodon: glance back, panic, then push off
    const c = G.cin, look = c > .9 && c < 3.05; h = look ? .62 : .5; pitch = look ? .35 : .7; tw = look ? -.75 : 0; yaw = -1.2; back = look ? 1 : 0; gasp = c > 1.55 && c < 3.4 ? 1 : .25; smile = 0; brow = c > 1.2 ? 1 : .2; const f = c > 1.5 ? 1 : 0;
    aL = f ? [-.44, .42 + Math.sin(t * 15) * .1, -.1] : [-.5, .05, -.2]; aR = f ? [.5, .36 + Math.sin(t * 13 + 1) * .1, .05] : [.5, .1, -.1]; }
  else if (P.duck > 0) { h = .3; pitch = 1.95; yaw = -.9; aL = [-.34, -.1, -.34]; aR = [.46, .3, .1]; chin = .1; dk = 1; smile = 0; brow = -.2; gz = .02; }
  else if (P.air && P.spin > 0) { h = .5; pitch = .6; aL = [-.24, -.52, -.24]; aR = [.42, .52, .12]; smile = 1; brow = .8; } // grabs the rail
  else if (P.air) { if (P.vy > 0) { h = .56; pitch = .3; aL = [-.5, .42, -.06]; aR = [.52, .5, 0]; smile = .7; gasp = .15; brow = .7; } else { h = .8; pitch = .22; aL = [-.56, .22, -.1]; aR = [.56, .26, -.05]; brow = .3; } }
  else if (G.view == 'riders' && menu || menu) {
    const c = t % 11, wv = c > 1 && c < 4.6 ? 1 : 0, cr = c > 6 && c < 9 ? 1 : 0; h = .815 - cr * .05; pitch = .08; yaw = -.62; st = .24; smile = .75 + wv * .25; brow = .25 + wv * .4;
    aR = wv ? [.36 + Math.sin(t * 7.5) * .05, .5, -.2] : cr ? [.2, -.33, -.13] : [.33, -.4, -.12]; aL = cr ? [-.18, -.3, -.15] : [-.36, -.38, -.1]; tw = wv ? -.1 : 0;
  }
  if (G.stum > 4.3 && !menu) { aL = [-.5, .4, -.3]; aR = [.55, .35, .25]; gasp = .7; smile = 0; brow = 1; }
  let sq = fp ? fp.sq : 0; const hk = hunt.k; { // the face follows what happens: joy for coins, fear of the shark, focus at speed
    if (G.got > (r.lg || 0) && !menu) r.joy = .7; r.lg = G.got; r.joy = Math.max(0, (r.joy || 0) - dt); const cruise = !menu && !dead && !(G.cin >= 0) && !P.air && !(P.duck > 0);
    if (cruise && G.sp > 42) { sq = .16; brow -= .35; } if (cruise && r.joy > 0) { smile = 1; sq = .26; brow = .5; } if (!menu && !dead && hk > .3) { smile = 0; gasp = .35 + .3 * Math.sin(t * 11); brow = 1; sq = 0; aL[1] += .16; aR[1] += .16; } if (P.air && P.spin > 0) { smile = 1; gasp = .45; }
    if (menu) { const c = t % 17; if (c > 9.4 && c < 11.6) { sq = .34; smile = 1; brow = .7; } else if (c > 13 && c < 14.4) { brow = 1; gasp = .3; smile = .4; } const ch = t - (G.cheer ?? -9); if (ch < 1.7) { aL = [-.40, .62 + Math.sin(t * 14) * .08, -.12]; aR = [.40, .62 + Math.sin(t * 14 + 1) * .08, -.12]; smile = 1; gasp = .6; sq = .2; h = .76 + Math.abs(Math.sin(t * 8)) * .08; } } }
  if (r.pro) { const q = (menu ? PIDLE : cruiseOf(r, dead, fly) ? PSTANCE : 0)[r.pro]; if (q && !(menu && t - (G.cheer ?? -9) < 1.7)) { const c = q(t, ln); if (c.h !== undefined) h = c.h; if (c.pitch !== undefined) pitch = c.pitch; if (c.yaw !== undefined) yaw = c.yaw; if (c.tw !== undefined) tw = c.tw; if (c.st !== undefined) st = c.st; if (c.aL) aL = c.aL; if (c.aR) aR = c.aR; if (c.smile !== undefined && !(r.joy > 0)) smile = c.smile; if (c.brow !== undefined) brow = c.brow; } }
  let AQ = null; if (r.act) { AQ = actPose(r, t, dt); if (AQ) { h = AQ.h ?? h; pitch = AQ.pitch ?? pitch; yaw = AQ.yaw ?? yaw; tw = AQ.tw ?? tw; st = AQ.st ?? st; aL = AQ.aL || aL; aR = AQ.aR || aR; smile = AQ.smile ?? smile; gasp = AQ.gasp ?? gasp; brow = AQ.brow ?? brow; sq = AQ.sq ?? sq; chin = AQ.chin ?? chin; } }
  { // fur layers: many in the menu, few in play
    const nF = 0, st2 = nF ? FN / nF : 1; r.fur.forEach((m, i) => { m.visible = false; }); if (r.fur.length) for (let i = 0; i < nF; i++) r.fur[Math.min(FN - 1, Math.floor((i + .999) * st2) - 1 < 0 ? 0 : Math.floor((i + 1) * st2) - 1)].visible = true; r.furF.forEach((m, i) => { m.visible = r.fur[i].visible && (menu || G.cin >= 0); }); }
  // weight shift: lean into the turn, chest leads, hips follow, arms trail behind
  const bal = menu ? .35 : 1, bp = (t * (menu ? .27 : .42)) % 1, br = bp < .4 ? 1 - 2 * Math.pow(1 - bp / .4, 2) : -1 + 2 * Math.pow(1 - (bp - .4) / .6, 1.6); // quicker in, slower out
  const vx = Math.max(-1, Math.min(1, dt > 0 ? (P.x - (r.px ?? P.x)) / dt / 14 : 0)); r.px = P.x; const vxs = X('vx', vx, 16, 1);
  if (r.wasAir && !P.air && !dead && s.h) { const k = Math.min(1, Math.abs(r.lvy || 0) / 11); s.h.v -= 2.1 * k; if (s.sp) s.sp.v += 3.2 * k; for (const a of ['ay0', 'ay1']) if (s[a]) s[a].v += 3.4 * k; if (s.tx1) for (let i = 0; i < 5; i++) s['tx' + i].v += 4.5 * k; if (s.eb) s.eb.v -= 5 * k; } // landing: sink, catch, recover
  r.wasAir = P.air; if (P.air) r.lvy = P.vy; const bmp = menu || P.air ? 0 : (waveH(P.x, -1, G.D, t) - waveH(P.x, 1, G.D, t)) * .35;
  const fs = dk || G.cin > 1.5 ? 1.75 : 1, hh = X('h', h + bmp * .3 + nz(t * 1.3, 1) * .012 * bal - Math.abs(ln) * .045 - P.squash * .32, 13 * fs, dk ? .85 : .62), pt = X('pt', pitch + Math.abs(ln) * .06 + ln * (menu ? 0 : .30), 9 * fs, dk ? .9 : .75), yw = X('yw', yaw + ln * .16, 9, .8), hx = X('hx', nz(t, 2) * .022 * bal + (menu ? Math.sin(t * .57) * .028 : 0), 7, .8), hz = X('hz', -ln * .105 + nz(t * .9, 3) * .015 * bal, 8, .7);
  r.g.rotation.set(0, yw, 0); r.inner.position.y = r.ghost ? .15 + Math.sin(t * 2.2) * .05 : 0;
  if (AQ) { const a = AQ.rx || 0; r.g.rotation.set(a, yw + (AQ.ry || 0), AQ.rz || 0); r.inner.position.y += AQ.y || 0; r.g.position.set(0, 1.15 - 1.15 * Math.cos(a), -1.15 * Math.sin(a) + (AQ.z || 0)); r.wasQ = 1; } else if (r.wasQ) { r.wasQ = 0; r.g.position.set(0, 0, 0); }
  hp.set(hx, hh * .86 + .015, hz + .1 * pt); _e.set(-pt * .38, X('hy', tw + ln * .1, 8) + nz(t, 4) * .03, hx * -.9 + X('hr', ln * .1, 9), 'YXZ'); hq.setFromEuler(_e); B.hips.position.copy(hp); B.hips.quaternion.copy(hq);
  const sr = X('sr', -ln * .16 + nz(t * .8, 5) * .03 * bal, 7, .6), sy = X('sy', ln * .22 + nz(t * .7, 6) * .05 * bal, 6.5, .6), sp2 = X('sp', pt, 7.5 * fs * (dk ? 1.5 : 1), dk ? .9 : .62);
  B.spine.rotation.set(-sp2 * .32, sy * .4, hx * .7 + sr * .5, 'YXZ'); B.chest.rotation.set(-sp2 * .28 - br * .022, sy * .6, hx * .5 + sr * .5, 'YXZ'); B.chest.scale.set(1 + br * .010, 1 + br * .004, 1 + br * .018);
  // feet stay planted on the deck
  const lift = 0, fd = Math.max(-.6, Math.min(.6, (menu ? -.62 : -1.12) - yw)), fc = Math.cos(fd), fsn = Math.sin(fd), S0 = X('st', st * .98, 10), flo = [[-S0, .06, -.02, .3], [S0, .045, .015, -.22]];
  for (let i = 0; i < 2; i++) { const L = 'LR'[i], [fx, , fz, fy] = flo[i]; ft[i].set(fx * fc + fz * fsn, Q.A[1] + lift + (dead ? .12 * fp.kick * Math.sin(t * 13 + i * 2) + .1 : 0), fz * fc - fx * fsn); pol.set(i ? .42 : -.42, .1, -1).normalize(); const w = limb(B.hips, hq, hp, B['th' + L], B['kn' + L], .355, .35, ft[i], pol, false); _q2.copy(w).invert(); _e.set(dead ? .5 : 0, fy + fd, 0); wq.setFromEuler(_e); B['ft' + L].quaternion.copy(_q2).multiply(wq); }
  // chest frame for the arms
  cq.copy(hq).multiply(B.spine.quaternion); cp3.copy(B.spine.userData.lp).applyQuaternion(hq).add(hp); _a.copy(B.chest.userData.lp).applyQuaternion(cq); cp3.add(_a); cq.multiply(B.chest.quaternion);
  for (let i = 0; i < 2; i++) {
    const L = 'LR'[i], k = i ? 1 : -1, a = i ? aR : aL, f = i ? 7.6 : 8.4, lag = -ln * .34 * bal; const px = spr(s, 'ax' + i, a[0] + nz(t * 1.1, 7 + i) * .03 * bal, f, .5, dt), py = spr(s, 'ay' + i, a[1] + nz(t * 1.25, 9 + i) * .045 * bal + k * lag - vy * .1, f, .48, dt), pz = spr(s, 'az' + i, a[2] + nz(t * .9, 11 + i) * .03 * bal, f, .5, dt);
    hd[i].set(px * .92, py * .9 + hp.y + .5 - .28 * pt, pz - .42 * pt); pol.set(k * .5, -.75, .5).normalize(); const w = limb(B.chest, cq, cp3, B['ar' + L], B['el' + L], .25, .215, hd[i], pol, true); const vv = s['ay' + i].v; B['ha' + L].rotation.set(X('hw' + i, -.12 - vv * .06 + (menu && i && G.t % 11 > 1 && G.t % 11 < 4.6 ? .1 : 0), 13, .45), i && menu && t % 11 > 1 && t % 11 < 4.6 ? X('hs', 1.35, 9) : X('hs' + i, k * .35, 9), X('hv' + i, -k * .1 + nz(t * 1.6, 13 + i) * .1, 10, .5));
  }
  // head: steady eyes on the horizon or on the camera
  wq.copy(cq).invert(); let ty = -yw, tx = -.04 - chin * .2; if (menu) { _a.copy(camera.position); hero.worldToLocal(_a); ty = Math.atan2(-_a.x, -_a.z) - yw; tx = .02 + Math.sin(t * .6) * .03; const gl = t % 11 > 6.3 && t % 11 < 8.6 ? .6 : 0; ty += X('gl', gl, 5, .9); } else ty += -ln * .3; ty = Math.atan2(Math.sin(ty), Math.cos(ty)); if (dead) { ty = fp.ty; tx = fp.tx; fz = fp.tz; } if (back) ty = -1.35;
  _e.set(X('tx', tx + nz(t * .7, 15) * .02, 8, .75), X('ty', Math.max(-1.25, Math.min(1.25, ty)) + nz(t * .6, 16) * .03, dead ? 22 : 8, .7), X('tz', fz + ln * -.1 + (menu ? Math.sin(t * .5) * .06 : 0), 7, .6), 'YXZ'); _q.setFromEuler(_e); _q2.copy(wq).multiply(_q); B.neck.quaternion.identity().slerp(_q2, .42); B.head.quaternion.copy(_q3.copy(B.neck.quaternion).invert().multiply(_q2));
  // tail and ears follow late, each joint a little slower than the one before
  const wind = menu ? .05 : Math.min(.55, G.sp * .013), down = P.duck > 0 ? .55 : 0, scared = G.cin > 1.2 || dead ? 1 : 0;
  const sw = menu ? 0 : Math.min(1, G.sp / 55), aw = Math.atan2(Math.sin(-yw), Math.cos(-yw)) * .11 * sw; // the brush streams behind at speed, whips in turns, floats in the air
  for (let i = 0; i < 5; i++) { const f = 7.8 - i * 1.0, ph = t * (menu ? 1.55 : 3.2 + sw * 4) - i * .85, amp = menu ? .13 : .10 - sw * .045, sway = Math.sin(ph) * amp * (.6 + i * .16), rx = X('tx' + i, (i ? .015 : -.05) - vy * (.24 - i * .02) + down * (i ? .06 : .55) - sw * (i ? .045 : .20) + scared * .12 + Math.sin(ph * 1.31 + 1) * amp * .35, f, .36), ry = X('ty' + i, aw + vxs * (.30 + i * .05) + ln * .10 + sway * 1.15, f, .33), rz = X('tz' + i, sway * .4 + vxs * .12, f, .36); B['tail' + i].rotation.set(rx, ry, rz); }
  furW.value.set(Math.sin(-yw), .12 - vy * .8, Math.cos(yw)).multiplyScalar(menu ? .16 : .15 + sw * .85); furW.value.x += vxs * -.4;
  const flt = sw * .045 * Math.sin(t * 34) * (.5 + .5 * nz(t * 2, 3)), eb = X('eb', (P.duck > 0 ? 1.15 : 0) + scared * .8 + wind * .7 - vy * .3, 11, .4), tw1 = Math.sin(t * .9) > .93 ? Math.sin(t * 22) * .16 : 0; B.earL.rotation.set(eb + tw1 + flt, nz(t * 1.3, 17) * .06, X('eL', .02 + ln * .16 + eb * .22, 9, .35)); B.earR.rotation.set(eb - flt * .8, nz(t * 1.1, 18) * .06, X('eR', -.02 + ln * .16 - eb * .22, 9, .35));
  B.hair1.rotation.set(-X('h1', wind * .5 - vy * .3 + nz(t * 3, 17) * .08, 7, .32), 0, X('h3', ln * .4 + nz(t * 2.9, 19) * .06, 6, .3));
  // face
  r.blink -= dt; if (r.blink < -.16) r.blink = rnd(1.6, 4.6); const bl = r.blink < 0 ? Math.sin(Math.min(1, -r.blink / .16) * Math.PI) : 0, I = r.face.morphTargetInfluences; I[0] = Math.max(bl, X('sq', sq, 10, .9)); I[1] = X('sm', smile, 8, .9); I[2] = X('gs', gasp, 13, .8); I[3] = X('bw', brow + nz(t * .5, 20) * .08, 9, .8);
  if (r_vox) r_vox.forEach(g => { g.scale.y = Math.max(.08, 1 - I[0]); g.ir.position.set(-r.look.x * .12, r.look.y * .12, 0); });
  r.sac -= dt; if (r.sac < 0) { r.sac = rnd(.5, 2.2); r.look.set(rnd(-.09, .09), rnd(-.05, .05)); } r.eyes.forEach((e, i) => { e.rotation.set(X('ex', r.look.y, 40, 1), X('ey', r.look.x + (menu ? 0 : -ln * .3), 40, 1), 0); });
  if (r.pro) proTick(r, dt, r === rider);
}
