// Maps: eight seas, joined by gates. Surf through a gate and you are in the next one; a map you have reached can be chosen as the start
const MAP_FIRST = 500, MAP_LEN = 600;
if (!Array.isArray(save.maps)) { save.maps = ['tropic']; const far = Math.max(0, ...save.top.map(t => t.d)); WORLDS.forEach((w, i) => { if (i && far >= MAP_FIRST + MAP_LEN * (i - 1)) save.maps.push(w.id); }); }
if (save.vip) for (const w of WORLDS) if (!save.maps.includes(w.id)) save.maps.push(w.id);
const hasMap = id => save.maps.includes(id), mapI = () => Math.max(0, WORLDS.findIndex(w => w.id == save.map && hasMap(w.id))), nextI = () => { if (worldI == DEEP) return G.back || 0; const n = (worldI + 1) % DEEP; return n % 2 ? n : DEEP; }, nextMap = () => WORLDS[nextI()]; // every second gate goes under water first
const gate = { g: null, d: -1, on: false, id: '' };
function gateModel() {
  if (gate.g) return; const g = gate.g = new THREE.Group(), R = 5.5, mk = () => new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false });
  const U = gate.u = { uT: seaU.uT, a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, c: { value: new THREE.Color() }, d: { value: new THREE.Color() }, f: { value: new THREE.Color() }, k: { value: 0 } };
  // the window: sky and sea of the map behind it, bent into a slow whirl towards the rim
  const win = new THREE.Mesh(new THREE.CircleGeometry(R, 56), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: U, vertexShader: 'varying vec2 p; void main(){ p=position.xy/5.5; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 p; uniform float uT,k; uniform vec3 a,b,c,d,f; void main(){ float r=length(p), t=atan(p.y,p.x), w=smoothstep(.35,1.,r); vec2 q=p; float s=w*w*1.9, cs=cos(s), sn=sin(s); q=mat2(cs,sn,-sn,cs)*q; float y=q.y+.38;
      vec3 col=y>0.?mix(b,a,smoothstep(0.,1.1,y)):mix(c,d,smoothstep(0.,-.6,y)); col=mix(col,f,smoothstep(.035,0.,abs(y))*.8);
      float arm=.5+.5*sin(t*3.+r*13.-uT*4.2), arm2=.5+.5*sin(t*5.-r*9.-uT*3.1); col=mix(col,f,w*(.55*arm*arm+.25*arm2*arm2)); col+=f*smoothstep(.86,1.,r)*.6; gl_FragColor=vec4(col,(.80+.2*w)*k); }` }));
  const m1 = gate.m1 = mk(), m2 = gate.m2 = mk(), rim = new THREE.Mesh(new THREE.TorusGeometry(R + .12, .17, 10, 72), m1), thin = new THREE.Mesh(new THREE.TorusGeometry(R + .55, .05, 6, 72), m2); g.add(win, rim, thin);
  const sp = gate.sp = new THREE.Group(), o = new THREE.OctahedronGeometry(.30); for (let i = 0; i < 12; i++) { const q = new THREE.Mesh(o, i % 3 ? m2 : m1), a = i / 12 * 6.283; q.position.set(Math.cos(a) * (R + .55), Math.sin(a) * (R + .55), 0); q.scale.set(.7, i % 3 ? 1 : 1.8, .7); q.rotation.z = a - 1.571; sp.add(q); } g.add(sp);
  g.visible = false; g.position.y = 2.7; scene.add(g); g.traverse(m => { m.renderOrder = 3; });
}
function gateDress(w) { if (gate.id == w.id) return; gate.id = w.id; const c = (t, h) => t.value.set(h).convertSRGBToLinear(), U = gate.u; c(U.a, w.top); c(U.b, w.hor); c(U.c, w.shal); c(U.d, w.deep); c(U.f, w.foam); gate.m1.color.set(w.sun).lerp(new THREE.Color(0xffffff), .25).convertSRGBToLinear(); gate.m2.color.set(w.id == 'storm' ? 0x9fd0ff : w.shal).convertSRGBToLinear(); }
function stepMaps(dt, run) {
  const g = gate.g; if (!g) return; const live = run && !P.dead && G.cin < 0; const chip = $('nx');
  if (!run && G.s != 'over') { g.visible = false; if (chip) chip.hidden = true; return; }
  if (live) {
    if (G.ev) G.wAt = Math.max(G.wAt, G.D + 230); // no gate in the middle of an attack
    if (G.D >= G.wAt) travel();
  }
  const z = G.D - G.wAt, near = z > -VIEW && !G.ev; g.visible = near; if (near) { const w = nextMap(); gateDress(w); g.position.set(0, 2.7 + Math.sin(G.t * 1.3) * .12, z); gate.sp.rotation.z += dt * .7; const k = Math.min(1, (z + VIEW) / 45); gate.u.k.value = k; g.scale.setScalar(.6 + .4 * (1 - Math.pow(1 - k, 3)));
    if (z > -80 && Math.random() < dt * (TI < 2 ? 14 : 34)) { const a = rnd(6.28); puff(Math.cos(a) * 5.7, 2.7 + Math.sin(a) * 5.7, z + .2, -Math.cos(a) * 2.4, -Math.sin(a) * 2.4, 2, pick([w.sun, w.foam]), rnd(.2, .42), .8, 0, 3); } }
  if (chip) { const wave = live && G.ev && G.ev.k == 'barrel' && G.ev.phase == 'run'; chip.classList.toggle('m', !!wave); if (wave) { chip.hidden = false; const s = 'x' + Math.floor(G.wm); if (gate.txt != s) chip.textContent = gate.txt = s; return; } const left = Math.ceil((G.wAt - G.D) / 5) * 5, on = live && !G.ev && left <= 200; if (chip.hidden == on) chip.hidden = !on; if (on) { const s = nextMap()[save.lang] + ' ' + left + ' m'; if (gate.txt != s) chip.textContent = gate.txt = s; } }
}
function travel() { // through the gate: everything behind the flash is already the new sea
  const w = nextMap(), first = !hasMap(w.id); up = worldI == DEEP, down = nextI() == DEEP; if (down) G.back = (worldI + 1) % DEEP; worldI = nextI(); setWorld(worldI, true); G.wxT = rnd(7, 12); stepGrade(0, true); hadVP = false; G.wAt = G.D + MAP_LEN; G.maps = (G.maps || 0) + 1;
  for (const s of scen) { scene.remove(s.o); scPool[s.k].push(s.o); } scen.length = 0; for (const a of life.splice(0)) give(a.m); lifeT = 2; scNext = [G.D - 34, G.D - 22]; addScenery(G.D);
  Snd.w = w; Snd.play('warp'); buzz([20, 30, 70]); G.score += 200; if (down) { P.y = Math.max(P.y, 2.6); P.vy = -5; P.air = true; P.duck = 0; cp.y += 3; Snd.play('bigsplash'); } if (up) { P.vy = 13; P.air = true; P.duck = 0; P.trk = 0; if (!(G.fx.rocket > 0)) cp.y = .5; splash(P.x, 0, 3.4, 1.8); ringWave(P.x, 0, 1.2); Snd.play('bigsplash'); if (!calm) wetLens(); } count('maps'); if (worldI == DEEP) count('dive'); if (!calm) { camera.fov += 20; G.shake = Math.max(G.shake || 0, .22); }
  let e = $('warp'); if (!e) { e = document.createElement('div'); e.id = 'warp'; e.setAttribute('aria-hidden', 'true'); $('sea').after(e); } const h = c => '#' + new THREE.Color(c).getHexString(); e.style.cssText = `position:fixed;inset:-12%;pointer-events:none;background:radial-gradient(circle at 50% 46%,#fff 0 12%,${h(w.sun)} 34%,${h(w.hor)} 62%,${h(w.shal)})`; if (e.animate) e.animate(calm ? [{ opacity: .6 }, { opacity: 0 }] : [{ opacity: .95, transform: 'scale(1)' }, { opacity: .6, transform: 'scale(1.15)', offset: .25 }, { opacity: 0, transform: 'scale(1.9)' }], { duration: calm ? 500 : 780, easing: 'ease-out', fill: 'forwards' }); else e.style.opacity = 0;
  for (let i = 0; i < (TI < 2 ? 20 : 44); i++) { const a = rnd(6.28), r = rnd(1.5, 5); puff(Math.cos(a) * r, 2.6 + Math.sin(a) * r * .8, rnd(-9, -2), Math.cos(a) * 3, Math.sin(a) * 3, rnd(14, 26), pick([w.sun, w.foam, 0xffffff]), rnd(.25, .5), rnd(.5, .9), 0, i % 2 ? 2 : 3); } splash(P.x, .5, 1.5, 1.4);
  if (first) { save.maps.push(w.id); store(); G.got += 50; } UI.show('map', w[save.lang], first ? 'New map unlocked · +50 coins' : down ? 'Mind the submarines' : 'Map bonus +200', 2300);
}
// nothing solid stands in front of a gate, and what comes after it belongs to the next map
const rowWorld = d => d > G.wAt && !G.ev ? nextMap() : WORLDS[worldI];
function rowGate(d) { if (G.ev || d < G.wAt - 52 || d > G.wAt + 24) return false; line(1, G.wAt - 40, 12); G.next = G.wAt + Math.max(34, G.sp * 1.7); // about 1.7 seconds to see the new map
  G.safe = 1; return true; }
// the Maps panel: the sea behind it is the map you are looking at
function mapShow(i) { if (worldI != i || G.mv !== i) { G.mv = i; worldI = i; setWorld(i, true); stepGrade(0, true); resetScenery(); scNext = [-95, -60]; Snd.w = WORLDS[i]; } }
function mapPanel(ui) {
  const i = ui.idx, w = WORLDS[i], own = hasMap(w.id), on = mapI() == i, _ = 0; mapShow(i);
  return `<div class="car"><button class="i" data-a="mnav" data-v="-1" aria-label="Previous">${IC.l}</button><div><h3>${w.en}</h3><p class="sub">${w.about}</p></div><button class="i" data-a="mnav" data-v="1" aria-label="Next">${IC.r}</button></div>`
    + `<div id="mdots" role="list">${WORLDS.map((q, k) => `<button data-a="mgo" data-v="${k}" role="listitem" aria-label="${q.en}" class="${k == i ? 'on' : ''}${hasMap(q.id) ? '' : ' lk'}" style="background:linear-gradient(#${new THREE.Color(q.top).getHexString()},#${new THREE.Color(q.hor).getHexString()} 55%,#${new THREE.Color(q.shal).getHexString()} 56%,#${new THREE.Color(q.deep).getHexString()})"></button>`).join('')}</div>`
    + (own ? `<button class="b" data-a="map" ${on ? 'disabled' : ''}>${on ? 'You start here' : 'Start here'}</button>` : `<button class="b" disabled>Locked</button>`) + `<p class="sub" style="text-align:center">${own ? i == DEEP ? 'After the dive a gate brings you back up.' : 'The next map is ' + WORLDS[(i + 1) % DEEP].en + '.' : i == DEEP ? 'Reach it through the gate of Neon City.' : `Reach it through the gate of ${WORLDS[i - 1].en}.`}</p>`;
}
