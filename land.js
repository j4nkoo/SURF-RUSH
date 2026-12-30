// The land on both sides of the track: banks close to the lanes, tall landmarks behind them and mountains on the horizon.
// Every piece is sculpted once (wd-*.js, one file per map) and drawn many times with instancing; far pieces use a lighter shape.
const WD = {}, LD = { k: {}, near: [], big: [], nx: [0, 0], bx: [0, 0], open: 0, id: '', load: {}, last: [], u: { uT: seaU.uT, uWet: { value: 0 } } };
const LDX = { // what may stand in the big places of a map besides its own landmarks (older models), and how the horizon looks
  tropic: { s: ['lighthouse', 'superyacht', 'sailboat', 'sailboat'], hz: [0, 1.0, 0x3f8f7a] }, neon: { s: ['neontower', 'neontower', 'neonpalm'], hz: [1, 1.25, 0x3a1c8a] }, frozen: { s: ['icevillage', 'sailboat'], hz: [2, 1.25, 0x7fb6d8] }, volcano: { s: ['volcano', 'galleon'], hz: [3, 1.2, 0x4a1c22] },
  atlantis: { s: ['temple', 'ruins'], hz: [0, .8, 0x1f7f78] }, pirate: { s: ['skull', 'galleon', 'galleon', 'wreck'], hz: [0, 1.1, 0x5f7a5a] }, sunset: { s: ['sailboat', 'superyacht', 'sailboat', 'lighthouse'], hz: [0, .8, 0x9a5a72] }, storm: { s: ['lighthouse', 'wreck'], hz: [0, 1.35, 0x2c3d4a] }, deep: { s: ['wreck', 'ruins'], hz: [4, 1, 0x0c5f80] } };
const ldMat = () => {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .86, metalness: 0, envMapIntensity: .55 }); m.onBeforeCompile = s => {
    Object.assign(s.uniforms, LD.u);
    s.vertexShader = 'attribute vec4 kk; varying vec3 vKp; varying vec4 vKk; uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed=position; vKp=position; vKk=kk;
      #ifdef USE_INSTANCING
      { float a=kk.x*kk.x*.55, q=instanceMatrix[3][0]*.7+position.z*.35+position.x*.2; transformed.x+=(sin(uT*1.5+q)+.45*sin(uT*3.3+q*1.7))*a; transformed.z+=cos(uT*1.2+q*1.3)*a*.7; transformed.y+=sin(uT*2.1+q*2.)*a*.22; vKp+=vec3(floor(instanceMatrix[3][0]*7.),0.,0.)*.13; }
      #endif`);
    s.fragmentShader = 'varying vec3 vKp; varying vec4 vKk; uniform float uT;\n' + KN + '\nfloat ldH,ldR;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      ldH=0.; ldR=0.; float far=smoothstep(95.,30.,vViewPosition.z);
      if(vKk.x<.03&&vKk.y<.03&&vKk.z<.06&&far>0.){ // bare rock and sand: cracks, strata and grain
        vec3 p=vKp; float a=kn(p*vec3(1.1,2.6,1.1)), b=kn(p*vec3(3.1,1.2,3.1)+7.), c=kn(p*7.), cr=smoothstep(.10,.0,abs(b-.5+.12*(a-.5)))*smoothstep(.35,.6,a), st=smoothstep(.42,.5,fract(p.y*.9+a*.9))*smoothstep(.62,.5,fract(p.y*.9+a*.9)); ldR=far;
        float g=dot(diffuseColor.rgb,vec3(.3,.6,.1)), veg=smoothstep(.02,.10,diffuseColor.g-max(diffuseColor.r,diffuseColor.b)); float k=far*(1.-veg*.7); diffuseColor.rgb*=1.+((c-.5)*.34+(a-.5)*.30)*far; diffuseColor.rgb*=1.-.50*cr*k-.22*st*k; ldH=c*.35+a*.4-cr*.8*(1.-veg)-st*.3; }
      else if(vKk.x>.03) diffuseColor.rgb*=.86+.30*kn(vKp*5.);
      if(vKk.w>.2){ float n=kn(vec3(vKp.z*3.2,vKp.y*.55+uT*3.6,vKp.x*2.))*.6+kn(vec3(vKp.z*8.,vKp.y*1.1+uT*6.,1.))*.4; if(vKk.y<.05){ diffuseColor.rgb=mix(vec3(.16,.50,.62),vec3(.93,.98,1.),smoothstep(.30,.66,n)); } else diffuseColor.rgb=mix(vec3(.75,.06,.0),vec3(1.,.72,.12),smoothstep(.35,.7,n)); }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.16,vKk.z);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      if(ldR>0.){ vec3 dx=dFdx(vViewPosition), dy=dFdy(vViewPosition), q1=cross(dy,normal), q2=cross(normal,dx); float det=dot(dx,q1); vec3 g=sign(det)*(dFdx(ldH)*q1+dFdy(ldH)*q2); normal=normalize(abs(det)*normal-g*.22*ldR); }`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vKk.y*(1.5+.35*sin(uT*2.3+vKp.x*3.+vKp.y)); if(vKk.w>.2&&vKk.y<.05) totalEmissiveRadiance+=diffuseColor.rgb*.22;');
  }; m.side = THREE.DoubleSide; m.extensions = { derivatives: true }; m.shadowSide = THREE.DoubleSide; return m;
};
const ldM4 = new THREE.Matrix4(), ldQ = new THREE.Quaternion(), ldP = new THREE.Vector3(), ldS = new THREE.Vector3(), ldY = new THREE.Vector3(0, 1, 0), LDN = 14;
function ldMake(id) { // turns a file into instanced meshes
  if (LD.k[id] || !WD[id]) return; const K = LD.k[id] = { near: [], big: [], all: {} }; LD.mat = LD.mat || ldMat();
  for (const k in WD[id]) { const D = WD[id][k], A = { position: new THREE.BufferAttribute(Float32Array.from(krBuf(D.p, Int16Array), x => x * D.s), 3), normal: new THREE.BufferAttribute(Float32Array.from(krBuf(D.n, Int8Array), x => x / 127), 3), color: new THREE.BufferAttribute(Float32Array.from(krBuf(D.c, Uint8Array), x => Math.pow(x / 255, 2.2)), 3), kk: new THREE.BufferAttribute(krBuf(D.k, Uint8Array), 4, true) };
    const big = k[0] == 'l', n = big ? 6 : LDN, L = [D.i, D.l].map((ix, far) => { const g = new THREE.BufferGeometry(); for (const q in A) g.setAttribute(q, A[q]); g.setIndex(new THREE.BufferAttribute(krBuf(ix, Uint16Array), 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 999); const m = new THREE.InstancedMesh(g, LD.mat, n); m.count = 0; m.frustumCulled = false; m.castShadow = !far && !big; m.receiveShadow = !far; m.visible = false; scene.add(m); return m; });
    let r = 0, zr = 0; const P = A.position.array; for (let i = 0; i < P.length; i += 3) { r = Math.max(r, P[i]); zr = Math.max(zr, Math.abs(P[i + 2])); } K.all[k] = { L, w: r, h: zr, big }; (big ? K.big : K.near).push(k); }
  WD[id] = null; warm(Object.values(K.all).map(a => a.L[0]));
}
const ldLoad = id => LD.load[id] || (LD.load[id] = addScript('wd-' + id + '.js').then(() => ldMake(id)).catch(() => { LD.load[id] = null; }));
const ldHas = () => LD.k[WORLDS[worldI].id];
const ldPick = (L, n = 2) => { let k, t = 0; do k = pick(L); while (LD.last.slice(-n).includes(k) && ++t < 9); LD.last.push(k); if (LD.last.length > 6) LD.last.shift(); return k; };
function ldClear() { LD.near.length = LD.big.length = 0; }
function ldStart(D) { ldClear(); LD.nx = [D + 4, D - 3]; LD.bx = [D + 22, D + 6]; }
function ldAdd(D) {
  const K = ldHas(); if (!K) return; const w = WORLDS[worldI].id, X = LDX[w], stop = G.ev && G.s == 'run';
  for (const s of [0, 1]) {
    const sd = s ? 1 : -1;
    while (LD.nx[s] < D + VIEW - 12) { const k = ldPick(K.near), a = K.all[k], sc = rnd(.86, 1.22), d = LD.nx[s] + a.h * sc; if (!stop && Math.random() < .93) LD.near.push({ a, d, sd, x: rnd(6.9, 9.4) + (Math.random() < .2 ? 2.5 : 0), sc, r: rnd(-.22, .22), y: rnd(-.18, .05) }); LD.nx[s] = d + a.h * sc * .86 + (Math.random() < .22 ? rnd(3, 9) : rnd(-.5, 2.2)); }
    while (LD.bx[s] < D + VIEW + 14) { const own = Math.random() < .68, d = LD.bx[s];
      if (own) { const k = ldPick(K.big, 1), a = K.all[k], sc = rnd(.86, 1.24); LD.big.push({ a, d: d + a.h * sc * .8, sd, x: rnd(15.5, 21) + (stop ? 5 : 0), sc, r: rnd(-.3, .3), y: -.1 }); LD.bx[s] = d + a.h * sc * 1.7 + rnd(1, 9); }
      else { let k = ldPick(X.s, 1), p = scPool[k] || (scPool[k] = []), o = p.pop(); if (!o) { o = copyOf(protoS, k, SCENERY, 1); o.palms = o.children.filter(c => c.name == 'palm'); } const bt = ['superyacht', 'sailboat', 'galleon'].includes(k), sc = rnd(.8, 1.05), R = SRAD[k] || 6; o.scale.setScalar(sc); o.rotation.y = bt ? rnd(-.35, .35) + (Math.random() < .5 ? Math.PI : 0) : s ? -.45 : .45; scene.add(o); scen.push({ o, k, d: d + R, x: sd * (rnd(17, 20) + Math.max(0, R - 4)), r: R * sc, sh: SHORE.has(k) }); LD.bx[s] = d + R * 2 + rnd(3, 9); } }
  }
}
function ldDraw(D) {
  for (const id in LD.k) for (const k in LD.k[id].all) for (const m of LD.k[id].all[k].L) m.n = 0;
  const lodZ = TQ.lod * .62;
  for (const L of [LD.near, LD.big]) for (let i = L.length - 1; i >= 0; i--) { const q = L[i], z = D - q.d; if (z > (q.a.big ? 30 : 20)) { L.splice(i, 1); continue; }
    const m = q.a.L[z < -(q.a.big ? lodZ * 1.75 : lodZ) || TI < 1 ? 1 : 0], x = q.sd * (q.x + LD.open * (q.a.big ? 7 : 16)); if (m.n >= m.instanceMatrix.count) continue;
    ldQ.setFromAxisAngle(ldY, (q.sd > 0 ? 0 : Math.PI) + q.r); ldM4.compose(ldP.set(x, q.y - (q.a.big ? 0 : LD.open * 3), z), ldQ, ldS.setScalar(q.sc)); m.setMatrixAt(m.n++, ldM4); }
  for (const id in LD.k) for (const k in LD.k[id].all) for (const m of LD.k[id].all[k].L) { m.visible = m.n > 0; if (m.count !== m.n || m.n) { m.count = m.n; m.instanceMatrix.needsUpdate = true; } }
}
// ---------- the horizon: layered silhouettes drawn in one sheet ----------
const ldHz = new THREE.Mesh(new THREE.PlaneGeometry(520, 74, 1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: Object.assign({ uK: { value: 0 }, uC: { value: new THREE.Color(0x3f8f7a) }, uH: { value: 1 }, uS: { value: 0 }, uP: { value: 0 } }, seaU),
  vertexShader: 'varying vec2 p; void main(){ p=position.xy+vec2(0.,37.); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `varying vec2 p; uniform float uK,uH,uS,uP,uT,uSt; uniform vec3 uC,uHor,uTop,uSun,uSd,uFoam,uDeep; ${KN}
  float r1(float x,float s){ float a=.5,o=0.; for(int i=0;i<4;i++){ o+=a*(1.-abs(kn(vec3(x,s,uP))*2.-1.)); x*=2.13; s+=5.; a*=.5; } return o; }
  void main(){ vec3 c=uHor; float A=0., y=p.y-19.; for(int i=0;i<3;i++){ float f=float(i), sc=.012+.007*f, side=smoothstep(8.+6.*f,70.,abs(p.x+7.*sin(f*3.+uP))), h;
      if(uS>.5&&uS<1.5){ float w=5.5-f*1.1, b=floor(p.x/w), n=kh(vec3(b,f*7.+floor(uP*1.7),3.)); h=(6.+26.*n*n)*(.30+.70*side)*(1.-.18*f); float e=smoothstep(.0,.25,h-y); vec2 q=vec2(fract(p.x/w)*4.,y*1.1); float win=step(.35,fract(q.x))*step(.45,fract(q.y))*step(.55,kh(vec3(b*4.+floor(q.x),floor(q.y),f)))*step(.08,fract(p.x/w))*step(fract(p.x/w),.92); vec3 col=mix(uHor*.75,uC*.55,.35+.25*f); vec3 lc=mix(vec3(.2,.95,1.),vec3(1.,.25,.85),step(.5,kh(vec3(b,2.,f)))); col+=lc*win*(.25+.22*f); col+=lc*smoothstep(.5,.0,abs(h-y-.4))*.55; c=mix(c,col,e); A=max(A,e); }
      else { float m=r1(p.x*sc+f*13.7,f*3.1+1.); h=(3.+30.*pow(m,2.2)*uH*(1.-.24*f))*(.16+.84*side); if(uS>2.5&&uS<3.5){ float v=abs(p.x-(f*62.-58.)-20.*sin(uP*2.+f)); h=max(h,(30.-f*4.)*uH*(1.-smoothstep(3.,40.,v)*1.02)-smoothstep(4.5,0.,v)*3.); }
        float e=smoothstep(.0,.35,h-y), sl=r1(p.x*sc*2.2+y*.03,f+9.), li=.78+.44*smoothstep(.35,.75,sl); vec3 col=mix(uHor,uC,(.42+.22*f))*li;
        if(uS>1.5&&uS<2.5) col=mix(col,vec3(.93,.97,1.),smoothstep(.30,.62,(y+6.*(sl-.5))/max(h,4.))*.7); if(uS>2.5&&uS<3.5){ float lv=smoothstep(.06,.0,abs(kn(vec3(p.x*.22,y*.10,f))-.5))*smoothstep(1.,.3,y/max(h,1.)); col+=vec3(1.,.32,.05)*lv*.9; }
        col=mix(col,uHor,smoothstep(6.,-2.,y)*.5); c=mix(c,col,e); A=max(A,e); } }
    gl_FragColor=vec4(c,A*uK*(1.-.55*uSt)); }` }));
ldHz.frustumCulled = false; ldHz.renderOrder = 3; ldHz.visible = false; scene.add(ldHz);
// ---------- gulls ----------
const ldG = (() => { const P = [0, 0, .34, .05, .02, -.05, -.05, .02, -.05, 0, .01, -.42, .05, .02, .12, .62, .12, .02, .05, .02, -.12, .62, .12, .02, 1.25, .02, -.22, .50, .10, -.18, -.05, .02, .12, -.62, .12, .02, -.05, .02, -.12, -.62, .12, .02, -1.25, .02, -.22, -.50, .10, -.18], I = [0, 1, 2, 1, 3, 2, 4, 5, 6, 6, 5, 9, 5, 8, 9, 10, 12, 11, 12, 15, 11, 11, 15, 14], g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I.filter(i => i < 16));
  const m = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: seaU, vertexShader: 'varying float a; uniform float uT; void main(){ vec3 p=position; float f=sin(uT*7.+instanceMatrix[3][0]*2.)*.5+.12, w=abs(p.x); p.y+=f*w*.55-step(.9,w)*f*.22; a=w; vec4 q=viewMatrix*instanceMatrix*vec4(p,1.); q.y-=q.z*q.z*.0005; gl_Position=projectionMatrix*q; }', fragmentShader: 'varying float a; uniform vec3 uHor,uSun; void main(){ gl_FragColor=vec4(mix(mix(vec3(1.),uSun,.2),vec3(.16,.19,.24),smoothstep(.92,1.08,a))*mix(vec3(1.),uHor,.25),1.); }' }), 14); m.count = 0; m.frustumCulled = false; scene.add(m); noRef.push(m); return m; })(); const ldB = []; let ldBT = 2;
function ldBirds(dt, D) {
  const w = WORLDS[worldI].id, on = w != 'deep' && w != 'neon' && w != 'volcano' && !G.cave && TI > 0; ldBT -= dt; if (on && ldBT < 0 && ldB.length < 8 && !(G.ev && G.s == 'run')) { ldBT = rnd(5, 10); const s = Math.random() < .5 ? -1 : 1, d = D + rnd(70, 110), y = rnd(7, 13), n = 3 + (Math.random() * 4 | 0); for (let i = 0; i < n; i++) ldB.push({ x: s * (14 + i * 1.5 + rnd(1)), y: y + rnd(-1, 1), d: d + i * 1.6 + rnd(1), vx: -s * rnd(2.2, 3.2), vz: rnd(4, 9), p: rnd(6) }); }
  let n = 0; for (let i = ldB.length - 1; i >= 0; i--) { const b = ldB[i]; b.x += b.vx * dt; b.d += b.vz * dt; const z = D - b.d; if (z > 12 || Math.abs(b.x) > 34 || !on) { ldB.splice(i, 1); continue; } if (n > 13) continue; ldQ.setFromAxisAngle(ldY, Math.atan2(b.vx, -b.vz)); ldM4.compose(ldP.set(b.x, b.y + Math.sin(G.t * .8 + b.p) * .5, z), ldQ, ldS.setScalar(.95)); ldG.setMatrixAt(n++, ldM4); } ldG.count = n; ldG.visible = n > 0; if (n) ldG.instanceMatrix.needsUpdate = true;
}
// ---------- joined to the world ----------
{ const as = addScenery, ss = stepScenery, rs = resetScenery, sh = stepShores; let pT = 0;
  addScenery = function (D) { if (ldHas()) ldAdd(D); else as(D); };
  resetScenery = function () { rs(); ldStart(-80); };
  stepScenery = function (D, t) {
    const w = WORLDS[worldI], run = G.s == 'run', dt = Math.min(.1, Math.max(0, t - pT)); pT = t; if (!LD.load[w.id]) ldLoad(w.id).then(() => { if (WORLDS[worldI].id == w.id && LD.k[w.id] && !LD.near.length) { for (const s of scen) { scene.remove(s.o); scPool[s.k].push(s.o); } scen.length = 0; ldStart(G.D - 40); } });
    if (LD.id != w.id) { LD.id = w.id; const h = LDX[w.id].hz, U = ldHz.material.uniforms; U.uS.value = h[0]; U.uH.value = h[1]; U.uC.value.set(h[2]); }
    const ev = run && G.ev && (G.ev.phase != 'wait' || G.ev.at - D < 60); LD.open += ((ev || tube_.k > .05 ? 1 : 0) - LD.open) * Math.min(1, dt * 1.6); if (LD.open < .002) LD.open = 0;
    ss(D, t); ldDraw(D); ldBirds(dt, D); ldHz.visible = w.id != 'deep' && TI > 0 && !(tube_.k > .5); ldHz.position.set(camera.position.x * .9, 37 - 33, camera.position.z - 172); ldHz.material.uniforms.uP.value = D * .00022 + worldI * 3.1; ldHz.material.uniforms.uK.value = 1 - .8 * wxT.fog;
  };
  seaU.uBk = { value: 0 }; stepShores = function (o, D) { sh(o, D); const k = ldHas() && WORLDS[worldI].id != 'deep' ? 1 - LD.open : 0; seaU.uBk.value += (k - seaU.uBk.value) * .04; };
}
