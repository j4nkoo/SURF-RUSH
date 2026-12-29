// The deep, the giant wave and the changing weather
Object.assign(MODELS, {
  sub() { // a small research submarine with a glass nose, coming towards the player
    const b = new Build(), Y = 0xffb21f, D = 0x24506e;
    b.t('gel').add(surf((u, v) => { const a = v * 6.2832, r = .92 * Math.pow(Math.sin(Math.PI * (.06 + u * .90)), .55); return [Math.cos(a) * r, 1.0 + Math.sin(a) * r, -2.7 + u * 5.1]; }, 30, 30, true), (x, y, z) => Math.abs(z + .4) < .16 ? 0xffffff : y < .62 ? D : Y);
    b.t('steel').add(tor(.70, .10, 10, 32), 0xe8edf0, [0, 1.0, 2.02]).glow(sph(.66, 28, 18), (x, y, z) => y > .28 ? 0xd9fbff : y > -.1 ? 0x7fe0f2 : 0x3aa6cc, [0, 1.0, 1.98], [0, 0, 0], [1, 1, .72]);
    b.t('gel').add(cyl(.40, .52, .55, 20), Y, [0, 2.0, -.3]).t('steel').add(cyl(.42, .42, .07, 20), D, [0, 2.29, -.3]).add(tube([[.12, 2.2, -.3], [.12, 2.85, -.3], [.12, 2.92, -.1]], .045, 8, 10), 0xe8edf0);
    for (const s of [-1, 1]) { b.t('steel').add(cyl(.17, .17, .75, 14), D, [s * 1.02, .72, .9], [1.571, 0, 0]).glow(sph(.16, 14, 10), 0xfff3b0, [s * 1.02, .72, 1.28], [0, 0, 0], [1, 1, .5]).add(box(.9, .07, .55), D, [s * .75, 1.0, -2.1]); for (const z of [-1.3, .2, .9]) b.glow(sph(.15, 14, 10), 0x9feaff, [s * .84, 1.22, z], [0, 0, 0], [.35, 1, 1]); }
    b.t('steel').add(box(.07, .9, .55), D, [0, 1.1, -2.25]).add(tor(.44, .06, 8, 24), 0xe8edf0, [0, 1.0, -2.75]); for (let i = 0; i < 4; i++) b.add(box(.10, .78, .05), 0xe8edf0, [0, 1.0, -2.72], [0, .3, i * .785]); return b.done();
  },
  navsub() { // a long grey submarine, two lanes wide
    const b = new Build(), G = 0x51677a, D = 0x2c3e4e, R = 0xb8433a, f = (u, v) => { const a = v * 6.2832, e = Math.pow(Math.sin(Math.PI * Math.min(1, .04 + u * .98)), .30), r = 1.75 * e * (u < .2 ? .55 + u * 2.25 : 1); return [Math.cos(a) * r, 1.0 + Math.sin(a) * r * .95, -9 + u * 18]; };
    b.t('hull').add(surf(f, 54, 36, true), (x, y, z) => y < .35 ? R : Math.abs(z % 3) < .07 ? D : G).add(ext([[-2.2, 2.4], [1.6, 2.4], [1.1, 4.3], [-1.9, 4.3]], .95, .16), D).t('steel').add(cyl(.06, .06, 1.6, 8), 0xc4cdd4, [.18, 5.0, -.2]).add(cyl(.09, .06, 1.1, 8), 0xc4cdd4, [-.18, 4.8, -.8]).add(box(3.6, .10, .9), D, [0, 3.4, -.3]);
    for (const s of [-1, 1]) { b.add(box(1.8, .12, 1.1), D, [s * 1.3, 1.0, -7.3]).glow(sph(.16, 12, 8), 0xfff3b0, [s * .55, 1.35, 8.75]); for (let i = 0; i < 3; i++) b.add(cyl(.20, .20, .12, 16), 0x16222e, [s * .75, .75 + i * .42, 8.35 - Math.abs(i - 1) * .1], [1.571, 0, 0]); } b.add(box(.12, 2.8, 1.1), D, [0, 1.2, -7.4]); for (const y of [2.9, 3.5]) b.glow(box(.98, .10, .22), 0x9feaff, [0, y + .35, .85]); return b.done();
  },
  mine() { const b = new Build().t('steel'); b.add(sph(.52, 26, 18), (x, y) => Math.abs(y) < .06 ? 0xd8402f : 0x37424f, [0, .42, 0]); for (let i = 0; i < 14; i++) { const y = 1 - (i + .5) / 7, r = Math.sqrt(1 - y * y), a = i * 2.4, d = [Math.cos(a) * r, y, Math.sin(a) * r]; b.add(sph(.085, 10, 8), 0xd8402f, [d[0] * .56, .42 + d[1] * .56, d[2] * .56]); } b.glow(sph(.10, 12, 8), 0xff5a4e, [0, .98, 0]); for (let i = 0; i < 6; i++) b.add(tor(.075, .024, 6, 12), 0x6b7681, [0, -.18 - i * .13, 0], [0, i % 2 ? 1.571 : 0, 0]); return b.done(); },
  coral() { const b = new Build(); b.t('rock').add(boulder(3, rockF(.7, .32, 4, 4, .5)), 0x8a7a68, [0, -.7, 0]); const C = [0xff6f8f, 0xff9f4d, 0xb868ff, 0xffd23f]; b.t(0);
    for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .12 + (i % 3) * .17, x = Math.cos(a) * r * 1.5, z = Math.sin(a) * r, h = .75 + (i * 37 % 10) * .05, c = C[i % 4]; b.add(tube([[x, -.75, z], [x * 1.3, -.1, z * 1.2], [x * 1.9, h * .55, z * 1.5], [x * 2.1 + Math.sin(i) * .1, h, z * 1.6]], t => .105 - t * .035, 8, 12), c).add(sph(.085, 12, 9), 0xffffff, [x * 2.1 + Math.sin(i) * .1, h, z * 1.6]); if (i % 2) b.add(tube([[x * 1.45, .05, z * 1.25], [x * 1.45 + .22 * Math.cos(a + 1), .3, z * 1.25 + .2 * Math.sin(a + 1)], [x * 1.45 + .26 * Math.cos(a + 1), .55, z * 1.25 + .22 * Math.sin(a + 1)]], t => .07 - t * .02, 7, 8), c); } return b.done(); },
  fish() { const b = new Build(), C = [[0xffb21f, 0xffffff], [0x2fd8ff, 0xffe14d], [0xff6f8f, 0xffd9e6]]; for (let i = 0; i < 11; i++) { const [c, d] = C[i % 3], x = Math.sin(i * 2.7) * 1.7, y = Math.cos(i * 1.9) * .9, z = Math.cos(i * 3.3) * 1.9; b.t(0).add(sph(.2, 14, 10), (p, q, r) => Math.abs(r) < .05 || q < -.1 ? d : c, [x, y, z], [0, 0, 0], [.42, .8, 1.45]).add(ext([[.0, 0], [-.22, .17], [-.17, 0], [-.22, -.17]], .04, .008), c, [x, y, z - .24]).add(ext([[.1, .1], [-.12, .24], [-.14, .1]], .03, .006), d, [x, y + .02, z]); for (const s of [-1, 1]) b.add(sph(.034, 8, 6), 0x14202c, [x + s * .072, y + .045, z + .18]); } return b.done(); }
});
Object.assign(SCENERY, {
  coralbank() { // a slope of coral, sponges and fans
    const b = new Build(), C = [0xff6f8f, 0xff9f4d, 0xb868ff, 0xffd23f, 0x3fe0c0, 0xff4f6a], q = [[0, 0, 4.2, 2.6], [4.6, 2.4, 2.6, 1.6], [-4.4, -1.6, 3.0, 2.0], [1.6, -4.8, 2.4, 1.4]]; b.t('rock'); q.forEach(([x, z, r, h], i) => b.add(boulder(4, rockF(r, h, 7 + i * 5, 5, .6)), (a, y, c, n) => n > .6 ? 0xb8a98c : 0x6f6a66, [x, -.6, z])); b.t(0);
    for (let i = 0; i < 34; i++) { const [cx, cz, r, h] = q[i % 4], a = i * 2.4, d = r * (.25 + (i * 7 % 10) * .055), x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d, y = h * (1 - d / r) * .75 + .1, c = C[i % 6], s = 1 + (i * 13 % 7) * .14;
      if (i % 4 == 0) for (let k = 0; k < 5; k++) b.add(tube([[x, y - .4, z], [x + Math.cos(k * 1.26) * .3 * s, y + .5 * s, z + Math.sin(k * 1.26) * .3 * s], [x + Math.cos(k * 1.26) * .55 * s, y + 1.25 * s, z + Math.sin(k * 1.26) * .5 * s]], t => .17 * s * (1 - t * .5), 7, 9), c); // branches
      else if (i % 4 == 1) b.add(surf((u, v) => { const k = (v - .5) * 2.5, R = u * 1.5 * s * (1 + .10 * Math.sin(v * 40)); return [x + Math.sin(k) * R, y - .1 + Math.cos(k) * R, z + Math.sin(v * 9) * .16 * u]; }, 8, 22), (p, w, t) => c); // fan
      else if (i % 4 == 2) for (let k = 0; k < 3; k++) b.add(lathe([[0, 0], [.18, 0], [.26, .6], [.30, 1.0], [.22, 1.02], [.17, .5], [0, .4]].map(([m, n]) => [m * s, n * s * (1 + k * .3)]), 14), c, [x + Math.cos(k * 2.1) * .3 * s, y - .2, z + Math.sin(k * 2.1) * .3 * s]); // tubes
      else b.add(sph(.55 * s, 20, 14), (p, w, t) => Math.sin(Math.atan2(t, p) * 9 + w * 14) > .2 ? c : 0xffe9d0, [x, y + .1, z], [0, 0, 0], [1, .75, 1]); } return b.done(); // brain coral
  },
  kelp() { const b = new Build(); b.t('rock').add(boulder(4, rockF(2.2, .9, 31, 4, .5)), 0x6f6a66, [0, -.7, 0]).t(0); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .5 + (i % 4) * .7, x = Math.cos(a) * r, z = Math.sin(a) * r, h = 6 + (i * 31 % 10) * .45, c = [0x4f9a3a, 0x7db53f, 0x2f8a55][i % 3]; b.add(surf((u, v) => [x + Math.sin(u * 5 + i) * .5 * u + (v - .5) * .5 * Math.sin(Math.PI * Math.min(1, u * .96 + .08)), -.4 + u * h, z + Math.cos(u * 4 + i * 2) * .5 * u + Math.sin(v * 3.1) * .12], 22, 4), c); for (let k = 1; k < 7; k++) { const u = k / 7, s = k % 2 ? 1 : -1; b.add(surf((p, v) => [x + Math.sin(u * 5 + i) * .5 * u + s * p * 1.0, -.4 + u * h + p * .5 - p * p * .25, z + Math.cos(u * 4 + i * 2) * .5 * u + (v - .5) * .32 * Math.sin(Math.PI * Math.min(1, p * .9 + .1))], 6, 3), c); } } return b.done(TENT); }
});
Object.assign(DEF, { sub: { hw: .9, hl: 2.7, top: 9, mv: .22 }, navsub: { hw: 1.9, hl: 9, top: 12, w: 2 }, mine: { hw: .62, hl: .6, top: .95 }, coral: { hw: .8, hl: .7, top: .95 } });
Object.assign(SRAD, { coralbank: 7, kelp: 3 });
const underNow = () => worldI == DEEP;

// ---------- the sea bed, the surface from below and shafts of light ----------
const deep = { g: null };
function deepModel() {
  if (deep.g) return; const g = deep.g = new THREE.Group(), U = { uNs: seaU.uNs, uD: seaU.uD, uT: seaU.uT, uHor: seaU.uHor, uTop: seaU.uTop, uShal: seaU.uShal, uSun: seaU.uSun, uFg: seaU.uFg };
  const V = 'varying vec3 vW; varying float vZ; varying vec2 vU; void main(){ vU=uv; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vec4 m=viewMatrix*w; vZ=-m.z; m.y-=m.z*m.z*.0005; gl_Position=projectionMatrix*m; }', H = 'varying vec3 vW; varying float vZ; varying vec2 vU; uniform sampler2D uNs; uniform float uD,uT; uniform vec3 uHor,uTop,uShal,uSun; uniform vec2 uFg; float web(vec2 p){ float a=texture2D(uNs,p+vec2(uT*.011,uT*.007)).r,b=texture2D(uNs,p.yx*1.37-vec2(uT*.009,-uT*.012)+.4).g; return pow(1.-abs(min(a,b)*2.4-.55),5.); }';
  const plane = y => { const q = new THREE.PlaneGeometry(130, 330, 1, 66); q.rotateX(-Math.PI / 2); q.translate(0, y, -24); return q; };
  const floor = new THREE.Mesh(plane(-1.12), new THREE.ShaderMaterial({ uniforms: U, vertexShader: V, fragmentShader: H + `void main(){ vec2 p=vec2(vW.x,vW.z-uD); vec4 n=texture2D(uNs,p*.011), m=texture2D(uNs,p*.05); float r=.5+.5*sin(p.y*2.2+n.b*22.+sin(p.x*.6)*1.4); float near=1.-smoothstep(20.,60.,vZ);
      vec3 c=mix(vec3(.62,.58,.44),vec3(.90,.84,.62),n.a*.6+m.b*.4); c*=.86+.16*r*near; c=mix(c,vec3(.30,.50,.42),smoothstep(.66,.80,n.b)*.6); c*=mix(uShal,vec3(1.),.80)*.97; c+=vec3(.75,1.,.92)*web(p*.030)*.42*(1.-smoothstep(25.,75.,vZ)); { vec2 h=(vW.xz-vec2(cameraPosition.x*1.2,.2))*vec2(1.1,.6); c*=1.-.26*exp(-dot(h,h)); } gl_FragColor=vec4(mix(c,uHor,smoothstep(uFg.x*.6,uFg.y*.92,vZ)),1.); }` }));
  const top = new THREE.Mesh(plane(13), new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide, vertexShader: V, fragmentShader: H + `void main(){ vec2 p=vec2(vW.x,vW.z-uD); float w=web(p*.017)+.6*web(p*.041+.3); vec3 c=mix(uTop,uShal,.25+.5*texture2D(uNs,p*.012+uT*.01).b); c+=vec3(.8,1.,.95)*w*.55; float s=exp(-dot(vW.xz-vec2(3.,-34.),vW.xz-vec2(3.,-34.))*.0016); c+=uSun*s*.75; gl_FragColor=vec4(mix(c,uHor,smoothstep(10.,min(80.,uFg.y*.85),vZ)),1.); }` }));
  g.add(floor, top); const rays = deep.rays = new THREE.Group(), rm = new THREE.ShaderMaterial({ uniforms: { uT: seaU.uT }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: 'varying vec2 vU; varying float vZ,vI; void main(){ vU=uv; vI=modelMatrix[3].x; vec4 m=modelViewMatrix*vec4(position,1.); vZ=-m.z; gl_Position=projectionMatrix*m; }', fragmentShader: 'varying vec2 vU; varying float vZ,vI; uniform float uT; void main(){ float e=smoothstep(0.,.45,vU.x)*smoothstep(1.,.55,vU.x), f=.55+.45*sin(uT*.8+vI*3.); gl_FragColor=vec4(vec3(.65,1.,.95)*e*pow(vU.y,1.5)*f*.20*smoothstep(4.,16.,vZ)*(1.-smoothstep(70.,110.,vZ)),1.); }' });
  for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.4 + (i % 3) * 1.6, 17), rm); m.position.set(-15 + i * 3.9, 6, -14 - (i * 17 % 70)); m.rotation.z = -.30; rays.add(m); } g.add(rays); g.traverse(m => { m.frustumCulled = false; }); rays.traverse(m => { m.renderOrder = 4; }); g.visible = false; scene.add(g);
}
function stepDeep(dt, run) {
  const on = underNow(), g = deep.g; if (!g) return; if (g.visible != on) { g.visible = on; sea.visible = !on; Snd.under(on); } if (!on) return; trail.visible = false;
  for (const m of deep.rays.children) { m.position.z += G.sp * dt * .6; if (m.position.z > 4) m.position.z -= 78; }
  if (!P.dead && Math.random() < dt * 26) puff(P.x + rnd(-.25, .25), P.y + rnd(.1, .3), 1.2, rnd(-.4, .4), rnd(.4, 1.4), G.sp * .35, 0xdffcff, rnd(.12, .34), 1.1, -2.4, 3);
  if (!P.dead && Math.random() < dt * 3) puff(P.x + .1, P.y + 1.75, -.3, rnd(-.2, .2), 1.6, 3, 0xffffff, rnd(.12, .26), 1.4, -2.2, 3);
}
// ---------- the giant wave: you ride inside it ----------
const tube_ = { m: null, k: 0 };
function waveModel() {
  if (tube_.m) return; const N = 88, M = 44, g = new THREE.PlaneGeometry(1, 1, N, M), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, 0, p.getY(i) + .5, 18 - (p.getX(i) + .5) * 150);
  const m = tube_.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, uniforms: Object.assign({ uK: { value: 0 } }, seaU),
    vertexShader: `uniform float uK,uT,uD; varying vec3 vW,vN; varying float vV,vZ,vS; void main(){ float v=position.y,z=position.z,q=z-uD;
      float open=smoothstep(-26.,-112.,z), sp=mix(4.15,1.55,open)*mix(.32,1.,uK), a=4.02-v*sp; // from under the left foot of the wave, up the wall, over the top, down to the lip
      float w=.20*sin(q*.21+uT*1.7+v*3.)+.12*sin(q*.47-uT*2.3+v*7.); float R=6.5+w*v+open*3.5, Y=5.4+w*v+open*1.2, cy=mix(.2,3.9,uK); float lip=smoothstep(.82,1.,v)*(.45*sin(q*.63+uT*3.)+.3*sin(q*1.31-uT*4.));
      vec3 p=vec3(R*cos(a),cy+Y*sin(a)-lip*.8,z); vS=sp/4.15; vN=normalize(vec3(-cos(a)/6.5,-sin(a)/5.4,.05*w)); vV=v; vW=p; vec4 m=viewMatrix*vec4(p,1.); vZ=-m.z; m.y-=m.z*m.z*.0005; gl_Position=projectionMatrix*m; }`,
    fragmentShader: `varying vec3 vW,vN; varying float vV,vZ,vS; uniform sampler2D uNs; uniform float uT,uD,uK; uniform vec3 uTop,uHor,uDeep,uShal,uFoam,uSun,uSd; void main(){ float q=vW.z-uD, v=vV;
      vec2 f=vec2(q*.030+v*.22,v*1.05+uT*.34); float s1=texture2D(uNs,f*vec2(1.,.45)).b, s2=texture2D(uNs,f*vec2(3.1,.9)+.3).a, c1=texture2D(uNs,vec2(q*.022+v*.3,v*.55+uT*.20)).r, c2=texture2D(uNs,vec2(q*.05+v*.4,v*1.2+uT*.42)+.5).g;
      vec3 V=normalize(cameraPosition-vW), N=normalize(vN+vec3(0.,(s2-.5)*.5,(s1-.5)*.6)); float fr=pow(1.-abs(dot(N,V)),3.);
      float thin=smoothstep(.30,.95,v); vec3 col=mix(uDeep*.80,uShal,.10+.75*thin+.25*(s1-.5)); col+=mix(uShal,vec3(.75,1.,.92),.45)*pow(thin,2.)*(.20+.35*s1); // daylight through the thin roof
      float sun=pow(max(dot(normalize(vW-cameraPosition),normalize(uSd+vec3(0.,.25,0.))),0.),6.); col+=uSun*sun*.55*thin; col=mix(col,mix(uHor,uTop,.25),fr*.55);
      float line=smoothstep(.58,.74,s1*.55+s2*.45); col=mix(col,uFoam,line*.34); float web=smoothstep(.36,.60,c1)*smoothstep(.30,.62,c2); col=mix(col,uFoam,web*(.18+.45*smoothstep(.35,0.,v)+.45*smoothstep(.75,1.,v)));
      float edge=smoothstep(.90,.985,v+(s2-.5)*.10); col=mix(col,uFoam*1.04,edge); col*=.78+.30*thin+.12*smoothstep(.2,0.,v); col=mix(col,uHor,smoothstep(48.,150.,vZ)*.85);
      float a=smoothstep(1.,.985,v+(s2-.5)*.05)*smoothstep(0.,.12,uK)*smoothstep(132.,112.,vZ); if(a<.02) discard; gl_FragColor=vec4(col,a); }` }));
  m.frustumCulled = false; m.renderOrder = 2; m.visible = false; scene.add(m);
}
function stepWave(dt) {
  const e = G.ev && G.ev.k == 'barrel' ? G.ev : null, m = tube_.m; if (!m) return; const on = e && e.phase != 'wait' && G.s != 'menu', t = !on ? 0 : e.phase == 'cine' ? sst(0, 2.3, e.t) : e.phase == 'out' ? 1 - sst(0, 1.35, e.t) : 1; tube_.k = t; m.visible = t > .01; m.material.uniforms.uK.value = t;
  if (Snd.rushG) Snd.rushG.gain.value = t * .11; if (!e || e.phase != 'run' || P.dead) { if (G.wm > 1 && (!e || e.phase == 'out')) G.wm = 1; return; }
  G.wm = Math.min(5, 2 + e.t / 11 * 3 + (e.bonus || 0)); const i = Math.floor(G.wm); if (i > (e.lv || 2)) { e.lv = i; Snd.play('gem'); UI.pop('Wave x' + i); }
  const n = TI < 2 ? 34 : 80; if (Math.random() < dt * n) { const z = rnd(-46, 5), f = cur.foam.getHex(); puff(6.1 + rnd(-.5, .5), 3.4 + rnd(-.8, .4), z, rnd(-1.4, .6), rnd(-3, -1), G.sp * .2, f, rnd(.6, 1.2), .9, 8, 0); if (Math.random() < .4) puff(6.4 + rnd(-1, 1), .4, z, rnd(-1.5, 1.5), rnd(1, 3.4), G.sp * .3, f, rnd(1, 1.7), 1, 2, 1); }
  if (Math.random() < dt * n * .3) puff(rnd(-4, 4), rnd(3, 7), rnd(-30, -12), rnd(-1, 1), rnd(-2, 0), G.sp * .7, 0xffffff, rnd(.10, .24), .8, 6, 0);
}
EVENTS.barrel = { sq: ['Vala gjigante!', 'Surfo brenda saj'], en: ['Giant wave!', 'Ride inside it, up to x5'] };

// ---------- weather that comes and goes ----------
const WEATHER = { rain: { n: 'Rain', st: .45, dim: .42, part: 5 }, thunder: { n: 'Thunderstorm', st: 1, dim: .82, part: 5, amp: .35 }, fog: { n: 'Thick fog', fog: 1, dim: .12 }, blizzard: { n: 'Snowstorm', dim: .30, part: 7, fog: .55, st: .15 }, ash: { n: 'Ash storm', dim: .22, part: 8, fog: .45 }, swell: { n: 'Giant swell', amp: 1.55, dim: .10 } };
const WEATHER_AT = { tropic: ['rain', 'swell', 'fog', 'thunder'], neon: ['rain', 'thunder', 'fog'], frozen: ['blizzard', 'fog', 'swell'], volcano: ['ash', 'thunder', 'ash'], atlantis: ['fog', 'swell', 'thunder'], pirate: ['fog', 'thunder', 'swell'], sunset: ['swell', 'rain', 'fog'], storm: ['swell', 'fog', 'thunder'], deep: [] };
function setWeather(k, now) { const w = WEATHER[k] || {}; wxT.k = k || ''; wxT.st = w.st || 0; wxT.dim = w.dim || 0; wxT.fog = w.fog || 0; wxT.amp = w.amp || 0; wxT.part = w.part || 0; blend = 0; envT = .8; if (now) { blend = 1; mixWorld(1); bakeEnv(); } }
function stepSky(dt, run) {
  if (Snd.rainG) Snd.rainG.gain.value = run || G.s == 'over' ? Math.min(1, cur.st) * .10 : 0; if (!run || P.dead || G.cin >= 0) return; const ev = G.ev && G.ev.phase != 'wait';
  G.wxT = (G.wxT ?? 11) - dt; if (G.wxT > 0 || ev || underNow()) return;
  if (wxT.k) { setWeather(''); G.wxT = rnd(9, 15); } else { const l = WEATHER_AT[WORLDS[worldI].id].filter(k => k != G.wxL); if (!l.length || G.wAt - G.D < G.sp * 5) { G.wxT = 2; return; } const k = pick(l); G.wxL = k; setWeather(k); UI.pop(WEATHER[k].n); if (k == 'thunder') Snd.play('boom'); G.wxT = rnd(13, 19); }
}
const bolt = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: 0xe9f6ff, side: THREE.DoubleSide, transparent: true, fog: false })); bolt.frustumCulled = false; bolt.visible = false; bolt.renderOrder = 3; scene.add(bolt); noRef.push(bolt);
function skyBolt() { const A = [], seg = (x, y, z, n, w, dx) => { for (let i = 0; i < n; i++) { const X = x + rnd(-4.5, 4.5) + dx, Y = y - rnd(4, 7); A.push(x - w, y, z, X - w, Y, z, X + w, Y, z, x - w, y, z, X + w, Y, z, x + w, y, z); if (w > .3 && Math.random() < .3) seg(X, Y, z, 4, w * .4, rnd(-3, 3)); x = X; y = Y; w *= .95; if (y < -2) break; } }; seg(rnd(-55, 55), 74, -150, 16, .55, rnd(-1, 1)); bolt.geometry.setAttribute('position', new THREE.Float32BufferAttribute(A, 3)); bolt.visible = true; bolt.userData.t = .22; }
function stepModes(dt, run) { stepDeep(dt, run); stepWave(dt); stepSky(dt, run); if (bolt.visible) { bolt.userData.t -= dt; bolt.material.opacity = Math.max(0, bolt.userData.t / .22) * (Math.random() < .25 ? .3 : 1); if (bolt.userData.t <= 0) bolt.visible = false; } }
