// The Megalodon: one sculpted, skinned predator that hunts the run. The body is pulled through the water behind its head,
// so it bends, dives and leaps like something heavy and alive. What you see is what you hit: the hit test runs along its spine.
const MG = { on: false, k: 0, S: 1.55, rage: 0, N: null, jaw: .1, js: 0, pec: 0, bend: 0, vis: false, fr: 0 };
const mgZ = [2.3, 1.1, .1, -.9, -1.8, -2.6, -3.3, -4.0], mgR = [1.12, 1.32, 1.30, 1.12, .82, .52, .30, .20], MGN = mgZ.length;
const mgSC = [[[-.10, 1.12, .55], [-.95, .72, 1.45], .050], [[.12, 1.16, .70], [-.80, .60, 1.95], .042], [[.55, .90, 3.35], [1.10, .15, 2.75], .050], [[.36, .88, 3.62], [1.02, .32, 2.85], .034], [[-.35, .70, 4.15], [-.86, .14, 3.70], .042], [[-1.16, .52, -.5], [-.62, .98, -1.6], .050], [[1.24, .48, .2], [.80, .88, -1.2], .052], [[1.30, .18, .3], [1.02, .62, -1.2], .036], [[.25, .62, 4.45], [.70, .20, 4.0], .032]];
const mgU = () => ({ uJ: { value: 0 }, uPc: { value: new THREE.Vector2() }, uGl: { value: 0 }, uWt: { value: 1 } });

// ---------- skin ----------
function mgMat(skin, U) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .42, metalness: .04, envMapIntensity: .50, skinning: skin }), sw = { value: 0 }; m.userData.U = sw; m.userData.K = { value: 1 }; const v3 = a => `vec3(${a.map(x => x.toFixed(3))})`;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, { uSw: sw });
    s.vertexShader = `attribute vec4 kk; varying vec3 vKp; varying vec4 vKk; uniform float uJ,uGl,uSw; uniform vec2 uPc;
      void mgT(inout vec3 p, float n){ // the jaw and the breast fins turn about their roots; n is 0 for a direction
        float a=kk.y*uJ, c=cos(a), s=sin(a); vec3 o=vec3(0.,-.30,2.35)*n; p-=o; p.yz=vec2(p.y*c+p.z*s,-p.y*s+p.z*c); p+=o;
        float g=position.x<0.?-1.:1., b=kk.z*(uPc.x+uPc.y*g)*g; c=cos(b); s=sin(b); o=vec3(1.08*g,-.56,0.)*n; p-=o; p.xy=vec2(p.x*c-p.y*s,p.x*s+p.y*c); p+=o; }\n` + s.vertexShader
        .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nmgT(objectNormal,0.);')
        .replace('#include <begin_vertex>', `vec3 transformed=position; vKp=position; vKk=kk; transformed+=normal*step(kk.x,.4)*kk.w*uGl*.07; mgT(transformed,1.);${skin ? '' : '{ float q=clamp((2.2-position.z)/10.,0.,1.); transformed.x+=sin(uSw-q*3.6)*q*q*.85; }'}`);
    const seg = mgSC.map(([a, b, r]) => `e=mgS(p,${v3(a)},${v3(b)})/${r.toFixed(3)}; sc=max(sc,smoothstep(1.,.35,e)); ri=max(ri,smoothstep(1.9,1.15,e)*smoothstep(.8,1.15,e));`).join('\n');
    s.fragmentShader = 'varying vec3 vKp; varying vec4 vKk; uniform float uWt;\n' + KN + `\nfloat kH,kS,kF; float mgS(vec3 p,vec3 a,vec3 b){ vec3 q=p-a,d=b-a; float h=clamp(dot(q,d)/dot(d,d),0.,1.); return length(q-h*d)/(1.2-abs(h-.5)*1.5); }\n` + s.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
        { vec3 p=vKp; kF=smoothstep(.35,.6,vKk.x); float n1=kn(p*vec3(1.7,1.7,1.1)), n2=kn(p*vec3(5.5,5.5,3.2)+3.), n3=kn(p*vec3(21.,21.,13.)), sc=0., ri=0., e; ${skin ? seg : ''}
          float pale=smoothstep(.16,.42,dot(diffuseColor.rgb,vec3(.333))), sk=1.-kF; sc*=sk; ri*=sk; kS=sc;
          vec3 c=diffuseColor.rgb*(.62+.40*n1+.34*n2)*(.90+.20*n3); c*=mix(vec3(1.45,1.55,1.62),vec3(1.12),pale); c=mix(c,c*vec3(.62,.70,.80),smoothstep(.52,.70,n1)*(1.-pale)*.8); c=mix(c,vec3(.16,.21,.25),smoothstep(.72,.86,n2)*(1.-pale)*.10); c=mix(c,c*vec3(.70,.66,.58),smoothstep(.45,.75,n1*.5+n2*.5)*pale*.75);
          c=mix(c,mix(c,vec3(.20,.23,.25),.6),ri*.55); c=mix(c,vec3(.19,.105,.11),sc*.75); diffuseColor.rgb=mix(c,diffuseColor.rgb,kF); kH=mix(n2*.45+n3*.35-sc*.8+ri*.25,n3*.25,kF); }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(clamp(.46+(kH-.4)*.34-uWt*.08,.24,1.),.34,kF);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { vec3 dx=dFdx(vViewPosition), dy=dFdy(vViewPosition), kra1=cross(dy,normal), kra2=cross(normal,dx); float det=dot(dx,kra1), k=${skin ? '.040' : '.010'}*smoothstep(60.,14.,vViewPosition.z)+.004; vec3 g=sign(det)*(dFdx(kH)*kra1+dFdy(kH)*kra2); normal=normalize(abs(det)*normal-g*k); }`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{ float f=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.5); totalEmissiveRadiance+=vec3(.05,.13,.19)*f*(1.-kF)+diffuseColor.rgb*vec3(1.,.93,.80)*.16*kF*smoothstep(.25,.6,diffuseColor.g); }');
    krFog(s);
  };
  m.extensions = { derivatives: true }; m.customProgramCacheKey = () => 'mg' + (skin ? 1 : 0); return m;
}
let mgGeoC = null;
function mgGeo() { // shared by the big one and the small sharks
  if (mgGeoC) return mgGeoC; const D = MG_DATA, p = krBuf(D.p, Int16Array), c = krBuf(D.c, Uint8Array), n = p.length / 3, P = new Float32Array(n * 3), C = new Float32Array(n * 3), I = new Uint16Array(n * 4), W = new Float32Array(n * 4);
  for (let i = 0; i < n * 3; i++) { P[i] = p[i] * D.s; C[i] = Math.pow(c[i] / 255, 2.2); }
  for (let i = 0; i < n; i++) { const z = P[i * 3 + 2]; let b = 0; while (b < MGN - 2 && z < mgZ[b + 1]) b++; const f = Math.max(0, Math.min(1, (mgZ[b] - z) / (mgZ[b] - mgZ[b + 1]))), s = f * f * (3 - 2 * f); I[i * 4] = b; I[i * 4 + 1] = b + 1; W[i * 4] = 1 - s; W[i * 4 + 1] = s; }
  const A = { position: new THREE.BufferAttribute(P, 3), normal: new THREE.BufferAttribute(Float32Array.from(krBuf(D.n, Int8Array), x => x / 127), 3), color: new THREE.BufferAttribute(C, 3), kk: new THREE.BufferAttribute(krBuf(D.k, Uint8Array), 4, true), skinIndex: new THREE.BufferAttribute(I, 4), skinWeight: new THREE.BufferAttribute(W, 4) };
  mgGeoC = [D.i, D.l].map(ix => { const g = new THREE.BufferGeometry(); for (const k in A) g.setAttribute(k, A[k]); g.setIndex(new THREE.BufferAttribute(krBuf(ix, Uint16Array), 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 7); g.boundingBox = new THREE.Box3(new THREE.Vector3(-3.5, -2.3, -5.4), new THREE.Vector3(3.5, 3, 5)); return g; }); MG_DATA = null; return mgGeoC;
}
const mgEyeM = () => { const m = new THREE.MeshStandardMaterial({ color: 0x030303, roughness: .05, metalness: .1, envMapIntensity: 1.3 }); m.onBeforeCompile = s => { s.uniforms.uE = MG.uE; s.vertexShader = 'varying vec3 vE;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvE=normalize(position);'); s.fragmentShader = 'varying vec3 vE; uniform float uE;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{ float d=length(vec2(vE.y,vE.z-.25)), i=smoothstep(.66,.56,d)*smoothstep(.30,.42,d), a=atan(vE.y,vE.z-.25); totalEmissiveRadiance+=mix(vec3(.30,.16,.03),vec3(1.,.10,.02),uE)*i*(.55+.45*sin(a*19.)*sin(a*7.))*(.015+uE*uE*.45); }'); krFog(s); }; return m; };
MG.uE = { value: 0 };

// the small ones that swim among the obstacles and the hunter behind you: the same animal, younger
MODELS.sharkM = null;
MODELS.shark = () => { const g = mgGeo()[1]; if (!MODELS.sharkM) { const U = mgU(); U.uJ.value = .30; U.uPc.value.x = -.1; MODELS.sharkM = mgMat(false, U); MG.sm = mgEyeM(); MG.sg = new THREE.SphereGeometry(.118, 12, 8); } const o = new THREE.Group(), q = new THREE.Group(), m = new THREE.Mesh(g, MODELS.sharkM); m.castShadow = m.receiveShadow = true; q.add(m); for (const s of [-1, 1]) { const e = new THREE.Mesh(MG.sg, MG.sm); e.position.set(s * .925, .215, 3.72); e.scale.x = s; q.add(e); } q.scale.setScalar(.39); q.position.set(0, .18, -.42); o.add(q); return o; };

// ---------- the big one ----------
function mgMake() {
  if (MG.g) return; const G2 = mgGeo(), g = MG.g = new THREE.Group(), U = MG.U = mgU(), M = MG.mat = mgMat(true, U), bones = [], inv = [];
  for (const z of mgZ) { const b = new THREE.Bone(); b.matrixAutoUpdate = false; g.add(b); bones.push(b); inv.push(new THREE.Matrix4().makeTranslation(0, 0, -z)); }
  const m = MG.m = new THREE.SkinnedMesh(G2[0], M); m.frustumCulled = false; m.castShadow = true; m.receiveShadow = true; m.bind(new THREE.Skeleton(bones, inv), new THREE.Matrix4()); g.add(m); MG.bones = bones;
  const em = mgEyeM(); for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(.118, 22, 16), em); e.position.set(s * .925, .215, 3.72 - mgZ[0]); e.scale.x = s; bones[0].add(e); }
  MG.P = Array.from({ length: MGN + 1 }, () => new THREE.Vector3()); MG.Q = mgZ.map(() => new THREE.Vector3()); MG.V = mgZ.map(() => new THREE.Vector3(0, 1, 0)); // P: the pulled spine, Q: with the swimming wave, last P is the nose
  MG.shadow = krDecal(10, 12, 8); MG.ring = krRing(2); MG.strips = [0, 1, 2, 3].map(() => { const q = krDecal(6, 26, 0); q.material.polygonOffsetFactor = q.material.polygonOffsetUnits = -1; return q; }); MG.shock = [krRing(3), krRing(3)]; g.visible = false; scene.add(g); warm([g]); MG.ready = true;
}
const mga = new THREE.Vector3(), mgb = new THREE.Vector3(), mgc = new THREE.Vector3(), mgd = new THREE.Vector3(), mgup = new THREE.Vector3(0, 1, 0);
function mgPlace(x, y, z, dx, dy, dz) { mga.set(dx, dy, dz).normalize(); const S = MG.S; MG.P[0].set(x, y, z); for (let i = 1; i < MGN; i++) MG.P[i].copy(MG.P[i - 1]).addScaledVector(mga, -(mgZ[i - 1] - mgZ[i]) * S); MG.hx = x; MG.hy = y; MG.hz = z; for (const u of MG.V) { u.copy(mgup); if (Math.abs(mga.y) > .9) u.set(0, 0, -1); u.addScaledVector(mga, -u.dot(mga)).normalize(); } }
// o: roll, yaw and pitch added to the head, drag (how much the water pulls the body back), swim strength, jaw, fins
function mgSwim(x, y, z, dt, ds, o = {}) {
  const S = MG.S, A = MG.P, Q = MG.Q, N = MGN; MG.ph = (MG.ph || 0) + dt * (o.w || 6); const sw = o.sw ?? .5;
  const v = Math.hypot(x - A[0].x, y - A[0].y, z - A[0].z); A[0].set(x, y, z); for (let i = 1; i < N; i++) { const p = A[i], q = A[i - 1]; p.z += ds * (o.drag ?? 1); const l = (mgZ[i - 1] - mgZ[i]) * S; mga.subVectors(p, q); if (i > 1) { mgb.subVectors(q, A[i - 2]).normalize(); const d = mga.length() || 1e-6; mga.divideScalar(d); const c = mga.dot(mgb), lim = .80; if (c < lim) { mgc.copy(mga).addScaledVector(mgb, -c); const s = mgc.length() || 1e-6; mga.copy(mgb).multiplyScalar(lim).addScaledVector(mgc, Math.sqrt(1 - lim * lim) / s); } } else mga.normalize(); p.copy(q).addScaledVector(mga, l); }
  // the wave that runs down the body, stronger towards the tail
  for (let i = 0; i < N; i++) { const u = i / (N - 1), p = A[Math.max(0, i - 1)], n = A[Math.min(N - 1, i + 1)]; mga.subVectors(p, n).normalize(); mgb.crossVectors(mgup, mga); if (mgb.lengthSq() < .02) mgb.set(1, 0, 0); mgb.normalize(); Q[i].copy(A[i]).addScaledVector(mgb, Math.sin(MG.ph - u * 3.4) * (.05 + .95 * u * u) * S * .55 * sw); }
  MG.roll = MG.roll || 0; MG.roll += ((o.roll || 0) - MG.roll) * Math.min(1, dt * 9); MG.yw = (MG.yw || 0) + ((o.yaw || 0) - (MG.yw || 0)) * Math.min(1, dt * 12); MG.pt = (MG.pt || 0) + ((o.pitch || 0) - (MG.pt || 0)) * Math.min(1, dt * 12);
  for (let i = 0; i < N; i++) {
    const p = Q[Math.max(0, i - 1)], n = Q[Math.min(N - 1, i + 1)], hw = i == 0 ? 1 : i == 1 ? .45 : 0; mga.subVectors(p, n).normalize(); const V = MG.V[i]; mgd.copy(mgup).addScaledVector(mga, -mga.y); const hl = mgd.length(); if (hl > .25) V.lerp(mgd.divideScalar(hl), Math.min(1, dt * 7 * (hl - .25))); if (i) V.lerp(MG.V[i - 1], .30); V.addScaledVector(mga, -V.dot(mga)); if (V.lengthSq() < 1e-4) V.set(0, 0, 1); V.normalize(); mgb.crossVectors(V, mga).normalize(); mgc.copy(V);
    if (hw) { const a = MG.yw * hw, b = MG.pt * hw; mga.applyAxisAngle(mgc, a); mgb.applyAxisAngle(mgc, a); mga.applyAxisAngle(mgb, -b); mgc.applyAxisAngle(mgb, -b); }
    const r = MG.roll * (1 - .35 * i / N) + (o.sp || 0); if (r) { mgb.applyAxisAngle(mga, r); mgc.applyAxisAngle(mga, r); }
    const e = MG.bones[i].matrix.elements, q = Q[i]; e[0] = mgb.x * S; e[1] = mgb.y * S; e[2] = mgb.z * S; e[4] = mgc.x * S; e[5] = mgc.y * S; e[6] = mgc.z * S; e[8] = mga.x * S; e[9] = mga.y * S; e[10] = mga.z * S; e[12] = q.x; e[13] = q.y; e[14] = q.z; MG.bones[i].matrixWorldNeedsUpdate = true;
    if (i == 0) { A[N].copy(q).addScaledVector(mga, 2.35 * S); MG.f = MG.f || new THREE.Vector3(); MG.f.copy(mga); MG.u = MG.u || new THREE.Vector3(); MG.u.copy(mgc); }
  }
  // jaw and fins move like springs
  const jt = o.jaw ?? .1; { const n = Math.max(1, Math.ceil(dt / .012)), h = dt / n, w = o.jf || 16; for (let i = 0; i < n; i++) { MG.js += ((jt - MG.jaw) * w * w - 1.5 * w * MG.js) * h; MG.jaw += MG.js * h; } if (MG.jaw < .02) { MG.jaw = .02; MG.js = Math.abs(MG.js) * .25; } if (MG.jaw > 1.12) { MG.jaw = 1.12; MG.js = 0; } }
  MG.U.uJ.value = .5934 - .075 - MG.jaw; // sculpted open by 34 degrees; shut leaves the teeth just apart
  MG.pec += ((o.pec ?? 0) - MG.pec) * Math.min(1, dt * 6); MG.U.uPc.value.set(MG.pec + Math.sin(MG.ph * .5) * .07, Math.sin(MG.ph * .37) * .05 + MG.roll * .15); MG.U.uGl.value = .5 + .5 * Math.sin(G.t * 3.1) + MG.jaw * .6; MG.uE.value += (MG.rage * .8 + (MG.jaw > .5 ? .35 : 0) - MG.uE.value) * Math.min(1, dt * 4);
  let up = false; for (const q of A) if (q.y > -4.4) up = true; MG.g.visible = MG.vis = up; const far = TI < 2 || z < -42; if (MG.far !== far) { MG.far = far; MG.m.geometry = mgGeo()[far ? 1 : 0]; }
  mgWater(dt, ds, v / Math.max(.001, dt));
}
// ---------- it moves the sea ----------
function mgWater(dt, ds, sp) {
  const S = MG.S, A = MG.P; if (!MG.vis) { MG.ring.visible = false; MG.was = null; return; } MG.was = MG.was || []; const T = TI < 2 ? .5 : 1;
  for (let i = 0; i < MGN + 1; i++) { const p = A[i], k = i == MGN ? 0 : i, r = mgR[k] * S * (i == MGN ? .5 : 1), w = waveH(p.x, p.z, G.D, G.t), on = Math.abs(p.y - w) < r * .95, o = MG.was[i]; // where the skin cuts the surface
    if (on && Math.random() < dt * 11 * T * (.4 + r * .4)) { const s = Math.random() < .5 ? -1 : 1; puff(p.x + s * r * .8, w + .1, p.z + rnd(-.8, .8), s * rnd(.6, 2.6), rnd(1, 3.4), rnd(0, 2), 0xffffff, rnd(.3, .75), .65); }
    if (o !== undefined && !on && p.y > w + r && Math.random() < dt * 9 * T) puff(p.x + rnd(-1, 1) * r * .7, p.y - r * .8, p.z + rnd(-1, 1), rnd(-.4, .4), -.5, 0, Math.random() < .5 ? 0xdff6ff : 0xffffff, rnd(.10, .30), 1, 12, 0); // water running off the belly
    MG.was[i] = p.y > w ? 1 : 0; }
  const c = A[2], w = waveH(c.x, c.z, G.D, G.t), k = 1 - Math.min(1, Math.max(0, Math.abs(c.y - w) - S * .6) / (S * 1.3)); MG.ring.material.uniforms.uB.value.w = .46; krLay(MG.ring, c.x, c.z + S * 3.1, S * 5.2, S * 6.2, k * .8, .10);
}
const mgSplash = (x, z, p, big) => { for (let i = 0; i < 5; i++) splash(x + rnd(-2, 2) * MG.S * .7, z + rnd(-2, 2) * MG.S * .7, p, 2.4); ringWave(x, z, big ? 1.5 : .8); const s = MG.shock.find(q => !(q.userData.t > 0)) || MG.shock[0]; s.userData = { t: .001, x, d: G.D - z, r: big ? 17 : 11 }; };
function mgShock(dt) { for (const s of MG.shock) if (s.userData.t > 0) { const u = s.userData; u.t += dt; const k = u.t / .9; if (k > 1) { u.t = 0; s.visible = false; } else { const w = u.r * (.15 + .85 * (1 - Math.pow(1 - k, 2.4))) * 2; krLay(s, u.x, G.D - u.d + w / 2, w, w, (1 - k) * .9, .14); } } }
function mgShadow(x, z, L, a, k) { MG.shadow.material.uniforms.uB.value.z = a; krLay(MG.shadow, x, z + L * .6, L * 1.2, L * 1.2, k, .06); }

// ---------- hit test: the surfer against the spine ----------
function mgHit(ds) {
  if (!MG.vis) return false; const ht = P.duck > 0 ? .95 : 1.75, y0 = P.y + .28, y1 = Math.max(P.y + ht - .26, y0 + .05), k = Math.max(1, Math.ceil(ds / .35)), A = MG.P, S = MG.S;
  for (let i = 0; i < MGN; i++) { const p = i ? A[i - 1] : A[MGN], q = A[i], ra = i ? mgR[i - 1] : .55, rb = mgR[i]; if (Math.min(p.z, q.z) > 3 + ds || Math.max(p.z, q.z) < -3 || Math.max(p.y, q.y) < -2.4) continue;
    for (let s = 0; s < k; s++) { const d = krSeg(p, q, y0, y1, P.x + ((P.px ?? P.x) - P.x) * s / k, -ds * s / k); if (d < (ra + (rb - ra) * KR.bt) * S * .80 + .22) return true; } }
  return false;
}

// ---------- the attacks: q is the time left until it reaches the surfer ----------
const mgT = { fin: [1.35, .55], bite: [1.85, .95], front: [.95, .62], breach: [.95, .85], leap: [2.0, -.18], over: [.95, .70] }; // busy from .. until
const mgQ = a => (a.d - G.D) / Math.max(16, G.sp);
function mgAdd(k, d, o) { const e = G.ev, a = Object.assign({ k, d, t: 0, n: e.n }, o); a.ls = k == 'bite' || k == 'front' || k == 'breach' ? (a.s < 0 ? [0, 1] : [1, 2]) : k == 'fin' ? [a.l] : []; a.x = a.ls.length == 2 ? a.s * LANE / 2 : a.ls.length ? (a.l - 1) * LANE : 0; a.strip = MG.strips.find(s => !s.userData.u); if (a.strip) a.strip.userData.u = a; e.att.push(a); if (k == 'leap') a.o = obj('surge', 1, d); return a; }
function mgFree(a) { if (a.strip) { a.strip.visible = false; a.strip.userData.u = null; a.strip = null; } }
function mgPlan(e) {
  const sp = Math.max(16, G.sp), rg = e.rs, L = [0, 1, 2], n = e.n++, near = f => Math.abs(f - e.fr) < 2; let k = ['bite', 'leap', 'front', 'over', 'fin', 'breach'][n] || pick(rg ? ['bite', 'bite', 'front', 'breach', 'over', 'leap', 'fin'] : ['bite', 'front', 'breach', 'over', 'leap', 'fin']); if (k == e.lk) k = k == 'bite' ? 'over' : 'bite'; e.lk = k;
  let s = Math.random() < .5 ? -1 : 1; if (k == 'bite' || k == 'front' || k == 'breach') { if (e.fr != 1) s = e.fr == 2 && Math.random() < .999 ? -1 : 1; } // the free lane is never more than one step away: from an outer lane you may stay, from the middle you step aside
  const T = mgT[k], d = Math.max(e.nd + sp * T[0], G.D + sp * Math.max(2.1, T[0] + .15)); let a;
  if (k == 'fin') { const l = Math.random() < .7 ? e.fr : pick(L), f = pick(L.filter(q => q != l && near(q))) ?? 1; a = mgAdd(k, d, { l, b: Math.random() < .4 }); e.fr = f; line(f, d - 4, 7); }
  else if (k == 'leap') { a = mgAdd(k, d, { s }); arc(e.fr, d, 11.4); }
  else if (k == 'over') { a = mgAdd(k, d, { s }); line(e.fr, d - 3, 6, .55); }
  else { a = mgAdd(k, d, { s }); e.fr = s < 0 ? 2 : 0; line(e.fr, d - 7, 8); }
  G.safe = e.fr; e.nd = d + sp * (T[1] + (rg ? .22 : Math.max(.35, .75 - G.D / 9000)));
}
const mgLerp = (a, b, k) => a + (b - a) * k, mgE = (a, b, x) => krEase(a, b, x);
function mgAct(e, a, dt, ds) { // one attack from start to end
  const q = mgQ(a), z = G.D - a.d, S = MG.S, x = a.x, s = a.s, sp = Math.max(16, G.sp), w = waveH(MG.P[0].x, MG.P[0].z, G.D, G.t) * .6; let hit = true;
  if (!a.on) { a.on = 1; a.q0 = q; Snd.play(a.k == 'leap' || a.k == 'over' ? 'mrise' : 'mgrowl'); }
  if (a.k == 'fin') { // only the torn fin and the back show; it cuts straight down the lane
    const V = 30, b = a.b, f = b ? 1 : -1, zz = (b ? V : V + 6) * q * f - f * 3.0 * S * .72, up = mgE(1.3, .85, q) * mgE(-.52, -.22, q); if (a.fr0 === undefined) { a.fr0 = 1; mgPlace(x, -7, zz, 0, .1, b ? -1 : 1); }
    mgSwim(x + Math.sin(q * 7) * .12 * Math.min(1, Math.abs(q) * 3), mgLerp(-7.5, 2.15 - 2.9 * S, up) + w, zz, dt, b ? ds : 0, { sw: .55, w: 13, jaw: .25, pec: -.35, drag: b ? 1 : 0 }); hit = false; const fz = MG.P[2].z + .1; if (up > .6 && Math.abs(P.x - x) < .84 && fz > -.9 - ds && fz < .9 + (b ? 0 : ds) && P.y < 1.7) hit = 'fin';
    if (up > .5 && Math.random() < dt * 90) for (const k of [-1, 1]) puff(x + k * .3, .35, fz + rnd(-1, 1), k * rnd(1.5, 5), rnd(1.5, 4), f * -2, 0xffffff, rnd(.4, .8), .6); if (!a.s1 && q < .8) { a.s1 = 1; Snd.play('mrush'); }
  } else if (a.k == 'bite') { // hunts ahead of you, goes under, then throws itself across two lanes from the side
    if (q > .62) { const up = mgE(1.85, 1.45, q) * mgE(.66, .92, q), zz = mgLerp(-30, -23, mgE(1.8, .8, q)); if (!a.fr0) { a.fr0 = 1; mgPlace(s * 4, -7.5, zz + 4, 0, .15, -1); } mgSwim(s * (4.0 + 1.6 * mgE(1.0, .65, q)), mgLerp(-7.5, .45 - 1.0 * S, up) + w, zz, dt, ds, { sw: .8, w: 10, jaw: .15 + .55 * mgE(1.3, .95, q), yaw: s * .5 * mgE(1.35, .95, q), pec: -.1, roll: s * .15 }); hit = false; if (!a.s1 && q < 1.35) { a.s1 = 1; Snd.play('mroar'); } if (!a.s0 && q < .78) { a.s0 = 1; mgSplash(MG.P[1].x, MG.P[1].z, 2.4); } }
    else { const go = mgE(.60, .03, q), g2 = (q > .0 ? Math.min(1, (.60 - q) / .57) : 1), bk = mgE(.0, -.50, q), hx = s * (mgLerp(7.4, 1.65, go) + bk * 2.4), zz = mgLerp(-23, -1.7, g2) + bk * 9, hy = mgLerp(-6, 1.25, mgE(.60, .36, q)) + .7 * Math.sin(mgE(.5, 0, q) * Math.PI) - bk * 10; if (a.fr0 != 2) { a.fr0 = 2; mgPlace(hx, -6.5, zz, -s * .4, .3, 1); }
      const op = mgE(.56, .36, q) * (1 - mgE(.075, .0, q)); mgSwim(hx, hy, zz, dt, 0, { drag: 0, sw: .7, w: 15, jaw: .12 + op * 1.0, jf: q < .1 ? 44 : 20, pitch: .42 * op - .5 * bk, roll: -s * .30 * go * (1 - bk), yaw: -s * .20 * go * (1 - bk) + Math.sin(q * 30) * .12 * mgE(.0, -.1, q) * (1 - bk), pec: .15 });
      if (!a.s2 && q < .52) { a.s2 = 1; Snd.play('mburst'); mgSplash(hx, zz, 3.4); G.shake = Math.max(G.shake || 0, .25); } if (!a.s3 && q < .02) { a.s3 = 1; Snd.play('msnap'); G.shake = Math.max(G.shake || 0, .45); buzz(50); splash(x, -1, 2.6, 1.8); burst(x, 1, -1, 24, [0xffffff, cur.shal.getHex()], 10, .5, .9); }  if (q > .30) hit = false; }
  } else if (a.k == 'front') { // comes straight at you with its mouth open, bites, and goes under
    const V = sp * .5 + 26, zz = -V * q - .4, h = mgE(.92, .55, q), dn = mgE(-.015, -.34, q), hy = mgLerp(-7, 1.35, h) - dn * 11; if (a.fr0 === undefined) { a.fr0 = 1; mgPlace(x, -7.5, zz, 0, .3, 1); }
    const op = mgE(.72, .34, q) * (1 - mgE(.085, .02, q)); mgSwim(x + Math.sin(q * 9) * .25 * mgE(.0, .4, q), hy + w * h, zz - 2.2 * S, dt, 0, { sw: .6, w: 15, jaw: .12 + op * 1.0, jf: q < .1 ? 42 : 16, pitch: .52 * op - .7 * dn, pec: -.55, roll: Math.sin(q * 8) * .10, drag: 0 });
    if (!a.s1 && q < .75) { a.s1 = 1; Snd.play('mroar'); mgSplash(x, zz, 3.4); G.shake = Math.max(G.shake || 0, .3); } if (!a.s2 && q < .03) { a.s2 = 1; Snd.play('msnap'); G.shake = Math.max(G.shake || 0, .45); buzz(50); mgSplash(x, -.5, 2.6); }
  } else if (a.k == 'breach') { // the sea bulges, then it stands upright in two lanes and topples outward
    const u = mgE(.86, .30, q), f = mgE(.22, -.62, q), hy = mgLerp(-16, 6.6, u) - f * f * 15, hx = x + s * f * 7.5, zz = z + .5; if (a.fr0 === undefined) { a.fr0 = 1; mgPlace(x, -16, zz, 0, 1, .05); }
    mgSwim(hx, hy, zz, dt, ds, { sw: .42, w: 11, jaw: .15 + .95 * mgE(.85, .55, q) * (1 - mgE(.30, .22, q)), jf: 20, pec: -.40, roll: 0, drag: 1, pitch: .15 }); // belly and jaws towards you
    if (!a.s1 && q < .80) { a.s1 = 1; Snd.play('mburst'); G.shake = Math.max(G.shake || 0, .5); mgSplash(x, zz, 4.6, 1); buzz([60, 30, 60]); burst(x, .5, zz, 26, [0xffffff, cur.shal.getHex()], 14, .9, 1.2); } if (!a.s2 && q < .27) { a.s2 = 1; Snd.play('msnap'); } if (!a.s3 && q < -.42) { a.s3 = 1; Snd.play('mslam'); mgSplash(hx, zz, 4, 1); }
  } else if (a.k == 'leap') { // over the track from side to side; where it lands a wave rises
    const k = Math.min(1.25, Math.max(0, (1.95 - q) / .98)), hx = s * 13 * (1 - 2 * k), hy = -5.5 + 11.6 * Math.sin(Math.min(1.25, k) * Math.PI), zz = -mgLerp(17, 21, k); if (a.fr0 === undefined) { a.fr0 = 1; mgPlace(hx, -7, zz, -s, .7, -.2); }
    mgSwim(hx, hy, zz, dt, ds, { drag: .18, sw: .5, w: 10, jaw: .15 + .85 * Math.sin(Math.min(1, k) * Math.PI), pec: .55, roll: -s * .35 }); hit = false;
    if (!a.s1 && k > .10) { a.s1 = 1; Snd.play('mburst'); mgSplash(hx, zz, 4.4, 1); G.shake = Math.max(G.shake || 0, .3); } if (!a.s2 && k > .90) { a.s2 = 1; Snd.play('mslam'); mgSplash(hx, zz, 5, 1); G.shake = Math.max(G.shake || 0, .55); buzz(70); for (let i = -1; i < 2; i++) splash(i * LANE, zz, 3, 1.4); }
  } else if (a.k == 'over') { // right over your head: get down
    const k = (.44 - q) / .80, hx = s * 13 * (1 - 2 * k), hy = Math.min(3.05, 3.55 - Math.pow(Math.abs(hx) / 6.6, 2.6) * 1.55), zz = -.4; if (k < -.7) { if (a.fr0 === undefined) { a.fr0 = 1; mgPlace(s * 14, -9, zz, -s, .5, 0); } }
    mgSwim(Math.max(-24, Math.min(24, hx)), Math.max(-11, hy), zz, dt, 0, { drag: 0, sw: .30, w: 9, jaw: .12 + .9 * mgE(.8, .35, q) * (1 - mgE(.02, -.06, q)), pec: .78, roll: 0 });
    if (!a.s1 && q < .62) { a.s1 = 1; Snd.play('mburst'); Snd.play('mroar'); mgSplash(s * 9, zz, 4, 1); G.shake = Math.max(G.shake || 0, .3); } if (!a.s2 && q < -.05) { a.s2 = 1; Snd.play('msnap'); } if (!a.s3 && q < -.30) { a.s3 = 1; Snd.play('mslam'); mgSplash(-s * 9, zz, 4.6, 1); G.shake = Math.max(G.shake || 0, .4); }
  }
  if (hit && !a.got && !P.dead && G.s == 'run' && (hit == 'fin' || mgHit(ds))) { a.got = 1; if (G.fx.star > 0 || G.fx.divine > 0) { burst(P.x, 1.4, -1, 30, [0xffffff, 0xffd23f], 9, .5, .9); Snd.play('smash'); } else hurt(null); }
}
function mgIdle(e, dt, ds, free) { // the hunt between two attacks: beside you, under you, ahead of you
  const t = G.t, S = MG.S; if (!e.idl) { e.idl = 1; e.side = e.side ? -e.side : 1; e.it = 0; mgPlace(e.side * 5, -7.5, -10, 0, .1, -1); } e.it += dt;
  const up = mgE(0, .7, e.it) * mgE(.45, .95, free) * (P.dead ? 0 : 1), c = Math.sin(t * .9) * .6, x = e.side * (4.4 + c), z = mgLerp(-14, -26, mgE(0, 1.6, e.it)) + Math.sin(t * .7) * 2, y = mgLerp(-7.5, .30 - 1.32 * S + Math.sin(t * 1.6) * .35, up);
  mgSwim(x, y + waveH(x, z, G.D, t) * .7 * up, z, dt, ds, { sw: .75 + MG.rage * .3, w: 7.5 + MG.rage * 4, jaw: .10 + .10 * Math.max(0, Math.sin(t * 1.3)), yaw: -e.side * .10, pec: Math.sin(t * .8) * .12, roll: Math.sin(t * .9) * .10 });
}
function mgStrips(e, dt) {
  const sp = Math.max(16, G.sp);
  for (const a of e.att) {
    a.t += dt; const z = G.D - a.d, q = mgQ(a), m = a.strip; if (q < 2.3 && !a.wn) { a.wn = 1; Snd.play('warn'); }
    if (q < 1.35 && !a.told && (a.k == 'leap' || a.k == 'over')) { a.told = 1; UI.pop(a.k == 'leap' ? 'Jump!' : 'Duck!'); }
    if (!m) continue; const U = m.material.uniforms, on = Math.min(1, a.t * 3); U.uB.value.z = krEase(2.2, .8, q); U.uM.value = a.k == 'leap' ? 1 : a.k == 'over' ? 2 : 0;
    if (a.k == 'leap' || a.k == 'over') { const far = z - 1.4, nr = Math.min(-2.2, z + Math.min(26, sp * .9)); krLay(m, 0, nr, LANE * 3 + .3, nr - far, z > -1 ? 0 : on * .9, .22); }
    else { const far = z - 7, nr = Math.min(-2.2, z + Math.max(26, sp * .8)); krLay(m, a.x, nr, a.ls.length == 2 ? LANE * 2 - .15 : 1.95, nr - far, z > 4 ? 0 : on * .95, .22); }
  }
}

// ---------- the whole encounter ----------
const MGT = 25, MGC = 5.7;
function mgStart(e) { mgMake(); Object.assign(e, { att: [], n: 0, nd: 0, fr: P.lane, rs: 0, idl: 0, it: 0, side: 0 }); MG.on = true; MG.rage = 0; MG.S = 1.95; MG.jaw = .1; MG.wx = [wxT.k, wxT.st, wxT.dim, wxT.fog, wxT.amp]; wxT.st = Math.max(wxT.st, .62); wxT.dim = Math.max(wxT.dim, .55); wxT.amp = Math.max(wxT.amp, .20); blend = 0; envT = .8; mgPlace(0, -9, 30, 0, 0, -1); }
function mgHide() { if (!MG.g) return; MG.g.visible = MG.vis = false; for (const m of [MG.shadow, MG.ring, ...MG.shock, ...MG.strips]) { m.visible = false; m.userData.u = null; m.userData.t = 0; } }
function mgStop() { if (!MG.on) return; MG.on = false; const e = G.ev; if (e && e.att) { for (const a of e.att) mgFree(a); e.att = []; } mgHide(); Snd.boss = 0; const b = $('kbar'); if (b) b.hidden = true; if (MG.wx) { wxT.k = MG.wx[0]; [wxT.st, wxT.dim, wxT.fog, wxT.amp] = MG.wx.slice(1); MG.wx = null; blend = 0; envT = .8; } G.wxT = Math.max(G.wxT || 0, 5); }
// the hunt scene; T runs from 1.9 (the fin behind you) to 4.9 (back under water). Used before the boss and at the start of a run
function mgLunge(T, dt, ds, o) {
  const w = waveH(P.x, 10, G.D, G.t), fin = mgE(1.9, 2.5, T), sub = mgE(2.95, 3.3, T), go = mgE(3.25, 4.2, T), dn = mgE(4.25, 4.95, T), S = MG.S;
  const z = mgLerp(mgLerp(27, 13, mgE(1.9, 3.1, T)) + 6 * sub * (1 - go), 2.75 * S + 1.9, go) + dn * 7, y = mgLerp(mgLerp(-7, 2.2 - 2.45 * S, fin) - sub * 3.2, 2.5, go * go * (3 - 2 * go)) + Math.sin(go * Math.PI) * .9 - dn * dn * 13, x = mgLerp(Math.sin(T * 2.3) * 2.2 * (1 - go), P.x, go);
  const op = mgE(3.35, 3.85, T) * (1 - mgE(4.20, 4.27, T)); mgSwim(x, y + w * .7 * (1 - go), z, dt, ds, { sw: .6 + .3 * go, w: 8 + go * 7, jaw: .10 + op * 1.02, jf: T > 4.18 ? 44 : 14, pitch: .42 * go * (1 - dn) - .75 * dn, roll: Math.sin(T * 13) * .16 * op, yaw: Math.sin(T * 9) * .10 * op, pec: .35 * go, drag: go > .2 ? .35 : .8 });
  if (T > 2 && T < 3.1 && Math.random() < dt * 80) { const f = MG.P[2]; for (const k of [-1, 1]) puff(f.x + k * .3, w + .3, f.z, k * rnd(1, 4), rnd(1, 3), 3, 0xffffff, .5, .7); }
  if (T > 3.3 && T < 4.3 && Math.random() < dt * 50) burst(x + rnd(-3, 3), .2, z - 1, 3, [0xffffff, cur.shal.getHex()], 11, .75, 1.1);
  if (!o.l1 && T > 3.38) { o.l1 = 1; Snd.play('mburst'); Snd.play('mroar'); mgSplash(x, z - 2, 4.6, 1); G.shake = .7; buzz([80, 40, 160]); } if (!o.l2 && T > 4.22) { o.l2 = 1; Snd.play('msnap'); G.shake = .8; buzz(90); splash(P.x, 3, 3.4, 2); } if (!o.l3 && T > 4.55) { o.l3 = 1; Snd.play('mslam'); mgSplash(x, z, 5.4, 1); G.shake = .6; }
}
function mgStep(dt) {
  const e = G.ev, t = G.t; e.t += dt;
  if (e.phase == 'wait') { if (G.D < Math.max(e.at, (G.cvE || 0) + 8) - 12) return; e.phase = 'cine'; e.t = 0; MG.pD = G.D; mgStart(e); Snd.play('mdeep'); Snd.playing = false; buzz([40, 80, 60, 80, 90]); }
  const c = e.phase == 'cine', ds = G.D - (MG.pD ?? G.D); MG.pD = G.D; if (ds < 0 || ds > 20) return;
  for (const s of scen) { const need = 13 + s.r * .92, z = G.D - s.d; if (Math.abs(s.x) < need && z < -20) s.x += Math.sign(s.x) * Math.min(need - Math.abs(s.x), z < -165 ? 99 : dt * 16); } // islands and ships keep clear of it
  if (c) {
    if (e.t < 2.1) { const u = e.t / 2.1, L = 22; G.shake = Math.max(G.shake || 0, .07 * (calm ? .3 : 1)); mgShadow(P.x * .6 + Math.sin(e.t * 1.6) * 1.2, mgLerp(-34, 15, u), L, Math.PI + Math.cos(e.t * 1.6) * .08, mgE(0, .4, e.t) * (1 - mgE(1.75, 2.1, e.t)) * .95); if (Math.random() < dt * 40) puff(rnd(-5, 5), .1, mgLerp(-30, 12, u) + rnd(-8, 8), 0, rnd(.6, 2), 0, 0xffffff, rnd(.4, .9), .7, 1); }
    else MG.shadow.visible = false;
    if (e.t > 1.9) mgLunge(e.t, dt, ds, e); if (!e.hb && e.t > 2.0) { e.hb = 1; Snd.play('mheart'); } if (!e.s2 && e.t > 3.55) { e.s2 = 1; krBanner('MEGALODON ATTACK', 'It hunts you. Watch the red water!', 'rg'); }
    if (!e.s4 && e.t > 4.3) { e.s4 = 1; if (!P.air) { P.vy = 9; P.air = true; P.trk = 0; } burst(P.x, .4, 1.6, 30, [0xffffff, cur.shal.getHex()], 11, .7, 1.1); }
    if (e.t > MGC) { e.phase = 'run'; e.t = 0; MG.S = 1.6; Snd.boss = 3; Snd.playing = true; Snd.hot = 0; e.nd = G.D + G.sp * .4; e.idl = 0; line(P.lane, G.D + 26, 7); }
  }
  if (e.phase == 'run') {
    const k = e.t / MGT; if (!e.rs && k > .60) { e.rs = 1; Snd.play('mroar'); krBanner('BLOOD FRENZY', 'It is getting faster!', 'rg'); G.shake = .6; buzz([80, 40, 160]); Snd.boss = 4; } MG.rage += ((e.rs ? 1 : 0) - MG.rage) * Math.min(1, dt * 1.5);
    if (!P.dead) while (e.att.length < 3 && (e.nd < G.D + G.sp * 2.4) && e.t < MGT - 3) mgPlan(e);
    for (let i = e.att.length - 1; i >= 0; i--) { const a = e.att[i]; if (mgQ(a) < -Math.max(.3, mgT[a.k][1]) || P.dead && mgQ(a) > .5) { mgFree(a); e.att.splice(i, 1); } }
    mgStrips(e, dt); e.att.sort((p, q) => p.d - q.d); const a = e.att.find(a => mgQ(a) < mgT[a.k][0] && mgQ(a) > -mgT[a.k][1]), nx = e.att.find(b => mgQ(b) >= mgT[b.k][0]);
    if (a) { e.idl = 0; mgAct(e, a, dt, ds); mgAttShadow(a); } else { mgIdle(e, dt, ds, nx ? mgQ(nx) - mgT[nx.k][0] : 9); MG.shadow.visible = false; }
    if (e.t > MGT && !e.att.length) { e.phase = 'out'; e.t = 0; e.idl = 0; Snd.boss = 0; const c = 150 + Math.round(G.D / 100) * 6; G.got += c; G.gemsGot += 4; G.score += 1800; count('event'); G.evn++; if (petOn('nibble')) G.gemsGot += 3; count('coins', c); Snd.play('win'); buzz(80); UI.banner(['You escaped!', '+' + c + ' coins, +4 gems'], 'good'); burst(P.x, 2, -2, 60, [0xffd23f, 0xff5a4e, 0x2fd8ff, 0xffffff], 9, .4, 1.4, 8); }
    let b = $('kbar'); if (!b) { b = document.createElement('div'); b.id = 'kbar'; b.innerHTML = '<span></span><u><i></i></u>'; document.body.append(b); } if (b.firstChild.textContent != 'MEGALODON') b.firstChild.textContent = 'MEGALODON'; b.hidden = !!P.dead || G.s != 'run'; b.className = e.rs ? 'rg' : ''; b.querySelector('i').style.transform = `scaleX(${Math.max(0, 1 - e.t / MGT).toFixed(3)})`;
  } else if ($('kbar')) $('kbar').hidden = true;
  if (e.phase == 'out') { // one last leap far ahead, then it is gone
    const k = Math.min(1.3, e.t / 1.5), s = 1, hx = 14 * (1 - 2 * k), hy = -6 + 13 * Math.sin(Math.min(1.3, k) * Math.PI); if (!e.idl) { e.idl = 1; mgPlace(hx, -7, -34, -1, .7, -.2); } mgSwim(hx, hy, -34, dt, ds, { drag: .12, sw: .5, w: 9, jaw: .3, pec: .5, roll: -.3 }); if (!e.o1 && k > .1) { e.o1 = 1; Snd.play('mburst'); mgSplash(hx, -34, 4.6, 1); } if (!e.o2 && k > .9) { e.o2 = 1; Snd.play('mslam'); mgSplash(hx, -34, 5, 1); }
    if (e.t > 2.3) { endEvent(); G.next = Math.max(G.next, breather(2.6)); G.safe = P.lane; line(P.lane, G.D + 40, 10); }
  }
  mgShock(dt);
}
function mgAttShadow(a) { const q = mgQ(a), z = G.D - a.d; if (a.k == 'breach' && q > .3) mgShadow(a.x, z + .5, 13 * mgE(1.0, .5, q) + 2, 0, mgE(1.0, .7, q) * .9); else if (a.k == 'over' && Math.abs(MG.P[1].x) < 9) mgShadow(MG.P[2].x, -.4, 15, Math.PI / 2 * -a.s, .55); else if (a.k == 'leap' && Math.abs(MG.P[1].x) < 11) mgShadow(MG.P[2].x, MG.P[2].z, 14, Math.PI / 2 * -a.s, .5); else if (a.k == 'fin' && Math.abs(q) < 1.2) mgShadow(a.x, MG.P[2].z, 15, a.b ? 0 : Math.PI, .7 * mgE(1.2, .9, q)); else MG.shadow.visible = false; }

// ---------- joined to the game ----------
{ const se = stepEvent, ee = endEvent, rv = revive, st = storm, sg = stepGrade, sh = stepShores, cm = cam, ec = endCin, ss = startCin, tm = toMenu, sr = startRun;
  stepEvent = function (dt) { if (G.ev.k == 'meg') mgStep(dt); else se(dt); };
  endEvent = function (q) { mgStop(); ee(q); };
  revive = function () { rv(); const e = G.ev; if (e && e.k == 'meg' && e.att) { for (const a of e.att) { mgFree(a); if (a.o) { a.o.dead = 1; a.o.t = 9; } } e.att = []; e.idl = 0; e.nd = G.D + G.sp * 1.2; } };
  storm = function (dt) { st(dt); const w = MG.on ? 1 : 0; MG.k += (w - MG.k) * Math.min(1, dt * 1.2); if (MG.k > .01) sunL.intensity *= 1 - .36 * MG.k; };
  const cs = new THREE.Color(0x06202e), ch = new THREE.Color(0xc9dfe6); stepGrade = function (dt, now) { sg(dt, now); if (MG.k > .02) { const k = Math.min(1, dt * 2.2) * MG.k; gr.sh.lerp(cs, k * .6); gr.hi.lerp(ch, k * .4); } };
  cam = function (dt) { cm(dt); if (MG.vis && G.s == 'run') { // the camera is never inside the shark
    const c = camera.position, A = MG.P, S = MG.S; for (let n = 0; n < 2; n++) for (let i = 0; i < MGN; i++) { const p = i ? A[i - 1] : A[MGN], q = A[i]; mga.subVectors(q, p); const l = mga.lengthSq(), t = Math.max(0, Math.min(1, mgb.subVectors(c, p).dot(mga) / l)), r = (mgR[Math.max(0, i - 1)] * (1 - t) + mgR[i] * t) * S + .55; mgb.copy(p).addScaledVector(mga, t); mgc.subVectors(c, mgb); const d = mgc.length(); if (d < r) { mgc.y = Math.max(mgc.y, .2); mgc.normalize(); c.copy(mgb).addScaledVector(mgc, r); cp.lerp(c, .5); } } } };
  // the scene at the start of a run
  startCin = function () { mgMake(); ss(); MG.S = 1.95; mgPlace(0, -8, 32, 0, 0, -1); MG.cv = {}; MG.cD = G.D; };
  endCin = function (k) { if (G.cin >= 0) mgHide(); ec(k); };
  toMenu = function () { const c = G.cin >= 0; tm(); if (c || !MG.on) mgHide(); }; startRun = function (...a) { mgHide(); return sr(...a); };
  stepCin = function (dt) { const c = G.cin += dt; if (c > CIN) return endCin(); const ds = Math.max(0, Math.min(20, G.D - (MG.cD ?? G.D))); MG.cD = G.D; const T = c < 1.6 ? mgLerp(1.9, 3.3, c / 1.6) : c < 2.95 ? mgLerp(3.3, 4.22, (c - 1.6) / 1.35) : 4.22 + (c - 2.95) * .95; if (T < 5.6) mgLunge(T, dt, ds, MG.cv); mgShock(dt);
    if (!G.cb && c > 2.95) { G.cb = 2; P.vy = 12.5; P.air = true; P.spin = 1; P.turns = 1; P.spr = 1.1; splash(0, 4, 4, 2.4); ringWave(0, 5, 1.1); Snd.play('jump'); burst(0, .4, 1.6, 40, [0xffffff, cur.shal.getHex()], 12, .7, 1.1); G.sp = 32; } };
}
const mgCam = (e, tp, tl) => { // over the water while the shadow passes, then low in front looking back, then home
  const t = e.t; if (t < 1.95) { tp.set(P.x * .6 + .8, 8.6, 6.4); tl.set(P.x * .8, 0, -4.5); return 3.2; }
  if (t < 4.62) { if (!e.c1) { e.c1 = 1; cp.set(P.x + 3.0, 1.25, -6.9); cl.set(P.x - .2, 1.9, 9); hadVP = false; } const u = mgE(3.2, 4.2, t); tp.set(P.x + mgLerp(2.7, 3.3, u), mgLerp(1.25, 1.0, u), mgLerp(-6.6, -7.4, u)); tl.set(P.x - .3, mgLerp(1.7, 2.7, u), 6); return 6; }
  if (!e.c2) { e.c2 = 1; cp.set(P.x * .82 + 1.5, 5.6, 10); cl.set(P.x, 1.6, -6); hadVP = false; } tp.set(P.x * .82, 4.05 + P.y * .5, 7); tl.set(P.x * .9, 1.42 + P.y * .5, -8); return 5;
};

// ---------- sound ----------
{ const pl = Snd.play, tk = Snd.tick;
  Snd.play = function (k) {
    if (k[0] != 'm' || !['mdeep', 'mheart', 'mroar', 'mgrowl', 'mrise', 'mrush', 'msnap', 'mslam', 'mburst'].includes(k)) return pl.call(this, k); if (!this.c) return; const T = this.tone.bind(this), N = this.noise.bind(this), n = this.c.currentTime;
    if (k == 'mdeep') { for (const f of [27, 32, 40.5]) T(f, 3.0, { v: .40, a: 1.0, vb: [3, 70] }); N(2.9, 75, .85, { to: 200, t: 'lowpass', a: 1.2 }); T(82, 2.4, { to: 55, w: 'sine', v: .16, a: .6, at: n + .3, vb: [1.4, 60], rv: .9, lp: 400 }); }
    if (k == 'mheart') for (let i = 0; i < 4; i++) for (const d of [0, .17]) T(d ? 54 : 62, .22, { to: 30, v: d ? .5 : .8, at: n + i * (.42 - i * .035) + d });
    if (k == 'mroar') { for (const [f, d] of [[41, 0], [43.5, 6], [62, -8], [83, 4]]) T(f * 1.4, 1.3, { to: f * .6, w: 'sawtooth', v: .20, a: .07, hd: .4, vb: [26 + d, 190], lp: 620, rv: .5 }); N(1.3, 260, .85, { to: 110, a: .06, rv: .5 }); T(36, 1.2, { to: 22, v: .7 }); }
    if (k == 'mgrowl') { T(48, .9, { to: 32, w: 'sawtooth', v: .20, a: .2, vb: [18, 160], lp: 380, rv: .4 }); N(.8, 170, .4, { to: 90, t: 'lowpass', a: .25 }); }
    if (k == 'mrise') { N(.9, 200, .55, { to: 1500, t: 'lowpass', a: .6 }); T(34, .9, { to: 66, v: .45, a: .5 }); }
    if (k == 'mrush') { N(.7, 420, .65, { to: 2600, a: .2, rv: .3 }); T(70, .6, { to: 40, v: .4 }); }
    if (k == 'msnap') { N(.035, 3200, .95, { to: 1200, t: 'highpass' }); N(.09, 1500, .8, { to: 260, t: 'lowpass' }); T(170, .16, { to: 40, w: 'square', v: .45, lp: 900 }); T(64, .45, { to: 25, v: .95 }); N(.05, 4200, .35, { at: n + .06, t: 'highpass' }); }
    if (k == 'mslam') { T(74, .9, { to: 21, v: 1 }); N(1.3, 1900, .8, { to: 120, t: 'lowpass', rv: .5 }); N(1.4, 4600, .22, { t: 'highpass', a: .1, rv: .5 }); }
    if (k == 'mburst') { T(50, .9, { to: 25, v: .8 }); N(1.2, 500, .85, { to: 3600, t: 'lowpass', a: .06, rv: .4 }); N(1.2, 5200, .24, { t: 'highpass', a: .15, rv: .4 }); }
  };
  const B1 = [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0], RO = [0, 0, -2, -4], ML = [0, -1, -1, 3, -1, -1, 7, -1, 6, -1, 3, -1, 2, -1, -1, -1];
  Snd.tick = function () { // the hunt theme: big skins in threes, a growling bass, low brass
    if (!(this.boss > 2)) return tk.call(this); const c = this.c; if (!c || !this.playing || c.state != 'running') { this.next = 0; return; } if (!this.next || this.next < c.currentTime - .3) this.next = c.currentTime + .05; const rg = this.boss > 3, sp = 60 / (rg ? 164 : 138) / 4;
    while (this.next < c.currentTime + .18) { const s = this.step++, b = s % 16, bar = s / 16 | 0, t = this.next, F = m => 440 * Math.pow(2, (m - 69) / 12), r = RO[(bar >> 1) % 4];
      if (B1[b]) { this.tone(b % 8 ? 88 : 72, .30, { to: 30, v: b % 8 ? .42 : .68, at: t, m: 1 }); this.noise(.06, 700, .16, { to: 200, t: 'lowpass', at: t, m: 1 }); } if (b == 4 || b == 12) this.noise(.22, 1100, .30, { at: t, m: 1 }); if (rg ? b % 2 == 0 : b % 4 == 2) this.noise(.03, 7600, .08, { at: t, m: 1, t: 'highpass' });
      if (B1[b]) this.tone(F(31 + r), sp * 2.2, { w: 'sawtooth', v: .32, at: t, m: 1, lp: rg ? 640 : 420 }); if (b == 0 && bar % 2 == 0) for (const n of [0, 7, 12]) this.tone(F(43 + r + n), sp * 28, { w: 'sawtooth', v: .055, a: .5, hd: .8, vb: [4, 12], at: t, m: 1, lp: 620 });
      if (bar % 4 > 1 && ML[b] >= 0) this.tone(F(55 + r + ML[b]), .34, { w: 'sawtooth', v: .10, a: .03, at: t, m: 1, lp: 1100, rv: .3 }); if (bar % 8 == 7 && b > 7) this.tone(F(43 + b - 8), .12, { w: 'sawtooth', v: .07, at: t, m: 1, lp: 1200 }); this.next += sp; } };
}
