// SURF RUSH - surface textures. Each material is a tileable layer drawn on the GPU at load: RG normal map, B roughness, A albedo and wear.
const TX = { gel: 0, wood: 1, paint: 2, rock: 3, sand: 4, bark: 5, leaf: 6, ice: 7, canvas: 8, stone: 9, hide: 10, grass: 11, steel: 12, thatch: 13, ripple: 14 };
const TXS = [.5, .5, .4, .3, .35, .8, .9, .28, .55, .35, .8, .4, 1, .5, .2]; // repeats per metre
const texU = { uTex: { value: null } };
function makeTextures(size) {
  if (!renderer.capabilities.isWebGL2) return;
  const n = TXS.length, rt = new THREE.WebGLRenderTarget(size, size, { depthBuffer: false }), U = { L: { value: 0 }, S: { value: size } };
  const m = new THREE.ShaderMaterial({ uniforms: U, depthTest: false, vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: `precision highp float; precision highp int; varying vec2 vU; uniform float L,S;
  float h1(vec2 p){ vec3 a=fract(vec3(p.xyx)*.1031); a+=dot(a,a.yzx+33.33); return fract((a.x+a.y)*a.z); }
  vec2 h2(vec2 p){ vec3 a=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); a+=dot(a,a.yzx+33.33); return fract((a.xx+a.yz)*a.zy); }
  float vn(vec2 u,vec2 f){ vec2 p=u*f,i=floor(p),t=fract(p); t=t*t*t*(t*(t*6.-15.)+10.); return mix(mix(h1(mod(i,f)+f.x*3.),h1(mod(i+vec2(1,0),f)+f.x*3.),t.x),mix(h1(mod(i+vec2(0,1),f)+f.x*3.),h1(mod(i+vec2(1,1),f)+f.x*3.),t.x),t.y); }
  float fbm(vec2 u,vec2 f){ float s=0.,a=.5; for(int i=0;i<6;i++){ s+=a*vn(u,f); f*=2.; a*=.5; } return s; }
  float rid(vec2 u,vec2 f){ float s=0.,a=.5; for(int i=0;i<6;i++){ s+=a*(1.-abs(vn(u,f)*2.-1.)); f*=2.; a*=.5; } return s; }
  vec3 vo(vec2 u,float f){ vec2 p=u*f,i=floor(p),t=fract(p); float a=9.,b=9.,id=0.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y),c=mod(i+g,f),o=h2(c+f); float d=length(g+o-t); if(d<a){b=a;a=d;id=h1(c+7.);} else if(d<b)b=d; } return vec3(a,b-a,id); }
  float ln(float d,float w){ return smoothstep(0.,w,abs(d)); }
  // x height in metres/tile-ish units, y roughness, z albedo (0.5 = unchanged)
  vec3 mt(vec2 u){ int l=int(L+.5); vec2 w=u+(vec2(vn(u,vec2(5.)),vn(u+.37,vec2(5.)))-.5)*.05;
    if(l==0){ float o=vn(u,vec2(90.)),st=vn(u,vec2(70.,2.)),sc=smoothstep(.975,1.,rid(w+u.yx*0.,vec2(5.,9.))); return vec3(o*.0004+st*.0004-sc*.0010,.2+.12*st+.25*sc,.5+(st-.5)*.10-sc*.12); }
    if(l==1){ float r=floor(u.y*8.),v=fract(u.y*8.),sh=h1(vec2(r,3.)),x=fract(u.x+sh),bx=floor(x*2.); float id=h1(vec2(r,bx+9.)); vec2 g=vec2(u.x+id,u.y);
      float gr=vn(g+vec2(0.,(vn(g,vec2(4.,16.))-.5)*.03),vec2(5.,190.)),fi=vn(g,vec2(18.,420.)); float gap=smoothstep(0.,.07,min(v,1.-v))*smoothstep(0.,.006,min(fract(x*2.),1.-fract(x*2.))*.5);
      vec2 nq=vec2((fract(x*2.)-.5)*.5,v-.5); float nl=smoothstep(.010,.006,length(vec2(abs(nq.x)-.23,(abs(nq.y)-.25)*.125))); float kn=vo(vec2(u.x,u.y),6.).x,k=smoothstep(.16,.02,kn)*step(.6,id);
      return vec3(gap*.011+gr*.0035+fi*.0016-nl*.003-k*.003,.62+.2*gr-.15*nl,(.33+.26*gr+.14*(id-.5)+.07*fi)*mix(.35,1.,gap)*(1.-.45*k)*(1.-.5*nl)); }
    if(l==2){ float ru=smoothstep(.56,.70,fbm(w,vec2(4.))+.22*smoothstep(.75,1.,vn(u,vec2(34.,2.)))),p=ln(fract(u.y*2.)-.5,.012)*ln(fract(u.x)-.5,.006); vec2 q=vec2(fract(u.x*16.)-.5,(fract(u.y*2.)-.5)*8.); float rv=smoothstep(.17,.09,length(vec2(q.x,abs(q.y)-.55)));
      float gr=fbm(u,vec2(24.)),st=vn(u,vec2(60.,3.)); return vec3(p*.004+rv*.0045+ru*(gr-.6)*.010+gr*.0008,mix(.38+.14*st,.92,ru),mix(.5+(st-.5)*.16+(gr-.5)*.06,.12+.2*gr,ru)*mix(.72,1.,p)); }
    if(l==3){ float a=rid(w,vec2(3.)),b=fbm(w,vec2(9.)),c=vo(w,7.).y,d=vo(w+.3,19.).y; float cr=smoothstep(0.,.10,c); return vec3(a*.075+b*.045+cr*.014+smoothstep(0.,.2,d)*.007,.82-.14*b,.18+.52*b*.75+.22*a*cr); }
    if(l==4){ float r=sin((u.y*14.+fbm(w,vec2(4.))*2.2)*6.2832)*.5+.5,g=vn(u,vec2(300.)),s=smoothstep(.08,.03,vo(u,26.).x)*step(.75,vo(u,26.).z); return vec3(r*.006+g*.0022+fbm(u,vec2(6.))*.014+s*.006,.9-.4*s,.42+.10*r+.12*g+.25*s); }
    if(l==5){ float y=u.y*9.+(vn(u,vec2(6.))-.5)*.5,f=fract(y),fb=vn(u,vec2(120.,14.)); return vec3(smoothstep(0.,.12,f)*(1.-f*.7)*.020+fb*.005,.86,(.32+.3*fb+.14*f)*mix(.5,1.,smoothstep(0.,.14,f))); }
    if(l==6){ float v=abs(fract(u.y*2.)-.5),d=fract((u.x*22.+v*9.)),r=vn(u,vec2(130.)); return vec3(smoothstep(.0,.35,abs(d-.5))*.0035+smoothstep(.05,.0,v)*.004+r*.0006,.42+.15*r,.44+.13*smoothstep(0.,.3,abs(d-.5))+.12*(fbm(u,vec2(5.))-.5)+.1*smoothstep(.04,0.,v)); }
    if(l==7){ float c=vo(w,5.).y,c2=vo(w+.2,12.).y,b=fbm(w,vec2(5.)),fr=smoothstep(.45,.7,b); return vec3(b*.05-smoothstep(.05,0.,c)*.010-smoothstep(.04,0.,c2)*.004+vn(u,vec2(160.))*.0014*fr,mix(.12,.62,fr),.43+.14*fr+.12*smoothstep(.05,0.,c)); }
    if(l==8){ vec2 q=u*120.; float o=mod(floor(q.x)+floor(q.y),2.),we=mix(abs(sin(q.x*3.1416)),abs(sin(q.y*3.1416)),o),fo=fbm(w,vec2(3.,5.)),se=ln(fract(u.x*3.)-.5,.008),st=step(.5,fract(u.y*46.))*smoothstep(.022,.016,abs(fract(u.x*3.)-.5))*smoothstep(.010,.014,abs(fract(u.x*3.)-.5)); return vec3(we*.0007+fo*.030+se*.0015+st*.0012,.86,.40+.08*we+.17*fo-.1*(1.-se)); }
    if(l==9){ float r=floor(u.y*4.),x=u.x*2.+mod(r,2.)*.5,j=smoothstep(0.,.022,min(fract(u.y*4.),1.-fract(u.y*4.))*.5)*smoothstep(0.,.022,min(fract(x),1.-fract(x))); float id=h1(vec2(r,mod(floor(x),2.)+4.)),b=fbm(w,vec2(8.)),pt=smoothstep(.22,.08,vo(u,30.).x)*step(.55,vo(u,30.).z),ve=smoothstep(.93,1.,rid(w,vec2(3.))); return vec3(j*.010+b*.012-pt*.006,.66+.2*b,(.36+.10*(id-.5)+.28*b-.16*ve-.14*pt)*mix(.5,1.,j)); }
    if(l==10){ vec3 c=vo(u,64.); float sc=smoothstep(.96,.99,rid(w,vec2(4.,7.))),b=fbm(w,vec2(5.)); return vec3((1.-c.x)*.0016-sc*.003+b*.004,.56+.16*c.x+.1*b,.40+.22*b-.06*c.x+.16*sc); }
    if(l==11){ vec3 c=vo(w,26.); float b=fbm(w,vec2(5.)),bl=vn(u,vec2(220.,60.)); return vec3((1.-c.x)*.022+bl*.008+b*.03,.88,.2+.3*b+.2*(1.-c.x)+.1*bl); }
    if(l==12){ float a=vn(u,vec2(4.,300.)),b=fbm(u,vec2(8.)); return vec3(a*.0006+b*.001,.24+.2*a+.12*b,.42+.14*a); }
    if(l==13){ float r=fract(u.y*6.),a=vn(u+vec2(0.,(vn(u,vec2(20.))-.5)*.02),vec2(210.,7.)),b=vn(u,vec2(80.,4.)); return vec3((1.-r)*.025+a*.012+b*.008,.92,(.22+.36*a+.16*b)*mix(.55,1.,smoothstep(0.,.25,1.-r))); }
    float a=vn(w,vec2(7.)),b=vn(w+a*.05,vec2(15.)),c=vn(w-b*.03,vec2(31.)); return vec3(a*.05+b*.03+c*.015,.1,.5);
  }
  void main(){ float e=1./S; vec3 c=mt(vU); float x=mt(fract(vU+vec2(e,0.))).x-mt(fract(vU-vec2(e,0.))).x,y=mt(fract(vU+vec2(0.,e))).x-mt(fract(vU-vec2(0.,e))).x; vec3 n=normalize(vec3(-x/(2.*e)*.55,-y/(2.*e)*.55,1.)); gl_FragColor=vec4(n.xy*.5+.5,c.y,clamp(c.z,0.,1.)); }` });
  const sc = new THREE.Scene(), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m), cm = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); m.blending = THREE.NoBlending; q.frustumCulled = false; sc.add(q);
  const old = texU.uTex.value, t = new THREE.DataTexture2DArray(null, size, size, n), gl = renderer.getContext(); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); t.needsUpdate = true; renderer.initTexture(t);
  const h = renderer.properties.get(t).__webglTexture; for (let i = 0; i < n; i++) { U.L.value = i; renderer.setRenderTarget(rt); renderer.render(sc, cm); renderer.state.activeTexture(gl.TEXTURE0); renderer.state.bindTexture(gl.TEXTURE_2D_ARRAY, h); gl.copyTexSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, 0, 0, size, size); } // copied from chip to chip, never through the processor
  gl.generateMipmap(gl.TEXTURE_2D_ARRAY); renderer.setRenderTarget(null); rt.dispose(); m.dispose(); if (old) old.dispose();
  texU.uTex.value = t; seaU.uTex.value = t; seaU.uRip.value = 1;
}
// Adds the layered textures to a standard material: projected along the model's axes, so nothing stretches
function addTex(s) {
  s.uniforms.uTex = texU.uTex;
  s.vertexShader = 'attribute float tl; varying float vTl; varying vec3 vOP,vON;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvTl = tl; vOP = position; vON = normal;');
  s.fragmentShader = `precision highp sampler2DArray; uniform sampler2DArray uTex; uniform mat3 normalMatrix; varying float vTl; varying vec3 vOP,vON;
  const float TS[15] = float[15](${TXS.map(v => v.toFixed(3)).join(',')});\n` + s.fragmentShader
    .replace('#include <color_fragment>', `#include <color_fragment>
    vec4 tx = vec4(.5,.5,.5,.5); vec3 tT = vec3(0.), tB = vec3(0.); float tL = floor(vTl+.5), tW = 0.; vec3 oX = dFdx(vOP), oY = dFdy(vOP);
    if (tL >= 0.) {
      float k = TS[int(tL)], ig = fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5; vec3 an = abs(vON) + vec3(ig,-ig,0.)*.09; vec2 u,a,b;
      if (an.x > an.y && an.x > an.z) { u = vOP.zy; a = oX.zy; b = oY.zy; tT = vec3(0.,0.,1.); tB = vec3(0.,1.,0.); }
      else if (an.y > an.z) { u = vOP.zx; a = oX.zx; b = oY.zx; tT = vec3(0.,0.,1.); tB = vec3(1.,0.,0.); }
      else { u = vOP.xy; a = oX.xy; b = oY.xy; tT = vec3(1.,0.,0.); tB = vec3(0.,1.,0.); }
      tx = textureGrad(uTex, vec3(u*k,tL), a*k, b*k); float mac = textureGrad(uTex, vec3(u*k*.17+.3,3.), a*k*.17, b*k*.17).a;
      diffuseColor.rgb *= mix(.5,1.5,tx.a) * mix(.86,1.14,mac);
      if (tL == 2.) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.24,.075,.022)*(.6+tx.a*2.), smoothstep(.39,.30,tx.a)*.9);
      if (tL < 5. || tL == 7. || tL == 9.) { tW = smoothstep(.62,.08,vOP.y+(mac-.5)*.5); diffuseColor.rgb *= mix(1.,.55,tW); if (tL != 4. && tL != 7.) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.045,.10,.035)*(.5+tx.a), smoothstep(.30,-.05,vOP.y+(tx.a-.5)*.35)*.65); }
    }`)
    .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = tL >= 0. ? clamp(tx.b*mix(1.,.38,tW),.07,1.) : roughness;')
    .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = tL == 12. ? .85 : metalness;')
    .replace('#include <normal_fragment_maps>', 'if (tL >= 0.) { vec2 nn = (tx.rg*2.-1.)*1.25; normal = normalize(normal + normalize(normalMatrix*tT)*nn.x + normalize(normalMatrix*tB)*nn.y); }');
}
