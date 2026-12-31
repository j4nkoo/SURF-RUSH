// SURF RUSH - renderer, six worlds, ocean, sky, particles
const WORLDS = [
  { id: 'tropic', sq: 'Parajsa Tropikale', en: 'Tropical Island', about: 'White beaches, yachts and warm water.', top: 0x1c84e0, hor: 0xa4e2f4, deep: 0x0b7ab8, shal: 0x20c4c4, foam: 0xffffff, sun: 0xfff3c4, amb: 0xc8f0ff, li: 1, sy: .42, sky: [1, 0, 0], full: ['yacht', 'speedboat', 'rock'], low: ['barrel', 'jetski', 'shark', 'wave'], high: ['bridge', 'net'], big: ['cargo'], sc: ['island', 'hut', 'superyacht', 'island', 'sailboat', 'lighthouse', 'arch', 'stack'], part: 0, key: 60, bpm: 112, sc_: [0, 2, 4, 7, 9], wv: 'triangle', ch: [0, 9, 5, 7] },
  { id: 'neon', sq: 'Oqeani Neon', en: 'Neon City', about: 'A night city that glows on the water.', top: 0x0b0630, hor: 0xc02fb4, deep: 0x1a0f5c, shal: 0x3f34d6, foam: 0x4df6ff, sun: 0xff8fe0, amb: 0xa99bff, li: .85, sy: .16, sky: [.2, 1, 0], full: ['pylon', 'pylon', 'speedboat'], low: ['jetski', 'jetski', 'barrel'], high: ['gate'], big: ['cargo'], sc: ['neontower', 'neontower', 'neontower', 'neonpalm'], part: 3, key: 57, bpm: 128, sc_: [0, 3, 5, 7, 10], wv: 'sawtooth', ch: [0, 8, 3, 10] },
  { id: 'frozen', sq: 'Oqeani i Ngrirë', en: 'Frozen Ocean', about: 'Icebergs, snow and northern lights.', top: 0x2b6fc0, hor: 0xc9e6f4, deep: 0x1c6fa8, shal: 0x7fdcf0, foam: 0xffffff, sun: 0xffffff, amb: 0xd8f0ff, li: .95, sy: .35, sky: [1, 0, 1], full: ['iceberg', 'iceberg', 'yacht'], low: ['barrel', 'jetski', 'wave'], high: ['bridge', 'net'], big: ['cargo'], sc: ['icemount', 'icevillage', 'icemount', 'sailboat'], part: 1, key: 64, bpm: 100, sc_: [0, 2, 4, 7, 11], wv: 'sine', ch: [0, 4, 5, 7] },
  { id: 'volcano', sq: 'Ishulli Vullkanik', en: 'Volcano', about: 'Red water, ash and burning rocks.', top: 0x3a1530, hor: 0xff7b3d, deep: 0x5a1f3c, shal: 0xc4483a, foam: 0xffd08a, sun: 0xffb45a, amb: 0xff9f8a, li: .9, sy: .14, sky: [.8, 0, 0], full: ['lavarock', 'lavarock', 'speedboat'], low: ['barrel', 'shark', 'wave'], high: ['bridge'], big: ['pirate', 'cargo'], sc: ['volcano', 'ashisle', 'arch', 'ashisle', 'galleon'], part: 2, key: 52, bpm: 134, sc_: [0, 1, 4, 7, 8], wv: 'sawtooth', ch: [0, 1, 0, 8] },
  { id: 'atlantis', sq: 'Atlantida e Lashtë', en: 'Atlantis', about: 'Temples and pillars of a lost city.', top: 0x06455e, hor: 0x8ff0c8, deep: 0x065a68, shal: 0x1fc79a, foam: 0xe9ffd8, sun: 0xfff0b0, amb: 0xb0ffe4, li: .95, sy: .3, sky: [.6, .5, .5], full: ['column', 'column', 'rock'], low: ['shark', 'wave', 'barrel'], high: ['bridge', 'net'], big: ['pirate'], sc: ['temple', 'ruins', 'arch', 'ruins', 'stack'], part: 4, key: 62, bpm: 104, sc_: [0, 2, 5, 7, 9], wv: 'triangle', ch: [0, 5, 10, 7] },
  { id: 'pirate', sq: 'Mbretëria e Piratëve', en: 'Pirate Bay', about: 'Old galleons, wrecks and skull island.', top: 0x24506e, hor: 0xe9cf96, deep: 0x0c4f52, shal: 0x2fa889, foam: 0xfff2d6, sun: 0xffd98a, amb: 0xd8dcc0, li: .95, sy: .2, sky: [1, 0, 0], full: ['speedboat', 'rock', 'rock'], low: ['barrel', 'barrel', 'shark'], high: ['bridge', 'net'], big: ['pirate'], sc: ['skull', 'galleon', 'wreck', 'darkisle', 'galleon', 'skull'], part: 0, key: 57, bpm: 126, sc_: [0, 2, 3, 7, 8], wv: 'square', ch: [0, 8, 3, 7] },
  { id: 'sunset', sq: 'Perëndimi i Diellit', en: 'Golden Sunset', about: 'The calm sea at the end of the day.', top: 0x3d4a9a, hor: 0xffa76b, deep: 0x1d4f86, shal: 0xe08a6a, foam: 0xfff0dd, sun: 0xffb04a, amb: 0xffc9a8, li: 1, sy: .13, sky: [.85, 0, 0], full: ['yacht', 'speedboat', 'rock'], low: ['barrel', 'jetski', 'wave'], high: ['bridge', 'net'], big: ['cargo'], sc: ['island', 'arch', 'sailboat', 'superyacht', 'hut', 'stack'], part: 0, key: 58, bpm: 104, sc_: [0, 2, 4, 7, 9], wv: 'triangle', ch: [0, 5, 9, 7] },
  { id: 'storm', sq: 'Stuhia e Madhe', en: 'The Great Storm', about: 'Lightning, rain and the highest waves.', top: 0x1c2a3c, hor: 0x7f93a3, deep: 0x10324a, shal: 0x2f6f7e, foam: 0xe6eef2, sun: 0xc9d8e6, amb: 0x9fb4c4, li: .72, sy: .5, sky: [1, 0, 0], st: 1, full: ['yacht', 'rock', 'speedboat'], low: ['barrel', 'shark', 'wave', 'wave'], high: ['bridge', 'net'], big: ['pirate', 'cargo'], sc: ['lighthouse', 'stack', 'wreck', 'arch', 'darkisle'], part: 5, key: 54, bpm: 138, sc_: [0, 2, 3, 7, 8], wv: 'sawtooth', ch: [0, 8, 5, 7] },
  { id: 'deep', sq: 'Nën ujë', en: 'Underwater', about: 'Coral, wrecks, submarines and sharks below the surface.', top: 0x4fbcd4, hor: 0x0f7fa6, deep: 0x0a4a6e, shal: 0x36bccb, foam: 0xdffcff, sun: 0xd6fff4, amb: 0xa9ecff, li: .78, sy: 1.6, sky: [0, 0, 0], amp: .30, fog: [16, 118], full: ['rock', 'column', 'sub', 'sub'], low: ['mine', 'coral', 'shark'], high: ['net'], big: ['navsub'], sc: ['coralbank', 'wreck', 'coralbank', 'kelp', 'ruins', 'coralbank'], part: 6, key: 59, bpm: 96, sc_: [0, 2, 4, 7, 11], wv: 'sine', ch: [0, 9, 5, 4] }
];
const DEEP = 8; // not on the way like the others: a gate can lead down there, and another one back up
const wxT = { k: '', st: 0, dim: 0, fog: 0, amp: 0, part: 0 }, WXC = { top: 0x22303f, hor: 0x8296a3, deep: 0x12374c, shal: 0x33727e, sun: 0xcfdce6, amb: 0x9fb4c4 }; // the weather on top of a map
// A painted canvas can be wiped by the phone when memory runs short, and everything drawn on it turns black. So every painting is copied into plain memory at once
const CV = [];
function canvasTex(paint) {
  let c, d = null; for (let k = 0; !d && k < 4; k++) { c = paint(); const q = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let i = 0; i < q.length; i += 388) if (q[i] | q[i + 1] | q[i + 2] | q[i + 3]) { d = q; break; } }
  const t = new THREE.CanvasTexture(c); if (d) { t.isDataTexture = true; t.image = { data: new Uint8Array(d.buffer), width: c.width, height: c.height }; c.width = c.height = 0; } CV.push(new WeakRef(t)); return t;
}
// Boards and eyes come as finished pictures. Where a picture is missing (other colours from the workshop) it is painted on the phone instead
const PXW = new Set(); let texBad = 0;
function picTex(name, paint) {
  const t = new THREE.Texture(new ImageData(new Uint8ClampedArray([150, 150, 150, 255]), 1, 1)), im = new Image(); t.needsUpdate = true; t.userData_ = { paint }; CV.push(new WeakRef(t));
  const p = new Promise(ok => { im.onload = () => { t.image = im; t.needsUpdate = true; ok(); }; im.onerror = () => { const q = canvasTex(paint); t.isDataTexture = q.isDataTexture; t.image = q.image; t.needsUpdate = true; ok(); }; }); PXW.add(p); p.then(() => PXW.delete(p)); im.decoding = 'async'; im.src = 'px-' + name + '.webp'; return t;
}
// Some phones lose a picture on the graphics chip itself: the board turns grey and the eyes black. So look at what the chip really holds, and send it again when it is empty
let chkFB = null; const _px = new Uint8Array(4);
function texEmpty(t) {
  const gl = renderer.getContext(), h = renderer.properties.get(t).__webglTexture, im = t.image; if (!h || !im || im.width < 8 || gl.isContextLost()) return false; chkFB = chkFB && gl.isFramebuffer(chkFB) ? chkFB : gl.createFramebuffer(); renderer.state.bindFramebuffer(gl.FRAMEBUFFER, chkFB); let lit = false, seen = false;
  const lv = renderer.capabilities.isWebGL2 && t.minFilter == THREE.LinearMipmapLinearFilter ? [0, 3] : [0]; let bad = false; for (const l of lv) { lit = seen = false; gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, h, l); if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) != gl.FRAMEBUFFER_COMPLETE) continue; const W = Math.max(1, im.width >> l), H = Math.max(1, im.height >> l); for (let i = 0; i < 12 && !lit; i++) { gl.readPixels(W * ((i * .37 + .13) % 1) | 0, H * ((i * .61 + .22) % 1) | 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, _px); seen = true; lit = _px[0] + _px[1] + _px[2] > 6; } if (seen && !lit) bad = true; }
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, null, 0); renderer.state.bindFramebuffer(gl.FRAMEBUFFER, null); return bad;
}
function texHeal(t) { // first simply again, then without the small copies, then painted fresh and half as large
  const n = t.heal_ = (t.heal_ || 0) + 1; texBad++; if (n > 6) return; t.dispose(); if (n > 1) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; } if (n > 2 && t.image) { const im = t.image, W = Math.max(64, im.width >> 1), H = Math.max(64, im.height >> 1), c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', PAINTCTX); if (im.data) { const f = document.createElement('canvas'); f.width = im.width; f.height = im.height; f.getContext('2d', PAINTCTX).putImageData(new ImageData(new Uint8ClampedArray(im.data.buffer), im.width, im.height), 0, 0); g.drawImage(f, 0, 0, W, H); } else g.drawImage(im, 0, 0, W, H); t.isDataTexture = false; t.image = c; } t.needsUpdate = true;
}
function texCheck() { if (typeof hero == 'undefined') return; const S = new Set(); hero.traverse(m => { for (const q of [].concat(m.material || [])) if (q.map && q.map.isTexture) S.add(q.map); }); for (const t of S) if (texEmpty(t)) texHeal(t); }
const PAINTCTX = { willReadFrequently: true }; // painted by the processor, not by the graphics chip
const VIEW = 175;
// packed models: the browser's own unpacker where it has one, it is many times faster
const b64 = Uint8Array.fromBase64 ? s => Uint8Array.fromBase64(s) : s => { const a = atob(s), n = a.length, u = new Uint8Array(n); for (let i = 0; i < n; i++) u[i] = a.charCodeAt(i); return u; };
const P22 = Float32Array.from({ length: 256 }, (_, i) => Math.pow(i / 255, 2.2)), W22 = Uint16Array.from(P22, x => Math.round(x * 65535));
// long work is cut into small bites, so the picture never stops for it: while you surf one bite in every other frame
const rest = () => !window.ready ? Promise.resolve() : new Promise(r => setTimeout(r, G.s == 'run' ? 34 : 4));
const inMenu = async (max = 45) => { for (let i = 0; i < max && G.s == 'run'; i++) await new Promise(r => setTimeout(r, 1000)); }; // heavy things wait for a menu
// six levels, from a simple Android phone to a desktop. pr: pixels, ref: mirror size, sh: shadow map, mb: blur samples, lod: from where on the light models are used, env: sky light in every material
const TIERS = [
  { pr: .85, ref: 0, sh: 0, mb: 0, lod: 14, env: 0, tex: 256 }, { pr: 1.1, ref: 0, sh: 0, mb: 0, lod: 24, env: 0, tex: 256 }, { pr: 1.3, ref: .30, sh: 768, mb: 0, lod: 36, env: 1, tex: 512 },
  { pr: 1.6, ref: .34, sh: 1024, mb: 0, lod: 48, env: 1, tex: 512 }, { pr: 2, ref: .42, sh: 1024, mb: 4, lod: 60, env: 1, tex: 512 }, { pr: 2.2, ref: .5, sh: 1536, mb: 6, lod: 74, env: 1, tex: 512 }];
let TI = 3, TQ = TIERS[3], rScale = 1, cutRef = false;
const canvas = document.getElementById('sea');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.debug.checkShaderErrors = !!window.SHC; // asking for errors makes the phone wait for every shader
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
// cell patterns and soft noise, tiled in one small texture, so the water does not have to compute them for every pixel
const noiseTex = (() => {
  const N = 256, d = new Uint8Array(N * N * 4); let s = 9; const R = () => (s = s * 16807 % 2147483647) / 2147483647, M = 11, A = [0, 1].map(() => Array.from({ length: M * M * 2 }, R)), V = [0, 1].map(() => Array.from({ length: 1024 }, R)), e = t => t * t * (3 - 2 * t);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const k = (y * N + x) * 4, u = x / N * M, v = y / N * M, I = u | 0, J = v | 0;
    for (let q = 0; q < 2; q++) { let m = 9; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const c = ((I + i + M) % M + (J + j + M) % M * M) * 2, a = I + i + A[q][c] - u, b = J + j + A[q][c + 1] - v; m = Math.min(m, a * a + b * b); } d[k + q] = Math.min(255, m * 127.5); }
    for (let q = 0; q < 2; q++) { const X = x / 8, Y = y / 8, i = X | 0, j = Y | 0, p = e(X - i), r = e(Y - j), H = (a, b) => V[q][(a & 31) + (b & 31) * 32]; d[k + 2 + q] = 255 * ((H(i, j) * (1 - p) + H(i + 1, j) * p) * (1 - r) + (H(i, j + 1) * (1 - p) + H(i + 1, j + 1) * p) * r); }
  }
  const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
})();
const seaU = { uNs: { value: noiseTex }, uBl: { value: new THREE.Vector4(0, 0, 0, 0) }, uD: { value: 0 }, uT: { value: 0 }, uTop: { value: cur.top }, uHor: { value: cur.hor }, uDeep: { value: cur.deep }, uShal: { value: cur.shal }, uFoam: { value: cur.foam }, uSun: { value: cur.sun }, uSd: { value: new THREE.Vector3(.2, .42, -1).normalize() }, uSky: { value: new THREE.Vector3(1, 0, 0) }, uRef: { value: null }, uRq: { value: 0 }, uSM: { value: null }, uSMat: { value: sunL.shadow.matrix }, uSh: { value: 0 }, uTx: { value: 1 / 2048 }, uTex: { value: null }, uRip: { value: 0 }, uAmp: { value: 1.25 }, uSt: { value: 0 }, uFg: { value: new THREE.Vector2(55, 180) }, uBk: { value: 0 }, uIsl: { value: Array.from({ length: 6 }, () => new THREE.Vector4(0, 999, 1, 0)) }, uObs: { value: Array.from({ length: 6 }, () => new THREE.Vector4(0, 999, 1, 1)) }, uRg: { value: Array.from({ length: 3 }, () => new THREE.Vector4(0, 0, 99, 0)) } };

// one ocean for the eye and for the physics: chop, a long rolling swell, and rings pushed out by anything heavy that lands in it
function waveH(x, z, D, t) {
  z -= D; let h = seaU.uAmp.value * (.2 * Math.sin(x * .22 + z * .17 + t * 1.2) + .13 * Math.sin(-x * .41 + z * .29 + t * 1.6) + .05 * Math.sin(z * .7 + x * .3 - t * 2) + .24 * Math.sin(z * .062 + x * .03 + t * .8));
  for (const g of seaU.uRg.value) if (g.w > .01) { const q = Math.hypot(x - g.x, z - g.y) - 1.5 - g.z * 9; h += g.w * Math.exp(-g.z * .9) * Math.sin(q * .8) * Math.exp(-q * q * .05); } return h;
}
let ringI = 0; function ringWave(x, z, pw) { seaU.uRg.value[ringI = (ringI + 1) % 3].set(x, z - seaU.uD.value, 0, pw); }

const seaGeo = (nx, ny) => { const seaG = new THREE.PlaneGeometry(2, 2, nx, ny); const p = seaG.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i), s = (1 - p.getY(i)) / 2 * 150, x = Math.sign(u) * Math.pow(Math.abs(u), 1.75) * 160, z = s < 12 ? 95 - s * 6.9 : 12 - 235 * Math.pow((s - 12) / 138, 1.75); p.setXYZ(i, x, 0, z); } const ix = seaG.index.array; for (let i = 0; i < ix.length; i += 3) { const q = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = q; } return seaG; }; // fine near the board, coarse at the horizon
const sea = new THREE.Mesh(seaGeo(90, 150), new THREE.ShaderMaterial({
  uniforms: seaU,
  side: THREE.DoubleSide, defines: { SHN: 4, LQ: 0 },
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
  uniform vec2 uFg; uniform float uD,uT,uRq,uSh,uTx; uniform sampler2D uRef,uSM; uniform mat4 uSMat; varying vec4 vC; uniform vec3 uTop,uHor,uDeep,uShal,uFoam,uSun,uSd,uSky; varying vec3 vW,vN; varying float vH,vZ,vRg; uniform float uSt,uAmp; uniform vec4 uIsl[6],uObs[6];
  uniform sampler2D uNs; uniform vec4 uBl; uniform float uBk;
  float cell(vec2 p,float t){ p*=.0625; return min(texture2D(uNs,p+vec2(t,-t*.6)*.016).r,texture2D(uNs,p.yx*vec2(1.,-1.)+vec2(-t*.7,t)*.016+.37).g)*2.; }
#if SHN>0
  float shade(vec3 w){ // soft shadow: a few samples in a disc, turned a little from pixel to pixel
    vec3 s=(uSMat*vec4(w,1.)).xyz; if(s.x<0.||s.x>1.||s.y<0.||s.y>1.||s.z>1.) return 0.; float o=0., j=6.283*fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); vec2 v=vec2(cos(j),sin(j));
    for(int i=0;i<SHN;i++){ v=vec2(-.7374*v.x-.6755*v.y,.6755*v.x-.7374*v.y); o+=step(unpackRGBAToDepth(texture2D(uSM,s.xy+v*sqrt((float(i)+.5)/float(SHN))*3.4*uTx)),s.z-.0012); }
    vec2 e=smoothstep(0.,.06,s.xy)*smoothstep(1.,.94,s.xy); return o/float(SHN)*e.x*e.y; }
#endif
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
    float sd=99.; for(int i=0;i<6;i++){ vec4 q=uIsl[i]; if(q.y>900.) break; vec2 d=vec2(vW.x,vW.z)-q.xy; float dl=dot(d,d),lm=q.z*1.18+12.; if(q.w<.5||dl>lm*lm) continue; float a=atan(d.y,d.x); float s=sqrt(dl)-q.z*(1.+.10*sin(a*3.+q.x)+.06*sin(a*5.+q.y*0.+q.x*2.)); sd=min(sd,s); }
    float big=texture2D(uNs,(p*.55+vec2(0.,uT*.2))*.03125).b, fine=texture2D(uNs,(p*2.3-vec2(uT*.35,uT*.1))*.03125).a, fb=big*.6+fine*.4;
    // the shallow shelf along the banks: sand, weed and coral under clear water
    float ax=abs(vW.x), shelf=uBk*smoothstep(4.9,8.6,ax+(big-.5)*2.6+.7*sin(p.y*.09+sign(vW.x)))*smoothstep(26.,15.,ax), dep=max(smoothstep(9.5,.4,sd+(big-.5)*3.),shelf*.92); if(dep>.001){ float cau=pow(1.-abs(c1*1.7-.75),4.); vec3 sand=mix(vec3(.95,.86,.64),vec3(1.),.12)*(.80+.5*cau); vec3 bot=mix(uShal*1.12,sand,.25+.5*dep*dep); if(shelf>.02&&near>.0){ float q1=texture2D(uNs,p*.021+.3).b, q2=texture2D(uNs,p*.09).a, q3=texture2D(uNs,p*.052+.61).b; vec3 cc=mix(mix(vec3(.10,.36,.24),vec3(.95,.38,.42),smoothstep(.45,.62,q3)),vec3(.98,.66,.22),smoothstep(.66,.76,q3)); bot=mix(bot,mix(cc,uShal,.35)*(.6+.5*q2),smoothstep(.50,.60,q1*.7+q2*.3)*.72*near*shelf); } col=mix(col,bot,dep*.86); fr*=1.-.55*dep; }
#if SHN>0
    if(uSh>.5) col*=1.-.40*shade(vW);
#else
    { vec2 b=(vW.xz-uBl.xy)*vec2(1.15,.62); col*=1.-.42*uBl.z*exp(-dot(b,b)*uBl.w); } // simple shadow under the board
#endif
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
    float hull=0.; for(int i=0;i<6;i++){ vec4 q=uObs[i]; if(q.y>900.) break; vec2 d=abs(vec2(vW.x,vW.z)-q.xy)-q.zw; float s=length(max(d,0.))+min(max(d.x,d.y),0.); hull=max(hull,smoothstep(1.15,.05,s+(fb-.35)*1.1)); }
    float fo=clamp(web+cap+surfF*.9+hull*.85+clamp(vRg*1.6,0.,1.)*smoothstep(.3,.6,fb),0.,1.);
    col=mix(col,uFoam*(.86+.14*N.y)*(1.-.18*(1.-fine)),fo);
    vec3 R=reflect(-V,N); float s=max(dot(R,uSd),0.);
    col+=uSun*(pow(s,40.)*.09+smoothstep(.975,.992,s)*.55*smoothstep(6.,30.,vZ)*(1.-fo))*(1.-.7*uSt);
#if !LQ
    if(uSt>.05&&near>.05){ vec2 rp=p*1.7; vec2 ri=floor(rp); float rt=fract(uT*1.6+fract(sin(dot(mod(ri,289.),vec2(12.99,78.23)))*437.5)*7.); float rr=length(fract(rp)-.5); col+=vec3(.6)*uSt*near*smoothstep(.05,.0,abs(rr-rt*.42))*(1.-rt)*.45; } // rain rings
#endif
    col=mix(col,uHor,smoothstep(uFg.x,uFg.y,vZ));
    gl_FragColor=vec4(col,1.); }`
}));
sea.frustumCulled = false; sea.renderOrder = 1; scene.add(sea);

const sky = new THREE.Mesh(new THREE.SphereGeometry(450, 24, 16), new THREE.ShaderMaterial({
  uniforms: seaU, side: THREE.BackSide, depthWrite: false, defines: { ENV: 0, LQ: 0 },
  vertexShader: `varying vec3 vD; void main(){ vD=position; gl_Position=projectionMatrix*vec4((modelViewMatrix*vec4(position,1.)).xyz,1.); }`,
  fragmentShader: `precision highp float; uniform float uT,uSt; uniform vec3 uTop,uHor,uSun,uSd,uSky,uShal,uDeep; varying vec3 vD;
  float h(vec2 p){ p=mod(p,289.); vec3 a=fract(vec3(p.xyx)*.1031); a+=dot(a,a.yzx+33.33); return fract((a.x+a.y)*a.z); }
  float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
  void main(){ vec3 d=normalize(vD); float y=max(d.y+.03,0.);
    vec3 c=mix(uHor,uTop,1.-exp(-y*3.6));
    float s=dot(d,uSd); c+=uSun*(pow(max(s,0.),9.)*.16+pow(max(s,0.),90.)*.25); c=mix(c,uSun,smoothstep(.9972,.9979,s));
    vec2 q=d.xz/(y+.22)*1.5+vec2(uT*.012,0.);
    float f=.4; if(y>.012&&(uSky.x>.01||uSt>.02)){
#if LQ
    f=n(q*1.3)*.62+n(q*3.6)*.38;
#else
    f=n(q*1.3)*.55+n(q*2.9)*.3+n(q*6.)*.15;
#endif
    } float a=smoothstep(.5,.56,f)*smoothstep(.02,.14,y)*uSky.x;
    vec3 cl=mix(mix(uHor,uTop,.35),mix(vec3(1.),uSun,.35),smoothstep(.5,.72,f+.12*d.y));
    c=mix(c,cl,a*.88); if(uSt>.02){ float k=smoothstep(.25,.75,n(q*.7+uT*.02)*.6+f*.5); c=mix(c,mix(uTop*.55,uHor*.75,k),uSt*smoothstep(.0,.18,y+.05)*.92); }
    if(uSky.y>.01){ vec2 g=d.xz/(y+.35)*38.; float st=step(.985,h(floor(g)))*smoothstep(.45,.05,length(fract(g)-.5)); c+=st*uSky.y*smoothstep(.05,.3,y)*(.6+.4*sin(uT*2.+h(floor(g)+9.)*40.)); }
    if(uSky.z>.01){ float ab=n(vec2(d.x*3.+uT*.06,uT*.05)); c+=vec3(.2,.95,.65)*uSky.z*smoothstep(.2,0.,abs(y-.42-ab*.22))*(.35+.4*n(vec2(d.x*22.,uT*.4))); }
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
sky.renderOrder = 2; sky.frustumCulled = false; scene.add(sky);

// HDR environment: the live sky is rendered in high dynamic range and prefiltered, so it lights and reflects in every model
const envScene = new THREE.Scene(), envMat = sky.material.clone(); envMat.uniforms = seaU; envMat.defines = { ENV: 1, LQ: 0 };
envScene.add(new THREE.Mesh(sky.geometry, envMat));
let pmrem = new THREE.PMREMGenerator(renderer), envRT = null, envT = 0;
function bakeEnv() { const o = envRT; envRT = pmrem.fromScene(envScene, 0, 1, 900); scene.environment = TQ.env ? envRT.texture : null; if (o) o.dispose(); }

// planar reflection: the scene seen by a camera mirrored in the water surface
const refCam = new THREE.PerspectiveCamera(); refCam.matrixAutoUpdate = false;
const refRT = new THREE.WebGLRenderTarget(4, 4, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); refRT.texture.encoding = THREE.sRGBEncoding;
const mirY = new THREE.Matrix4().makeScale(1, -1, 1), mirX = new THREE.Matrix4().makeScale(-1, 1, 1), noRef = [];
// first guess from the graphics chip; after that the game measures itself while you play
function guessTier() {
  let r = ''; try { const gl = renderer.getContext(), x = gl.getExtension('WEBGL_debug_renderer_info'); r = String(gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER)); } catch (e) { }
  const mem = navigator.deviceMemory || 8, cpu = navigator.hardwareConcurrency || 8, n = (r.match(/(?:Adreno[^0-9]*|Mali-G|Immortalis-G)(\d+)/) || [])[1] | 0, touch = navigator.maxTouchPoints > 1;
  if (!renderer.capabilities.isWebGL2) return 0; let t = 5;
  if (/Apple/.test(r) && touch) return 4; // Safari does not tell the truth about cores, and no iPhone that runs this is weak
  else if (/Adreno/.test(r)) t = n >= 730 ? 4 : n >= 650 && n < 700 || n == 725 || n == 720 ? 3 : n >= 642 || n == 619 ? 2 : n >= 610 ? 1 : 0;
  else if (/Immortalis/.test(r)) t = 4;
  else if (/Mali-G/.test(r)) t = n >= 710 ? 4 : n >= 615 ? 3 : n >= 610 ? 2 : n == 76 || n == 77 || n == 78 ? 2 : n >= 57 && n < 100 ? 1 : 0;
  else if (/Mali|PowerVR|Videocore/i.test(r)) t = 0; else if (/Xclipse/.test(r)) t = 3; else if (/SwiftShader|llvmpipe|Software/i.test(r)) t = 1; else if (touch && /Android/.test(navigator.userAgent)) t = 2; else if (/Intel/.test(r)) t = 3;
  if (mem <= 3) t = 0; else if (mem <= 4 || cpu <= 4) t = Math.min(t, 1); return t;
}
// the graphics chip was reset (phone short of memory, or a long time in the background): make again what only lived there
canvas.addEventListener('webglcontextrestored', () => setTimeout(() => { for (const r of CV) { const t = r.deref(); if (t) t.needsUpdate = true; } noiseTex.needsUpdate = true; envRT = null; pmrem = new THREE.PMREMGenerator(renderer); bakeEnv(); sunL.shadow.map = null; seaU.uSh.value = 0; hadVP = false; resize(); makeTextures(TQ.tex); if (window.warmAgain) warmAgain(); }, 0));
const appleT = (() => { try { return navigator.maxTouchPoints > 1 && /iPhone|iPad|Macintosh/.test(navigator.userAgent); } catch (e) { return false; } })(); // iPhones and iPads keep the good picture
const wantTier = () => save.q == 'low' ? 1 : save.q == 'mid' ? 3 : save.q == 'high' ? 5 : save.tier ?? (save.tier = guessTier());
function setTier() { // new shaders are needed, so this only happens in a menu
  TI = wantTier(); TQ = TIERS[TI]; { const n = TI < 2 ? 54 : 90; if (sea.geometry.parameters.widthSegments != n) { sea.geometry.dispose(); sea.geometry = seaGeo(n, n / .6); } } const d = sea.material.defines, n = TI < 2 ? 0 : TI < 4 ? 4 : 6, l = TI < 2 ? 1 : 0;
  if (d.SHN !== n || d.LQ !== l) { d.SHN = n; d.LQ = l; sea.material.needsUpdate = true; sky.material.defines.LQ = l; sky.material.needsUpdate = true; }
  scene.environment = TQ.env && envRT ? envRT.texture : null; sunL.castShadow = !!TQ.sh; seaU.uSh.value = 0; const o = TQ.sh;
  if (o && sunL.shadow.mapSize.x != o) { sunL.shadow.mapSize.set(o, o); if (sunL.shadow.map) { sunL.shadow.map.dispose(); sunL.shadow.map = null; } } seaU.uTx.value = 1 / (o || 1024); mixWorld(0);
}
function applyQ(w, h, pr) { const q = pr * rScale; if (TQ.ref) refRT.setSize(Math.round(w * q * TQ.ref), Math.round(h * q * TQ.ref)); seaU.uRef.value = refRT.texture; sizePost(TQ.mb, w, h, q); }
const was = [], sw = [];
function draw() {
  renderer.shadowMap.autoUpdate = true; scene.updateMatrixWorld(); if (camera.parent === null) camera.updateMatrixWorld(); if (window.ldFill) ldFill(TQ.ref && !cutRef && worldI != DEEP); scene.autoUpdate = false; // positions are worked out once, not for every pass
  try { draw_(); } finally { scene.autoUpdate = true; }
}
function draw_() {
  { const f = TI < 2 && G.s == 'run' && G.cin < 0; if (!!rider.far !== f) lod(rider.g, rider.far = f); if (boardM && boardM.far !== f) lod(boardM, boardM.far = f); }
  seaU.uRq.value = TQ.ref && !cutRef && worldI != DEEP ? 1 : 0;
  if (seaU.uRq.value) {
    camera.updateMatrixWorld(); refCam.projectionMatrix.copy(camera.projectionMatrix); refCam.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
    refCam.matrix.copy(mirY).multiply(camera.matrixWorld).multiply(mirX); refCam.matrixWorldNeedsUpdate = true;
    noRef.forEach((m, i) => { was[i] = m.visible; m.visible = false; });
    sw.length = 0; scene.traverseVisible(m => { const g = m.geometry && LO.get(m.geometry); if (g) { sw.push(m); m.geometry = g; } });
    renderer.setRenderTarget(refRT); renderer.render(scene, refCam); renderer.setRenderTarget(null);
    for (const m of sw) m.geometry = HI.get(m.geometry);
    noRef.forEach((m, i) => m.visible = was[i]); if (window.ldFill) ldFill(); renderer.shadowMap.autoUpdate = false; // the shadow map is still fresh
  }
  if (sunL.castShadow && sunL.shadow.map) { seaU.uSM.value = sunL.shadow.map.texture; seaU.uSh.value = 1; }
  renderFinal();
}
noRef.push(sea);

let worldI = 0, blend = 1;
const tmpC = new THREE.Color(), tmpW = new THREE.Color(), tmpV = new THREE.Color();
function setWorld(i, now) { if (now) wxT.k = '', wxT.st = wxT.dim = wxT.fog = wxT.amp = wxT.part = 0; worldI = i % WORLDS.length; blend = now ? 1 : 0; envT = 0; if (now) { mixWorld(1); bakeEnv(); } }
function mixWorld(k) {
  const w = WORLDS[worldI];
  for (const c of ['top', 'hor', 'deep', 'shal', 'foam', 'sun', 'amb']) { tmpC.set(w[c]); if (WXC[c] && wxT.dim) tmpC.lerp(tmpW.set(WXC[c]), wxT.dim); if (c == 'top' && wxT.fog) tmpC.lerp(tmpW.set(w.hor).lerp(tmpV.set(WXC.hor), wxT.dim), wxT.fog * .8); cur[c].lerp(tmpC, k); }
  cur.li += (w.li * (1 - wxT.dim * .28) - cur.li) * k; cur.sy += (w.sy - cur.sy) * k;
  for (let i = 0; i < 3; i++) cur.sky[i] += (w.sky[i] * (1 - (i ? wxT.dim : 0)) * (1 - wxT.fog * .85) - cur.sky[i]) * k;
  seaU.uSd.value.set(.3, cur.sy, -1).normalize(); seaU.uSky.value.fromArray(cur.sky); cur.st = (cur.st || 0) + (Math.max(w.st || 0, wxT.st) - (cur.st || 0)) * k; seaU.uSt.value = cur.st; cur.am = (cur.am || 0) + (wxT.amp - (cur.am || 0)) * k; cur.ba = (cur.ba ?? 1.25) + ((w.amp || 1.25) - (cur.ba ?? 1.25)) * k; seaU.uAmp.value = cur.ba + cur.st * .95 + cur.am; { const f = w.fog || [65, VIEW + 5], n = f[0] + (22 - f[0]) * wxT.fog, r = f[1] + (112 - f[1]) * wxT.fog, F = scene.fog; F.near += (n - F.near) * k; F.far += (r - F.far) * k; seaU.uFg.value.set(F.near * .85, F.far); }
  scene.fog.color.copy(cur.hor); sunL.color.copy(cur.sun).lerp(tmpC.set(0xffffff), .45); sunL.intensity = cur.li * 1.25; hemi.color.copy(cur.amb); hemi.groundColor.copy(cur.shal); hemi.intensity = TQ.env ? .18 : 1.05;
}
mixWorld(1); bakeEnv();

// ---------- particles ----------
const PN = 1500, pt = { p: new Float32Array(PN * 3), c: new Float32Array(PN * 3), s: new Float32Array(PN), k: new Float32Array(PN * 3), v: new Float32Array(PN * 3), l: new Float32Array(PN), m: new Float32Array(PN), z: new Float32Array(PN), g: new Float32Array(PN), i: 0 };
// four sprites: torn spray, soft mist, single drops / rain streaks, glowing spark
const sprTex = (() => { const t = canvasTex(() => {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d', PAINTCTX); let sd = 7; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647, blob = (x, y, r, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(255,255,255,${a})`); q.addColorStop(.55, `rgba(255,255,255,${a * .55})`); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  { // torn white water: cloud noise eaten away towards the edge, with loose droplets around it
    const d = g.createImageData(256, 256), P = Array.from({ length: 1024 }, R), n = (x, y) => { const i = Math.floor(x), j = Math.floor(y), e = t => t * t * (3 - 2 * t), u = e(x - i), v = e(y - j), h = (a, b) => P[(a & 31) + (b & 31) * 32]; return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v; };
    for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const r = Math.hypot(x - 128, y - 128) / 122, f = n(x / 40, y / 40) * .60 + n(x / 18, y / 18 + 9) * .30 + n(x / 7, y / 7 + 4) * .10, a = Math.max(0, Math.min(1, (f + .52 * (1 - r) - .56) * 1.9)) * Math.max(0, 1 - r ** 3), k = (y * 256 + x) * 4; d.data[k] = d.data[k + 1] = d.data[k + 2] = 255; d.data[k + 3] = 235 * a * a * (3 - 2 * a); } g.putImageData(d, 0, 0);
    for (let i = 0; i < 90; i++) { const a = R() * 6.28, q = 30 + Math.pow(R(), .8) * 88; blob(128 + Math.cos(a) * q, 128 + Math.sin(a) * q, 1.4 + Math.pow(R(), 4) * 5, .9); } }
  for (let i = 0; i < 40; i++) { const a = R() * 6.28, q = R() * 66; blob(384 + Math.cos(a) * q, 128 + Math.sin(a) * q, 24 + R() * 34, .10); }
  { const x = 128, y = 384; const q = g.createLinearGradient(0, y - 110, 0, y + 110); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(.6, 'rgba(255,255,255,.75)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.beginPath(); g.ellipse(x, y, 5, 110, 0, 0, 7); g.fill(); }
  blob(384, 384, 118, .55); blob(384, 384, 52, 1); return c; }); t.flipY = false; return t;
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
  if (worldI == DEEP && kind < 2) { kind = 3; grav = -2; size *= .42; vx *= .4; vz *= .4; vy = Math.abs(vy) * .35; tmpC.set(0xcdf7ff); } // water in water: bubbles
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
const WN = 360, wk = new Float32Array(WN * 3).map((_, i) => i % 3 == 0 ? 3 : i % 3 == 2 ? 1 : 0), wp = new Float32Array(WN * 3), wc = new Float32Array(WN * 3), ws = new Float32Array(WN), wr = new Float32Array(WN).map(() => Math.random());
for (let i = 0; i < WN; i++) { wp[i * 3] = rnd(-22, 22); wp[i * 3 + 1] = rnd(0, 18); wp[i * 3 + 2] = rnd(-50, 10); }
const weather = mkPts(wp, wc, ws, wk);
const WX = [null, { c: [0xffffff], v: -3, s: .16 }, { c: [0xff7a1f, 0xffd04d, 0xff4a1f], v: 2.6, s: .14 }, { c: [0x26f3ff, 0xff2fd0, 0xa6ff3d], v: .8, s: .13 }, { c: [0xbfffe8, 0x7dffd6], v: 1.8, s: .19 }, { c: [0xb9d3e2, 0xdcecf5], v: -34, s: .62, k: 2 }, { c: [0xdffcff, 0x9fe9ff], v: 2.4, s: .20 }, { c: [0xffffff, 0xe4f2ff], v: -9, s: .24 }, { c: [0x3a2c30, 0x5a4448, 0xff7a1f, 0x3a2c30], v: -4, s: .26, k: 1 }];
function stepWeather(dt, sp, t) {
  const w = WX[wxT.part || WORLDS[worldI].part], k = Math.min(1, dt * 2);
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
const LO = new WeakMap(), HI = new WeakMap();
let MSI = null; const msReady = typeof MeshoptSimplifier != 'undefined' && MeshoptSimplifier.supported ? MeshoptSimplifier.ready.then(() => { MSI = MeshoptSimplifier; }).catch(() => { }) : Promise.resolve();
// equal corners become one vertex, so the graphics chip works them out once
function weld(g) {
  const A = g.attributes, p = A.position.array, n = A.normal.array, c = A.color.array, l = A.tl.array, s = A.sss.array, N = p.length / 3; let H = 1; while (H < N * 2) H <<= 1;
  const tab = new Int32Array(H).fill(-1), idx = new Uint32Array(N), keep = new Uint32Array(N), key = new Int32Array(N * 3), R = Math.round; let k = 0;
  for (let i = 0; i < N; i++) {
    const j = i * 3, a = Math.imul(R(p[j] * 2048), 73856093) ^ Math.imul(R(p[j + 1] * 2048), 19349663) ^ Math.imul(R(p[j + 2] * 2048), 83492791), b = (R(n[j] * 40) + 50) * 10404 + (R(n[j + 1] * 40) + 50) * 102 + R(n[j + 2] * 40) + 50, d = (c[j] * 255 | 0) << 16 | (c[j + 1] * 255 | 0) << 8 | (c[j + 2] * 255 | 0);
    let h = a ^ Math.imul(b, 668265263) ^ Math.imul(d, 374761393) ^ l[i] * 977; h = (h ^ h >>> 15) & H - 1;
    for (; ;) { const v = tab[h]; if (v < 0) { tab[h] = k; keep[k] = i; key[k * 3] = a; key[k * 3 + 1] = b; key[k * 3 + 2] = d; idx[i] = k++; break; } if (key[v * 3] == a && key[v * 3 + 1] == b && key[v * 3 + 2] == d && l[keep[v]] == l[i] && s[keep[v]] == s[i]) { idx[i] = v; break; } h = h + 1 & H - 1; }
  }
  return { idx, keep: keep.subarray(0, k) };
}
const pickV = (g, keep) => { const o = new THREE.BufferGeometry(); for (const n in g.attributes) { const a = g.attributes[n], z = a.itemSize, b = new Float32Array(keep.length * z); for (let i = 0; i < keep.length; i++) for (let k = 0; k < z; k++) b[i * z + k] = a.array[keep[i] * z + k]; o.setAttribute(n, new THREE.BufferAttribute(b, z)); } return o; };
const setIx = (o, l) => { o.setIndex(new THREE.BufferAttribute(o.attributes.position.count > 65535 ? new Uint32Array(l) : new Uint16Array(l), 1)); return o; };
const shareGeo = (g, l) => { const o = new THREE.BufferGeometry(); for (const n in g.attributes) o.setAttribute(n, g.attributes[n]); o.morphAttributes = g.morphAttributes; o.morphTargetsRelative = g.morphTargetsRelative; return setIx(o, l); };
// a rough stand-in made by merging nearby vertices, for browsers without the simplifier
function lighter(g, div) {
  g.computeBoundingBox(); const s = g.boundingBox.getSize(new THREE.Vector3()), c = Math.max(s.x, s.y, s.z) / div, p = g.attributes.position.array, ix = g.index.array, map = new Map(), idx = [], of = v => { const q = Math.round(p[v * 3] / c) + ',' + Math.round(p[v * 3 + 1] / c) + ',' + Math.round(p[v * 3 + 2] / c); let k = map.get(q); if (k === undefined) map.set(q, k = v); return k; };
  for (let i = 0; i < ix.length; i += 3) { const a = of(ix[i]), b = of(ix[i + 1]), d = of(ix[i + 2]); if (a != b && b != d && a != d) idx.push(a, b, d); } return shareGeo(g, idx);
}
const SW = [.25, .25, .25, .9, .9, .9], SW2 = SW.map(v => v * .4);
function addLod(o, div) { const er = div == 38 ? .0055 : .0022;
  o.traverse(m => {
    const g = m.geometry; if (!g || g.index || !g.attributes.tl) return; const { idx, keep } = weld(g); let h = setIx(pickV(g, keep), idx), l = null;
    if (idx.length > 4500) {
      if (MSI) try {
        const P = h.attributes.position.array, N = h.attributes.normal.array, C = h.attributes.color.array, n = keep.length, A = new Float32Array(n * 6); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { A[i * 6 + k] = N[i * 3 + k]; A[i * 6 + 3 + k] = C[i * 3 + k]; }
        const a = MSI.simplifyWithAttributes(idx, P, 3, A, 6, SW, null, Math.floor(idx.length * .1) * 3, er)[0], b = MSI.simplifyWithAttributes(a, P, 3, A, 6, SW2, null, Math.max(300, Math.floor(idx.length * .02)) * 3, .02)[0];
        const map = new Int32Array(n).fill(-1), kp = [], re = q => { const r = new Uint32Array(q.length); for (let i = 0; i < q.length; i++) { let v = map[q[i]]; if (v < 0) { v = map[q[i]] = kp.length; kp.push(q[i]); } r[i] = v; } return r; }, a2 = re(a), b2 = re(b);
        h = setIx(pickV(h, kp), a2); l = shareGeo(h, b2);
      } catch (e) { }
      if (!l) l = lighter(h, div); LO.set(h, l); HI.set(l, h);
    }
    m.geometry = h;
  });
}
const lodOne = m => { if (m.geometry) { const g = (m.userData.f ? LO : HI).get(m.geometry); if (g) m.geometry = g; } };
function lod(o, far) { o.traverse(m => { if (m.geometry) { m.userData.f = far; lodOne(m); } }); }
const pool = {}, protoM = {}, protoS = {};
// ready-made models (geo-*.js): built, shaded and simplified in advance, so the phone only has to unpack them
const GEO = {}, geoFile = {}, GMAT = () => ({ MAT, GLOSS, GOLD, GLOW, TENT });
function geoIn(s) {
  const u = b64(s), v = new DataView(u.buffer), n = v.getUint32(0, true), a = v.getUint32(4, true), e = v.getUint32(8, true), big = n > 65535; let q = 36; const lo = [0, 1, 2].map(k => v.getFloat32(12 + k * 4, true)), sz = [0, 1, 2].map(k => v.getFloat32(24 + k * 4, true));
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3), L = new Float32Array(n), S = new Float32Array(n), U = new Float32Array(n * 2), Z = new Uint16Array(u.buffer, q, n * 3); for (let i = 0; i < n * 3; i++) P[i] = lo[i % 3] + Z[i] / 65535 * sz[i % 3]; q += n * 6;
  const I = new (big ? Uint32Array : Uint16Array)(a), J = new (big ? Uint32Array : Uint16Array)(e); if (n % 2) q += 2; const st = big ? 4 : 2; I.set(new (big ? Uint32Array : Uint16Array)(u.buffer, q, a)); q += a * st; J.set(new (big ? Uint32Array : Uint16Array)(u.buffer, q, e)); q += e * st;
  const W = new Int8Array(u.buffer, q, n * 3); for (let i = 0; i < n * 3; i++) N[i] = W[i] / 127; q += n * 3; for (let i = 0; i < n * 3; i++) { const c = u[q + i] / 255; C[i] = c * c; } q += n * 3; for (let i = 0; i < n; i++) { L[i] = u[q + i] - 1; S[i] = u[q + n + i] / 255; }
  for (let i = 0; i < n; i++) { const x = Math.abs(N[i * 3]), y = Math.abs(N[i * 3 + 1]), z = Math.abs(N[i * 3 + 2]); U[i * 2] = (x > y && x > z ? P[i * 3 + 2] : P[i * 3]) * .4; U[i * 2 + 1] = (y > x && y > z ? P[i * 3 + 2] : P[i * 3 + 1]) * .4; }
  const g = new THREE.BufferGeometry(), A = (k, d, z) => g.setAttribute(k, new THREE.BufferAttribute(d, z)); A('position', P, 3); A('normal', N, 3); A('color', C, 3); A('tl', L, 1); A('sss', S, 1); A('uv', U, 2); g.setIndex(new THREE.BufferAttribute(I, 1)); if (e) { const l = shareGeo(g, J); LO.set(g, l); HI.set(l, g); } return g;
}
function geoTree(t, G) { // [name, geometry, material, shadow, position, rotation, scale, children]
  let o; if (t[1] >= 0) { const m = GMAT()[t[2]]; o = new THREE.Mesh(typeof G[t[1]] == 'string' ? G[t[1]] = geoIn(G[t[1]]) : G[t[1]], m); o.castShadow = o.receiveShadow = !!t[3]; if (m === TENT) o.customDepthMaterial = tentDepth; } else o = new THREE.Group();
  o.name = t[0]; if (t[4]) { o.position.fromArray(t[4]); o.rotation.fromArray(t[5]); o.scale.fromArray(t[6]); } for (const c of t[7] || []) o.add(geoTree(c, G)); return o;
}
// first use of a model: send it to the graphics chip in advance, drawn once into a tiny hidden picture
const warmRT = new THREE.WebGLRenderTarget(8, 8); warmRT.texture.encoding = THREE.sRGBEncoding;
function warm(list) {
  const g = new THREE.Group(), keep = []; for (const o of list) { const c = o.clone(); c.traverse(m => { m.frustumCulled = false; }); c.position.set(0, -3, -20); g.add(c); }
  scene.children.forEach(c => { if (!c.isLight && c.visible) { keep.push(c); c.visible = false; } }); scene.add(g); const au = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false; renderer.setRenderTarget(warmRT); renderer.render(scene, camera); renderer.setRenderTarget(null); renderer.shadowMap.autoUpdate = au; scene.remove(g); keep.forEach(c => { c.visible = true; });
}
// build each model once, then clone it: clones share geometry
function copyOf(P, k, S, n) { const l = P[k] || (P[k] = []); if (l.length < n) { const E = GEO[(S === SCENERY ? 's_' : 'm_') + k], q = E ? geoTree(E.t[l.length % E.t.length], E.g) : S[k](); if (!E) addLod(q, S === SCENERY ? 38 : k == 'tentacle' ? 60 : 44); l.push(q); } const o = pick(l).clone(); o.traverse(m => { if (m.material === TENT) m.customDepthMaterial = tentDepth; if (k == 'tsunami') m.castShadow = false; }); return o; }
// the first world is built before the game opens; the rest is built piece by piece while a menu is showing
const later = [], GP = ['geo-a.js', 'geo-b.js', 'geo-c.js', 'geo-d.js', 'geo-e.js'];
function prewarm() {
  const first = [], M = [], add = (P, k, S, i, now) => { const j = () => copyOf(P, k, S, i); if (now) first.push(j()); else { j.k = k; later.push(j); } };
  for (const k of ['gem', 'boxy', 'ball', 'kraken', 'tentacle', 'shark']) delete GEO['m_' + k]; // these are drawn in items.js now
  for (const k in MODELS) if (typeof MODELS[k] == 'function' && k != 'coin' && k != '_c' && k != 'sharkM') for (let i = 0; i < (k == 'container' ? 4 : 1); i++) add(protoM, k, MODELS, i + 1, !(['cave', 'dolphin', 'whale'].includes(k) || WORLDS.slice(1).some(w => [...w.full, ...w.low, ...w.high, ...w.big].includes(k)) && !['full', 'low', 'high', 'big'].some(q => WORLDS[0][q].includes(k))));
  for (const w of WORLDS) for (const k of new Set(w.sc)) if (!M.includes(k)) { M.push(k); add(protoS, k, SCENERY, 1, w == WORLDS[0] || w == WORLDS[mapI()]); }
  const nx = WORLDS[mapI() + 1] || WORLDS[0], soon = new Set([...nx.sc, ...nx.full, ...nx.low, ...nx.high, ...nx.big]); later.sort((a, b) => soon.has(b.k) - soon.has(a.k)); // the map behind the first gate comes first
  return first;
}
function buildLater() {
  if (!KR.p && G.s != 'intro' && !(G.cin >= 0)) KR.load();
  if (G.s == 'intro' || G.cin >= 0) return setTimeout(buildLater, 500);
  if (GP.length) { const f = GP.shift(); return addScript(f).catch(() => { }).then(() => setTimeout(buildLater, 60)); } // a missing file only means the model is built on the phone
  if (later.length) { const o = later.shift()(); if (o && o.isObject3D) warm([o]); setTimeout(buildLater, G.s == 'run' ? 500 : 60); }
}
// what you duck under hangs a little higher than it was built, so a head, a fin or an ear passes below it
const RISE = { net: .40, gate: .30, bridge: .20 }, risen = new Set();
function rise(m, d) {
  m.updateMatrixWorld(true); const v = new THREE.Vector3(), I = m.matrixWorld.clone().invert(), M = new THREE.Matrix4(), N = new THREE.Matrix4();
  m.traverse(o => { if (!o.geometry) return; M.multiplyMatrices(I, o.matrixWorld); N.copy(M).invert(); for (const g of [o.geometry, LO.get(o.geometry), HI.get(o.geometry)]) { const a = g && g.attributes.position; if (!a || risen.has(a)) continue; risen.add(a); for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i).applyMatrix4(M); const k = Math.max(0, Math.min(1, (v.y - .75) / .4)); v.y += d * k * k * (3 - 2 * k); v.applyMatrix4(N); a.setXYZ(i, v.x, v.y, v.z); } a.needsUpdate = true; g.computeBoundingSphere(); } });
}
function take(key) { const R = Math.random; if (G.on) Math.random = rnd0; try { return take_(key); } finally { Math.random = R; } } // looks may differ from phone to phone, the track may not
function take_(key) { const p = pool[key] || (pool[key] = []); let m = p.pop(); if (!m) { m = copyOf(protoM, key, MODELS, key == 'container' ? 4 : 1); m.userData.key = key; if (RISE[key]) rise(m, RISE[key]); } if (key == 'shark') lod(m, false); m.visible = true; m.rotation.set(0, 0, 0); m.scale.setScalar(1); scene.add(m); return m; }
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
  for (let i = scen.length - 1; i >= 0; i--) { const s = scen[i], z = D - s.d; if (z > 95) { scene.remove(s.o); scPool[s.k].push(s.o); scen.splice(i, 1); continue; } const bt = s.k == 'superyacht' || s.k == 'sailboat' || s.k == 'galleon'; s.o.position.set(s.x, bt ? waveH(s.x, z, D, t) * .6 : -.3, z); if (bt) { s.o.rotation.z = Math.sin(t * .9 + s.d) * .035; s.o.rotation.x = Math.sin(t * .7 + s.d * 2) * .02; } const fr = z < -TQ.lod - (s.far ? -4 : 0); if (s.far !== fr) lod(s.o, s.far = fr); s.o.palms.forEach((p, n) => { p.rotation.z = Math.sin(t * 1.4 + n * 2 + s.d) * .05; p.rotation.x = Math.sin(t * 1.1 + n) * .03; }); }
}
// tell the water where the beaches and the hulls are
function stepShores(objs, D) {
  const I = seaU.uIsl.value, O = seaU.uObs.value; let n = 0; for (const s of scen) { const z = D - s.d; if (n < 6 && z > -95 && z < 14) I[n++].set(s.x, z, s.r, s.sh ? 1 : 0); } for (; n < 6; n++) I[n].set(0, 999, 1, 0);
  n = 0; for (const o of objs) { if (n > 5) break; const z = o.m.position.z; if (o.dead || o.f.bot || o.f.ramp || o.f.deco || z < -70 || z > 9 || o.key == 'surge') continue; O[n++].set(o.x, z, o.f.hw * .82, o.f.hl * .9); } for (; n < 6; n++) O[n].set(0, 999, 1, 1);
  for (const g of seaU.uRg.value) { if (g.w > 0) { g.z += seaU.dt || 0; if (g.z > 4) g.w = 0; } }
}
function resetScenery() { for (const s of scen) { scene.remove(s.o); scPool[s.k].push(s.o); } scen.length = 0; scNext = [-80, -70]; }
