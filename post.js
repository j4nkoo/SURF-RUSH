// SURF RUSH - final image: motion blur from real per-pixel velocity, then a colour grade for each world
// sh / hi: tint pushed into shadows and highlights (808080 is neutral), con: contrast, sat: saturation, vig: vignette
const GRADES = {
  tropic: { sh: 0x6f8a94, hi: 0x8f8672, con: 1.08, sat: 1.12, vig: 0.08 },
  sunset: { sh: 0x64709c, hi: 0xa88256, con: 1.12, sat: 1.12, vig: .14 },
  storm: { sh: 0x5c7288, hi: 0x7f868c, con: 1.14, sat: .84, vig: .20 },
  pirate: { sh: 0x6b7c98, hi: 0xa0845f, con: 1.12, sat: 1.04, vig: 0.15 },
  frozen: { sh: 0x6a80a2, hi: 0x82888c, con: 1.1, sat: .94, vig: 0.09 },
  volcano: { sh: 0x7b6d92, hi: 0xa27f56, con: 1.16, sat: 1.08, vig: 0.18 },
  neon: { sh: 0x5e6fa8, hi: 0x9a7498, con: 1.18, sat: 1.18, vig: 0.17 },
  atlantis: { sh: 0x5e8c94, hi: 0x9a9068, con: 1.1, sat: 1.06, vig: 0.14 },
  deep: { sh: 0x55809a, hi: 0x84a59c, con: 1.10, sat: 1.14, vig: 0.20 }
};
const gr = { sh: new THREE.Color(GRADES.tropic.sh), hi: new THREE.Color(GRADES.tropic.hi), v: new THREE.Vector3(1.08, 1.12, .16) };
const gl2 = renderer.capabilities.isWebGL2;
const mainRT = gl2 ? new THREE.WebGLMultisampleRenderTarget(4, 4, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }) : new THREE.WebGLRenderTarget(4, 4);
mainRT.texture.encoding = THREE.sRGBEncoding; mainRT.samples = 4;
if (gl2) mainRT.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType);
const postU = {
  tC: { value: mainRT.texture }, tD: { value: mainRT.depthTexture || null }, uSh: { value: gr.sh }, uHi: { value: gr.hi }, uG: { value: gr.v }, uFl: { value: 0 }, uLn: { value: 0 }, uTm: { value: 0 },
  uMb: { value: 0 }, uMv: { value: 0 }, uNF: { value: new THREE.Vector2(.1, 700) }, uInv: { value: new THREE.Matrix4() }, uCam: { value: new THREE.Matrix4() }, uVP: { value: new THREE.Matrix4() }, uPVP: { value: new THREE.Matrix4() }, uHero: { value: new THREE.Vector4() }, uHd: { value: 8 }
};
const postM = new THREE.ShaderMaterial({
  uniforms: postU, depthTest: false, depthWrite: false, defines: { N: 9 },
  vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=vec4(position.xy,0.,1.); }',
  fragmentShader: `varying vec2 vU; uniform sampler2D tC,tD,tB; uniform float uBl; uniform vec3 uSh,uHi,uG; uniform float uMb,uMv,uHd,uFl,uLn,uTm; uniform vec2 uNF; uniform vec4 uHero; uniform mat4 uInv,uCam,uVP,uPVP;
  float dist(float d){ return uNF.x*uNF.y/(uNF.y-d*(uNF.y-uNF.x)); }
  // the surfer stays sharp: inside the ellipse around them and at their distance
  float hero(vec2 u,float z){ vec2 e=(u-uHero.xy)/uHero.zw; return step(dot(e,e),1.)*step(abs(z-uHd),1.9); }
  void main(){
    vec3 c=texture2D(tC,vU).rgb;
    if(uMb>.001){
      float d=texture2D(tD,vU).r, z=dist(d);
      if(d<.99999&&hero(vU,z)<.5){
        vec4 v=uInv*vec4(vU*2.-1.,d*2.-1.,1.); v/=v.w; v.y+=v.z*v.z*.0005; vec4 w=uCam*vec4(v.xyz,1.);
        vec4 a=uVP*w, b=uPVP*vec4(w.x,w.y,w.z-uMv,1.);
        vec2 vel=b.w>.3?(a.xy/a.w-b.xy/b.w)*.5*uMb:vec2(0.); float l=length(vel); vel*=min(1.,.045/max(l,1e-5));
        if(l>.0008){
          float j=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))), n=1.;
          for(int i=0;i<N;i++){ vec2 u=vU+vel*((float(i)+j)/float(N)-.5); if(u.x<0.||u.y<0.||u.x>1.||u.y>1.) continue; float k=1.-hero(u,dist(texture2D(tD,u).r)); c+=texture2D(tC,u).rgb*k; n+=k; }
          c/=n;
        }
      }
    }
    if(uBl>.01) c+=texture2D(tB,vU).rgb*uBl*(1.-c*.55);
    // grade: split tone, soft S-curve, saturation, vignette
    float L=dot(c,vec3(.2126,.7152,.0722));
    c+=(uSh-.5)*.42*(1.-smoothstep(0.,.62,L))+(uHi-.5)*.34*smoothstep(.38,1.,L);
    c=clamp(c,0.,1.); vec3 s=c*c*(3.-2.*c); c=mix(c,s,(uG.x-1.)*2.4);
    c=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,uG.y);
    vec2 q=vU-.5; c*=mix(vec3(1.),vec3(.62,.8,1.)*.55,uG.z*2.*smoothstep(.2,.75,dot(q,q)*1.5));
    if(uLn>.01){ // streaks of speed towards the edges
      vec2 d=(vU-vec2(.5,.62))*vec2(.62,1.); float a=atan(d.y,d.x)*26., i=floor(a), h=fract(sin(i*91.7+floor(uTm*17.)*13.1)*43758.5), r=length(d); float w=smoothstep(.5,.0,abs(fract(a)-.5)*(1.6+h*3.)); c+=vec3(.85,.95,1.)*w*step(.70,h)*smoothstep(.26+.16*h,.70,r)*uLn*.34; }
    c+=uFl; c+=(fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))-.5)/255.;
    gl_FragColor=vec4(clamp(c,0.,1.),1.); }`
});
const postS = new THREE.Scene(), postC = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), postQ = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), postM); postQ.frustumCulled = false; postS.add(postQ);
const hv = new THREE.Vector3(), gT = new THREE.Vector3(), prevVP = new THREE.Matrix4(); let hadVP = false;
function sizePost(taps, w, h, pr) { mainRT.setSize(Math.round(w * pr), Math.round(h * pr)); const n = Math.max(3, taps); if (postM.defines.N != n) { postM.defines.N = n; postM.needsUpdate = true; } hadVP = false; }
function stepGrade(dt, now) {
  const g = GRADES[WORLDS[worldI].id], k = now ? 1 : 1 - Math.exp(-dt * 1.4), ev = G.ev && G.ev.phase != 'wait', slow = G.fx.slow > 0;
  gr.sh.lerp(tmpC.set(g.sh), k); gr.hi.lerp(tmpC.set(g.hi), k);
  gT.set(g.con + (ev ? .07 : 0), g.sat * (P.dead ? (G.s == 'over' ? .8 : 1.06) : slow ? .6 : 1), g.vig + (ev ? .1 : 0) + (slow ? .15 : 0)); gr.v.lerp(gT, now ? 1 : 1 - Math.exp(-dt * 3));
}
let needZ = false; pts.onAfterRender = () => { if (!needZ) mainRT.depthBuffer = false; }; // the depth picture is only copied when the blur needs it
// bloom: the brightest parts, made small, blurred twice and laid over the picture
const blA = new THREE.WebGLRenderTarget(8, 8, { depthBuffer: false }), blB = blA.clone(), blU = { tI: { value: null }, uD: { value: new THREE.Vector2() }, uTh: { value: .80 } }, blV = 'varying vec2 vU; void main(){ vU=uv; gl_Position=vec4(position.xy,0.,1.); }';
const blPick = new THREE.ShaderMaterial({ uniforms: blU, depthTest: false, depthWrite: false, vertexShader: blV, fragmentShader: 'varying vec2 vU; uniform sampler2D tI; uniform vec2 uD; uniform float uTh; void main(){ vec3 s=vec3(0.); for(int x=0;x<2;x++) for(int y=0;y<2;y++){ vec3 c=min(texture2D(tI,vU+(vec2(float(x),float(y))*2.-1.)*uD).rgb,vec3(1.)); float m=max(c.r,max(c.g,c.b)), n=min(c.r,min(c.g,c.b)); s+=c*smoothstep(uTh,1.,m)*(.35+.65*(m-n)); } gl_FragColor=vec4(s*.25,1.); }' }), blBlur = new THREE.ShaderMaterial({ uniforms: blU, depthTest: false, depthWrite: false, vertexShader: blV, fragmentShader: 'varying vec2 vU; uniform sampler2D tI; uniform vec2 uD; void main(){ vec3 c=texture2D(tI,vU).rgb*.227; c+=(texture2D(tI,vU+uD*1.385).rgb+texture2D(tI,vU-uD*1.385).rgb)*.316; c+=(texture2D(tI,vU+uD*3.23).rgb+texture2D(tI,vU-uD*3.23).rgb)*.0703; gl_FragColor=vec4(c,1.); }' });
postU.tB = { value: blA.texture }; postU.uBl = { value: 0 }; const blQ = new THREE.Mesh(postQ.geometry, blPick), blS = new THREE.Scene(); blQ.frustumCulled = false; blS.add(blQ);
function bloom() {
  const on = TI > 1 && gl2 && !cutRef; postU.uBl.value = on ? (G.pv || cer.on ? .46 : .36) : 0; if (!on) return; const w = Math.max(8, mainRT.width >> 2), h = Math.max(8, mainRT.height >> 2); if (blA.width != w || blA.height != h) { blA.setSize(w, h); blB.setSize(w, h); }
  blQ.material = blPick; blU.tI.value = mainRT.texture; blU.uD.value.set(1 / mainRT.width, 1 / mainRT.height); renderer.setRenderTarget(blA); renderer.render(blS, postC); blQ.material = blBlur;
  for (const k of [1, 2.2]) { blU.tI.value = blA.texture; blU.uD.value.set(k / w, 0); renderer.setRenderTarget(blB); renderer.render(blS, postC); blU.tI.value = blB.texture; blU.uD.value.set(0, k / h); renderer.setRenderTarget(blA); renderer.render(blS, postC); }
}
function renderFinal() {
  camera.updateMatrixWorld(); const U = postU;
  U.uVP.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
  const on = gl2 && save.mb && TQ.mb && !cutRef && G.s == 'run' && !P.dead && hadVP; U.uMb.value = on ? 1 : 0;
  if (on) {
    U.uInv.value.copy(camera.projectionMatrixInverse); U.uCam.value.copy(camera.matrixWorld);
    // half of the camera's own movement, so lane changes stay readable
    for (let i = 0; i < 16; i++) U.uPVP.value.elements[i] = (U.uVP.value.elements[i] + prevVP.elements[i]) / 2;
    U.uMv.value = G.sp * (G.fx.slow > 0 ? .006 : .0125);
    hv.set(P.x, P.y + 1.05, 0).applyMatrix4(camera.matrixWorldInverse); const d = -hv.z, t = Math.tan(camera.fov * Math.PI / 360); U.uHd.value = d; hv.applyMatrix4(camera.projectionMatrix);
    U.uHero.value.set(hv.x * .5 + .5, hv.y * .5 + .5, .75 / (d * t * camera.aspect), .85 / (d * t));
  }
  prevVP.copy(U.uVP.value); hadVP = true;
  needZ = on; renderer.setRenderTarget(mainRT); renderer.render(scene, camera); mainRT.depthBuffer = true;
  renderer.shadowMap.autoUpdate = false; bloom(); renderer.setRenderTarget(null); if (typeof RIM != 'undefined') RIM.value.copy(cur.hor).lerp(cur.sun, .35).multiplyScalar(1.15); renderer.render(postS, postC);
}
