// The Kraken: a sculpted boss with eight arms that really bend, five attacks and a rage at the end.
// Every arm is a chain of bones with weight and momentum. What you see is what you hit: the hit test runs along the same bones.
const KR = { ready: false, k: 0, rage: 0, L: 15, NB: 18, arms: [], strips: [], rings: [], Z: 60, S: 11, next: 0, seen: false };
delete MODELS.tentacle; delete MODELS.kraken; delete ITEMS.kraken; delete DEF.tentacle; delete CAMH.tentacle; // the old one
MODELS.krArm = () => new THREE.Group(); DEF.krArm = { hw: .8, hl: .8, top: 9, deco: 1 };
KR.load = () => KR.p || (KR.p = addScript('kraken-geo.js').then(krMake).catch(() => { KR.p = null; }));

// ---------- skin ----------
const krU = { uT: tentacleTime, uGo: { value: 1 }, uRg: { value: 0 }, uEy: { value: 0 }, uBr: { value: 0 }, uPu: { value: .3 }, uGz: { value: new THREE.Vector3(0, 0, 1) }, uLid: { value: 0 } };
const KN = `float kh(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float kn(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(kh(i),kh(i+vec3(1,0,0)),f.x),mix(kh(i+vec3(0,1,0)),kh(i+vec3(1,1,0)),f.x),f.y),mix(mix(kh(i+vec3(0,0,1)),kh(i+vec3(1,0,1)),f.x),mix(kh(i+vec3(0,1,1)),kh(i+vec3(1,1,1)),f.x),f.y),f.z); }`;
const krFog = s => { s.fragmentShader = s.fragmentShader.replace('#include <fog_fragment>', THREE.ShaderChunk.fog_fragment.replace('gl_FragColor.rgb = mix(', 'fogFactor=min(fogFactor*.62,.13); gl_FragColor.rgb = mix(')); }; // it stays dark and near in the mist
function krMat(arm) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .40, metalness: .08, envMapIntensity: .40, skinning: !!arm });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, krU);
    s.vertexShader = 'attribute vec2 kg; varying vec3 vKp; varying vec2 vKg; uniform float uT,uBr;\n' + s.vertexShader.replace('#include <begin_vertex>', arm ? 'vec3 transformed=position; vKp=position; vKg=kg;' : `vec3 transformed=position; vKp=position; vKg=kg;
      { float t=kg.x, an=atan(position.x,position.z); vec2 o=vec2(position.x,position.z); vec2 sd=normalize(vec2(-o.y,o.x)+1e-5); float w=t*t; // the arms of the body
        transformed.xz+=sd*sin(uT*1.5-t*4.+an*3.)*.085*w; transformed.y+=cos(uT*1.2-t*3.5+an*5.)*.05*w; transformed.xz+=normalize(o+1e-5)*sin(uT*1.1+an*2.)*.04*w;
        float mn=smoothstep(.42,1.1,position.y)*(1.-step(.01,t)); transformed+=normal*(uBr*.035+sin(uT*1.9-position.y*3.)*.010)*mn; float h=max(0.,position.y-.5); transformed.x+=sin(uT*.9)*h*h*.10; transformed.z+=sin(uT*.7+1.)*h*h*.06;
        float fn=smoothstep(.52,1.,abs(position.x))*smoothstep(.45,.6,position.y); transformed.z+=sin(uT*2.6-abs(position.x)*5.)*.09*fn; }`);
    s.fragmentShader = 'varying vec3 vKp; varying vec2 vKg; uniform float uT,uGo,uRg;\n' + KN + '\nfloat kH;\n' + s.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 kq=vKp*${arm ? '1.9' : '15.'}; kH=kn(kq)*.6+kn(kq*2.7)*.4; diffuseColor.rgb*=.62+.46*kH;`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+(kH-.5)*.34,.14,1.);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { vec3 dx=dFdx(vViewPosition), dy=dFdy(vViewPosition), kra1=cross(dy,normal), kra2=cross(normal,dx); float det=dot(dx,kra1), k=${arm ? '.055' : '.26'}*smoothstep(170.,40.,vViewPosition.z)+.02; vec3 g=sign(det)*(dFdx(kH)*kra1+dFdy(kH)*kra2); normal=normalize(abs(det)*normal-g*k*${arm ? '1.' : '1.'}); }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        { float g=0., tr=0.; vec3 p=vKp;
        ${arm ? `float r=.98*pow(max(.02,1.-clamp(p.y/15.,0.,1.)*.93),.95), a=atan(abs(p.x),-p.z), i=floor((p.y-.54)/.72), s=r*(mod(i,2.)<.5?.23:.14), e=length(vec2((a-.95)*r,p.y-(.9+i*.72)));
          g=smoothstep(s*1.2,s,e)*smoothstep(s*.5,s*.72,e)+smoothstep(s*.36,s*.2,e); float l=abs(a-(1.62+.10*sin(p.y*2.2)))*r; g=max(g,smoothstep(.06,.02,l)*smoothstep(.2,1.2,p.y)*.9); tr=p.y*.9;`
      : `float t=vKg.x, s=vKg.y; if(t>.14){ float ph=t*15., i=floor(ph), q=.10+.02*mod(i,2.); float e=length(vec2((s-.34)*1.15,(fract(ph)-.5)*.115)); q*=.42; g=smoothstep(q*1.2,q,e)*smoothstep(q*.5,q*.72,e)+smoothstep(q*.36,q*.2,e); g=max(g,smoothstep(.020,.006,abs(s-.60-.03*sin(t*40.)))*.9); g*=smoothstep(.16,.24,t); tr=t*7.; }
          else { p.x=abs(p.x); vec4 D[8]; D[0]=vec4(.22,.80,.40,.036); D[1]=vec4(.27,.99,.20,.042); D[2]=vec4(.27,1.16,-.04,.036); D[3]=vec4(.20,1.31,-.28,.030); D[4]=vec4(.50,.80,.12,.030); D[5]=vec4(.50,.97,-.08,.034); D[6]=vec4(.43,1.12,-.30,.028); D[7]=vec4(.52,.60,.02,.024);
            for(int i=0;i<8;i++){ float e=length((p-D[i].xyz)*vec3(1.,1.,.55)), q=D[i].w; g=max(g,smoothstep(q*1.35,q*1.15,e)*smoothstep(q*.62,q*.82,e)+smoothstep(q*.42,q*.25,e)); }
            float v=abs(kn(p*3.4+3.)-.5)*2.; g=max(g,smoothstep(.055,.012,v)*smoothstep(.56,.8,p.y)*smoothstep(.10,.26,p.x)*.55); tr=p.y*5.; }`}
          float pu=.42+.58*pow(.5+.5*sin(tr*1.3-uT*(3.2+uRg*3.)),2.); vec3 gc=mix(vec3(.02,.95,.82),vec3(.55,.10,1.),uRg*(.35+.35*sin(uT*5.)*.5)); totalEmissiveRadiance+=gc*g*pu*uGo*1.55; diffuseColor.rgb*=1.-g*.5;
          float f=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.); totalEmissiveRadiance+=mix(vec3(.05,.20,.34),vec3(.30,.06,.42),uRg)*f*.75; }`);
    krFog(s);
  };
  m.extensions = { derivatives: true }; return m;
}
const krEyeM = () => { const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .12, metalness: 0, envMapIntensity: .9 }); m.onBeforeCompile = s => { Object.assign(s.uniforms, krU); s.vertexShader = 'varying vec3 vE;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvE=normalize(position);');
  s.fragmentShader = 'varying vec3 vE; uniform vec3 uGz; uniform float uPu,uEy,uT,uRg;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
    { vec3 g=normalize(uGz), rx=normalize(cross(vec3(0.,1.,0.),g)), ry=cross(g,rx); vec2 q=vec2(dot(vE,rx),dot(vE,ry)); float d=length(q), a=atan(q.y,q.x), iris=smoothstep(.80,.74,d)*step(0.,dot(vE,g));
      float st=.72+.28*sin(a*23.+sin(a*7.)*2.)*smoothstep(.1,.6,d); vec3 c=mix(vec3(1.,.86,.10),vec3(1.,.36,.0),smoothstep(.22,.74,d))*st; c=mix(c,vec3(1.,.16,.02),uRg*.45*smoothstep(.1,.7,d)); c*=1.-.65*smoothstep(.66,.79,d);
      vec3 w=vec3(.42,.20,.04)*(1.-.4*smoothstep(.8,1.,d)); float pu=smoothstep(1.,.86,length(q/vec2(uPu*.42+.03,.56))); c=mix(w,c,iris); c=mix(c,vec3(.01,.0,.02),pu*iris); diffuseColor.rgb=c*.55; totalEmissiveRadiance+=c*(1.-pu*iris)*uEy; }`); krFog(s); }; return m; };

// ---------- the model ----------
const krBuf = (s, T) => { const a = atob(s), u = new Uint8Array(a.length); for (let i = 0; i < a.length; i++) u[i] = a.charCodeAt(i); return new T(u.buffer); };
function krGeo(D, skin) {
  const p = krBuf(D.p, Int16Array), n = p.length / 3, c = krBuf(D.c, Uint8Array), q = krBuf(D.q, Uint8Array), P = new Float32Array(n * 3), C = new Float32Array(n * 3), K = new Float32Array(n * 2), A = {};
  for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) { P[i * 3 + k] = p[i * 3 + k] * D.s; C[i * 3 + k] = Math.pow(c[i * 4 + k] / 255, 2.2); } K[i * 2] = c[i * 4 + 3] / 255; K[i * 2 + 1] = q[i] / 255; }
  A.position = new THREE.BufferAttribute(P, 3); A.normal = new THREE.BufferAttribute(Float32Array.from(krBuf(D.n, Int8Array), x => x / 127), 3); A.color = new THREE.BufferAttribute(C, 3); A.kg = new THREE.BufferAttribute(K, 2);
  if (skin) { const I = new Uint16Array(n * 4), W = new Float32Array(n * 4), lb = KR.L / (KR.NB - 1); for (let i = 0; i < n; i++) { const t = Math.max(0, Math.min(KR.NB - 1.001, P[i * 3 + 1] / lb)), b = Math.floor(t); I[i * 4] = b; I[i * 4 + 1] = b + 1; W[i * 4 + 1] = t - b; W[i * 4] = 1 - (t - b); } A.skinIndex = new THREE.BufferAttribute(I, 4); A.skinWeight = new THREE.BufferAttribute(W, 4); }
  return [D.i, D.l].map(ix => { const g = new THREE.BufferGeometry(); for (const k in A) g.setAttribute(k, A[k]); g.setIndex(new THREE.BufferAttribute(krBuf(ix, Uint16Array), 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 999); return g; });
}
const krR = u => .98 * Math.pow(1 - Math.min(1, u) * .93, .95); // how thick an arm is, from root to tip
function krMake() {
  const B = KR.body = new THREE.Group(), bm = krMat(false), am = KR.am = krMat(true), G2 = krGeo(KR_DATA.b), GA = KR.ga = krGeo(KR_DATA.a, true); KR.gb = G2;
  const b = KR.bm = new THREE.Mesh(G2[0], bm); b.castShadow = true; B.add(b); const horn = new THREE.MeshStandardMaterial({ color: lin(0x1c1016), roughness: .3, metalness: .25 }), lidM = new THREE.MeshStandardMaterial({ color: lin(0x3a1a72), roughness: .42 }); horn.onBeforeCompile = lidM.onBeforeCompile = krFog;
  KR.eyes = [-1, 1].map(s => { const e = new THREE.Group(), q = new THREE.Mesh(new THREE.SphereGeometry(.122, 28, 20), KR.em || (KR.em = krEyeM())), l = [0, 1].map(k => { const m = new THREE.Mesh(new THREE.SphereGeometry(.1275, 24, 10, 0, 6.2832, 0, Math.PI / 2), lidM); e.add(m); return m; }); e.add(q); e.position.set(s * .268, .272, .512); e.userData.l = l; e.userData.s = s; B.add(e);
    const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: KR.gt || (KR.gt = krGlowT()), color: lin(0xffb020), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 })); gl.position.set(0, 0, .16); gl.scale.setScalar(.9); e.add(gl); e.userData.g = gl; return e; });
  // the beak: two hooked halves deep in the mouth
  KR.beak = [1, -1].map(s => { const P = [], n = 14, m = 10, ix = []; for (let i = 0; i <= m; i++) for (let j = 0; j <= n; j++) { const u = i / m, a = j / n * 6.2832, r = .105 * Math.pow(1 - u, .62) + .002; P.push(Math.cos(a) * r * 1.15, Math.sin(a) * r * .72 + s * .05 - s * u * u * .13, u * .25); } for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) { const k = i * (n + 1) + j; ix.push(k, k + 1, k + n + 1, k + 1, k + n + 2, k + n + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(ix); g.computeVertexNormals(); const q = new THREE.Mesh(g, horn); q.material.side = THREE.DoubleSide; q.position.set(0, -.15, .47); B.add(q); return q; });
  B.visible = false; scene.add(B);
  KR.ice = new THREE.MeshPhysicalMaterial({ color: lin(0x9fe4ff), roughness: .18, clearcoat: 1, emissive: lin(0x2f8fd0), emissiveIntensity: .25, skinning: true });
  for (let i = 0; i < 8; i++) {
    const g = new THREE.Group(), bones = [], inv = []; for (let k = 0; k < KR.NB; k++) { const q = new THREE.Bone(); q.matrixAutoUpdate = false; g.add(q); bones.push(q); inv.push(new THREE.Matrix4().makeTranslation(0, -k * KR.L / (KR.NB - 1), 0)); }
    const m = new THREE.SkinnedMesh(GA[0], am); m.frustumCulled = false; m.castShadow = true; m.bind(new THREE.Skeleton(bones, inv), new THREE.Matrix4()); g.add(m); g.visible = false; scene.add(g);
    const N = KR.NB, F = () => new Float32Array(N); KR.arms.push({ i, g, m, bones, ph: F(), ps: F(), vh: F(), vs: F(), th: F(), ts: F(), P: Array.from({ length: N }, () => new THREE.Vector3()), dip: 1, st: 'idle', x: 0, z: 0, y: 0, sc: 1, a: null, ring: krRing(1), first: true });
  }
  KR.big = krRing(2); KR.shadow = krDecal(6, 10, 5); KR.shock = [krRing(3), krRing(3), krRing(3)]; for (let i = 0; i < 5; i++) KR.strips.push(krDecal(6, 26, 0));
  KR.dome = new THREE.Mesh(new THREE.SphereGeometry(1, 36, 14, 0, 6.2832, 0, Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uT: tentacleTime, uK: { value: 0 }, uC: { value: cur.shal }, uF: { value: cur.foam } }, vertexShader: 'varying vec3 p; uniform float uT,uK; void main(){ p=position; vec3 q=position*(1.+.05*sin(position.x*9.+uT*7.)*sin(position.z*8.-uT*6.)); vec4 m=modelViewMatrix*vec4(q,1.); m.y-=m.z*m.z*.0005; gl_Position=projectionMatrix*m; }', fragmentShader: KN + 'varying vec3 p; uniform float uT,uK; uniform vec3 uC,uF; void main(){ float n=kn(vec3(p.x*7.,p.y*4.+uT*3.,p.z*7.)), f=smoothstep(.45,.75,n+(.4-p.y)*.5); gl_FragColor=vec4(mix(uC,uF,f),uK*(.62+.38*f)); }' })); KR.dome.visible = false; scene.add(KR.dome); noRef.push(KR.dome);
  KR.ready = true; warm([KR.bm, ...KR.eyes, KR.beak[0]]);
}
function krGlowT() { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(.25, '#ffffff88'); g.addColorStop(1, '#ffffff00'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); }

// ---------- on the water: warnings, foam, shadow, whirlpool, ink ----------
const krDM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, uniforms: { uT: tentacleTime, uK: { value: 0 }, uM: { value: 0 }, uB: { value: new THREE.Vector4(1, 1, 0, 0) }, uF: { value: cur.foam }, uD: { value: 0 } },
  vertexShader: 'varying vec2 v; varying vec3 w; void main(){ v=uv; vec4 q=modelMatrix*vec4(position,1.); w=q.xyz; vec4 m=viewMatrix*q; m.y-=m.z*m.z*.0005; gl_Position=projectionMatrix*m; }',
  // uM: 0 leave this lane, 1 jump, 2 duck, 3 whirlpool, 4 ink, 5 shadow, 6 foam ring, 7 shock wave. uB: width, length in metres, urgency
  fragmentShader: KN + `varying vec2 v; varying vec3 w; uniform float uT,uK,uM,uD; uniform vec4 uB; uniform vec3 uF;
  void main(){ vec2 m=(v-.5)*uB.xy; float a=0.; vec3 c=vec3(0.);
    if(uM<2.5){ vec3 b=uM<.5?vec3(1.,.07,.10):uM<1.5?vec3(1.,.62,.05):vec3(.08,.75,1.); float ex=uB.x*.5-abs(m.x), ey=uB.y*.5-abs(m.y), ed=min(ex,ey), y=v.y*uB.y; // y grows away from the surfer
      float fl=.5+.5*sin(uT*(9.+uB.z*16.)), body=.20+.20*fl*uB.z; float x=abs(m.x); if(uB.x>4.){ x=abs(mod(m.x+1.1,2.2)-1.1); }
      float dir=uM>1.5?-1.:1., ch; if(uM<.5) ch=smoothstep(.12,.0,abs(fract((m.x+y)*.42-uT*.0)-.5)-.17)*.55; else ch=smoothstep(.10,.0,abs(fract((y+x*dir*1.25)*.38-uT*1.1*dir)-.5)-.15)*step(x,.72);
      a=body+ch*.5+smoothstep(.16,.05,ed)*.75; a*=smoothstep(.0,.05,ed); a*=smoothstep(0.,2.5,y); c=b*(1.+ch*.35); }
    else if(uM<3.5){ float r=length(m)/(uB.x*.5), q=atan(m.y,m.x), s=q+4.6/(r+.32)+uT*(5.+uB.z*2.); float n=kn(vec3(cos(s)*2.,sin(s)*2.,r*5.)), f=smoothstep(.25,.85,sin(s*3.)*.5+n*.8); c=mix(vec3(.005,.03,.07),vec3(.03,.24,.34),smoothstep(.12,.8,r)); c=mix(c,uF,f*smoothstep(.14,.5,r)*.8); c=mix(c,uF,smoothstep(.74,.86,r)*smoothstep(1.,.9,r)*.8*(.6+n)); a=smoothstep(1.,.86,r+(n-.5)*.08)*.96; }
    else if(uM<4.5){ vec3 p=vec3(w.x*.9,(w.z-uD)*.55,uT*.35); float n=kn(p)*.6+kn(p*2.3)*.4, e=min(uB.x*.5-abs(m.x),uB.y*.5-abs(m.y)); a=smoothstep(.0,.55,e-.55+n*.9)*.93; c=mix(vec3(.035,.006,.07),vec3(.26,.05,.46),smoothstep(.45,.75,n)); c+=vec3(.35,.1,.7)*smoothstep(.70,.80,n)*.5; if(uB.w>.5){ float h=kn(p*1.7+4.); c=mix(vec3(.006,.005,.008),vec3(.10,.07,.05),smoothstep(.5,.8,n)); c+=(.5+.5*cos(6.28*(h*2.2+vec3(0.,.33,.67))))*smoothstep(.55,.72,n)*.16; } }
    else if(uM<5.5){ float r=length(m)/(uB.x*.5), q=atan(m.x,m.y), arm=pow(.5+.5*cos(q*8.+sin(r*7.-uT*2.)*.9),3.); a=(smoothstep(.55,.22,r)+arm*smoothstep(1.,.35,r)*.8)*.72; c=vec3(.004,.012,.045); }
    else if(uM<6.5){ float r=length(m)/(uB.x*.5), q=atan(m.y,m.x), n=kn(vec3(cos(q)*3.2,sin(q)*3.2,r*4.-uT*1.6))*.6+kn(vec3(m*2.4,uT*.9))*.4; float in_=uB.w; a=smoothstep(in_-.10,in_+.04,r)*smoothstep(1.,in_+.06,r); a=smoothstep(.62,.30,1.-a*.75-n*.42+.12)*smoothstep(1.,.8,r); c=uF; }
    else if(uM>7.5){ float s=sin(uB.z), co=cos(uB.z); vec2 p=vec2(m.x*co-m.y*s,m.x*s+m.y*co)/uB.x*1.2; float t=.5-p.y; p.x+=sin(uT*7.-t*4.)*.045*t*t; float x=abs(p.x), hw=.112*pow(max(0.,sin(3.1416*pow(clamp(t,0.,1.),.60))),1.15)+.010; float d=x-hw; if(t<0.||t>1.) d=max(d,.02); // a shark seen from above
      float fx=x-.09, ft=t-.36-fx*.95; d=min(d,max(max(-ft,ft-.17+fx*.45),fx-.24)); float cx=x, ct=t-.90-cx*.75; d=min(d,max(max(-ct,ct-.055),cx-.15)); a=smoothstep(.030,-.022,d)*.80; c=vec3(.003,.014,.03); }
    else { float r=length(m)/(uB.x*.5), q=atan(m.y,m.x), n=kn(vec3(cos(q)*6.,sin(q)*6.,uT*2.)); a=smoothstep(.62,.86,r+n*.10)*smoothstep(1.,.90,r); c=uF; }
    a*=uK; if(a<.01) discard; gl_FragColor=vec4(c,min(a,1.)); }` });
function krDecal(nx, nz, mode) { const g = new THREE.PlaneGeometry(1, 1, nx, nz), m = new THREE.Mesh(g, krDM.clone()); m.material.uniforms.uT = tentacleTime; m.material.uniforms.uF = { value: cur.foam }; m.material.uniforms.uM.value = mode; m.frustumCulled = false; m.visible = false; m.renderOrder = 1; scene.add(m); noRef.push(m); return m; }
const krRing = n => krDecal(8, 8, n == 3 ? 7 : 6);
// lays a sheet on the moving water: x0..x1 across, near..far along (as z)
function krLay(m, x, zn, w, l, k, h = .10) { const v = k > .01 && l > .3; m.visible = v; if (!v) return; const p = m.geometry.attributes.position, uv = m.geometry.attributes.uv, U = m.material.uniforms; for (let i = 0; i < p.count; i++) { const px = x + (uv.getX(i) - .5) * w, pz = zn - uv.getY(i) * l; p.setXYZ(i, px, waveH(px, pz, G.D, G.t) + h, pz); } p.needsUpdate = true; U.uK.value = k; U.uB.value.x = w; U.uB.value.y = l; U.uD.value = G.D; }

// ---------- arms ----------
const kra = new THREE.Vector3(), krb = new THREE.Vector3(), krc = new THREE.Vector3(), HP = Math.PI / 2;
const krEase = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function krArm(A, dt) { // follow the wanted angles with weight: the tip is slower than the root and swings past
  const N = KR.NB, lb = KR.L / (N - 1) * A.sc, f0 = A.fr || 5; if (A.first) { for (let i = 0; i < N; i++) { A.ph[i] = A.th[i]; A.ps[i] = A.ts[i]; A.vh[i] = A.vs[i] = 0; } A.first = false; }
  const n = Math.max(1, Math.ceil(dt / .012)), h = dt / n; if (!A.ice) for (let s = 0; s < n; s++) for (let i = 0; i < N; i++) { const u = i / N, w = f0 * (1.35 - .75 * u) * 2.2, z = .80 - .22 * u; A.vh[i] += ((A.th[i] - A.ph[i]) * w * w - 2 * z * w * A.vh[i]) * h; A.ph[i] += A.vh[i] * h; A.vs[i] += ((A.ts[i] - A.ps[i]) * w * w - 2 * z * w * A.vs[i]) * h; A.ps[i] += A.vs[i] * h; }
  let x = A.x, z = A.z, y = 0; if (A.lvl !== undefined) { for (let i = 0; i < A.li; i++) y -= Math.sin(A.ph[i]) * lb; y += A.lvl; } else y = A.y; y -= A.dip * (KR.L * A.sc + 3);
  for (let i = 0; i < N; i++) {
    A.P[i].set(x, y, z); const a = A.ph[i], b = A.ps[i], pa = i ? (a + A.ph[i - 1]) / 2 : a, pb = i ? (b + A.ps[i - 1]) / 2 : b, ca = Math.cos(pa), sa = Math.sin(pa), sb = Math.sin(pb), cb = Math.cos(pb);
    kra.set(ca * sb, sa, ca * cb); krb.set(sa * sb, -ca, sa * cb); krc.crossVectors(kra, krb); const sw = A.sc * (1 + (A.sq || 0) * Math.sin(i * .9)), e = A.bones[i].matrix.elements;
    e[0] = krc.x * sw; e[1] = krc.y * sw; e[2] = krc.z * sw; e[4] = kra.x * A.sc; e[5] = kra.y * A.sc; e[6] = kra.z * A.sc; e[8] = krb.x * sw; e[9] = krb.y * sw; e[10] = krb.z * sw; e[12] = x; e[13] = y; e[14] = z; A.bones[i].matrixWorldNeedsUpdate = true;
    x += Math.cos(a) * Math.sin(b) * lb; y += Math.sin(a) * lb; z += Math.cos(a) * Math.cos(b) * lb;
  }
  let up = false; for (let i = 1; i < N; i++) if (A.P[i].y > -1.2) { up = true; break; } A.g.visible = up; A.up = up;
  const far = A.z < -42 || TI < 2; if (A.far !== far) { A.far = far; A.m.geometry = KR.ga[far ? 1 : 0]; } A.m.castShadow = A.z > -40;
  // foam where the arm goes through the surface
  let cx = A.x, cz = A.z, r = 1.1; for (let i = 1; i < N; i++) { const p = A.P[i - 1], q = A.P[i]; if (p.y < 0 && q.y >= 0) { const t = -p.y / (q.y - p.y); cx = p.x + (q.x - p.x) * t; cz = p.z + (q.z - p.z) * t; r = krR(i / N) * A.sc; break; } } A.wx = cx; A.wz = cz;
  const R = A.ring; if (up) { const w = r * 4.4; R.material.uniforms.uB.value.w = .40; krLay(R, cx, cz + w / 2, w, w, cz > 9 ? 0 : .95, .07); if (Math.random() < dt * (A.st == 'idle' ? 5 : 16)) { const a = rnd(6.28); puff(cx + Math.cos(a) * r, .2, cz + Math.sin(a) * r, Math.cos(a) * 1.4, rnd(1, 3), Math.sin(a) * 1.4, 0xffffff, .35 * A.sc, .6); } if (Math.random() < dt * 7) { const q = A.P[4 + (Math.random() * (N - 5) | 0)]; if (q.y > 0) puff(q.x, q.y - .3, q.z, 0, 0, 0, Math.random() < .3 ? 0x3fffe0 : 0xcff4ff, .16, .9, 8, Math.random() < .3 ? 3 : 0); } } else R.visible = false;
}
const KSL = [[-1, 9.6, 34], [1, 9.6, 30], [-1, 11.8, 22], [1, 12.0, 19], [-1, 9.2, 48], [1, 9.4, 45], [-1, 13.8, 7], [1, 13.8, 4]]; // where the arms wait: side, metres to the side, metres in front of the body
function krIdle(A, dt) {
  const [s, x, f] = KSL[A.i], t = G.t, k = A.i * 1.7, N = KR.NB, rg = KR.rage; A.x = s * x; A.z = -KR.Z + f * KR.Z / 60; A.lvl = undefined; A.y = -1.6; A.sc = 1.0; A.fr = 2.4 + rg; const inw = Math.atan2(-s * .75, .66);
  for (let i = 0; i < N; i++) { const u = i / (N - 1); A.th[i] = HP - .10 + .13 * Math.sin(t * .9 + k) - u * .30 - 2.7 * u * u * u * (.75 + .35 * Math.sin(t * .8 + k * 2)) + .26 * Math.sin(t * (1.7 + rg) - u * 5 + k) * u; A.ts[i] = inw + .30 * Math.sin(t * .6 + k) + u * .55 * Math.sin(t * 1.1 + k * 1.3); }
}
// the wanted shape of an attacking arm; q is the time left until the surfer arrives (seconds)
function krPose(A, a, q, dt) {
  const N = KR.NB, t = G.t, z = G.D - a.d; A.sc = 1; A.lvl = undefined; A.fr = 5;
  if (a.k == 'slam') { // rises in the lane, leans back, then falls towards the surfer
    A.x = a.x; A.z = z - 11.2; const up = krEase(1.35, 1.08, q), dn = Math.pow(krEase(1.04, .82, q), 1.4), tr = up * (1 - dn) * .05 * Math.sin(t * 38); A.fr = dn > 0 ? 11 : 6;
    for (let i = 0; i < N; i++) { const u = i / (N - 1), wait = HP + .02 + up * (.62 * u + .10) - (1 - up) * u * .5, curl = (1 - dn) * u * u * (1.1 - up * 2.9), lie = i < 1 ? 1.0 : i < 2 ? .52 : i < 3 ? .12 : i < 4 ? -.06 : .015 * Math.sin(t * 5 - u * 9); A.th[i] = (wait - curl + tr) * (1 - dn) + lie * dn; A.ts[i] = .05 * Math.sin(t * 2 + u * 6) * (1 - dn) + dn * .03 * Math.sin(t * 3 - u * 8); }
    if (dn > .02) { A.lvl = mixn(-1.4 + 2.2, .34, dn); A.li = 4; if (dn < .5) A.lvl = undefined; } A.y = -1.5;
    if (dn > 0 && A.lvl === undefined) A.y = -1.5;
  } else if (a.k == 'low' || a.k == 'high') { // a side arm swings across all three lanes
    const s = a.s, hi = a.k == 'high', sw = krEase(1.16, .84, q), up = krEase(1.45, 1.25, q); A.x = s * 8.6; A.z = z; A.li = hi ? 5 : 3; A.lvl = hi ? 1.96 : .24; A.fr = 10;
    const h0 = Math.PI * s * -.93, h1 = -s * HP; for (let i = 0; i < N; i++) { const u = i / (N - 1), lag = sw; let e = hi ? (i < 2 ? 1.25 : i < 4 ? .75 : i < 5 ? .28 : i < 13 ? 0 : -.10 * (i - 12)) : (i < 1 ? .9 : i < 2 ? .4 : i < 3 ? .1 : .02 * Math.sin(t * 6 - u * 8)); e += (1 - sw) * up * (hi ? .1 : .16 + u * .35); A.th[i] = e; A.ts[i] = h0 + (h1 - h0) * lag + .03 * Math.sin(t * 4 - u * 7); }
  } else if (a.k == 'block') { // stands in the lane like a tower and coils
    A.x = a.x; A.z = z; A.y = -1.5; A.fr = 3.4; if (a.w === undefined) { a.w = 0; for (const b of G.ev.att) if (b !== a && b.k == 'block' && Math.abs(b.d - a.d) < 6) a.w = Math.sign(a.x - b.x); } for (let i = 0; i < N; i++) { const u = i / (N - 1); A.th[i] = HP + .06 * Math.sin(t * 1.9 + a.r) * u - .22 * u - 3.4 * u * u * u * u + .10 * Math.sin(t * 2.4 - u * 6 + a.r); A.ts[i] = a.w ? a.w * (1.0 + .35 * u * Math.sin(t * .8 + a.r)) : .3 * Math.sin(a.r * 3) + .95 * u * Math.sin(t * .8 + a.r); /* two towers coil away from each other */ }
  } else if (a.k == 'whirl') { // only the tip shows, turning in the middle of the pool
    A.x = a.x; A.z = z; A.sc = .62; A.y = -6.2; A.fr = 6; for (let i = 0; i < N; i++) { const u = i / (N - 1); A.th[i] = HP - .30 * u - .8 * u * u; A.ts[i] = t * 5.2 % 6.2832 - u * 2.2; if (A.ts[i] - A.ps[i] < -4) { A.ps[i] -= 6.2832; } }
  }
}

// ---------- hit test: the surfer is an upright capsule, every arm is a row of capsules ----------
function krSeg(p, q, y0, y1, px, dz) { // smallest distance between the arm piece p-q (moved by dz) and the surfer
  let best = 1e9, bt = 0; const ax = p.x - px, az = p.z + dz, bx = q.x - p.x, by = q.y - p.y, bz = q.z - p.z; for (let k = 0; k <= 6; k++) { const t = k / 6, x = ax + bx * t, y = p.y + by * t, z = az + bz * t, dy = y < y0 ? y0 - y : y > y1 ? y - y1 : 0, d = x * x + z * z + dy * dy; if (d < best) { best = d; bt = t; } } KR.bt = bt; return Math.sqrt(best);
}
function krHit(A, ds) { // true when they touch at any moment since the last picture
  if (A.dip > .5) return false; const ht = P.duck > 0 ? .95 : 1.75, y0 = P.y + .28, y1 = Math.max(P.y + ht - .26, y0 + .05), N = KR.NB, k = Math.max(1, Math.ceil(ds / .30)); let near = false;
  for (let i = 1; i < N; i++) { const p = A.P[i - 1], q = A.P[i]; if (Math.min(p.z, q.z) > 1.6 + ds || Math.max(p.z, q.z) < -1.6 || Math.max(p.y, q.y) < -.9) continue; near = true; for (let s = 0; s < k; s++) { const d = krSeg(p, q, y0, y1, P.x + ((P.px ?? P.x) - P.x) * s / k, -ds * s / k); if (d < krR((i - 1 + KR.bt) / (N - 1)) * A.sc * .84 + .26) return true; } }
  if (near && A.a) A.a.side = 1; return false;
}

// ---------- the attacks ----------
const KCOL = [0x2a1054, 0x6a2fb8, 0x3fffe0];
function krArmFor(x) { let b = null, bd = 1e9; for (const A of KR.arms) if (A.st == 'idle' && !A.a) { const d = Math.abs(A.x - x) + (A.dip > .5 ? 4 : 0) + Math.random() * 3; if (d < bd) { bd = d; b = A; } } return b; }
function krAdd(k, d, o) { // o: lane list or side
  const e = G.ev, a = Object.assign({ k, d, t: 0, r: e.n * 1.7 }, o); a.x = a.l !== undefined ? (a.l - 1) * LANE : 0; a.len = k == 'slam' ? 11.5 : k == 'ink' ? 15 : k == 'whirl' ? 4 : 2.4; a.strip = KR.strips.find(s => !s.userData.u); if (a.strip) a.strip.userData.u = a;
  if (k != 'ink') { a.o = obj('krArm', 1, d + (k == 'slam' ? 5.5 : 0), a.x); a.o.f = { hw: k == 'low' || k == 'high' ? 3.4 : .9, hl: k == 'slam' ? 5.8 : .9, top: k == 'low' || k == 'whirl' ? 1 : 9, deco: 1 }; } e.att.push(a); return a;
}
function krPlan(e) { // one step of the fight. There is always a free lane, or a jump or a duck that clears it
  const sp = G.sp, rg = KR.rage > 0, d = Math.max(e.nd, G.D + sp * 2.35 + 4), L = [0, 1, 2], n = e.n++; let k = ['slam', 'low', 'block', 'whirl', 'ink', 'high'][n] || pick(rg ? ['slam', 'slam', 'low', 'high', 'block', 'whirl', 'ink'] : ['slam', 'low', 'high', 'block', 'whirl', 'ink']); if (k == e.lk && n > 5) k = k == 'slam' ? 'low' : 'slam'; e.lk = k;
  let len = 3, fr = e.fr; const two = rg ? .75 : Math.min(.55, .15 + G.D / 9000);
  const free = l => { e.fr = l; G.safe = l; };
  if (k == 'slam' || k == 'block' || k == 'whirl') {
    // the free lane is at most one step away from the last one
    const f = pick(L.filter(l => Math.abs(l - fr) < 2)); let bad = L.filter(l => l != f); if (Math.random() > two && n) bad = [pick(bad)]; if (!n) bad = [P.lane]; free(n ? f : pick(L.filter(l => l != P.lane && Math.abs(l - P.lane) < 2)));
    bad.forEach((l, i) => krAdd(k, d + (i ? (k == 'slam' ? 1.5 : 1.2) : 0), { l })); len = k == 'slam' ? 13 : 5; line(e.fr, d - 4, k == 'slam' ? 9 : 6);
  } else if (k == 'low' || k == 'high') { krAdd(k, d, { s: Math.random() < .5 ? -1 : 1 }); if (k == 'low') arc(fr, d, 11.4); else line(fr, d - 3, 5, .55); if (k == 'low') len = 3; }
  else { const f = pick(L.filter(l => Math.abs(l - fr) < 2)); const bad = L.filter(l => l != f); if (!rg && Math.random() < .5) bad.pop(); bad.forEach((l, i) => krAdd('ink', d, { l, i })); free(f); line(f, d, 8); len = 15; }
  e.nd = d + len + sp * (rg ? .98 : Math.max(1.05, 1.45 - G.D / 9000));
}
function krFree(a) { if (a.strip) { a.strip.visible = false; a.strip.userData.u = null; a.strip = null; } if (a.A) { a.A.a = null; a.A.ice = 0; if (a.A.m.material !== KR.am) a.A.m.material = KR.am; } if (a.o && !a.o.dead) { a.o.dead = 1; a.o.t = 9; a.o.vx = 0; } if (a.fx) a.fx.visible = false; }
function krAttacks(e, dt, ds) {
  const sp = Math.max(16, G.sp); let ne = G.D + 2.2; e.att.sort((p, q) => p.d - q.d);
  for (let i = e.att.length - 1; i >= 0; i--) { const a = e.att[i]; if (G.D - a.d > (a.k == 'slam' ? 24 : a.k == 'ink' ? 26 : 14)) { krFree(a); e.att.splice(i, 1); } }
  for (const a of e.att) {
    a.t += dt; const z = G.D - a.d, q = -z / sp, gone = a.o && (a.o.dead || a.o.suck), A = a.A;
    // the warning on the water, long before anything moves
    if (a.strip) { const m = a.strip, U = m.material.uniforms, on = Math.min(1, a.t * 3) * (gone ? 0 : 1); U.uB.value.z = krEase(2.2, .9, q);
      if (a.k == 'low' || a.k == 'high') { U.uM.value = a.k == 'low' ? 1 : 2; const far = z - 1.2, nr = Math.min(-(ne - G.D), z + Math.min(26, sp * .9)); krLay(m, 0, nr, LANE * 3 + .3, nr - far, z > -1 ? 0 : on * .9, .22); }
      else if (a.k == 'whirl') { U.uM.value = q > 1.15 ? 0 : 3; if (q > 1.15) { const nr = -(ne - G.D); krLay(m, a.x, nr, 1.9, nr - (z - 1.5), on * .95, .22); } else { const g = krEase(1.15, .75, q), w = 4.1 * g + .4; krLay(m, a.x, z + w / 2, w, w, z > 8 ? 0 : on, .24); } }
      else if (a.k == 'ink') { const hit = q < .95; U.uM.value = hit ? 4 : 0; if (hit) { const g = krEase(.95, .6, q); krLay(m, a.x, z, 2.5 * (.4 + .6 * g), a.len * (.3 + .7 * g), on * g, .24); } else { const nr = -(ne - G.D); krLay(m, a.x, nr, 1.9, nr - (z - a.len), on * .8, .22); } }
      else { U.uM.value = 0; const down = a.k == 'slam' ? q < .82 : q < .9, nr = -(ne - G.D); krLay(m, a.x, nr, 1.95, nr - (z - a.len), down ? 0 : on * .95, .22); } }
    if (z > -G.sp * 1.35 && !a.told && (a.k == 'low' || a.k == 'high')) { a.told = 1; UI.pop(a.k == 'low' ? 'Jump!' : 'Duck!'); }
    if (q < 2.3 && !a.wn) { a.wn = 1; Snd.play('warn'); }
    // an arm answers the call: the one that waits nearest dives and comes up here
    if (!A && a.k != 'ink' && !gone && q < 2.35) { const B = krArmFor(a.s ? a.s * 8 : a.x); if (B) { a.A = B; B.a = a; B.st = 'dive'; B.t = 0; } }
    if (a.k == 'ink') { // spat from the mouth, lands ahead of the surfer
      if (q < 1.55 && !a.sp) { a.sp = 1; KR.spit = .5; Snd.play('kink'); } if (a.sp && !a.ld) { const u = krEase(1.5, .95, q), bx = KR.body.position.x, by = KR.S * .28, bz = -KR.Z + KR.S * .6; for (let j = 0; j < 3; j++) { const v = Math.max(0, u - j * .04), x = bx + (a.x - bx) * v, y = by * (1 - v) + Math.sin(v * Math.PI) * 7, zz = bz + (z - a.len * .4 - bz) * v; puff(x + rnd(-.3, .3), y, zz + rnd(-.4, .4), rnd(-.5, .5), rnd(-1, .5), 0, pick([0x3a0f66, 0x5a1a9a, 0x2a0a4a]), 1.5 - j * .3, .45, 1, 1); } if (q < .97) { a.ld = 1; for (let j = 0; j < 26; j++) puff(a.x + rnd(-1, 1), .3, z - rnd(0, a.len), rnd(-2, 2), rnd(2, 6), rnd(-1, 1), pick([0x3a0f66, 0x5a1a9a, 0x7a2fc8]), rnd(.6, 1.4), rnd(.5, .9), 9, 1); Snd.play('land'); } }
      if (a.ld && Math.random() < dt * 14) puff(a.x + rnd(-.9, .9), .35, z - rnd(0, a.len), rnd(-.3, .3), rnd(.4, 1.2), 0, pick([0x3a0f66, 0x6a2fb8]), rnd(.8, 1.5), .9, -.4, 1);
      if (!a.done && z > 0 && z < a.len && Math.abs(P.x - a.x) < 1.15 && P.y < .5 && !P.dead && !safeNow() && G.grace <= 0) { a.done = 1; if (G.shield) { G.shield = false; G.grace = 1.4; burst(P.x, 1, 0, 26, [0x7fd8ff, 0xffffff], 7, .35); } else { krInk(); G.sp *= .80; G.shake = Math.max(G.shake || 0, .3); Snd.play('kink'); buzz(60); } } }
    if (a.k == 'whirl' && q < 1.15 && z < 6 && !gone) { if (!a.ws) { a.ws = 1; Snd.play('kwhirl'); } if (Math.random() < dt * 40) { const an = rnd(6.28); puff(a.x + Math.cos(an) * 1.6, .3, z + Math.sin(an) * 1.6, -Math.sin(an) * 5, rnd(.5, 2), Math.cos(an) * 5, 0xffffff, .35, .5); }
      if (!P.dead && q < .8) { let h = false; const n = Math.max(1, Math.ceil(ds / .3)); for (let s = 0; s < n; s++) if (Math.hypot(P.x - a.x, z - ds * s / n) < 1.12) h = true; if (h && P.y < .55 && !(a.o.dead)) hurt(a.o); } }
    // impact: water, shock wave, a short shake
    if (A && !a.imp && A.st == 'atk' && !gone && (a.k == 'slam' ? q < .76 : a.k == 'low' ? q < .74 : a.k == 'block' ? q < 1.2 : false)) { a.imp = 1; if (a.k == 'slam') { Snd.play('kslam'); G.shake = Math.max(G.shake || 0, .42); buzz(45); ringWave(a.x, z - 4, .42); for (let j = 0; j < 4; j++) splash(a.x + rnd(-.5, .5), z - 1 - j * 2.6, 2.2, 1.3); krShock(a.x, a.d + 2, 11); burst(a.x, .4, z - 2, 14, [0xffffff, cur.shal.getHex()], 10, .6, 1); } else if (a.k == 'low') { Snd.play('ksweep'); for (let j = -1; j < 2; j++) splash(j * 2.6, z, 1.3, 1.4); G.shake = Math.max(G.shake || 0, .2); } else { Snd.play('kblock'); splash(a.x, z, 2.2, 1.5); G.shake = Math.max(G.shake || 0, .15); } }
    ne = Math.max(ne, a.d + a.len);
  }
}
function krShock(x, d, r) { const s = KR.shock.find(q => !(q.userData.t > 0)) || KR.shock[0]; s.userData = { t: .001, x, d, r }; }

// ---------- the body ----------
function krBody(e, dt, rise, near) {
  const B = KR.body, S = KR.S, t = G.t, rg = KR.rage, U = krU, z = -KR.Z, roar = KR.roar = Math.max(0, (KR.roar || 0) - dt); KR.lx = (KR.lx || 0) + (P.x * .8 - (KR.lx || 0)) * Math.min(1, dt * 1.2); KR.spit = Math.max(0, (KR.spit || 0) - dt);
  const y = waveH(0, z, G.D, t) * .5 + S * .40 - (1 - rise) * S * 2.3 + Math.sin(t * 1.25) * S * .02, ro = krEase(0, .35, roar) * krEase(1.9, 1.3, roar) + krEase(0, .2, KR.spit) * .5;
  B.visible = rise > .01; B.scale.setScalar(S); B.position.set(KR.lx + Math.sin(t * .6) * S * .05, y, z); B.rotation.set(.10 - ro * .26 + Math.sin(t * .9) * .025 + (1 - rise) * -.3, Math.atan2(P.x - B.position.x, KR.Z) + Math.sin(t * .5) * .05, Math.sin(t * .75) * .035 + rg * Math.sin(t * 7) * .008); const far = TI < 2; if (KR.bfar !== far) { KR.bfar = far; KR.bm.geometry = KR.gb[far ? 1 : 0]; }
  U.uBr.value = Math.sin(t * 1.25) * .5 + .5 + ro * 1.2; U.uRg.value = rg; U.uGo.value = (.55 + .45 * rise) * (1 + ro * 1.3 + rg * .35); KR.ey += ((e.phase == 'cine' && e.t < 3.0 ? .03 : 1.05 + rg * .7 + ro * .5) - KR.ey) * Math.min(1, dt * 7); U.uEy.value = KR.ey;
  const jaw = .10 + .06 * Math.sin(t * 2) + ro * .62 + rg * .08; KR.beak[0].rotation.x = -jaw * .8; KR.beak[1].rotation.x = jaw;
  // the pupils follow the surfer and close to slits before a blow
  KR.gz = KR.gz || new THREE.Vector3(0, 0, 1); kra.set((P.x - B.position.x) / 12, -.10 + .05 * Math.sin(t * 1.7), 1).normalize(); KR.gz.lerp(kra, Math.min(1, dt * 5)); U.uGz.value.copy(KR.gz).normalize(); let nq = 9; for (const a of e.att) if (a.d > G.D) nq = Math.min(nq, q9(a)); U.uPu.value += ((nq < 1.4 ? .16 : .62) - .30 * rg - U.uPu.value) * Math.min(1, dt * 6); U.uPu.value = Math.max(.08, U.uPu.value);
  KR.bk = (KR.bk ?? 3) - dt; if (KR.bk < 0) KR.bk = rnd(2, 5); const bl = KR.bk < .22 && KR.ey > .5 ? Math.sin(KR.bk / .22 * Math.PI) : 0, op = Math.max(bl, 1 - Math.min(1, KR.ey * 1.4)); for (const E of KR.eyes) { E.userData.l[0].rotation.set(-.62 + op * 1.75 - .12 * rg, 0, E.userData.s * -.30); E.userData.l[1].rotation.set(Math.PI + .72 - op * .85, 0, E.userData.s * -.12); const g = E.userData.g; g.material.opacity = Math.min(.85, (KR.ey * .34 + (KR.flash || 0) * .9) * (1 - bl)) * rise; g.scale.setScalar(.62 + (KR.flash || 0) * 1.6 + rg * .22); } KR.flash = Math.max(0, (KR.flash || 0) - dt * 1.4);
  // the sea moves aside for it
  const w = S * 3.5; KR.big.material.uniforms.uB.value.w = .60; krLay(KR.big, B.position.x, z + w / 2, w, w, rise > .3 ? .95 : 0, .10); if (rise > .15 && Math.random() < dt * 34) { const a = rnd(6.28), r = S * 1.15; puff(B.position.x + Math.cos(a) * r, .4, z + Math.sin(a) * r, Math.cos(a) * 2, rnd(2, 6), Math.sin(a) * 2, 0xffffff, rnd(.8, 1.7), .8); } if (rise > .4 && Math.random() < dt * 16) puff(B.position.x + rnd(-1, 1) * S * 1.3, rnd(.5, S * 1.5), z + S * rnd(.4, 1.1), rnd(-.4, .4), rnd(.3, 1.2), .5, pick([0x3fffe0, 0x9a5cff]), rnd(.25, .5), 1.8, -.2, 3);
  if (rise > .8 && Math.random() < dt * 20) puff(B.position.x + rnd(-1, 1) * S * .4, S * rnd(1, 1.9), z + S * .3, 0, 0, 0, 0xdff6ff, .4, 1.1, 9, 0); // water running off
}
function krInk() { let e = $('ink'); if (!e) { e = document.createElement('div'); e.id = 'ink'; let s = ''; const B = [[12, 20, 17], [90, 12, 15], [6, 62, 13], [95, 55, 18], [22, 93, 16], [80, 90, 17], [50, 4, 10], [35, 34, 5], [70, 30, 6], [66, 74, 5]]; for (const [x, y, r] of B) { let d = ''; const n = 13; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, q = r * (i % 2 ? .72 : 1.12) * (.85 + .3 * Math.abs(Math.sin(i * 3.7 + x))); d += (i ? 'L' : 'M') + (x + Math.cos(a) * q).toFixed(1) + ' ' + (y + Math.sin(a) * q * .62).toFixed(1); } s += `<path d="${d}Z" stroke-linejoin="round" stroke-width="5"/><path d="M${x - 1} ${y}v${r * 1.5}" stroke-width="${r * .18}" stroke-linecap="round"/>`; } e.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none"><g fill="#1c0838" stroke="#1c0838">${s}</g></svg>`; document.body.append(e); } e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); }
function krBanner(a, b, c = '') { const e = $('ban'); e.className = 'krk ' + c; e.innerHTML = `<i class="tn l"></i><i class="tn r"></i><h2>${[...a].map((x, i) => x == ' ' ? '<b>&nbsp;</b>' : `<b style="animation-delay:${i * 38}ms">${x}</b>`).join('')}</h2><p>${b}</p>`; e.hidden = false; clearTimeout(UI.bt); UI.bt = setTimeout(() => e.hidden = true, 2500); }

const q9 = a => (a.d - G.D) / Math.max(16, G.sp);
// ---------- the whole encounter ----------
const KT = 26, KCINE = 4.7;
function krStart(e) { Object.assign(e, { att: [], n: 0, nd: 0, fr: P.lane, rs: 0 }); KR.on = true; KR.rage = 0; KR.ey = .03; KR.roar = 0; KR.flash = 0; KR.lx = 0; KR.Z = 40; KR.S = 10; KR.big.visible = false; KR.arms.forEach(A => { A.st = 'idle'; A.dip = 1; A.a = null; A.first = true; A.ice = 0; A.m.material = KR.am; }); KR.wx = [wxT.k, wxT.st, wxT.dim, wxT.fog, wxT.amp]; wxT.st = Math.max(wxT.st, .72); wxT.dim = Math.max(wxT.dim, .58); wxT.amp = Math.max(wxT.amp, .22); blend = 0; envT = .8; }
function krStop() { if (!KR.on) return; KR.on = false; const e = G.ev; if (e && e.att) for (const a of e.att) krFree(a); if (e) e.att = []; KR.body.visible = false; for (const A of KR.arms) { A.g.visible = false; A.ring.visible = false; A.a = null; A.st = 'idle'; A.dip = 1; A.m.material = KR.am; } for (const m of [KR.big, KR.shadow, KR.dome, ...KR.shock, ...KR.strips]) { m.visible = false; m.userData.u = null; m.userData.t = 0; } Snd.boss = 0; const b = $('kbar'); if (b) b.hidden = true; if (KR.wx) { wxT.k = KR.wx[0]; [wxT.st, wxT.dim, wxT.fog, wxT.amp] = KR.wx.slice(1); KR.wx = null; blend = 0; envT = .8; } G.wxT = Math.max(G.wxT || 0, 5); }
function krStep(dt) {
  const e = G.ev, t = G.t; e.t += dt;
  if (e.phase == 'wait') { if (G.D < Math.max(e.at, (G.cvE || 0) + 8) - 12) return; e.phase = 'cine'; e.t = 0; krStart(e); Snd.play('krumble'); Snd.playing = false; buzz([40, 80, 60, 80, 90]); }
  const c = e.phase == 'cine', E = (a, b) => krEase(a, b, e.t), ds = G.D - (KR.pD ?? G.D); KR.pD = G.D; if (ds < 0 || ds > 20) return;
  // how far away it swims: far enough that its arms can come up between it and the surfer at any speed
  const Zw = c && e.t < 4 ? 40 : Math.min(150, Math.max(58, G.sp * 1.86 + 4)); KR.Z += (Zw - KR.Z) * Math.min(1, dt * 1.6); KR.S = Math.min(24, 10 * Math.pow(KR.Z / 40, .78));
  let rise = 1; if (c) rise = E(1.75, 3.3); if (e.phase == 'out') rise = 1 - E(.5, 2.3);
  // islands keep clear of it
  for (const s of scen) { const need = KR.S * 1.35 + 3 + s.r * .92, z = G.D - s.d; if (Math.abs(s.x) < need && z < -20) s.x += Math.sign(s.x) * Math.min(need - Math.abs(s.x), z < -165 ? 99 : dt * 16); }
  if (c) {
    if (e.t < 3.2) G.shake = Math.max(G.shake || 0, (.10 + .22 * E(0, 1.7)) * (calm ? .3 : 1)); // the sea trembles first
    { const w = 20, u = E(.1, 1.9), z = mixn(12, -KR.Z + 4, u); krLay(KR.shadow, Math.sin(e.t * 2) * 1.2 * (1 - u), z + w / 2, w * (.6 + .7 * u), w, E(0, .5) * (1 - E(2.6, 3.4)), .05); }
    if (e.t < 2.9 && Math.random() < dt * 80) { const q = E(.1, 1.9), z = mixn(6, -KR.Z, q) + rnd(-7, 7); puff(rnd(-6, 6), .1, z, 0, rnd(.6, 2.4), 0, Math.random() < .25 ? 0x3fffe0 : 0xffffff, rnd(.5, 1.2), .7, 1, Math.random() < .25 ? 3 : 0); }
    const dm = KR.dome, dk = E(1.35, 2.0) * (1 - E(2.15, 2.75)); dm.visible = dk > .01; dm.material.uniforms.uK.value = Math.min(1, dk * 1.4); dm.position.set(0, -.6, -KR.Z); dm.scale.set(KR.S * (1 + .5 * E(1.9, 2.7)), KR.S * (.15 + .75 * E(1.35, 2.2)) * (1 - .6 * E(2.2, 2.7)), KR.S * (1 + .5 * E(1.9, 2.7)));
    if (!e.s1 && e.t > 1.95) { e.s1 = 1; Snd.play('krise'); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28; splash(Math.cos(a) * KR.S, -KR.Z + Math.sin(a) * KR.S, 5.5, 3); } ringWave(0, -KR.Z + 10, 1.3); G.shake = .7; }
    if (e.t > 1.9 && e.t < 3.3 && Math.random() < dt * 60) burst(rnd(-1, 1) * KR.S, .5, -KR.Z + KR.S * rnd(.3, 1.2), 3, [0xffffff, cur.shal.getHex()], 13, 1.1, 1.2);
    if (!e.s2 && e.t > 2.95) { e.s2 = 1; KR.flash = 1; KR.roar = 1.9; Snd.play('kroar'); krBanner('KRAKEN ATTACK', 'Watch the water. Dodge, jump and duck!'); buzz([120, 40, 200]); G.shake = .8; krShock(0, G.D + KR.Z - 8, 40); }
    if (e.t > KCINE) { e.phase = 'run'; e.t = 0; Snd.boss = 1; Snd.playing = true; Snd.hot = 0; e.nd = G.D + G.sp * 2.2; line(P.lane, G.D + 26, 7); }
  }
  if (e.phase == 'run') {
    const k = e.t / KT; if (!e.rs && k > .62) { e.rs = 1; KR.roar = 1.9; KR.flash = 1; Snd.play('kroar'); krBanner('FINAL RAGE', 'It is getting faster!', 'rg'); G.shake = .7; buzz([80, 40, 160]); Snd.boss = 2; }
    KR.rage += ((e.rs ? 1 : 0) - KR.rage) * Math.min(1, dt * 1.5); if (e.rs && KR.rage < .02) KR.rage = .02;
    if (!P.dead) { while (e.nd < G.D + G.sp * 2.6 && e.t < KT - 2.6) krPlan(e); }
    if (e.t > KT && !e.att.length) { e.phase = 'out'; e.t = 0; Snd.boss = 0; const c = 200 + Math.round(G.D / 100) * 8; G.got += c; G.gemsGot += 5; G.score += 2500; count('event'); G.evn++; if (petOn('nibble')) G.gemsGot += 3; count('coins', c); Snd.play('kdive'); Snd.play('win'); buzz(80); KR.roar = 1.2; UI.banner(['Kraken defeated!', '+' + c + ' coins, +5 gems'], 'good'); burst(P.x, 2, -2, 60, [0xffd23f, 0x3fffe0, 0x9a5cff, 0xffffff], 9, .4, 1.4, 8); }
    let b = $('kbar'); if (!b) { b = document.createElement('div'); b.id = 'kbar'; b.innerHTML = '<span>KRAKEN</span><u><i></i></u>'; document.body.append(b); } if (b.firstChild.textContent != 'KRAKEN') b.firstChild.textContent = 'KRAKEN'; b.hidden = !!P.dead || G.s != 'run'; b.className = e.rs ? 'rg' : ''; b.querySelector('i').style.transform = `scaleX(${Math.max(0, 1 - e.t / KT).toFixed(3)})`;
  } else if ($('kbar')) $('kbar').hidden = true;
  krAttacks(e, dt, ds); krBody(e, dt, rise);
  if (e.phase == 'out' && !e.s3 && e.t > 1.2) { e.s3 = 1; for (let i = 0; i < 7; i++) splash(rnd(-1, 1) * KR.S, -KR.Z + rnd(-1, 1) * KR.S, 5, 3); ringWave(0, -KR.Z + 8, 1); }
  // the arms
  for (const A of KR.arms) {
    const a = A.a, sp = Math.max(16, G.sp); A.t = (A.t || 0) + dt; let want = 0;
    if (a && A.st == 'dive') { krIdle(A, dt); want = 1; A.ds = 3.4; if (A.dip > .82 && a.d - G.D < KR.Z - KR.S * 1.28 && q9(a) < (a.k == 'whirl' ? 1.15 : 1.75)) { A.st = 'atk'; A.t = 0; A.first = true; A.dip = 1; A.vd = 0; } }
    if (a && A.st == 'atk') { const q = (a.d - G.D) / sp, dead = a.o && (a.o.dead || a.o.suck); if (a.o && a.o.ice && !A.ice) { A.ice = 1; A.m.material = KR.ice; } krPose(A, a, q, dt); A.ds = 4.3; const past = G.D - a.d - (a.k == 'slam' ? 11.5 : 0); if (dead || past > (a.k == 'high' ? 4.2 : 1.8) || P.dead && past > -4) { want = 1; A.ds = 4.5; A.cd = 1; if (dead && !A.rc) { A.rc = 1; for (let i = 0; i < KR.NB; i++) A.vh[i] += 9 * i / KR.NB; } } if (A.t < .05) splash(A.x, A.z, 2.4, 1.4); }
    if (!a) { if (A.st != 'idle') { if (A.dip > .9) { A.st = 'idle'; A.first = true; A.t = 0; A.rc = 0; } else { want = 1; A.ds = 4; } } if (A.st == 'idle') { krIdle(A, dt); A.rc = 0; A.ds = .8; const sl = KSL[A.i]; want = c ? e.t < 2.1 + A.i * .16 ? 1 : 0 : e.phase == 'out' ? 1 : 0;
      // an arm that waits makes room for one that strikes beside it
      for (const b of e.att) if (b.k != 'ink') { const z = G.D - b.d; if ((b.s === undefined || b.s == sl[0]) && z > A.z - (b.s ? 17 : 5) - sp * .13 && z < A.z + (b.s ? 7 : 13) && (b.s || sl[1] < 11)) { want = 1; A.ds = 2.6 + sp * .012; } } if (P.dead) want = A.z > -26 ? 1 : 0; } }
    // up fast, with a little overshoot; down smoothly
    A.vd = A.vd || 0; { const w = A.ds * 2.6; A.vd += ((want - A.dip) * w * w - 1.75 * w * A.vd) * dt; A.dip = Math.max(-.02, Math.min(1.02, A.dip + A.vd * dt)); if (A.dip >= 1.02 || A.dip <= -.02) A.vd = 0; }
    if (a && A.st == 'atk' && !want && (a.d - G.D) / sp < .8) { const w = Math.min(1, dt * 16); A.dip -= A.dip * w; A.vd -= A.vd * w; } // at the right height when the surfer gets there
    krArm(A, dt);
    if (a && A.st == 'atk' && a.o && !a.o.dead && !a.o.suck && a.k != 'whirl' && G.s == 'run' && !P.dead && krHit(A, ds)) { const o = a.o; if (a.bump && Math.abs((P.lane - 1) * LANE - A.x) > 1) { } else if ((a.k == 'slam' || a.k == 'block') && a.side && !safeNow() && !G.shield && G.grace <= 0 && P.from !== undefined && !a.bump && Math.abs(P.x - (P.lane - 1) * LANE) > .5) { stumble(); a.bump = 1; } else hurt(o); }
  }
  for (const s of KR.shock) if (s.userData.t > 0) { const u = s.userData; u.t += dt; const k = u.t / .9; if (k > 1) { u.t = 0; s.visible = false; } else { const w = u.r * (.15 + .85 * (1 - Math.pow(1 - k, 2.4))) * 2; krLay(s, u.x, G.D - u.d + w / 2, w, w, (1 - k) * .9, .14); } }
  if (e.phase == 'out' && e.t > 2.6) { endEvent(); G.next = Math.max(G.next, breather(2.6)); G.safe = P.lane; line(P.lane, G.D + 40, 10); }
}

// ---------- joined to the game ----------
{ const se = stepEvent, ee = endEvent, sv = startEvent, rv = revive, st = storm, sg = stepGrade, sh = stepShores;
  startEvent = function (k) { if (!save.kr && KR.ready && G.evn == 0) k = 'kraken'; if (k == 'kraken' && !KR.ready) { KR.load(); k = pick(['tsunami', 'meg', 'pirates'].filter(q => q != G.lastEv)); } if (k == 'kraken') { save.kr = 1; } sv(k); };
  stepEvent = function (dt) { if (G.ev.k == 'kraken') krStep(dt); else se(dt); };
  endEvent = function (q) { krStop(); ee(q); };
  revive = function () { rv(); const e = G.ev; if (e && e.k == 'kraken' && e.att) { for (const a of e.att) krFree(a); e.att = []; e.nd = G.D + G.sp * 2.4 + 20; } };
  storm = function (dt) { st(dt); const w = KR.on ? 1 : 0; KR.k += (w - KR.k) * Math.min(1, dt * 1.4); if (KR.k > .01) sunL.intensity *= 1 - .34 * KR.k; };
  const cs = new THREE.Color(0x1c0f3c), ch = new THREE.Color(0xbfd8ff); stepGrade = function (dt, now) { sg(dt, now); if (KR.k > .02) { const k = Math.min(1, dt * 2.2) * KR.k; gr.sh.lerp(cs, k * .55); gr.hi.lerp(ch, k * .4); } };
  stepShores = function (o, D) { sh(o, D); if (!KR.on) return; const O = seaU.uObs.value; let n = 0; for (const A of KR.arms) if (A.up && A.wz > -70 && A.wz < 9 && n < 6) { const r = .55; O[n++].set(A.wx, A.wz, r, r); } };
}
const krCam = (e, tp, tl) => { // low over the water while the shadow passes, then up as it rises
  const t = e.t, u = krEase(1.6, 2.5, t), v = krEase(3.6, 4.6, t); tp.set(P.x * .6 + 1.6 * u * (1 - v), mixn(2.2, 2.0, u), mixn(8.2, 8.8, u)); tl.set(mixn(P.x, KR.body.position.x * .4, u), mixn(.4, KR.S * .72, u), mixn(-10, -KR.Z, u)); if (v > 0) { tp.lerp(kra.set(P.x * .82, 4.05, 7), v); tl.lerp(krb.set(P.x * .9, 1.42, -8), v); } return mixn(4, 7, v); };

// ---------- sound ----------
{ const pl = Snd.play, tk = Snd.tick; Snd.boss = 0;
  Snd.play = function (k) {
    if (k[0] != 'k') return pl.call(this, k); if (!this.c) return; const T = this.tone.bind(this), N = this.noise.bind(this), n = this.c.currentTime;
    if (k == 'krumble') { for (const f of [31, 36, 46]) T(f, 3.2, { v: .34, a: 1.2, vb: [5, 60] }); N(3.1, 90, .75, { to: 260, t: 'lowpass', a: 1.4 }); for (let i = 0; i < 22; i++) { const f = 140 + Math.random() * 420; T(f, .10, { to: f * 2.2, v: .07 + Math.random() * .06, at: n + .3 + i * .11 + Math.random() * .06, lp: 1200, rv: .5 }); } T(196, 1.6, { to: 92, w: 'sine', v: .10, a: .5, at: n + .5, vb: [3, 90], rv: .9, lp: 700 }); }
    if (k == 'krise') { T(60, 1.4, { to: 26, v: .75 }); N(1.8, 700, .9, { to: 3600, t: 'lowpass', a: .25, rv: .5 }); N(1.6, 5200, .25, { t: 'highpass', a: .4, rv: .5 }); }
    if (k == 'kroar') { for (const [f, d] of [[58, 0], [61.5, 7], [87, -9], [116, 5]]) T(f * 1.5, 1.9, { to: f * .62, w: 'sawtooth', v: .17, a: .12, hd: .45, vb: [21 + d * .3, 160], lp: 900, rv: .6 }); T(310, 1.5, { to: 130, w: 'sawtooth', v: .05, a: .2, vb: [27, 220], lp: 1500, rv: .7 }); N(1.8, 420, .65, { to: 180, a: .1, rv: .6 }); T(42, 1.6, { to: 25, v: .6 }); }
    if (k == 'kslam') { T(92, .55, { to: 27, v: .85 }); N(.09, 4200, .5, { to: 900, t: 'lowpass' }); N(.9, 2600, .62, { to: 160, t: 'lowpass', rv: .4 }); N(.9, 5200, .16, { t: 'highpass', a: .06, rv: .4 }); }
    if (k == 'ksweep') { N(.6, 320, .6, { to: 2400, a: .18, rv: .3 }); N(.7, 2600, .35, { to: 400, t: 'lowpass', at: n + .25 }); T(130, .5, { to: 55, w: 'triangle', v: .25 }); }
    if (k == 'kblock') { N(.7, 380, .5, { to: 1800, t: 'lowpass', a: .05, rv: .3 }); T(70, .5, { to: 120, w: 'triangle', v: .3 }); }
    if (k == 'kink') { N(.45, 700, .5, { to: 220, a: .04 }); for (let i = 0; i < 5; i++) T(260 - i * 24, .09, { to: 90, v: .16, at: n + i * .05, lp: 900 }); }
    if (k == 'kwhirl') { N(1.5, 260, .45, { to: 900, a: .5, rv: .4 }); T(150, 1.3, { to: 62, w: 'triangle', v: .14, a: .3, vb: [6, 120] }); }
    if (k == 'kdive') { T(180, 1.6, { to: 40, w: 'sawtooth', v: .14, a: .1, vb: [14, 140], lp: 700, rv: .7 }); N(1.7, 2600, .55, { to: 200, t: 'lowpass', a: .3, rv: .5 }); }
  };
  const BS = [38, 38, 41, 38, 44, 38, 41, 37], ML = [0, -1, 6, -1, 5, -1, 3, 1, 0, -1, 8, -1, 6, 5, 3, -1];
  Snd.tick = function () { // the boss theme: heavy drums, a crawling bass and a dark choir; faster in the rage
    if (!this.boss) return tk.call(this); const c = this.c; if (!c || !this.playing || c.state != 'running') { this.next = 0; return; } if (!this.next || this.next < c.currentTime - .3) this.next = c.currentTime + .05; const rg = this.boss > 1, sp = 60 / (rg ? 168 : 146) / 4;
    while (this.next < c.currentTime + .18) { const s = this.step++, b = s % 16, bar = s / 16 | 0, t = this.next, F = m => 440 * Math.pow(2, (m - 69) / 12), up = [0, 0, 3, 1][(bar >> 1) % 4];
      if (b % 4 == 0 || rg && b % 4 == 3 || b == 14) this.tone(105, .20, { to: 34, v: .62, at: t, m: 1 }); if (b == 4 || b == 12) { this.noise(.20, 1500, .34, { at: t, m: 1 }); this.tone(190, .12, { to: 90, w: 'triangle', v: .22, at: t, m: 1 }); } if (b % 2 == 0 || rg) this.noise(.03, 8200, b % 4 == 2 ? .13 : .06, { at: t, m: 1, t: 'highpass' });
      if (b % 2 == 0) this.tone(F(BS[b / 2] + up - (b % 4 ? 0 : 12) + 0), .17, { w: 'sawtooth', v: .30, at: t, m: 1, lp: rg ? 760 : 520 }); if (b == 0) { for (const n of [0, 6, 12, 15]) this.tone(F(50 + up + n), sp * 15.5, { w: 'sawtooth', v: .045, a: .25, hd: .7, vb: [5, 14], at: t, m: 1, lp: 900 }); if (bar % 4 == 0) this.tone(F(26), .9, { w: 'sawtooth', v: .22, at: t, m: 1, lp: 300 }); }
      if (bar % 4 > 1 && ML[b] >= 0) this.tone(F(62 + up + ML[b]), .20, { w: 'square', v: .055, at: t, m: 1, lp: 1700 }); this.next += sp; } };
}
