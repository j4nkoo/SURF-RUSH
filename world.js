// SURF RUSH - renderer, six worlds, ocean, sky, particles
const WORLDS = [
  { id: 'tropic', sq: 'Parajsa Tropikale', en: 'Tropical Paradise', top: 0x1f8fe8, hor: 0xbdf1ff, deep: 0x0a86c4, shal: 0x24d6cf, foam: 0xffffff, sun: 0xfff3c4, amb: 0xc8f0ff, li: 1, sy: .42, sky: [1, 0, 0], full: ['yacht', 'speedboat', 'rock'], low: ['barrel', 'jetski', 'shark', 'wave'], high: ['bridge', 'net'], big: ['cargo'], sc: ['island', 'hut', 'superyacht', 'island', 'sailboat', 'lighthouse', 'arch', 'stack'], part: 0, key: 60, bpm: 112, sc_: [0, 2, 4, 7, 9], wv: 'triangle', ch: [0, 9, 5, 7] },
  { id: 'sunset', sq: 'Perëndimi i Diellit', en: 'Golden Sunset', top: 0x3d4a9a, hor: 0xffa76b, deep: 0x1d4f86, shal: 0xe08a6a, foam: 0xfff0dd, sun: 0xffb04a, amb: 0xffc9a8, li: 1, sy: .13, sky: [.85, 0, 0], full: ['yacht', 'speedboat', 'rock'], low: ['barrel', 'jetski', 'wave'], high: ['bridge', 'net'], big: ['cargo'], sc: ['island', 'arch', 'sailboat', 'superyacht', 'hut', 'stack'], part: 0, key: 58, bpm: 104, sc_: [0, 2, 4, 7, 9], wv: 'triangle', ch: [0, 5, 9, 7] },
  { id: 'pirate', sq: 'Mbretëria e Piratëve', en: 'Pirate Kingdom', top: 0x5a3f8f, hor: 0xffb27a, deep: 0x14587c, shal: 0x2f9f96, foam: 0xffe9cf, sun: 0xffc27a, amb: 0xe0b8c8, li: .95, sy: .2, sky: [1, 0, 0], full: ['speedboat', 'rock', 'rock'], low: ['barrel', 'barrel', 'shark'], high: ['bridge', 'net'], big: ['pirate'], sc: ['skull', 'wreck', 'darkisle', 'galleon', 'arch', 'stack'], part: 0, key: 57, bpm: 126, sc_: [0, 2, 3, 7, 8], wv: 'square', ch: [0, 8, 3, 7] },
  { id: 'storm', sq: 'Stuhia e Madhe', en: 'The Great Storm', top: 0x1c2a3c, hor: 0x7f93a3, deep: 0x10324a, shal: 0x2f6f7e, foam: 0xe6eef2, sun: 0xc9d8e6, amb: 0x9fb4c4, li: .72, sy: .5, sky: [1, 0, 0], st: 1, full: ['yacht', 'rock', 'speedboat'], low: ['barrel', 'shark', 'wave', 'wave'], high: ['bridge', 'net'], big: ['pirate', 'cargo'], sc: ['lighthouse', 'stack', 'wreck', 'arch', 'darkisle'], part: 5, key: 54, bpm: 138, sc_: [0, 2, 3, 7, 8], wv: 'sawtooth', ch: [0, 8, 5, 7] },
  { id: 'frozen', sq: 'Oqeani i Ngrirë', en: 'Frozen Ocean', top: 0x2b6fc0, hor: 0xe4f7ff, deep: 0x1c6fa8, shal: 0x7fdcf0, foam: 0xffffff, sun: 0xffffff, amb: 0xd8f0ff, li: .95, sy: .35, sky: [1, 0, 1], full: ['iceberg', 'iceberg', 'yacht'], low: ['barrel', 'jetski', 'wave'], high: ['bridge', 'net'], big: ['cargo'], sc: ['icemount', 'icevillage', 'icemount', 'sailboat'], part: 1, key: 64, bpm: 100, sc_: [0, 2, 4, 7, 11], wv: 'sine', ch: [0, 4, 5, 7] },
  { id: 'volcano', sq: 'Ishulli Vullkanik', en: 'Volcanic Island', top: 0x3a1530, hor: 0xff7b3d, deep: 0x5a1f3c, shal: 0xc4483a, foam: 0xffd08a, sun: 0xffb45a, amb: 0xff9f8a, li: .9, sy: .14, sky: [.8, 0, 0], full: ['lavarock', 'lavarock', 'speedboat'], low: ['barrel', 'shark', 'wave'], high: ['bridge'], big: ['pirate', 'cargo'], sc: ['volcano', 'ashisle', 'arch', 'ashisle', 'galleon'], part: 2, key: 52, bpm: 134, sc_: [0, 1, 4, 7, 8], wv: 'sawtooth', ch: [0, 1, 0, 8] },
  { id: 'neon', sq: 'Oqeani Neon', en: 'Neon Ocean', top: 0x0b0630, hor: 0xc02fb4, deep: 0x1a0f5c, shal: 0x3f34d6, foam: 0x4df6ff, sun: 0xff8fe0, amb: 0xa99bff, li: .85, sy: .16, sky: [.2, 1, 0], full: ['pylon', 'pylon', 'speedboat'], low: ['jetski', 'jetski', 'barrel'], high: ['gate'], big: ['cargo'], sc: ['neontower', 'neontower', 'neonpalm'], part: 3, key: 57, bpm: 128, sc_: [0, 3, 5, 7, 10], wv: 'sawtooth', ch: [0, 8, 3, 10] },
  { id: 'atlantis', sq: 'Atlantida e Lashtë', en: 'Ancient Atlantis', top: 0x06455e, hor: 0x8ff0c8, deep: 0x065a68, shal: 0x1fc79a, foam: 0xe9ffd8, sun: 0xfff0b0, amb: 0xb0ffe4, li: .95, sy: .3, sky: [.6, .5, .5], full: ['column', 'column', 'rock'], low: ['shark', 'wave', 'barrel'], high: ['bridge', 'net'], big: ['pirate'], sc: ['temple', 'ruins', 'arch', 'ruins', 'stack'], part: 4, key: 62, bpm: 104, sc_: [0, 2, 5, 7, 9], wv: 'triangle', ch: [0, 5, 10, 7] }
];
const VIEW = 175;
const canvas = document.getElementById('sea');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(64, 1, .1, 700);
renderer.outputEncoding = THREE.sRGBEncoding;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
scene.fog = new THREE.Fog(0xffffff, 65, VIEW + 5);
const sunL = new THREE.DirectionalLight(0xffffff, .9), hemi = new THREE.HemisphereLight(0xffffff, 0x4aa5b5, .55);
scene.add(sunL, sunL.target, hemi);
{ const s = sunL.shadow, c = s.camera; c.left = -19; c.right = 19; c.top = 34; c.bottom = -30; c.near = 1; c.far = 110; s.bias = -.0007; s.normalBias = .035; s.radius = 3.4; s.mapSize.set(2048, 2048); }

const cur = {}; // blended palette
for (const k of ['top', 'hor', 'deep', 'shal', 'foam', 'sun', 'amb']) cur[k] = new THREE.Color(WORLDS[0][k]);
cur.li = 1; cur.sy = .42; cur.sky = [1, 0, 0];
const seaU = { uD: { value: 0 }, uT: { value: 0 }, uTop: { value: cur.top }, uHor: { value: cur.hor }, uDeep: { value: cur.deep }, uShal: { value: cur.shal }, uFoam: { value: cur.foam }, uSun: { value: cur.sun }, uSd: { value: new THREE.Vector3(.2, .42, -1).normalize() }, uSky: { value: new THREE.Vector3(1, 0, 0) }, uRef: { value: null }, uRq: { value: 0 }, uSM: { value: null }, uSMat: { value: sunL.shadow.matrix }, uSh: { value: 0 }, uTx: { value: 1 / 2048 }, uTex: { value: null }, uRip: { value: 0 }, uAmp: { value: 1.25 }, uSt: { value: 0 }, uIsl: { value: Array.from({ length: 6 }, () => new THREE.Vector4(0, 999, 1, 0)) }, uObs: { value: Array.from({ length: 6 }, () => new THREE.Vector4(0, 999, 1, 1)) }, uRg: { value: Array.from({ length: 3 }, () => new THREE.Vector4(0, 0, 99, 0)) } };

// one ocean for the eye and for the physics: chop, a long rolling swell, and rings pushed out by anything heavy that lands in it
function waveH(x, z, D, t) {
  z -= D; let h = seaU.uAmp.value * (.2 * Math.sin(x * .22 + z * .17 + t * 1.2) + .13 * Math.sin(-x * .41 + z * .29 + t * 1.6) + .05 * Math.sin(z * .7 + x * .3 - t * 2) + .24 * Math.sin(z * .062 + x * .03 + t * .8));
  for (const g of seaU.uRg.value) if (g.w > .01) { const q = Math.hypot(x - g.x, z - g.y) - 1.5 - g.z * 9; h += g.w * Math.exp(-g.z * .9) * Math.sin(q * .8) * Math.exp(-q * q * .05); } return h;
}
let ringI = 0; function ringWave(x, z, pw) { seaU.uRg.value[ringI = (ringI + 1) % 3].set(x, z - seaU.uD.value, 0, pw); }

const seaG = new THREE.PlaneGeometry(2, 2, 90, 150); { const p = seaG.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i), s = (1 - p.getY(i)) / 2 * 150, x = Math.sign(u) * Math.pow(Math.abs(u), 1.75) * 160, z = s < 12 ? 95 - s * 6.9 : 12 - 235 * Math.pow((s - 12) / 138, 1.75); p.setXYZ(i, x, 0, z); } const ix = seaG.index.array; for (let i = 0; i < ix.length; i += 3) { const q = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = q; } } // fine near the board, coarse at the horizon
const sea = new THREE.Mesh(seaG, new THREE.ShaderMaterial({
  uniforms: seaU,
  side: THREE.DoubleSide,
  vertexShader: `uniform float uD,uT,uAmp; uniform vec4 uRg[3]; varying vec3 vW; varying float vH,vRg; varying vec3 vN; varying float vZ; varying vec4 vC;
  void main(){ vec3 p=position; float x=p.x,z=p.z-uD;
    float a=x*.22+z*.17+uT*1.2,b=-x*.41+z*.29+uT*1.6,c=z*.7+x*.3-uT*2.,l=z*.062+x*.03+uT*.8;
    float side=smoothstep(9.,34.,abs(x)); float e=x*.15+z*.11+uT;
    float h=uAmp*(.2*sin(a)+.13*sin(b)+.05*sin(c)+.24*sin(l)+side*.45*sin(e)); vec2 gr=uAmp*vec2(.044*cos(a)-.053*cos(b)+.015*cos(c)+.007*cos(l)+side*.068*cos(e),.034*cos(a)+.038*cos(b)+.035*cos(c)+.015*cos(l)+side*.05*cos(e));
    vRg=0.; for(int i=0;i<3;i++) if(uRg[i].w>.01){ vec2 d=vec2(x,z)-uRg[i].xy; float r=length(d),q=r-1.5-uRg[i].z*9.,k=uRg[i].w*exp(-uRg[i].z*.9)*exp(-q*q*.05); h+=k*sin(q*.8); gr+=d/max(r,.1)*k*(.8*cos(q*.8)-.1*q*sin(q*.8)); vRg+=k*smoothstep(3.,0.,abs(q-1.5)); }
    vN=normalize(vec3(-gr.x,1.,-gr.y));
    p.y=h; vH=h/uAmp; vec4 w=modelMatrix*vec4(p,1.); vW=vec3(w.x,w.y,w.z); vec4 m=viewMatrix*w; vZ=-m.z; m.y-=m.z*m.z*.0005; vC=projectionMatrix*m; gl_Position=vC; }`,
  fragmentShader: `#include <packing>
  ${gl2ok ? 'precision highp sampler2DArray; uniform sampler2DArray uTex; uniform float uRip;' : ''}
  uniform float uD,uT,uRq,uSh,uTx; uniform sampler2D uRef,uSM; uniform mat4 uSMat; varying vec4 vC; uniform vec3 uTop,uHor,uDeep,uShal,uFoam,uSun,uSd,uSky; varying vec3 vW,vN; varying float vH,vZ,vRg; uniform float uSt,uAmp; uniform vec4 uIsl[6],uObs[6];
  vec2 h2(vec2 p){ p=mod(p,289.); vec3 a=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); a+=dot(a,a.yzx+33.33); return fract((a.xx+a.yz)*a.zy); }
  float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i).x,h2(i+vec2(1,0)).x,f.x),mix(h2(i+vec2(0,1)).x,h2(i+vec2(1,1)).x,f.x),f.y); }
  float cell(vec2 p,float t){ vec2 i=floor(p),f=fract(p); float d=1.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 g=vec2(float(x),float(y)); vec2 o=.5+.42*sin(t+6.28*h2(i+g)); vec2 r=g+o-f; d=min(d,dot(r,r)); } return d; }
  float shade(vec3 w){ // soft shadow: 12 samples in a disc
    vec3 s=(uSMat*vec4(w,1.)).xyz; if(s.x<0.||s.x>1.||s.y<0.||s.y>1.||s.z>1.) return 0.; float o=0.;
    for(int i=0;i<12;i++){ float a=float(i)*2.39996,r=sqrt((float(i)+.5)/12.)*3.6*uTx; o+=step(unpackRGBAToDepth(texture2D(uSM,s.xy+vec2(cos(a),sin(a))*r)),s.z-.0012); }
    vec2 e=smoothstep(0.,.06,s.xy)*smoothstep(1.,.94,s.xy); return o/12.*e.x*e.y; }
  void main(){ vec2 p=vec2(vW.x,vW.z-uD);
    float near=1.-smoothstep(14.,75.,vZ);
    float c1=cell(p*.30+vec2(0.,uT*.12),uT*.9), c2=cell(p*.13-vec2(uT*.05,0.),uT*.5+2.);
    vec3 V=normalize(cameraPosition-vW);
    vec3 N=normalize(vN+vec3((c1-.35)*.34,0.,(c2-.35)*.34)*(.35+.65*near));
    ${gl2ok ? `if(uRip>.5){ // three scrolling normal-map layers: swell, chop and fine ripples
      vec2 a=texture(uTex,vec3(p*.085+vec2(uT*.018,uT*.03),14.)).rg,b=texture(uTex,vec3(p.yx*.21-vec2(uT*.045,uT*.02),14.)).rg,c=texture(uTex,vec3(p*.62+vec2(-uT*.09,uT*.06),14.)).rg; vec2 r=(a-.5)*.55+(b.yx-.5)*.5+(c-.5)*.42*near; N=normalize(N+vec3(r.x,0.,r.y)*(.30+.55*near)*(1.-smoothstep(90.,170.,vZ))); }` : ''}
    float fr=.03+.97*pow(1.-max(dot(N,V),0.),4.);
    vec3 col=mix(uDeep*.92,uShal,clamp(.36+vH*.8+(c2-.3)*.5,0.,1.));
    // clear shallows: the sand bottom shows through close to the islands, with light webs dancing on it
    float sd=99.; for(int i=0;i<6;i++){ vec4 q=uIsl[i]; vec2 d=vec2(vW.x,vW.z)-q.xy; float a=atan(d.y,d.x); float s=length(d)-q.z*(1.+.10*sin(a*3.+q.x)+.06*sin(a*5.+q.y*0.+q.x*2.)); if(q.w>.5) sd=min(sd,s); }
    float big=vn(p*.55+vec2(0.,uT*.2)), fine=vn(p*2.3-vec2(uT*.35,uT*.1)), fb=big*.6+fine*.4;
    float dep=smoothstep(9.5,.4,sd+(big-.5)*3.); if(dep>.001){ float cau=pow(1.-abs(c1*1.7-.75),4.); vec3 sand=mix(vec3(.95,.86,.64),vec3(1.),.12)*(.80+.5*cau); col=mix(col,mix(uShal*1.12,sand,.25+.5*dep*dep),dep*.86); fr*=1.-.55*dep; }
    if(uSh>.5) col*=1.-.40*shade(vW);
    if(uRq>.5){ // planar reflection, stretched towards the viewer by the ripples and weighted by fresnel
      vec2 q=vC.xy/vC.w*.5+.5; q.x=1.-q.x; vec2 rp=N.xz-vN.xz*.4; q+=vec2(-rp.x,rp.y*1.5)*(.045+.07*near); float st=.010+.018*near;
      vec3 rf=texture2D(uRef,clamp(q,.002,.998)).rgb*.4+texture2D(uRef,clamp(q+vec2(rp.y*.01,st),.002,.998)).rgb*.3+texture2D(uRef,clamp(q-vec2(rp.y*.01,st),.002,.998)).rgb*.3; col=mix(col,rf,clamp(.10+fr*1.05,0.,.86)); }
    else col=mix(col,mix(uHor,uTop,.3),clamp(fr*.8,0.,.7));
    // light scattered through the wave crests, strongest when looking towards the sun
    float cr=smoothstep(-.02,.42,vH)*(.35+.65*max(dot(N.xz,-normalize(uSd.xz))*.5+.5,0.)), th=pow(max(dot(-V,normalize(uSd+vec3(0.,-.35,0.))),0.),3.);
    col+=mix(uShal,uSun*uShal,.4)*cr*(.08+.32*th)*(1.-smoothstep(70.,150.,vZ));
    // foam: torn webs on the chop, whitecaps on the crests, surf on the beaches and collars round every hull
    float far=1.-smoothstep(60.,150.,vZ), web=smoothstep(.50,.72,c1)*smoothstep(.42,.75,fb)*near*.55;
    float cap=smoothstep(.34-.16*uSt,.62-.1*uSt,vH+(fb-.5)*.55)*smoothstep(.40,.70,fine*.6+big*.5)*far*(.55+.45*uSt);
    float surfF=0.; if(sd<8.){ float bd=fract(sd*.30+uT*.16+big*.35); surfF=smoothstep(.62,.95,bd)*smoothstep(6.5,1.,sd)*smoothstep(.30,.62,fb)+smoothstep(1.1,.1,abs(sd)+fine*.5); }
    float hull=0.; for(int i=0;i<6;i++){ vec4 q=uObs[i]; vec2 d=abs(vec2(vW.x,vW.z)-q.xy)-q.zw; float s=length(max(d,0.))+min(max(d.x,d.y),0.); hull=max(hull,smoothstep(1.15,.05,s+(fb-.35)*1.1)); }
    float fo=clamp(web+cap+surfF*.9+hull*.85+clamp(vRg*1.6,0.,1.)*smoothstep(.3,.6,fb),0.,1.);
    col=mix(col,uFoam*(.86+.14*N.y)*(1.-.18*(1.-fine)),fo);
    vec3 R=reflect(-V,N); float s=max(dot(R,uSd),0.);
    col+=uSun*(pow(s,40.)*.09+smoothstep(.975,.992,s)*.55*smoothstep(6.,30.,vZ)*(1.-fo))*(1.-.7*uSt);
    if(uSt>.05&&near>.05){ vec2 rp=p*1.7; vec2 ri=floor(rp); float rt=fract(uT*1.6+h2(ri).x*7.); float rr=length(fract(rp)-.5); col+=vec3(.6)*uSt*near*smoothstep(.05,.0,abs(rr-rt*.42))*(1.-rt)*.45; } // rain rings
    col=mix(col,uHor,smoothstep(55.,180.,vZ));
    gl_FragColor=vec4(col,1.); }`
}));
sea.frustumCulled = false; scene.add(sea);

const sky = new THREE.Mesh(new THREE.SphereGeometry(450, 24, 16), new THREE.ShaderMaterial({
  uniforms: seaU, side: THREE.BackSide, depthWrite: false, defines: { ENV: 0 },
  vertexShader: `varying vec3 vD; void main(){ vD=position; gl_Position=projectionMatrix*vec4((modelViewMatrix*vec4(position,1.)).xyz,1.); }`,
  fragmentShader: `precision highp float; uniform float uT,uSt; uniform vec3 uTop,uHor,uSun,uSd,uSky,uShal,uDeep; varying vec3 vD;
  float h(vec2 p){ p=mod(p,289.); vec3 a=fract(vec3(p.xyx)*.1031); a+=dot(a,a.yzx+33.33); return fract((a.x+a.y)*a.z); }
  float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
  void main(){ vec3 d=normalize(vD); float y=max(d.y+.03,0.);
    vec3 c=mix(uHor,uTop,1.-exp(-y*3.6));
    float s=dot(d,uSd); c+=uSun*(pow(max(s,0.),9.)*.16+pow(max(s,0.),90.)*.25); c=mix(c,uSun,smoothstep(.9972,.9979,s));
    vec2 q=d.xz/(y+.22)*1.5+vec2(uT*.012,0.);
    float f=n(q*1.3)*.55+n(q*2.9)*.3+n(q*6.)*.15; float a=smoothstep(.5,.56,f)*smoothstep(.02,.14,y)*uSky.x;
    vec3 cl=mix(mix(uHor,uTop,.35),mix(vec3(1.),uSun,.35),smoothstep(.5,.72,f+.12*d.y));
    c=mix(c,cl,a*.88); if(uSt>.02){ float k=smoothstep(.25,.75,n(q*.7+uT*.02)*.6+f*.5); c=mix(c,mix(uTop*.55,uHor*.75,k),uSt*smoothstep(.0,.18,y+.05)*.92); }
    vec2 g=d.xz/(y+.35)*38.; float st=step(.985,h(floor(g)))*smoothstep(.45,.05,length(fract(g)-.5)); c+=st*uSky.y*smoothstep(.05,.3,y)*(.6+.4*sin(uT*2.+h(floor(g)+9.)*40.));
    float ab=n(vec2(d.x*3.+uT*.06,uT*.05)); c+=vec3(.2,.95,.65)*uSky.z*smoothstep(.2,0.,abs(y-.42-ab*.22))*(.35+.4*n(vec2(d.x*22.,uT*.4)));
#if ENV
    c=pow(max(c,0.),vec3(2.2)); c+=pow(uSun,vec3(2.2))*(smoothstep(.985,.999,s)*22.+pow(max(s,0.),24.)*1.2); // real HDR range for lighting
    c=mix(c,pow(mix(uDeep,uShal,.6),vec3(2.2))*.8,smoothstep(.02,-.12,d.y));
    gl_FragColor=vec4(c,1.);
    #include <encodings_fragment>
#else
    gl_FragColor=vec4(c,1.);
#endif
  }`
}));
sky.renderOrder = -5; sky.frustumCulled = false; scene.add(sky);

// HDR environment: the live sky is rendered in high dynamic range and prefiltered, so it lights and reflects in every model
const envScene = new THREE.Scene(), envMat = sky.material.clone(); envMat.uniforms = seaU; envMat.defines = { ENV: 1 };
envScene.add(new THREE.Mesh(sky.geometry, envMat));
const pmrem = new THREE.PMREMGenerator(renderer); let envRT = null, envT = 0;
function bakeEnv() { const o = envRT; envRT = pmrem.fromScene(envScene, 0, 1, 900); scene.environment = envRT.texture; if (o) o.dispose(); }

// planar reflection: the scene seen by a camera mirrored in the water surface
const refCam = new THREE.PerspectiveCamera(); refCam.matrixAutoUpdate = false;
const refRT = new THREE.WebGLRenderTarget(4, 4, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); refRT.texture.encoding = THREE.sRGBEncoding;
const mirY = new THREE.Matrix4().makeScale(1, -1, 1), mirX = new THREE.Matrix4().makeScale(-1, 1, 1), noRef = [];
const Q = { low: { ref: 0, sh: 0, pr: 1 }, mid: { ref: .4, sh: 1024, pr: 1.4 }, high: { ref: .6, sh: 2048, pr: 2 } };
function applyQ(q, w, h, pr) {
  const o = Q[q]; seaU.uRq.value = o.ref ? 1 : 0; if (o.ref) refRT.setSize(Math.round(w * pr * o.ref), Math.round(h * pr * o.ref)); seaU.uRef.value = refRT.texture;
  sunL.castShadow = !!o.sh; seaU.uSh.value = 0; if (o.sh && sunL.shadow.mapSize.x != o.sh) { sunL.shadow.mapSize.set(o.sh, o.sh); if (sunL.shadow.map) { sunL.shadow.map.dispose(); sunL.shadow.map = null; } } seaU.uTx.value = 1 / (o.sh || 1024); sizePost(q, w, h, pr);
}
function draw() {
  renderer.shadowMap.autoUpdate = true;
  if (seaU.uRq.value) {
    camera.updateMatrixWorld(); refCam.projectionMatrix.copy(camera.projectionMatrix); refCam.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
    refCam.matrix.copy(mirY).multiply(camera.matrixWorld).multiply(mirX); refCam.matrixWorldNeedsUpdate = true;
    const was = noRef.map(m => m.visible); noRef.forEach(m => m.visible = false);
    const sw = []; scene.traverseVisible(m => { const g = m.geometry && LO.get(m.geometry); if (g) { sw.push(m); m.geometry = g; } });
    renderer.setRenderTarget(refRT); renderer.render(scene, refCam); renderer.setRenderTarget(null);
    for (const m of sw) m.geometry = HI.get(m.geometry);
    noRef.forEach((m, i) => m.visible = was[i]); renderer.shadowMap.autoUpdate = false; // the shadow map is still fresh
  }
  if (sunL.castShadow && sunL.shadow.map) { seaU.uSM.value = sunL.shadow.map.texture; seaU.uSh.value = 1; }
  renderFinal();
}
noRef.push(sea);

let worldI = 0, blend = 1;
const tmpC = new THREE.Color();
function setWorld(i, now) { worldI = i % WORLDS.length; blend = now ? 1 : 0; envT = 0; if (now) { mixWorld(1); bakeEnv(); } }
function mixWorld(k) {
  const w = WORLDS[worldI];
  for (const c of ['top', 'hor', 'deep', 'shal', 'foam', 'sun', 'amb']) cur[c].lerp(tmpC.set(w[c]), k);
  cur.li += (w.li - cur.li) * k; cur.sy += (w.sy - cur.sy) * k;
  for (let i = 0; i < 3; i++) cur.sky[i] += (w.sky[i] - cur.sky[i]) * k;
  seaU.uSd.value.set(.3, cur.sy, -1).normalize(); seaU.uSky.value.fromArray(cur.sky); cur.st = (cur.st || 0) + ((w.st || 0) - (cur.st || 0)) * k; seaU.uSt.value = cur.st; seaU.uAmp.value = 1.25 + cur.st * .95;
  scene.fog.color.copy(cur.hor); sunL.color.copy(cur.sun).lerp(tmpC.set(0xffffff), .45); sunL.intensity = cur.li * 1.25; hemi.color.copy(cur.amb); hemi.groundColor.copy(cur.shal); hemi.intensity = .18;
}
mixWorld(1); bakeEnv();

// ---------- particles ----------
const PN = 1500, pt = { p: new Float32Array(PN * 3), c: new Float32Array(PN * 3), s: new Float32Array(PN), k: new Float32Array(PN * 3), v: new Float32Array(PN * 3), l: new Float32Array(PN), m: new Float32Array(PN), z: new Float32Array(PN), g: new Float32Array(PN), i: 0 };
// four sprites: torn spray, soft mist, single drops / rain streaks, glowing spark
const sprTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); let sd = 7; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647, blob = (x, y, r, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(255,255,255,${a})`); q.addColorStop(.55, `rgba(255,255,255,${a * .55})`); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  { // torn white water: cloud noise eaten away towards the edge, with loose droplets around it
    const d = g.createImageData(256, 256), P = Array.from({ length: 1024 }, R), n = (x, y) => { const i = Math.floor(x), j = Math.floor(y), e = t => t * t * (3 - 2 * t), u = e(x - i), v = e(y - j), h = (a, b) => P[(a & 31) + (b & 31) * 32]; return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v; };
    for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const r = Math.hypot(x - 128, y - 128) / 122, f = n(x / 40, y / 40) * .60 + n(x / 18, y / 18 + 9) * .30 + n(x / 7, y / 7 + 4) * .10, a = Math.max(0, Math.min(1, (f + .52 * (1 - r) - .56) * 1.9)) * Math.max(0, 1 - r ** 3), k = (y * 256 + x) * 4; d.data[k] = d.data[k + 1] = d.data[k + 2] = 255; d.data[k + 3] = 235 * a * a * (3 - 2 * a); } g.putImageData(d, 0, 0);
    for (let i = 0; i < 90; i++) { const a = R() * 6.28, q = 30 + Math.pow(R(), .8) * 88; blob(128 + Math.cos(a) * q, 128 + Math.sin(a) * q, 1.4 + Math.pow(R(), 4) * 5, .9); } }
  for (let i = 0; i < 40; i++) { const a = R() * 6.28, q = R() * 66; blob(384 + Math.cos(a) * q, 128 + Math.sin(a) * q, 24 + R() * 34, .10); }
  { const x = 128, y = 384; const q = g.createLinearGradient(0, y - 110, 0, y + 110); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(.6, 'rgba(255,255,255,.75)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.beginPath(); g.ellipse(x, y, 5, 110, 0, 0, 7); g.fill(); }
  blob(384, 384, 118, .55); blob(384, 384, 52, 1); const t = new THREE.CanvasTexture(c); t.flipY = false; return t;
})();
const pMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, uniforms: { uS: { value: 600 }, uSp: { value: sprTex }, uL: { value: new THREE.Color(1, 1, 1) } },
  vertexShader: `attribute float size; attribute vec3 color,kind; varying vec3 vC,vK; uniform float uS; void main(){ vC=color; vK=kind; vec4 m=modelViewMatrix*vec4(position,1.); m.y-=m.z*m.z*.0005; gl_PointSize=min(size*uS/max(.5,-m.z),260.); gl_Position=projectionMatrix*m; if(size<=0.) gl_Position=vec4(2.,2.,2.,1.); }`,
  fragmentShader: `varying vec3 vC,vK; uniform sampler2D uSp; uniform vec3 uL; void main(){ vec2 q=gl_PointCoord-.5; float c=cos(vK.y),s=sin(vK.y); q=mat2(c,s,-s,c)*q; if(max(abs(q.x),abs(q.y))>.49) discard; float k=floor(vK.x+.5); vec2 o=vec2(mod(k,2.),floor(k/2.))*.5; float a=texture2D(uSp,o+(q+.5)*.5).a*vK.z; if(a<.02) discard; vec3 col=k>2.5?mix(vC,vec3(1.),smoothstep(.75,1.,a)*.75):vC*uL; gl_FragColor=vec4(col,a); }`
});
function mkPts(p, c, s, k) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setAttribute('size', new THREE.BufferAttribute(s, 1)); g.setAttribute('kind', new THREE.BufferAttribute(k, 3)); const m = new THREE.Points(g, pMat); m.frustumCulled = false; scene.add(m); noRef.push(m); return m; }
const pts = mkPts(pt.p, pt.c, pt.s, pt.k);
// kind: 0 spray, 1 mist, 2 streak, 3 spark. Pale colours are water, everything else glows
function puff(x, y, z, vx, vy, vz, col, size, life, grav = 9, kind) {
  const i = pt.i = (pt.i + 1) % PN, j = i * 3; tmpC.set(col); if (kind === undefined) { const mn = Math.min(tmpC.r, tmpC.g, tmpC.b); kind = mn > .8 || col === cur.shal.getHex() || col === cur.foam.getHex() ? 0 : 3; if (kind == 0) { size *= 1.9; if (mn < .8) tmpC.lerp(cur.foam, .6); } else size *= 1.25; }
  pt.p[j] = x; pt.p[j + 1] = y; pt.p[j + 2] = z; pt.v[j] = vx; pt.v[j + 1] = vy; pt.v[j + 2] = vz;
  pt.c[j] = tmpC.r; pt.c[j + 1] = tmpC.g; pt.c[j + 2] = tmpC.b; pt.z[i] = size; pt.l[i] = pt.m[i] = life; pt.g[i] = grav; pt.k[j] = kind; pt.k[j + 1] = rnd(6.28); pt.k[j + 2] = 1;
}
// a sheet of water thrown up: droplets, torn spray and a cloud of mist that hangs behind it
function splash(x, z, pw, wide = 1) { const y = waveH(x, z, seaU.uD.value, seaU.uT.value), f = cur.foam.getHex(), n = Math.round(10 + pw * 16); for (let i = 0; i < n; i++) { const a = rnd(6.28), q = rnd(.25, 1) * wide; puff(x + Math.cos(a) * q * .5, y + .1, z + Math.sin(a) * q * .4, Math.cos(a) * q * pw * 2.6, rnd(.5, 1.15) * pw * 5.2, Math.sin(a) * q * pw * 1.8, f, rnd(.35, .8) * (.6 + pw * .35), rnd(.7, 1.2) * (.7 + pw * .16), 11, 0); } for (let i = 0; i < n * .4; i++) puff(x + rnd(-1, 1) * wide * pw * .5, y + rnd(.1, .8) * pw, z + rnd(-.6, .6) * wide, rnd(-1, 1) * pw, rnd(.6, 2.2) * pw * .7, rnd(-.5, 1), f, rnd(1, 1.9) * (.6 + pw * .5), rnd(.9, 1.7), 1.6, 1); }
function burst(x, y, z, n, col, pow = 5, size = .3, life = .7, grav = 10) { for (let i = 0; i < n; i++) { const a = rnd(6.28), q = rnd(.3, 1) * pow; puff(x, y, z, Math.cos(a) * q * .7, rnd(.4, 1.1) * pow, Math.sin(a) * q * .5, Array.isArray(col) ? pick(col) : col, size * rnd(.5, 1.2), life * rnd(.6, 1.1), grav); } }
function stepPts(dt) {
  for (let i = 0; i < PN; i++) { if (pt.l[i] <= 0) { pt.s[i] = 0; continue; } const j = i * 3, k = pt.k[j]; pt.l[i] -= dt; pt.v[j + 1] -= pt.g[i] * dt; const dr = k == 1 ? Math.exp(-dt * 1.8) : k == 0 ? Math.exp(-dt * .9) : 1; pt.v[j] *= dr; pt.v[j + 2] *= dr; pt.p[j] += pt.v[j] * dt; pt.p[j + 1] += pt.v[j + 1] * dt; pt.p[j + 2] += (pt.v[j + 2] + (k < 2 && G.s == 'run' ? G.sp * .55 : 0)) * dt; const f = Math.max(0, pt.l[i] / pt.m[i]); // water swells and thins out, sparks shrink
    if (k < 2) { pt.s[i] = pt.z[i] * (.55 + (1 - f) * (k ? 1.5 : 1.05)); pt.k[j + 2] = Math.min(1, f * 1.7) * (k ? .40 : .70); pt.k[j + 1] += dt * (i % 2 ? .7 : -.7); } else { pt.s[i] = pt.z[i] * Math.min(1, f * 1.8); pt.k[j + 2] = Math.min(1, f * 2.5); } }
  pMat.uniforms.uL.value.copy(cur.amb).lerp(tmpC.set(0xffffff), .55).multiplyScalar(.80 + .2 * cur.li);
  for (const k of ['position', 'color', 'size', 'kind']) pts.geometry.attributes[k].needsUpdate = true;
}
// weather
const WN = 220, wk = new Float32Array(WN * 3).map((_, i) => i % 3 == 0 ? 3 : i % 3 == 2 ? 1 : 0), wp = new Float32Array(WN * 3), wc = new Float32Array(WN * 3), ws = new Float32Array(WN), wr = new Float32Array(WN).map(() => Math.random());
for (let i = 0; i < WN; i++) { wp[i * 3] = rnd(-22, 22); wp[i * 3 + 1] = rnd(0, 18); wp[i * 3 + 2] = rnd(-50, 10); }
const weather = mkPts(wp, wc, ws, wk);
const WX = [null, { c: [0xffffff], v: -3, s: .16 }, { c: [0xff7a1f, 0xffd04d, 0xff4a1f], v: 2.6, s: .14 }, { c: [0x26f3ff, 0xff2fd0, 0xa6ff3d], v: .8, s: .13 }, { c: [0xbfffe8, 0x7dffd6], v: 1.8, s: .19 }, { c: [0xb9d3e2, 0xdcecf5], v: -34, s: .62, k: 2 }];
function stepWeather(dt, sp, t) {
  const w = WX[WORLDS[worldI].part], k = Math.min(1, dt * 2);
  for (let i = 0; i < WN; i++) {
    const j = i * 3; ws[i] += ((w ? w.s * (.5 + wr[i]) : 0) - ws[i]) * k;
    if (w) { wk[j] = w.k || 3; wk[j + 2] = w.k ? .5 : 1; tmpC.set(w.c[i % w.c.length]); wc[j] = tmpC.r; wc[j + 1] = tmpC.g; wc[j + 2] = tmpC.b; wp[j + 1] += w.v * dt * (.6 + wr[i]); }
    wp[j] += Math.sin(t + i) * dt * .8; wp[j + 2] += sp * dt * .8;
    if (wp[j + 2] > 10) { wp[j + 2] -= 60; wp[j] = rnd(-22, 22); } if (wp[j + 1] < 0) wp[j + 1] += 18; if (wp[j + 1] > 18) wp[j + 1] -= 18;
  }
  for (const n of ['position', 'color', 'size', 'kind']) weather.geometry.attributes[n].needsUpdate = true;
}

// ---------- pooling and scenery ----------
// far away and in the water's mirror, models use a lighter version made by merging nearby vertices
const LO = new Map(), HI = new Map();
function lighter(g, div) {
  g.computeBoundingBox(); const s = g.boundingBox.getSize(new THREE.Vector3()), c = Math.max(s.x, s.y, s.z) / div, p = g.attributes.position.array, map = new Map(), idx = [], keep = [];
  for (let i = 0; i < p.length; i += 9) { const t = []; for (let k = 0; k < 9; k += 3) { const q = Math.round(p[i + k] / c) + ',' + Math.round(p[i + k + 1] / c) + ',' + Math.round(p[i + k + 2] / c); let v = map.get(q); if (v === undefined) { map.set(q, v = keep.length); keep.push((i + k) / 3); } t.push(v); } if (t[0] != t[1] && t[1] != t[2] && t[0] != t[2]) idx.push(...t); }
  const o = new THREE.BufferGeometry(); for (const n in g.attributes) { const a = g.attributes[n], z = a.itemSize, b = new Float32Array(keep.length * z); keep.forEach((v, i) => { for (let k = 0; k < z; k++) b[i * z + k] = a.array[v * z + k]; }); o.setAttribute(n, new THREE.BufferAttribute(b, z)); } o.setIndex(idx); return o;
}
function addLod(o, div) { o.traverse(m => { const g = m.geometry; if (g && !g.index && g.attributes.position.count > 1500 && !LO.has(g)) { const l = lighter(g, div); LO.set(g, l); HI.set(l, g); } }); }
const lodOne = m => { if (m.geometry) { const g = (m.userData.f ? LO : HI).get(m.geometry); if (g) m.geometry = g; } };
function lod(o, far) { o.traverse(m => { if (m.geometry) { m.userData.f = far; lodOne(m); } }); }
const pool = {}, protoM = {}, protoS = {};
// build each model once, then clone it: clones share geometry
function copyOf(P, k, S, n) { const l = P[k] || (P[k] = []); if (l.length < n) { const q = S[k](); addLod(q, S === SCENERY ? 38 : k == 'tentacle' ? 60 : 44); l.push(q); } const o = pick(l).clone(); o.traverse(m => { if (m.material === TENT) m.customDepthMaterial = tentDepth; if (k == 'tsunami') m.castShadow = false; }); return o; }
// the first world is built before the game opens; the rest is built piece by piece while a menu is showing
const later = [];
function prewarm() { for (const k in MODELS) if (k != 'coin' && k != '_c' && k != 'sharkM') for (let i = 0; i < (k == 'container' ? 4 : 1); i++) { const j = () => copyOf(protoM, k, MODELS, i + 1); if (['cave', 'dolphin', 'whale'].includes(k) || WORLDS.slice(1).some(w => [...w.full, ...w.low, ...w.high, ...w.big].includes(k)) && !['full', 'low', 'high', 'big'].some(q => WORLDS[0][q].includes(k))) later.push(j); else j(); }
  for (const w of WORLDS) for (const k of new Set(w.sc)) { if (w == WORLDS[0]) copyOf(protoS, k, SCENERY, 1); else later.push(() => copyOf(protoS, k, SCENERY, 1)); } }
function buildLater() { if (G.s != 'run' && G.s != 'intro' && later.length) later.shift()(); if (later.length) setTimeout(buildLater, G.s == 'run' || G.s == 'intro' ? 800 : 140); }
function take(key) { const p = pool[key] || (pool[key] = []); let m = p.pop(); if (!m) { m = copyOf(protoM, key, MODELS, key == 'container' ? 4 : 1); m.userData.key = key; } if (key == 'shark') lod(m, false); m.visible = true; m.rotation.set(0, 0, 0); m.scale.setScalar(1); scene.add(m); return m; }
function give(m) { m.visible = false; if (m.userData.iced) { m.userData.iced = 0; m.traverse(q => { if (q.userData.mt) { q.material = q.userData.mt == 2 ? TENT : q.userData.mt == 3 ? MODELS.sharkM : MAT; q.userData.mt = 0; } }); } scene.remove(m); pool[m.userData.key].push(m); }
const scen = [], scPool = {}, SRAD = { island: 8, hut: 7.8, lighthouse: 4.4, darkisle: 8.8, skull: 5, wreck: 3, icemount: 7, icevillage: 8.8, volcano: 13.5, ashisle: 7.8, temple: 9, ruins: 7.7, neontower: 5, neonpalm: 6.5, arch: 6, stack: 4, superyacht: 3, sailboat: 1.5, galleon: 3 }, SHORE = new Set(['island', 'hut', 'lighthouse', 'darkisle', 'icevillage', 'ruins', 'arch', 'stack', 'temple']);
let lastSc = '';
let scNext = [0, 0];
function addScenery(D) {
  for (const s of [0, 1]) while (scNext[s] < D + VIEW + 10) {
    let k = pick(WORLDS[worldI].sc); if (k == lastSc) k = pick(WORLDS[worldI].sc); lastSc = k; const p = scPool[k] || (scPool[k] = []);
    let o = p.pop(); if (!o) { o = copyOf(protoS, k, SCENERY, k == 'island' || k == 'icemount' || k == 'neontower' ? 2 : 1); o.palms = o.children.filter(c => c.name == 'palm'); }
    const sc = rnd(.85, 1.25); o.scale.setScalar(sc); o.rotation.y = k == 'island' || k == 'stack' ? rnd(6.28) : ['superyacht', 'sailboat', 'galleon'].includes(k) ? rnd(-.35, .35) + (Math.random() < .5 ? Math.PI : 0) : (s ? -.45 : .45); scene.add(o);
    scen.push({ o, k, d: scNext[s], x: (s ? 1 : -1) * (rnd(20, 36) + (SRAD[k] > 9 ? 4 : 0)), r: (SRAD[k] || 6) * sc, sh: SHORE.has(k) }); scNext[s] += rnd(16, 31);
  }
}
function stepScenery(D, t) {
  addScenery(D);
  for (let i = scen.length - 1; i >= 0; i--) { const s = scen[i], z = D - s.d; if (z > 95) { scene.remove(s.o); scPool[s.k].push(s.o); scen.splice(i, 1); continue; } const bt = s.k == 'superyacht' || s.k == 'sailboat' || s.k == 'galleon'; s.o.position.set(s.x, bt ? waveH(s.x, z, D, t) * .6 : -.3, z); if (bt) { s.o.rotation.z = Math.sin(t * .9 + s.d) * .035; s.o.rotation.x = Math.sin(t * .7 + s.d * 2) * .02; } const fr = z < -75 || save.q == 'low'; if (s.far !== fr) lod(s.o, s.far = fr); s.o.palms.forEach((p, n) => { p.rotation.z = Math.sin(t * 1.4 + n * 2 + s.d) * .05; p.rotation.x = Math.sin(t * 1.1 + n) * .03; }); }
}
// tell the water where the beaches and the hulls are
function stepShores(objs, D) {
  const I = seaU.uIsl.value, O = seaU.uObs.value; let n = 0; for (const s of scen) { const z = D - s.d; if (n < 6 && z > -95 && z < 14) I[n++].set(s.x, z, s.r, s.sh ? 1 : 0); } for (; n < 6; n++) I[n].set(0, 999, 1, 0);
  n = 0; for (const o of objs) { if (n > 5) break; const z = o.m.position.z; if (o.dead || o.f.bot || o.f.ramp || o.f.deco || z < -70 || z > 9 || o.key == 'wave') continue; O[n++].set(o.x, z, o.f.hw * .82, o.f.hl * .9); } for (; n < 6; n++) O[n].set(0, 999, 1, 1);
  for (const g of seaU.uRg.value) { if (g.w > 0) { g.z += seaU.dt || 0; if (g.z > 4) g.w = 0; } }
}
function resetScenery() { for (const s of scen) { scene.remove(s.o); scPool[s.k].push(s.o); } scen.length = 0; scNext = [-80, -70]; }
