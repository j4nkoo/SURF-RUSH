// Surfers made from finished 3D models: one mesh with its own painted skin, on the same skeleton and moves as everyone else
const H3D = {}, HERO3 = { kai: { eye: [.197, 1.6695, .080, .083], lid: [.110, .036, .013], line: [.012, .007, .005] }, reef: 0, rio: 0, ruby: 0, ziggy: 0, rex: 0 }; // 0: the file brings its own eyes
const h3Tex = (n, s) => new Promise(ok => { const t = new THREE.TextureLoader().load(n, () => ok(t), undefined, () => ok(t)); t.flipY = false; if (s) t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; }), h3T = {};
const h3Load = id => riderWait['h3' + id] || (riderWait['h3' + id] = Promise.all([once('h-' + id + '.js'), h3Tex('h-' + id + '-a.webp', 1), h3Tex('h-' + id + '-n.webp'), h3Tex('h-' + id + '-m.webp')]).then(a => { h3T[id] = a.slice(1); OUTFIT_DATA[id] = H3D[id]; HERO3[id] = HERO3[id] || H3D[id].fx; }).catch(e => { delete riderWait['h3' + id]; throw e; }));
function h3Mat(id) {
  const [a, n, m] = h3T[id], c = HERO3[id], M = new THREE.MeshStandardMaterial({ map: a, normalMap: n, roughnessMap: m, roughness: 1, metalness: 0, envMapIntensity: .7, skinning: true }), U = { uBk: { value: 0 } }, f = v => `vec3(${v.map(x => x.toFixed(4)).join()})`, e = c.eye.map(x => x.toFixed(4)); M.userData.U = U; M.shadowSide = THREE.FrontSide;
  M.onBeforeCompile = s => { s.uniforms.uBk = U.uBk; s.vertexShader = 'varying vec3 vRp;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvRp = position;'); s.fragmentShader = 'varying vec3 vRp; uniform float uBk; float lidK;\n' + s.fragmentShader
    .replace('#include <map_fragment>', `#include <map_fragment>
      lidK=0.; if(uBk>.02&&vRp.z<-.1){ vec2 e=vec2((abs(vRp.x)-${e[0]})/${e[2]},(vRp.y-${e[1]})/${e[3]}); float r=dot(e,e); if(r<1.12){ float yl=mix(1.05,-.62+.30*e.x*e.x,uBk); lidK=smoothstep(yl-.03,yl+.03,e.y)*smoothstep(1.12,1.02,r); diffuseColor.rgb=mix(diffuseColor.rgb,mix(${f(c.lid)},${f(c.line)},smoothstep(.16,.06,e.y-yl)),lidK); } }`)
    .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.85,lidK);'); };
  M.customProgramCacheKey = () => 'h3' + id; return M;
}
{ const old = detailedRider; detailedRider = function (d, bare) {
  if (!(d.id in HERO3)) return old(d, bare);
  const D = OUTFIT_DATA[d.id], Q = D.Q, { S, E, W, H, K, A } = Q, g = new THREE.Group(), inner = new THREE.Group(), B = {}, all = [], NM = [...BN, 'jaw']; g.add(inner); inner.scale.setScalar(1.2);
  const dq = (a, b, k) => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), new THREE.Vector3(k * (b[0] - a[0]), b[1] - a[1], b[2] - a[2]).normalize());
  const da = !Q.ap ? dq : (a, b, k) => { const y = new THREE.Vector3(k * (a[0] - b[0]), a[1] - b[1], a[2] - b[2]).normalize(), z = new THREE.Vector3(k * Q.ap[0], Q.ap[1], Q.ap[2]), x = z.addScaledVector(y, -z.dot(y)).normalize().clone(); x.crossVectors(y, z); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); }; // the side the elbow points to
  const bone = (n, par, x, y, z, qr) => { const b = new THREE.Bone(), wp = new THREE.Vector3(x, y, z); b.name = n; b.userData.rest = wp; b.userData.wq = qr || new THREE.Quaternion(); if (par) { const iq = par.userData.wq.clone().invert(); b.position.copy(wp).sub(par.userData.rest).applyQuaternion(iq); b.quaternion.copy(iq).multiply(b.userData.wq); par.add(b); } else b.position.copy(wp); b.userData.lp = b.position.clone(); B[n] = b; all.push(b); return b; };
  bone('hips', null, 0, Q.sk.hips, 0); bone('spine', B.hips, 0, Q.sk.spine, .005); bone('chest', B.spine, 0, Q.sk.chest, .005); bone('neck', B.chest, 0, Q.sk.neck, .01); bone('head', B.neck, 0, Q.sk.head, 0); bone('hair1', B.head, ...(Q.hair || [0, Q.hy, 0])); bone('jaw', B.head, 0, Q.jaw[0], Q.jaw[1]);
  for (const [s, k] of [['L', -1], ['R', 1]]) bone('ear' + s, B.head, k * Q.ear[0][0], Q.hy + Q.ear[0][1], Q.ear[0][2]); for (let i = 0; i < 5; i++) bone('tail' + i, i ? B['tail' + (i - 1)] : B.hips, ...Q.tail[i]);
  for (const [s, k] of [['L', -1], ['R', 1]]) { bone('ar' + s, B.chest, k * S[0], S[1], S[2], da(S, E, k)); bone('el' + s, B['ar' + s], k * E[0], E[1], E[2], da(E, W, k)); bone('ha' + s, B['el' + s], k * W[0], W[1], W[2], da(E, W, k)); bone('th' + s, B.hips, k * H[0], H[1], H[2], dq(H, K, k)); bone('kn' + s, B['th' + s], k * K[0], K[1], K[2], dq(K, A, k)); bone('ft' + s, B['kn' + s], k * A[0], A[1], A[2], new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -k * .25, 0))); }
  const by = (s, T) => { const a = atob(s), u = new Uint8Array(a.length); for (let i = 0; i < a.length; i++) u[i] = a.charCodeAt(i); return new T(u.buffer); }, q = D.geo || (D.geo = (() => { const q = new THREE.BufferGeometry(), at = (n, a, k, z) => q.setAttribute(n, new THREE.BufferAttribute(a, k, z)); at('position', Float32Array.from(by(D.p, Int16Array), x => x * D.s), 3); at('normal', by(D.m, Int8Array), 3, true); at('uv', by(D.u, Uint16Array), 2, true); at('skinIndex', by(D.si, Uint8Array), 4); at('skinWeight', Float32Array.from(by(D.sw, Uint8Array), x => x / 255), 4); q.setIndex(new THREE.BufferAttribute(by(D.i, Uint16Array), 1)); const l = shareGeo(q, by(D.l, Uint16Array)); LO.set(q, l); HI.set(l, q); D.p = D.m = D.u = D.si = D.sw = D.i = D.l = 0; return q; })());
  const mat = D.mat || (D.mat = h3Mat(d.id)), m = new THREE.SkinnedMesh(q, mat); inner.add(m, B.hips); g.updateMatrixWorld(true); m.bind(new THREE.Skeleton(all.sort((a, b) => NM.indexOf(a.name) - NM.indexOf(b.name)))); m.frustumCulled = false; m.castShadow = m.receiveShadow = true;
  const face = { morphTargetInfluences: [0, 0, 0, 0] }, eyes = [-1, 1].map(s => { const o = new THREE.Object3D(); o.position.set(s * Q.eye[0], Q.hy + Q.eye[1], Q.eye[2]).sub(B.head.userData.rest); B.head.add(o); return o; });
  return { g, J: B, inner, eyes, face, fur: [], furF: [], Q, ghost: 0, v3: 1, v4: 1, bk: mat.userData.U.uBk, ms: [m], sp: {}, blink: 2, look: new THREE.Vector2(), sac: 0 };
}; }
// short legs, long arms, a big head: the same dance, measured for this body
const h3Leg = Q => (Q.lu + Q.ll) / .705;
function h3Feet(Q, F, hx, hz, py) { const k = Math.max(.6, h3Leg(Q)), c = Math.cos(py), s = Math.sin(py), mn = Q.A[0] * 1.02; F.forEach((f, i) => { const d = i ? 1 : -1; f[1] *= k; f[2] *= k; const l = ((f[0] - hx) * c - (f[1] - hz) * s) * d; if (l < mn) { f[0] += (mn - l) * c * d; f[1] -= (mn - l) * s * d; } }); }
const _h3a = new THREE.Vector3();
const h3H = (Q, v) => { const d = Math.max(0, (.735 - v) * h3Hip(Q)); return Q.H[1] + .003 - d * (.25 + .75 * Math.min(1, d / .13)); }; // standing is standing: a short leg folds too soon
const h3Hip = Q => (Q.H[1] - Q.A[1] + .004) / .637;
function h3Reach(Q, h, k, ax, q) { const o = k * ax - .188, s = (Q.au + Q.al) / .465, w = s + .75 * THREE.MathUtils.smoothstep(k * ax, .27, .40), x = k * (Q.S[0] + o * w) - ax * s; h.multiplyScalar(s).add(_h3a.set(x, 0, 0).applyQuaternion(q)); } // wider shoulders and longer arms
const _h3b = new THREE.Vector3();
function h3Hand(Q, h, cq, cp3) { // hands go round the head and the cap, not through them
  const c = _h3a.set(0, Q.hy - Q.sk.chest, -.02).applyQuaternion(cq).add(cp3), v = _h3b.copy(h).sub(c), d = v.length(), R = Q.hr + .10; if (d < R) h.addScaledVector(v.normalize(), R - d);
}
