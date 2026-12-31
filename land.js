// The land on both sides of the track: banks close to the lanes, tall landmarks behind them and mountains on the horizon.
// Every piece is sculpted once (wd-*.js, one file per map) and drawn many times with instancing; far pieces use a lighter shape.
const WD = {}, LD = { k: {}, near: [], big: [], nx: [0, 0], bx: [0, 0], open: 0, id: '', load: {}, last: [], u: { uT: seaU.uT, uD: seaU.uD, uBp: { value: 1 } } };
const LDX = { // what may stand in the big places of a map besides its own landmarks (older models), and how the horizon looks
  tropic: { s: ['lighthouse', 'superyacht', 'sailboat', 'sailboat'], hz: [0, 1.0, 0x3f8f7a] }, neon: { s: ['neontower', 'neontower', 'neonpalm'], hz: [1, 1.25, 0x3a1c8a] }, frozen: { s: ['icevillage', 'sailboat'], hz: [2, 1.25, 0x7fb6d8] }, volcano: { s: ['volcano', 'galleon'], hz: [3, 1.2, 0x4a1c22] },
  atlantis: { s: ['temple', 'ruins'], hz: [0, .8, 0x1f7f78] }, pirate: { s: ['skull', 'galleon', 'galleon', 'wreck'], hz: [0, 1.1, 0x5f7a5a] }, sunset: { s: ['sailboat', 'superyacht', 'sailboat', 'lighthouse'], hz: [0, .8, 0x9a5a72] }, storm: { s: ['lighthouse', 'wreck'], hz: [0, 1.35, 0x2c3d4a] }, deep: { s: ['wreck', 'ruins'], hz: [4, 1, 0x0c5f80] } };
const ldMat = () => {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .86, metalness: 0, envMapIntensity: .55 }); m.onBeforeCompile = s => {
    Object.assign(s.uniforms, LD.u);
    s.vertexShader = 'attribute vec4 kk; varying vec3 vKp; varying vec4 vKk; varying float vWz; uniform float uT,uD;\n' + s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed=position; vKp=position; vKk=kk; vWz=position.z;
      #ifdef USE_INSTANCING
      vWz=(instanceMatrix*vec4(position,1.)).z-uD;
      { float a=kk.x*kk.x*.55, q=instanceMatrix[3][0]*.7+position.z*.35+position.x*.2; transformed.x+=(sin(uT*1.5+q)+.45*sin(uT*3.3+q*1.7))*a; transformed.z+=cos(uT*1.2+q*1.3)*a*.7; transformed.y+=sin(uT*2.1+q*2.)*a*.22; vKp+=vec3(floor(instanceMatrix[3][0]*7.),0.,0.)*.13; }
      #endif`);
    s.fragmentShader = 'varying vec3 vKp; varying vec4 vKk; varying float vWz; uniform float uT,uBp;\n' + KN + '\nfloat ldH,ldR; vec3 ldG=vec3(0.);\nfloat ldHt(vec3 p,float v,float q){ float a=kn(p*vec3(1.1,2.6,1.1)), b=kn(p*vec3(3.1,1.2,3.1)+7.), w=.12+q; return kn(p*7.)*.35*(1.-smoothstep(.02,.10,q))+a*.4-smoothstep(w,.0,abs(b-.5+.12*(a-.5)))*smoothstep(.35,.6,a)*.62*v-smoothstep(.36,.5,fract(p.y*.9+a*.9))*smoothstep(.68,.5,fract(p.y*.9+a*.9))*.26; }\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      ldH=0.; ldR=0.; float far=smoothstep(95.,30.,vViewPosition.z);
      if(vKk.x<.03&&vKk.y<.03&&vKk.z<.06&&far>0.){ // bare rock and sand: cracks, strata and grain
        vec3 p=vKp; float a=kn(p*vec3(1.1,2.6,1.1)), b=kn(p*vec3(3.1,1.2,3.1)+7.), c=kn(p*7.), cr=smoothstep(.10,.0,abs(b-.5+.12*(a-.5)))*smoothstep(.35,.6,a), st=smoothstep(.42,.5,fract(p.y*.9+a*.9))*smoothstep(.62,.5,fract(p.y*.9+a*.9)); ldR=far;
        float g=dot(diffuseColor.rgb,vec3(.3,.6,.1)), veg=smoothstep(.02,.10,diffuseColor.g-max(diffuseColor.r,diffuseColor.b)); float k=far*(1.-veg*.7); diffuseColor.rgb*=1.+((c-.5)*.34+(a-.5)*.30)*far; diffuseColor.rgb*=1.-.50*cr*k-.22*st*k; ldH=1.-veg; }
      else if(vKk.x>.03) diffuseColor.rgb*=.86+.30*kn(vKp*5.);
      if(vKk.w>.05&&vKk.w<.15){ // glass: the open sea outside, with rays of light, fish and something very large
        float an=atan(vKp.y,abs(vKp.x)), h=an/1.571, z=vWz; vec3 sea=mix(vec3(.02,.13,.24),vec3(.10,.55,.68),smoothstep(-.1,1.,h)); float ray=smoothstep(.45,.95,kn(vec3(z*.35+h*2.2,uT*.25,3.)))*h; sea+=vec3(.25,.50,.48)*ray*.55; sea+=vec3(.5,.9,.95)*pow(kn(vec3(z*1.3,h*7.,uT*.8)),6.)*h*1.2;
        for(int i=0;i<3;i++){ float f=float(i), L=i==0?22.:i==1?9.:7., c=38.-7.*f, w=mod(z*(vKp.x>0.?1.:-1.)+uT*(2.2+f*1.9)+f*23.,c)-c*.5; vec2 q=vec2(w/L,(h-.42-.17*sin(f*2.+floor((z+uT*2.)/c)))*(i==0?.85:1.35)); q.y+=.03*sin(uT*2.-q.x*5.); float b=.15*pow(max(0.,1.-pow(abs(q.x)*2.,2.2)),.7)*(q.x>0.?1.:.75), d=abs(q.y)-b; d=min(d,max(abs(q.x+.52)-.05-abs(q.y)*.25,abs(q.y)-.13)); d=min(d,max(abs(q.x-.02+q.y*.5)-.06,abs(q.y-.16)-.09)); sea=mix(sea,vec3(.01,.08,.15),smoothstep(.02,-.01,d)*(.92-.12*f)); }
        vec2 g=vec2(z*.42+uT*.8,h*5.); vec2 ig=floor(g); float r=kh(vec3(ig,5.)); vec2 fg=fract(g)-.5; fg.x*=.8; sea=mix(sea,mix(vec3(1.,.75,.3),vec3(.5,.95,1.),step(.86,r)),step(.78,r)*smoothstep(.15,.11,length(fg*vec2(1.,2.1)))*.95); diffuseColor.rgb=sea*.10; ldG=sea; }
      if(vKk.w>.2){ float n=kn(vec3(vKp.z*3.2,vKp.y*.55+uT*3.6,vKp.x*2.))*.6+kn(vec3(vKp.z*8.,vKp.y*1.1+uT*6.,1.))*.4; if(vKk.y<.05){ diffuseColor.rgb=mix(vec3(.16,.50,.62),vec3(.93,.98,1.),smoothstep(.30,.66,n)); } else diffuseColor.rgb=mix(vec3(.75,.06,.0),vec3(1.,.72,.12),smoothstep(.35,.7,n)); }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.16,vKk.z);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      if(ldR>0.&&uBp>0.){ vec3 dx=dFdx(vViewPosition), dy=dFdy(vViewPosition), q1=cross(dy,normal), q2=cross(normal,dx); float det=dot(dx,q1); vec3 kx=dFdx(vKp), ky=dFdy(vKp); float lx=max(length(kx),1e-5), ly=max(length(ky),1e-5), sx=max(1.,.035/lx), sy=max(1.,.035/ly), q=max(lx,ly), h0=ldHt(vKp,ldH,q); vec2 dh=vec2((ldHt(vKp+kx*sx,ldH,q)-h0)/sx,(ldHt(vKp+ky*sy,ldH,q)-h0)/sy); vec3 g=sign(det)*(dh.x*q1+dh.y*q2)*.22*ldR*uBp; float gl=length(g), ad=abs(det); g*=min(1.,1.15*ad/max(gl,1e-9)); normal=normalize(ad*normal-g); } // the height is measured a step to the side, not read from the neighbouring dot: smooth relief without stairs`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=ldG*.42+diffuseColor.rgb*vKk.y*(1.5+.35*sin(uT*2.3+vKp.x*3.+vKp.y)); if(vKk.w>.2&&vKk.y<.05) totalEmissiveRadiance+=diffuseColor.rgb*.22;');
  }; m.side = THREE.DoubleSide; m.extensions = { derivatives: true }; m.shadowSide = THREE.DoubleSide; return m;
};
const ldM4 = new THREE.Matrix4(), ldQ = new THREE.Quaternion(), ldP = new THREE.Vector3(), ldS = new THREE.Vector3(), ldY = new THREE.Vector3(0, 1, 0), LDN = 14;
async function ldMake(id) { // turns a file into instanced meshes, one piece after the other
  if (LD.k[id] || !WD[id]) return; const W = WD[id], K = { near: [], big: [], all: {} }; LD.mat = LD.mat || ldMat();
  for (const k in W) { await rest(); const D = W[k], A = { position: new THREE.BufferAttribute(scl(krBuf(D.p, Int16Array), D.s), 3), normal: new THREE.BufferAttribute(pad4(krBuf(D.n, Int8Array), Int8Array, 0), 4, true), color: new THREE.BufferAttribute(pad4(krBuf(D.c, Uint8Array), Uint16Array, 65535, W22), 4, true), kk: new THREE.BufferAttribute(krBuf(D.k, Uint8Array), 4, true) };
    const tn = k[0] == 't' || k[0] == 'g', big = k[0] == 'l' || tn, n = tn ? 9 : big ? 9 : LDN, L = [D.i, D.l].map((ix, far) => { const g = new THREE.BufferGeometry(); for (const q in A) g.setAttribute(q, A[q]); g.setIndex(new THREE.BufferAttribute(krBuf(ix, Uint16Array), 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 999); const m = new THREE.InstancedMesh(g, LD.mat, n); m.count = 0; m.frustumCulled = false; m.castShadow = !big || tn; m.receiveShadow = !far; m.visible = false; scene.add(m); return m; });
    let r = 0, zr = 0; const P = A.position.array; for (let i = 0; i < P.length; i += 3) { r = Math.max(r, P[i]); zr = Math.max(zr, Math.abs(P[i + 2])); } let top = 0; for (let i = 1; i < P.length; i += 3) top = Math.max(top, Math.abs(P[i])); K.all[k] = { L, w: r, h: zr, big, R: Math.hypot(r, zr, top) }; W[k] = null; if (window.ready) { await rest(); warm([L[0]]); } if (!tn) (big ? K.big : K.near).push(k); }
  WD[id] = null; if (!window.ready) warm(Object.values(K.all).map(a => a.L[0])); LD.k[id] = K;
}
const scl = (a, s) => { const n = a.length, o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = a[i] * s; return o; }, pad4 = (a, T, w, lut) => { const n = a.length / 3, o = new T(n * 4); for (let i = 0, j = 0, k = 0; i < n; i++) { for (let q = 0; q < 3; q++) o[j++] = lut ? lut[a[k++]] : a[k++]; o[j++] = w; } return o; };
// a map that lies behind you gives its memory back; only this one, the next one and what a tunnel still needs stay
let ldFT = 0; function ldFree() {
  const t = performance.now(); if (t < ldFT) return; ldFT = t + 4000; const keep = new Set([WORLDS[worldI].id, nextMap().id, WORLDS[mapI()].id, ...TN.list.map(t => t.id)]); for (const id of [...keep]) keep.add('tn_' + id);
  for (const id in LD.k) { if (keep.has(id) || !LD.load[id]) continue; if ([...LD.near, ...LD.big].some(q => Object.values(LD.k[id].all).includes(q.a))) continue; for (const a of Object.values(LD.k[id].all)) for (const m of a.L) { scene.remove(m); m.geometry.dispose(); m.dispose(); } delete LD.k[id]; delete LD.load[id]; return; } // one map at a time
}
const ldLoad = id => LD.load[id] || (LD.load[id] = addScript('wd-' + id + '.js').then(() => ldMake(id)).catch(() => { LD.load[id] = null; }));
const ldHas = () => LD.k[WORLDS[worldI].id];
const ldPick = (L, n = 2) => { let k, t = 0; do k = pick(L); while (LD.last.slice(-n).includes(k) && ++t < 9); LD.last.push(k); if (LD.last.length > 6) LD.last.shift(); return k; };
function ldClear() { LD.near.length = LD.big.length = 0; }
function ldStart(D) { ldClear(); LD.nx = [D + 4, D - 3]; LD.bx = [D + 22, D + 6]; }
function ldAdd(D) {
  const K = ldHas(); if (!K) return; const end = Math.min(D + VIEW, tnCap()); const w = WORLDS[worldI].id, X = LDX[w], stop = G.ev && G.s == 'run';
  for (const s of [0, 1]) {
    const sd = s ? 1 : -1;
    while (LD.nx[s] < end - 12) { const k = ldPick(K.near), a = K.all[k], sc = rnd(.86, 1.22), d = LD.nx[s] + a.h * sc; if (!stop && Math.random() < .93) LD.near.push({ a, d, sd, x: rnd(6.9, 9.4) + (Math.random() < .2 ? 2.5 : 0), sc, r: rnd(-.22, .22), y: rnd(-.18, .05) }); LD.nx[s] = d + a.h * sc * .86 + (Math.random() < .22 ? rnd(3, 9) : rnd(-.5, 2.2)); }
    while (LD.bx[s] < end + 14) { const own = Math.random() < .68, d = LD.bx[s];
      if (own) { const k = ldPick(K.big, 1), a = K.all[k], sc = rnd(.86, 1.24); LD.big.push({ a, d: d + a.h * sc * .8, sd, x: rnd(15.5, 21) + (stop ? 5 : 0), sc, r: rnd(-.3, .3), y: -.1 }); LD.bx[s] = d + a.h * sc * 1.7 + rnd(1, 9); }
      else { let k = ldPick(X.s, 1), p = scPool[k] || (scPool[k] = []), o = p.pop(); if (!o) { o = copyOf(protoS, k, SCENERY, 1); o.palms = o.children.filter(c => c.name == 'palm'); } const bt = ['superyacht', 'sailboat', 'galleon'].includes(k), sc = rnd(.8, 1.05), R = SRAD[k] || 6; o.scale.setScalar(sc); o.rotation.y = bt ? rnd(-.35, .35) + (Math.random() < .5 ? Math.PI : 0) : s ? -.45 : .45; scene.add(o); scen.push({ o, k, d: d + R, x: sd * (rnd(17, 20) + Math.max(0, R - 4)), r: R * sc, sh: SHORE.has(k) }); LD.bx[s] = d + R * 2 + rnd(3, 9); } }
  }
}
// in a run what is behind you is gone; in the intro, the menus and the opening shot the camera looks back, so it stays until it is far away
// the land belongs to the ride: in the intro and the menus there is only sea and sky. The Maps page shows it, because there you choose the place
const ldOn = () => G.s == 'run' || G.s == 'pause' || G.s == 'over' || G.s == 'menu' && G.view == 'maps';
function ldDraw(D) { LD.D = D; const back = G.s == 'run' && !(G.cin >= 0) && !cutRef ? 0 : 75; for (const L of [LD.near, LD.big]) { let j = 0; for (let i = 0; i < L.length; i++) { const q = L[i]; if (D - q.d <= (q.a.big ? 30 : 20) + back) L[j++] = q; } L.length = j; } ldFree(); }
const ldFr = new THREE.Frustum(), ldVP = new THREE.Matrix4(), ldSp = new THREE.Sphere();
const ldSees = (x, y, z, r) => { ldSp.center.set(x, y, z); for (let i = 0; i < 4; i++) { const p = ldFr.planes[i]; if (Math.abs(p.normal.y) < .5 && p.distanceToPoint(ldSp.center) < -r) return false; } return true; }; // left and right only: the mirror in the water looks from below
window.ldFill = mirror => { // right before the picture is drawn, with the camera where it really is: near pieces first, so they hide the far ones
  const D = LD.D; if (D === undefined) return; ldFr.setFromProjectionMatrix(ldVP.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)); for (const id in LD.k) for (const k in LD.k[id].all) for (const m of LD.k[id].all[k].L) m.n = 0;
  const lodZ = TQ.lod * .62; LD.u.uBp.value = TI < 2 ? 0 : 1;
  if (ldOn()) for (const L of [LD.near, LD.big]) for (let i = 0; i < L.length; i++) { const q = L[i], z = D - q.d;
    if (mirror && z < -118) continue; const m = q.a.L[Math.abs(z) > (q.a.big ? lodZ * 1.75 : lodZ) || TI < 1 || mirror ? 1 : 0], x = q.sd * (q.x + LD.open * (q.a.big ? 7 : 16)); if (m.n >= m.instanceMatrix.count && (LD.full = (LD.full || 0) + 1) || !ldSees(x, 0, z, q.a.R * q.sc + 5)) continue;
    ldQ.setFromAxisAngle(ldY, (q.sd > 0 ? 0 : Math.PI) + q.r); ldM4.compose(ldP.set(x, q.y - (q.a.big ? 0 : LD.open * 3) - Math.max(0, z - 74) * .55, z), ldQ, ldS.setScalar(q.sc)); m.setMatrixAt(m.n++, ldM4); }
  tnDraw(D, mirror);
  for (const id in LD.k) for (const k in LD.k[id].all) for (const m of LD.k[id].all[k].L) { m.visible = m.n > 0; if (m.count !== m.n || m.n) { m.count = m.n; m.instanceMatrix.needsUpdate = true; } }
};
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
// ---------- tunnels: a sculpted gateway, a long inside made of pieces, and daylight at the end ----------
const TN = { list: [], SL: 16, N: 6, in: 0, was: false }; // s: where it begins, id: whose stone it is, n: pieces, gate: leads to the next map
const tnK = id => LD.k['tn_' + id], tnGate = () => TN.list.find(t => t.gate), tnReady = () => !!tnK(nextMap().id) && !!LD.k[nextMap().id];
const tnOver = (back, ahead) => TN.list.some(t => G.D + ahead > t.s - 1 && G.D - back < t.s + t.n * TN.SL + 3); // is there rock overhead, from so far behind to so far ahead
const tnCap = () => G.s == 'run' && !G.ev && tnReady() && G.wAt - G.D < VIEW + 60 && !(tnGate() && tnGate().done) ? G.wAt - 5 : 1e9;
function tnStep(D) {
  const run = G.s == 'run' || G.s == 'over'; if (!run) { TN.list.length = 0; TN.in = 0; tnSun.visible = false; return; }
  if (worldI >= 0 && G.wAt - D < 520 && G.wAt < 1e8) { const w = nextMap().id; if (!LD.load[w]) ldLoad(w); else if (!LD.load['tn_' + w] && LD.k[w]) ldLoad('tn_' + w); }
  let g = tnGate(); if (g && !g.done && (G.ev || Math.abs(g.s - G.wAt) > .1)) { if (G.ev) TN.list.splice(TN.list.indexOf(g), 1); else g.s = G.wAt; } else if (!g && !G.ev && G.wAt - D < VIEW + 12 && G.wAt > D && tnReady()) TN.list.push(g = { s: G.wAt, id: nextMap().id, n: TN.N, gate: 1, hor: new THREE.Color(nextMap().hor) });
  TN.in = 0; for (let i = TN.list.length - 1; i >= 0; i--) { const t = TN.list[i], e = t.s + t.n * TN.SL; if (D > e + 16) { TN.list.splice(i, 1); continue; } if (D > t.s - 2 && D < e) TN.in = Math.min(1, (D - t.s + 2) / 14, (e - D) / 16 + .15); }
}
const tnSun = new THREE.Mesh(new THREE.PlaneGeometry(17, 13), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uK: { value: 0 }, uC: { value: new THREE.Color() } }, vertexShader: 'varying vec2 p; void main(){ p=uv; vec4 m=modelViewMatrix*vec4(position,1.); m.y-=m.z*m.z*.0005; gl_Position=projectionMatrix*m; }', fragmentShader: 'varying vec2 p; uniform float uK; uniform vec3 uC; void main(){ float r=length((p-vec2(.5,.34))*vec2(1.,1.15)); gl_FragColor=vec4(mix(uC,vec3(1.),smoothstep(.42,.05,r)*.55),uK*smoothstep(.62,.40,r)); }' })); tnSun.frustumCulled = false; tnSun.renderOrder = 4; tnSun.visible = false; scene.add(tnSun);
function tnDraw(D, mirror) {
  let sun = null; for (const t of TN.list) { const K = tnK(t.id); if (!K) continue; const put = (k, z, ry) => { const L = K.all[k].L, m = L[z < (mirror ? -20 : -52) || TI < 1 ? 1 : 0]; if (m.n >= m.instanceMatrix.count && (LD.full = (LD.full || 0) + 1) || z > 26 || z < -VIEW - 20) return; ldQ.setFromAxisAngle(ldY, ry); ldM4.compose(ldP.set(0, -.12, z), ldQ, ldS.setScalar(1)); m.setMatrixAt(m.n++, ldM4); };
    if (t.gate || t.face) put('g0', D - t.s - .5, 0); for (let i = 0; i < t.n; i++) put(i % 2 ? 't1' : 't0', D - t.s - 2 - (i + .5) * TN.SL, 0); if (t.gate) sun = t; }
  tnSun.visible = !!sun; if (sun) { const z = D - sun.s - 2 - sun.n * TN.SL; tnSun.position.set(0, 4.6, z); tnSun.material.uniforms.uC.value.copy(sun.hor); tnSun.material.uniforms.uK.value = sun.done ? Math.max(0, Math.min(1, (-z - 26) / 46)) : 1; }
}
// ---------- joined to the world ----------
{ const as = addScenery, ss = stepScenery, rs = resetScenery, sh = stepShores; let pT = 0;
  addScenery = function (D) { if (ldHas()) ldAdd(D); else as(D); };
  resetScenery = function () { rs(); TN.list.length = 0; ldStart(-80); };
  const sm = stepMaps, rg = rowGate, tv = travel, md = MODELS.cave, st2 = storm_;
  rowGate = function (d) { if (!tnReady()) return rg(d); const L = TN.N * TN.SL; if (G.ev || d < G.wAt - 40 || d > G.wAt + L + 6) return false; line(1, G.wAt - 26, 10); for (let i = 0; i < 4; i++) line(1 + Math.round(Math.sin(i * 2.1)), G.wAt + 14 + i * 19, 7); G.next = G.wAt + L + Math.max(20, G.sp * .75); G.safe = 1; return true; };
  travel = function () { const g = tnGate(); if (!g || !tnK(g.id)) return tv(); if (G.D < g.s + 15) return; tnTravel(g); };
  stepMaps = function (dt, run) { sm(dt, run); if (gate.g && (tnReady() && G.s == 'run' || TN.list.length)) gate.g.visible = false; };
  MODELS.cave = () => new THREE.Group(); const ob = obj; obj = function (key, lane, d, x) { const o = ob(key, lane, d, x); if (key == 'cave') { const id = WORLDS[worldI].id; o.f = Object.assign({}, o.f, { hl: 24 }); if (!LD.load['tn_' + id]) ldLoad('tn_' + id); TN.list.push({ s: d - 26, id, n: 3, face: 1 }); } return o; };
  storm_ = function (dt) { st2(dt); if (TN.in > 0) sunL.intensity *= 1 - .45 * TN.in; };
  stepScenery = function (D, t) {
    const w = WORLDS[worldI], run = G.s == 'run', dt = Math.min(.1, Math.max(0, t - pT)); pT = t; if (!LD.load[w.id]) ldLoad(w.id).then(() => { if (WORLDS[worldI].id == w.id && LD.k[w.id] && !LD.near.length) { for (const s of scen) { scene.remove(s.o); scPool[s.k].push(s.o); } scen.length = 0; ldStart(G.D - 40); } });
    if (LD.id != w.id) { LD.id = w.id; const h = LDX[w.id].hz, U = ldHz.material.uniforms; U.uS.value = h[0]; U.uH.value = h[1]; U.uC.value.set(h[2]); }
    const ev = run && G.ev && (G.ev.phase != 'wait' || G.ev.at - D < 60); LD.open += ((ev || tube_.k > .05 ? 1 : 0) - LD.open) * Math.min(1, dt * 1.6); if (LD.open < .002) LD.open = 0;
    tnStep(D); ss(D, t); const see = ldOn(); for (const s of scen) if (s.o.visible != see) s.o.visible = see; ldDraw(D); ldBirds(dt, D); ldHz.visible = see && w.id != 'deep' && TI > 0 && !(tube_.k > .5); ldHz.position.set(camera.position.x * .9, 37 - 33, camera.position.z - 172); ldHz.material.uniforms.uP.value = D * .00022 + worldI * 3.1; ldHz.material.uniforms.uK.value = 1 - .8 * wxT.fog;
  };
  seaU.uBk = { value: 0 }; stepShores = function (o, D) { sh(o, D); const on = ldOn(); if (!on) for (const v of seaU.uIsl.value) v.set(0, 999, 1, 0); const k = on && ldHas() && WORLDS[worldI].id != 'deep' ? 1 - LD.open : 0; seaU.uBk.value += (k - seaU.uBk.value) * .04; };
}

function tnTravel(g) { // in the dark of the tunnel the sea behind it becomes the next one: no flash, no jump
  const w = nextMap(), first = !hasMap(w.id), down = nextI() == DEEP, D = G.D; if (down) G.back = (worldI + 1) % DEEP; worldI = nextI(); setWorld(worldI, true); G.wxT = rnd(7, 12); stepGrade(0, true); g.done = 1; G.wAt = g.s + MAP_LEN; G.maps = (G.maps || 0) + 1;
  for (const s of scen) { scene.remove(s.o); scPool[s.k].push(s.o); } scen.length = 0; for (const a of life.splice(0)) give(a.m); lifeT = 4; const e = g.s + g.n * TN.SL + 3; ldClear(); LD.nx = [e, e + 3]; LD.bx = [e + 6, e + 14]; addScenery(D);
  Snd.w = w; Snd.play('warp'); buzz([20, 30, 70]); G.score += 200; count('maps'); if (worldI == DEEP) count('dive'); if (first) { save.maps.push(w.id); store(); G.got += 50; } setTimeout(() => G.s == 'run' && UI.show('map', w[save.lang], first ? 'New map unlocked · +50 coins' : 'Map bonus +200', 2300), 900);
}
