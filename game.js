// SURF RUSH - saved progress, gameplay, events, camera
const LANE = 2.2, KEY = 'surfrush1';
const POWERS = { magnet: 8, x2: 10, rocket: 5, star: 6 };
const ABIL = {
  jump: { cd: 12, d: 1.15, sq: ['Kërcim i lartë', 'Të hedh lart, mbi çdo pengesë.'], en: ['Sky hop', 'Launches you high over any obstacle.'] },
  magnet: { cd: 22, d: 6, sq: ['Tërheqje', 'Mbledh monedhat e të tri korsive.'], en: ['Pull', 'Collects coins from all three lanes.'] },
  shield: { cd: 24, d: 0, sq: ['Lëkurë peshkaqeni', 'Një mburojë që duron një goditje.'], en: ['Shark skin', 'A shield that takes one hit.'] },
  hover: { cd: 24, d: 4, sq: ['Fluturim', 'Fluturon mbi pengesa për 4 sekonda.'], en: ['Hover', 'Fly over obstacles for 4 seconds.'] },
  gold: { cd: 24, d: 8, sq: ['Prekje ari', 'Çdo monedhë vlen trefish.'], en: ['Golden touch', 'Every coin counts triple.'] },
  fire: { cd: 20, d: 3, sq: ['Frymë zjarri', 'Djeg pengesat përpara teje.'], en: ['Fire breath', 'Burns the obstacles ahead of you.'] },
  slow: { cd: 24, d: 5, sq: ['Kohë e ngadaltë', 'Oqeani ngadalësohet rreth teje.'], en: ['Slow time', 'The ocean slows down around you.'] },
  cannon: { cd: 22, d: 4, sq: ['Topat e piratit', 'Gjuan topa që shkatërrojnë pengesat përpara.'], en: ['Broadside', 'Fires cannonballs that blast what is ahead.'] },
  freeze: { cd: 24, d: 6, sq: ['Epoka e akullit', 'Ngrin pengesat. Thyeji dhe merr monedha.'], en: ['Ice age', 'Freezes obstacles. Smash them for coins.'] },
  bolt: { cd: 24, d: 6, sq: ['Stuhi rrufesh', 'Rrufeja godet vetë pengesat rreth teje.'], en: ['Thunderstorm', 'Lightning strikes the obstacles near you.'] },
  second: { cd: 40, d: 0, sq: ['Jetë e dytë', 'Kur përplasesh, ringjallesh menjëherë.'], en: ['Second life', 'Crash once and rise again at once.'] },
  phase: { cd: 25, d: 5, sq: ['Trup fantazme', 'Kalon përmes çdo gjëje për 5 sekonda.'], en: ['Ghost walk', 'Pass through everything for 5 seconds.'] },
  vortex: { cd: 30, d: 5, sq: ['Vrima e zezë', 'Thith pengesat dhe monedhat.'], en: ['Black hole', 'Swallows obstacles and pulls in coins.'] },
  divine: { cd: 26, d: 7, sq: ['Dritë hyjnore', 'I pathyeshëm dhe me magnet.'], en: ['Divine light', 'Invincible, with a magnet.'] }
};
// boosters picked in the menu: one owned is used first, otherwise coins are paid when the run starts
const BOOST = { magnet: 100, shield: 150, x2: 120, rocket: 200 }, BNAME = { magnet: ['Magnet', 'Magnet'], shield: ['Mburojë', 'Shield'], x2: ['Pikë x2', 'Score x2'], rocket: ['Raketë', 'Rocket'], star: ['I pathyeshëm', 'Invincible'] };
const RANKS = [[0, 'Fillestar', 'Rookie'], [500, 'Guximtar', 'Daredevil'], [1000, 'Gjuetar valësh', 'Wave hunter'], [2000, 'Mjeshtër', 'Master'], [3000, 'I çmendur', 'Madman'], [4500, 'Legjendë', 'Legend'], [6500, 'Zot i oqeanit', 'God of the ocean']];
const rankOf = d => RANKS.reduce((a, q, i) => d >= q[0] ? i : a, 0);
const picked = new Set(); let boosts = [];
const pickCost = () => [...picked].reduce((s, k) => s + (save.bst[k] > 0 ? 0 : BOOST[k]), 0);
function payBoosts() { boosts = []; for (const k of picked) { if (save.bst[k] > 0) save.bst[k]--; else if (save.coins >= BOOST[k]) save.coins -= BOOST[k]; else continue; boosts.push(k); } picked.clear(); store(); }
function useBoosts() { for (const k of boosts) collect(k, P); if (boosts.length > 1) UI.pop(''); boosts = []; }
const day = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
const week = () => { const d = new Date(); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
const save = { coins: 0, gems: 10, best: 0, xp: 0, rider: 'reef', board: 'reef', own: ['kai', 'reef'], bl: {}, pw: { magnet: 0, x2: 0, rocket: 0, star: 0 }, st: {}, top: [], ach: [], daily: null, weekly: null, gift: { n: 0, day: '' }, music: true, sfx: true, buzz: true, bst: { magnet: 1, shield: 1, x2: 1, rocket: 1 }, fps: 60, q: 'auto', mb: !matchMedia('(prefers-reduced-motion:reduce)').matches, lang: 'en', av: 0, tut: false };
// the saved game carries a seal: a save edited by hand is noticed, and the last good copy comes back
const SAFE = 'wr-g', sealOf = t => { let a = 0x51f15e, b = 0x2c1b3c6d; for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } a = Math.imul(a ^ a >>> 16, 2246822507) ^ Math.imul(b ^ b >>> 13, 3266489909); b = Math.imul(b ^ b >>> 16, 2246822507) ^ Math.imul(a ^ a >>> 13, 3266489909); return (a >>> 0).toString(36) + '-' + (b >>> 0).toString(36); };
const packSave = o => { const c = Object.assign({}, o); delete c.sg; const t = JSON.stringify(c); return t.slice(0, -1) + ',"sg":"' + sealOf(t) + '"}'; };
const readSave = raw => { if (!raw) return null; const i = raw.lastIndexOf(',"sg":"'), t = i > 0 && raw.endsWith('"}') ? raw.slice(0, i) + '}' : raw; try { const o = JSON.parse(t); if (!o || typeof o != 'object') return null; const had = 'sg' in o; delete o.sg; return { o, ok: t !== raw && raw.slice(i + 7, -2) == sealOf(t), bare: t === raw && !had }; } catch (e) { return null; } };
const nearSave = (a, b) => (a.coins || 0) <= (b.coins || 0) + 30000 && (a.gems || 0) <= (b.gems || 0) + 400 && (a.xp || 0) <= (b.xp || 0) + 30000 && (a.best || 0) <= Math.max(b.best || 0, 60000) * 3 && (a.own || []).length <= (b.own || []).length + 4 && !(a.vip && !b.vip);
const fairSave = o => { if (o.vip) return o; const x = Math.max(0, +o.xp || 0), c = 250000 + x * 20, g = 10000 + x; if (!(o.coins <= c)) o.coins = c; if (!(o.gems <= g)) o.gems = g; return o; };
let savedBack = false; const keepCopy = () => { try { localStorage.setItem(SAFE, packSave(save)); } catch (e) { } };
try { const raw = localStorage.getItem(KEY), A = readSave(raw), B = readSave(localStorage.getItem(SAFE)), good = B && B.ok; if (raw) { const back = good && (!A || !A.ok && !nearSave(A.o, B.o)); if (A || back) Object.assign(save, back ? B.o : A.ok ? A.o : fairSave(A.o)); savedBack = !!back && !!A; keepCopy(); } else localStorage.removeItem(SAFE); } catch (e) { }
if (!save.av) { save.av = 1; save.q = 'auto'; }
if (save.tg !== 3) { save.tg = 3; save.tbad = 0; delete save.tier; delete save.tcap; } // one slow run used to lower the picture for good; start again from the best guess
save.lang = 'en'; // the game is in English for everyone, older saves included
function store() { try { localStorage.setItem(KEY, packSave(save)); } catch (e) { } }
const L = (sq, en) => save.lang == 'sq' ? sq : en;

// missions: k = counter, sq/en with # for the number
const MIS = [
  ['coins', [150, 300, 500], 'Mblidh # monedha', 'Collect # coins'], ['dist', [1200, 2500, 4000], 'Surfo # metra', 'Surf # metres'], ['jump', [20, 40, 60], 'Kërce # herë', 'Jump # times'],
  ['duck', [10, 20, 30], 'Përkulu # herë', 'Duck # times'], ['power', [4, 8, 12], 'Merr # fuqi', 'Grab # power-ups'], ['event', [1, 2, 3], 'Mbijeto # ngjarje', 'Survive # events'], ['abil', [3, 6, 10], 'Përdor aftësinë # herë', 'Use your ability # times'], ['smash', [5, 10, 20], 'Thyej # pengesa', 'Smash # obstacles'],
  ['trick', [5, 12, 20], 'Bëj # truke', 'Land # tricks'], ['maps', [2, 4, 6], 'Kalo # porta', 'Surf through # gates'], ['dive', [1, 2, 3], 'Zhytu # herë', 'Dive under water # times'], ['wave', [1, 1, 2], 'Surfo # vala gjigante', 'Ride out # giant waves']
];
const ACH = [['dist', 10000, 'Lundërtar', 'Voyager'], ['dist', 100000, 'Rreth botës', 'Around the world'], ['coins', 2000, 'Gjuetar ari', 'Gold hunter'], ['coins', 20000, 'Thesari i detit', 'Sea treasure'], ['jump', 500, 'Mbi valë', 'Above the waves'], ['event', 10, 'I pamposhtur', 'Unbeaten'], ['smash', 100, 'Thyerës', 'Wrecker'], ['runs', 50, 'Pa pushim', 'Non-stop']];
function mkMissions() {
  const seed = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return () => (h = (h * 1103515245 + 12345) >>> 0) / 4294967296; };
  const mk = (id, mul, rew) => { const r = seed(id), a = MIS.map((m, i) => i).sort(() => r() - .5).slice(0, 3); return { id, l: a.map(i => { const v = r() * 3 | 0; return { i, n: MIS[i][1][v] * (mul > 1 && MIS[i][1][2] < 4 ? 4 : mul), p: 0, c: rew[0] * (v + 1), g: rew[1], done: false }; }) }; };
  if (!save.daily || save.daily.id != day()) save.daily = mk(day(), 1, [80, 0]);
  if (!save.weekly || save.weekly.id != week()) save.weekly = mk(week(), 8, [400, 8]);
}
mkMissions();
function count(k, n = 1) {
  save.st[k] = (save.st[k] || 0) + n;
  for (const g of [save.daily, save.weekly]) for (const m of g.l) if (MIS[m.i][0] == k && m.p < m.n) { m.p = Math.min(m.n, m.p + n); if (m.p >= m.n) UI.toast(L('Misioni u krye', 'Mission complete'), misText(m)); }
}
const misText = m => MIS[m.i][save.lang == 'sq' ? 2 : 3].replace('#', m.n.toLocaleString('en-US'));
const level = () => 1 + Math.floor(Math.sqrt(save.xp / 120));
function buzz(p) { if (save.buzz && navigator.vibrate) try { navigator.vibrate(p); } catch (e) { } }

// ---------- hero ----------
const hero = new THREE.Group(), boardPivot = new THREE.Group(); scene.add(hero); hero.add(boardPivot);
let rider, boardM, riderD, boardD, wantRider, riderBare;
function dress(rid, bid) {
  wantRider = rid;
  const bare = false; if (!riderD || riderD.id != rid || riderBare !== bare) {
    if (RIDER_DATA[rid]) { riderD = RIDERS.find(r => r.id == rid); if (rider) hero.remove(rider.g); riderBare = bare; const ck = rid + (bare ? '_b' : ''); rider = riderCache[ck] || (riderCache[ck] = detailedRider(riderD, bare)); hero.add(rider.g); const old = Object.keys(riderCache); if (old.length > 6) { const k = old.find(q => q != ck); riderCache[k].g.traverse(o => { if (o.geometry) o.geometry.dispose(); }); delete riderCache[k]; } }
    else loadRider(rid).then(() => { if (wantRider == rid) dress(rid, boardD.id); }, () => UI.toast(L('Surferi nuk u ngarkua', 'The surfer did not load'), L('Kontrollo internetin', 'Check your connection')));
  }
  if (!boardD || boardD.id != bid) { boardD = BOARDS.find(b => b.id == bid); if (boardM) boardPivot.remove(boardM); boardM = boardModel(boardD); boardPivot.add(boardM); trailCol(); }
}
// wake ribbon
const TR = 30, trG = new THREE.BufferGeometry(), trP = new Float32Array(TR * 2 * 3), trC = new Float32Array(TR * 2 * 3), trI = [];
for (let i = 0; i < TR - 1; i++) trI.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
trG.setAttribute('position', new THREE.BufferAttribute(trP, 3)); trG.setAttribute('color', new THREE.BufferAttribute(trC, 3)); trG.setIndex(trI);
trG.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(TR * 4).map((_, i) => i % 2 ? (i >> 2) / (TR - 1) : (i >> 1) % 2), 2));
const trU = { uGl: { value: 0 }, uAge: seaU.uT, uD: seaU.uD, uFoam: seaU.uFoam }; // the wake: churned foam in the middle, two bright lines peeling off the rails, a tint and glow that grows with rarity
const trail = new THREE.Mesh(trG, new THREE.ShaderMaterial({ uniforms: trU, transparent: true, side: THREE.DoubleSide, depthWrite: false,
  vertexShader: 'attribute vec3 color; varying vec2 vU; varying vec3 vC,vW; void main(){ vU=uv; vC=color; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vec4 m=viewMatrix*w; m.y-=m.z*m.z*.0005; gl_Position=projectionMatrix*m; }',
  fragmentShader: `varying vec2 vU; varying vec3 vC,vW; uniform float uGl,uAge,uD; uniform vec3 uFoam; float h(vec2 p){ p=mod(p,289.); vec3 a=fract(vec3(p.xyx)*.1031); a+=dot(a,a.yzx+33.33); return fract((a.x+a.y)*a.z); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
  void main(){ vec2 p=vec2(vW.x*2.4,(vW.z-uD)*1.1); float c=abs(vU.x-.5)*2., t=vU.y, f=n(p*1.6)*.55+n(p*4.2+uAge)*.45;
    float core=smoothstep(.75,.0,c)*smoothstep(.22+.4*t,.62+.3*t,f)*(1.-t*.75), rail=smoothstep(.17,.0,abs(c-.86+.05*(f-.5)))*smoothstep(.25,.55,f+.18)*(1.-t), glow=smoothstep(.9,.0,c)*(1.-t)*(1.-t)*uGl;
    vec3 col=mix(uFoam,vC,clamp(.10+uGl*.45,0.,.6)); float a=clamp(core*.9+rail,0.,1.); col=mix(vC*1.15,col,clamp(a*1.4,0.,1.)); gl_FragColor=vec4(col,clamp(a*.92+glow*.55,0.,.95)*smoothstep(0.,.05,t)); }` })); trail.frustumCulled = false; scene.add(trail);
const trX = new Array(400).fill(0); // lateral history per 0.25 m
let trD = 0;
function trailCol() { const q = BPT[G.pv && G.pv.k == 'trail' ? G.pv.id : save.eq.trail] || TRAILS[trailId()], a = new THREE.Color(q ? q[1] : hueHex(boardD.tr, czOf(boardD.id).h)); for (let i = 0; i < TR * 2; i++) { trC[i * 3] = a.r; trC[i * 3 + 1] = a.g; trC[i * 3 + 2] = a.b; } trU.uGl.value = q ? .8 : Math.max(0, (boardD.r - 1) / 6); trG.attributes.color.needsUpdate = true; }
const shieldM = new THREE.Mesh(IB.sph(1.25, 32, 22), itemMat({ color: lin(0x7fd8ff), transparent: true, depthWrite: false }, true)); shieldM.position.y = 1; hero.add(shieldM);
const flame = new Build().glow(cone(.24, 1.5, 10), 0xffa51f, [0, 0, 2], [1.571, 0, 0]).glow(cone(.13, 1, 8), 0xfff3a0, [0, 0, 1.85], [1.571, 0, 0]).done(); hero.add(flame);
const blob = new THREE.Mesh(new THREE.CircleGeometry(.8, 20), new THREE.MeshBasicMaterial({ color: lin(0x04304f), transparent: true, opacity: .35, depthWrite: false })); blob.rotation.x = -Math.PI / 2; scene.add(blob);

// coins
const coinMesh = new THREE.InstancedMesh(ITEMS.coin().geo(), ITEMM, 190), coinGeo = [ITEMS.coin(true).geo(), coinMesh.geometry]; coinMesh.frustumCulled = false; coinMesh.castShadow = true; coinMesh.count = 0; scene.add(coinMesh);
const mtx = new THREE.Matrix4(), qt = new THREE.Quaternion(), eu = new THREE.Euler(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(1, 1, 1);

// strike markers
const marks = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 34, 1, 12), new THREE.MeshBasicMaterial({ color: lin(0xff2b3d), transparent: true, opacity: .5, depthWrite: false, depthTest: false })); m.rotation.x = -Math.PI / 2; m.visible = false; m.renderOrder = 1; scene.add(m); return m; });

noRef.push(trail, blob, shieldM, ...marks);
const DEF = {
  yacht: { hw: .95, hl: 4.3, top: 9 }, speedboat: { hw: .85, hl: 2.5, top: 9, mv: .35 }, rock: { hw: .9, hl: 1, top: 9 }, iceberg: { hw: .9, hl: 1, top: 9 }, lavarock: { hw: .9, hl: 1, top: 9 }, pylon: { hw: .8, hl: .8, top: 9 }, column: { hw: .85, hl: .9, top: 9 }, 
  cargo: { hw: 1.95, hl: 11.5, top: 12, w: 2 }, pirate: { hw: 1.85, hl: 6.3, top: 12, w: 2 },
  barrel: { hw: .75, hl: .6, top: .85 }, jetski: { hw: .45, hl: 1, top: 1.1, mv: .4 }, shark: { hw: .5, hl: 1.2, top: 1, mv: .3 }, wave: { hw: 5, hl: .6, top: 1.05, w: 3 },
  bridge: { hw: 5, hl: .8, top: 3.2, bot: 1.45, w: 3 }, net: { hw: 5, hl: .15, top: 3.1, bot: 1.3, w: 3 }, gate: { hw: 5, hl: .12, top: 3, bot: 1.35, w: 3 },
  cave: { hw: 6, hl: 23, top: 0, deco: 1, w: 3 },
  container: { hw: .98, hl: 3.8, plat: 1.5, top: 1.5 }, ramp: { hw: 1, hl: 2.4, ramp: 1 }
};
const G = { cin: -1, s: 'menu', D: 0, t: 0, sp: 9, objs: [], coins: [], picks: [], fx: {}, view: 'home' };
const P = { lane: 1, x: 0, y: 0, vy: 0, air: false, duck: 0, roll: 0, spin: 0, squash: 0, wantDuck: false };

let crMesh = { count: 0, instanceMatrix: {}, setMatrixAt() { } }, crateGot = () => { }, crateHud = () => "", crateEnd = () => "", crateRace = () => ""; // filled in by crate.js
function clearAll() { for (const o of G.objs) give(o.m); for (const p of G.picks) give(p.m); G.objs = []; G.coins = []; G.picks = []; }
function toMenu() { if (G.cin >= 0) { G.cin = -1; UI.cin(false); } if (G.ev) endEvent(true); clearAll(); G.s = 'menu'; G.sp = 9; G.D = 0; resetScenery(); Object.assign(P, { lane: 1, x: 0, y: 0, vy: 0, air: false, duck: 0, dead: 0 }); G.fx = {}; G.mv = -1; setWorld(mapI(), true); Snd.w = WORLDS[worldI]; Snd.hot = 0; dress(save.rider, save.board); }
// the opening scene: a megalodon hunts the surfer, breaks the surface and just misses. Tap to skip.
const CIN = 4.7;
function startCin() { Object.assign(G, { cin: 0, D: -100, sp: 17, next: 1e9 }); resetScenery(); scNext = [-185, -172]; Snd.playing = false; Snd.play('horn'); cp.set(3.2, 1.1, -6.2); cl.set(0, 1.4, 3); UI.cin(true); }
function endCin(skip) {
  if (!(G.cin >= 0)) return; G.cin = -1; UI.cin(false); if (skip) { P.y = 0; P.vy = 0; P.air = false; P.spin = 0; }
  const d = G.D; G.next = d + 150; if (!save.tut) line(1, d + 30, 6); G.sp = Math.max(G.sp, 25); useBoosts(); Snd.playing = true; UI.hud(true); if (!skip) UI.pop(L('Ik!', 'Go!')); hadVP = false;
}
let stepCin = () => { }; // in mega.js
function startRun(at = 0, scene) {
  if (wantTier() != TI) { G.s = 'menu'; resize(); } paceStart();
  G.cvAt = 420 + rnd(160); G.cvE = 0; G.near = 0; P.trk = 0; P.sp1 = false; P.spin = 0; hadVP = false; if (G.cin >= 0) { G.cin = -1; UI.cin(false); }
  if (G.ev) endEvent(true); clearAll(); resetScenery(); dress(save.rider, save.board);
  Object.assign(G, { s: 'run', D: 0, sp: 15, score: 0, got: 0, gemsGot: 0, dd: 0, next: save.tut ? 55 : 150, safe: 1, fx: {}, shield: false, second: false, abil: .5, stum: 0, grace: 0, wAt: MAP_FIRST, maps: 0, back: 0, wm: 1, wxT: 11, trk: 0, evn: 0, pc: 0, rk: null, evAt: 560 + rnd(200), rev: 0, rank: 0, slow: 1, run: { jump: 0 }, intro: 1.1, tut: save.tut ? -1 : 0, cnt: 0, lastEv: '' });
  Object.assign(P, { lane: 1, x: 0, y: 0, vy: 0, air: false, duck: 0, dead: 0, wantDuck: false }); if (petOn('nori')) G.shield = true; if (petOn('sol')) G.second = true; pet.fire = 9;
  setWorld(at, true); stepGrade(0, true); Snd.w = WORLDS[at]; Snd.playing = true; Snd.hot = 0; count('runs'); UI.hud(true); if (!scene || calm) UI.world(WORLDS[at]);
  G.cb = G.cf = 0; if (scene && !calm) startCin(); else { G.cin = -1; useBoosts(); if (!save.tut) line(1, 30, 6); }
}

// ---------- spawning ----------
const COLR = 1.571; // the broken half lies behind the column, not in the next lane
function obj(key, lane, d, x) { const m = take(key), f = DEF[key]; const o = { key, m, f, d, x: x !== undefined ? x : (lane - 1) * LANE, mv: key == 'shark' ? Math.min(.3, 6.3 / Math.max(21, G.sp)) : f.mv || 0, r: rnd(6.28) }; if (['rock', 'iceberg', 'lavarock', 'barrel'].includes(key)) m.rotation.y = o.r; if (key == 'column') m.rotation.y = COLR + Math.sin(o.r) * .22; G.objs.push(o); return o; }
function line(l, d, n, y = .8, gap = 1.9) { for (let i = 0; i < n; i++) G.coins.push({ x: (l - 1) * LANE, y, d: d + i * gap }); }
function arc(l, d, vy, y0 = 0) { const T = 2 * vy / 30, n = 7; for (let i = 0; i < n; i++) { const t = (i + .5) / n * T; G.coins.push({ x: (l - 1) * LANE, y: .9 + y0 + vy * t - 15 * t * t, d: d + (t - T / 2) * G.sp }); } }
function power(l, d, y = 1) { const k = Math.random() < .05 ? 'chest' : pick(['magnet', 'x2', 'rocket', 'shield', 'star', 'boxy', 'boxy', 'gem', 'gem']); pickup(k, l, d, y); }
function pickup(k, l, d, y = 1) { G.picks.push({ k, m: take(k), x: (l - 1) * LANE, y, d }); }
function row() {
  if (rowGate(G.next)) return;
  const W = rowWorld(G.next), dp = W.id == 'deep', h = Math.min(1, G.next / 3000), d = G.next, gap = () => G.sp * (1.3 - .46 * h) + 6 - 3 * h, r = Math.random() * (1 - .1 * h) + .1 * h;
  const o3 = [0, 1, 2], fr = G.safe = Math.max(0, Math.min(2, G.safe + pick([-1, 0, 1]))), rest = o3.filter(l => l != fr);
  const full = () => pick(W.full), low = () => d < 350 ? (dp ? 'mine' : 'barrel') : pick(W.low.filter(k => k != 'wave')); let len = 4;
  const evk = G.ev && G.ev.phase == 'run' ? G.ev.k : '';
  if (!evk && G.cin < 0 && d > (G.cvAt ?? 420) && (d + 95 < G.wAt || d > G.wAt + 220)) { obj('cave', 1, d + 30, 0); G.cvE = d + 58; G.cvAt = d + 700 + rnd(500); }
  if (evk == 'barrel') { line(fr, d - 6, 9); if (r < .75) obj(low(), pick(rest), d + 2); if (r < .2 + h * .4) { obj('barrel', fr, d + G.sp * .55); arc(fr, d + G.sp * .55, 11.4); G.next += G.sp * .5; } G.next += gap(); return; }
  if (evk == 'tsunami') { if (r < .4) { obj('wramp', fr, d); arc(fr, d + 3.1 + 14 / 30 * G.sp, 14, 1.6); line(rest[0], d, 6); G.next += gap() + G.sp * .7; } else { line(rest[0], d - 4, 8); obj(low(), fr, d); arc(fr, d, 11.4); if (r > .7) obj(low(), rest[1], d + 1); G.next += gap(); } return; }
  // jump, then duck straight after (or the other way round)
  if (h > .3 && Math.random() < .10 + .12 * h) { const g2 = G.sp * (1.08 - .1 * h) + 3, w = Math.random() < .5; if (w) { if (dp) for (let l = 0; l < 3; l++) obj('coral', l, d); else obj('surge', 1, d, 0); arc(fr, d, 11.4); obj(pick(W.high), 1, d + g2, 0); } else { obj(pick(W.high), 1, d, 0); for (let l = 0; l < 3; l++) obj(low(), l, d + g2 + 1); arc(fr, d + g2 + 1, 11.4); } G.cnt++; G.next += g2 + 5 + gap(); return; }
  if (r < .22) { obj(full(), pick(rest), d); line(fr, d - 6, 7); if (Math.random() < .5) obj(low(), pick(rest), d + 9), len = 12; }
  else if (r < .42 && h > .03) { for (const l of rest) obj(full(), l, d + (l == rest[1] ? 1.5 : 0)); line(fr, d - 6, 8); }
  else if (r < .54) { for (const l of rest) obj(Math.random() < .5 + h * .45 ? full() : low(), l, d); obj(low(), fr, d); arc(fr, d, 11.4); }
  else if (r < .66) { obj(pick(W.high), 1, d, 0); line(fr, d - 3, 5, .55); }
  else if (r < .73) { if (dp) { for (let l = 0; l < 3; l++) obj('coral', l, d); arc(fr, d, 11.4); } else if (Math.random() < .3) { obj('surge', 1, d, 0); arc(fr, d, 11.4); } else { obj('wave', 1, d, 0); arc(fr, d + 4.2 + 14 / 30 * G.sp, 14, 1.6); len = G.sp * .75 + 4; } }
  else if (r < .84) { // container train with ramp
    const l = pick(rest), n = 1 + (Math.random() * (1 + h * 2) | 0); obj('ramp', l, d); for (let i = 0; i < n; i++) obj('container', l, d + 9.5 + i * 8.6); line(l, d + 7, n * 4, 2.4, 2.1); const o = rest.find(x => x != l); obj(full(), o, d + 12); if (h > .3) obj(low(), fr, d + 14); len = 12 + n * 8.6;
  } else if (r < .93 && h > .02 && !(d < (G.cvE || 0))) { const s = fr == 0 ? 1 : fr == 2 ? -1 : 0, k = pick(W.big); if (s) { obj(k, 1, d + DEF[k].hl, s * LANE / 2); line(fr, d - 2, k == 'cargo' ? 12 : 8); len = DEF[k].hl * 2 + 2; } else { obj(full(), 0, d); obj(full(), 2, d); line(1, d - 6, 8); } }
  else { obj(dp ? 'ramp' : 'wramp', fr, d); arc(fr, d + (dp ? 2.4 : 3.1) + 14 / 30 * G.sp, 14, 1.6); for (const l of rest) obj(full(), l, d + 3); len = G.sp * .9; }
  if (++G.cnt % 6 == 0) power(fr, d + len + G.sp * .45, 1);
  G.next += len + gap();
}

// ---------- controls ----------
function move(k) {
  if (G.s != 'run' || P.dead || G.on && (G.on.ph == 'count' || G.on.fin)) return; if (G.cin >= 0) return endCin(true);
  if (k == 'left' || k == 'right') { const l = P.lane + (k == 'left' ? -1 : 1); if (l < 0 || l > 2) return; P.from = P.lane; P.lane = l; Snd.play('move'); if (G.tut == 0) G.tut = 1; }
  if (k == 'up' && P.air && G.tut !== 1) return trick(); if (k == 'up' && !P.air && !(G.fx.rocket || G.fx.hover)) { P.trk = 0; P.vy = 11.4; P.air = true; P.duck = 0; P.squash = -.25; count('jump'); Snd.play('jump'); burst(P.x, .3, .8, 9, cur.foam.getHex(), 4, .28); if (G.tut == 1) G.tut = 2; }
  if (k == 'down') { if (P.air) { P.vy = Math.min(P.vy, -19); P.wantDuck = true; } else P.duck = .85; count('duck'); Snd.play('duck'); if (G.tut == 2) G.tut = 3; }
  if (k == 'tap') ability();
}
function ability() {
  if (G.s != 'run' || P.dead || G.abil < 1 || G.on && (G.on.ph == 'count' || G.on.fin)) return; const a = boardD.a, A = ABIL[a]; G.abil = 0; G.fx[a] = A.d; count('abil'); Snd.play('power'); buzz(30); burst(P.x, 1, 0, 24, [boardD.tr, 0xffffff], 7, .32, .8, 4); if (G.tut == 3) G.tut = 4;
  if (a == 'jump') { P.vy = 17; P.air = true; P.trk = 0; trick(); splash(P.x, .3, 1.8); } if (a == 'shield') G.shield = true; if (a == 'second') G.second = true; if (a == 'cannon' || a == 'bolt') G.shotT = 0; if (a == 'freeze') Snd.play('gem');
  if (a == 'fire') for (const o of G.objs) if (!o.f.ramp) o.burn = 1;
  UI.pop(A[save.lang][0]);
}
{
  let sx, sy, id = null, moved = false, tap = 0;
  const el = canvas;
  el.addEventListener('pointerdown', e => { Snd.init(); fallSkip(); if (G.cin > .4 && G.s == 'run') return endCin(true); if (id !== null) return; id = e.pointerId; sx = e.clientX; sy = e.clientY; moved = false; });
  // one swipe is one move, however long it is. Only a clear turn of the finger (back, or up after a side step) counts as a new one
  addEventListener('pointermove', e => {
    if (e.pointerId !== id) return; const dx = e.clientX - sx, dy = e.clientY - sy, a = Math.abs(dx), b = Math.abs(dy);
    if (moved && (moved == 'left' ? -dx > b * .7 : moved == 'right' ? dx > b * .7 : moved == 'up' ? -dy > a * .7 : dy > a * .7)) { sx = e.clientX; sy = e.clientY; return; } // still the same swipe
    if (Math.max(a, b) < (moved ? 44 : 26)) return; const k = a > b ? dx < 0 ? 'left' : 'right' : dy < 0 ? 'up' : 'down'; if (k === moved) return; move(k); moved = k; sx = e.clientX; sy = e.clientY;
  });
  const up = e => { if (e.pointerId !== id) return; id = null; if (!moved && e.type == 'pointerup') { const n = performance.now(); if (n - tap < 320) { move('tap'); tap = 0; } else tap = n; } };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  el.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
  addEventListener('keydown', e => { const k = { ArrowLeft: 'left', a: 'left', ArrowRight: 'right', d: 'right', ArrowUp: 'up', w: 'up', ArrowDown: 'down', s: 'down', ' ': 'tap' }[e.key]; if (G.s == 'run' && k) { e.preventDefault(); if (!e.repeat) move(k); } if ((e.key == 'p' || e.key == 'Escape') && (G.s == 'run' || G.s == 'pause')) UI.pause(); });
  setInterval(() => { if (!document.hidden && (G.s == 'menu' || G.s == 'over')) texCheck(); }, 4000); document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(texCheck, 400); if (document.hidden) { if (G.s == 'run' && !P.dead) UI.pause(true); if (Snd.c) Snd.c.suspend(); } else if (Snd.c) Snd.c.resume(); });
}

// ---------- events ----------
const EVENTS = {
  tsunami: { sq: ['Tsunami!', 'Ik nga vala gjigante'], en: ['Tsunami!', 'Outrun the giant wave'] },
  meg: { sq: ['Megalodoni!', 'Largohu nga korsitë e kuqe'], en: ['Megalodon!', 'Get off the red lanes'] },
  kraken: { sq: ['Krakeni!', 'Shmang tentakulat'], en: ['Kraken!', 'Dodge the tentacles'] },
  pirates: { sq: ['Sulm piratësh!', 'Largohu nga korsitë e kuqe'], en: ['Pirate Armada!', 'Sink the fleet of Captain Dreadfang'] }
};
// open water before and after an event: about three seconds at any speed
const breather = s => G.D + Math.max(140, G.sp * s);
function startEvent(k) { G.ev = { k, phase: 'wait', t: 0, at: G.next + 4, act: [], st: [], n: 1.8 }; }
function actor(key, o) { const m = take(key); G.ev.act.push(Object.assign({ m }, o)); return m; }
function stepEvent(dt) {
  const e = G.ev; e.t += dt;
  if (e.phase == 'wait') {
    if (G.D < e.at - 12) return;
    e.phase = 'cine'; e.t = 0; Snd.play('horn'); Snd.hot = 1; buzz([60, 60, 120]); G.shake = .5; UI.banner(EVENTS[e.k][save.lang]);
    if (e.k == 'tsunami') { actor('tsunami', { back: 1 }).rotation.y = 0; for (const s of [-1, 1]) actor('tsunami', { side: s }); }
  }
  const c = e.phase == 'cine', k = c ? Math.min(1, e.t / 1.6) : e.phase == 'out' ? Math.max(0, 1 - e.t / 1.4) : 1, ez = 1 - Math.pow(1 - k, 3), t = G.t;
  for (const a of e.act) {
    const m = a.m;
    if (a.back) { m.rotation.y = Math.PI * 0; m.position.set(0, -24 + 23 * ez, 48 - 14 * ez); }
    if (a.side) { m.rotation.y = a.side * -Math.PI / 2; m.scale.set(1.2, .42, .42); m.position.set(a.side * 13, -11 + 10 * ez + Math.sin(t * 2) * .3, -30); m.visible = !c || e.t > 1.7; }
    if (a.ship) { m.rotation.set(0, 0, Math.sin(t * 1.4 + a.ship) * .05); m.position.set(a.ship * 9.5, waveH(9, -14, G.D, t), -13 - 70 * (1 - ez)); }
  }
  if (c && Math.random() < dt * 60) { const z = e.k == 'pirates' ? -rnd(8, 30) : rnd(9, 14); burst(rnd(-7, 7), 0, z, 3, [0xffffff, cur.shal.getHex()], 11, .8, 1); }
  if (c && e.t > 2.5) { e.phase = 'run'; e.t = 0; G.next = breather(2.6); G.safe = P.lane; if (e.k == 'tsunami') line(P.lane, G.D + 30, 8); }
  if (e.phase == 'run') {
    if (e.k == 'meg' || e.k == 'pirates') {
      e.n -= dt; if (G.coins.length < 25) { line(pick([0, 1, 2]), G.D + 70, 9); }
      if (e.n <= 0 && e.t < 11.5) { e.n = e.k == 'meg' ? 1.75 : Math.max(.85, 1.7 - G.D / 5000); const l = Math.random() < .65 ? P.lane : pick([0, 1, 2]), ls = [l]; if (G.D > 900 && Math.random() < (e.k == 'meg' ? .35 : Math.min(.8, .3 + G.D / 6000))) ls.push((l + 1 + (Math.random() * 2 | 0)) % 3); Snd.play('warn'); ls.forEach(x => e.st.push({ l: x, t: 0 })); }
    }
    if (e.t > 13 && !e.st.length) { e.phase = 'out'; e.t = 0; const c = 100 + Math.round(G.D / 100) * 5; G.got += c; G.gemsGot += 3; G.score += 1000; count('event'); if (e.k == 'barrel') { count('wave'); const q = Math.round(400 * G.wm); G.score += q; } G.evn++; if (petOn('mango')) G.gemsGot += 3; count('coins', c); Snd.play('win'); buzz(80); UI.banner([L('Mbijetove!', 'You survived!'), '+' + c + ' ' + L('monedha', 'coins') + ', +3 ' + L('gurë', 'gems')], 'good'); burst(P.x, 2, -2, 50, [0xffd23f, 0xff5a4e, 0x2fd8ff, 0xffffff], 9, .4, 1.4, 8); Snd.hot = 0; }
  }
  // strikes
  marks.forEach((m, i) => { const s = e.st[i]; m.visible = !!s && s.t < (e.k == 'meg' ? 1.25 : 1.05); if (m.visible) { m.position.set((s.l - 1) * LANE, .5, -13); m.material.opacity = .28 + .28 * Math.sin(s.t * 22); } });
  for (let i = e.st.length - 1; i >= 0; i--) {
    const s = e.st[i]; s.t += dt; const x = (s.l - 1) * LANE, q = e.k == 'meg' ? (s.t - .9) / .95 : (s.t - .75) / .75;
    if (q > 0 && !s.m) { if (e.k == 'meg') splash(x, 6, 2.6, 1.3); s.m = take(e.k == 'meg' ? 'shark' : 'ball'); if (e.k == 'meg') Snd.play('land'); }
    if (s.m) {
      if (e.k == 'meg') { s.m.scale.setScalar(1.75); s.m.position.set(x, -1.6 + Math.sin(Math.min(1, q) * Math.PI) * 3.1, 13 - q * 34); s.m.rotation.set((q - .4) * 1.7, Math.PI + Math.sin(s.t * 21) * .08, Math.sin(s.t * 17) * .16); }
      else { const u = Math.min(1, q / .45), sx = s.l == 1 ? (i % 2 ? 9 : -9) : s.l == 0 ? -9 : 9; s.m.position.set(sx + (x - sx) * u, 2 + Math.sin(u * Math.PI) * 5 - u * 1.8, -13 * (1 - u) - .4); }
    }
    const hitQ = e.k == 'meg' ? .38 : .45;
    if (!s.hit && q > hitQ) { s.hit = 1; burst(x, .2, -.5, 22, e.k == 'meg' ? [0xffffff, cur.shal.getHex()] : [0xffffff, 0xff8a1f, 0xffe14d], 9, .5, .9); Snd.play(e.k == 'meg' ? 'land' : 'boom'); G.shake = Math.max(G.shake || 0, .25); if (Math.abs(P.x - x) < 1.05 && P.y < 2.1) hurt(null); }
    if (q > 1 || (e.k == 'pirates' && s.hit)) { if (e.k == 'meg') { splash(x, -18, 3.2, 1.6); ringWave(x, -18, .9); } else splash(x, -.5, 1.6); if (s.m) give(s.m); e.st.splice(i, 1); }
  }
  if (e.phase == 'out' && e.t > 1.4) { endEvent(); G.next = Math.max(G.next, breather(3)); G.safe = P.lane; line(P.lane, G.D + 40, 10); }
}
function endEvent(quiet) { const e = G.ev; for (const a of e.act) give(a.m); for (const s of e.st) if (s.m) give(s.m); marks.forEach(m => m.visible = false); G.ev = null; Snd.hot = 0; G.lastEv = e.k; G.evAt = G.D + Math.max(380, 750 - G.D * .09) + rnd(300); }

// ---------- damage ----------
const safeNow = () => G.fx.star > 0 || G.fx.rocket > 0 || G.fx.hover > 0 || G.fx.divine > 0 || G.fx.jump > 0 || G.fx.phase > 0;
function smash(o) { o.dead = 1; o.t = 0; o.vx = (o.x - P.x || rnd(-1, 1)) * 3 + rnd(-3, 3); burst(o.x, 1.2, -1, 20, [0xffffff, 0xffc14d, 0xff7a3d], 8, .4, .8); Snd.play('smash'); G.shake = Math.max(G.shake || 0, .2); count('smash'); G.score += 50; }
function hurt(o) {
  if (P.dead || G.s != 'run') return;
  if (G.fx.star > 0 || G.fx.divine > 0) { if (o) smash(o); return; }
  if (o && o.ice) { smash(o); G.got += 3; count('coins', 3); return; }
  if (G.grace > 0 || G.fx.jump > 0 || G.fx.phase > 0 || G.fx.rocket > 0 || G.fx.hover > 0) return;
  if (G.shield) { G.shield = false; G.grace = 1.4; G.near = 4.5; if (o) smash(o); burst(P.x, 1, 0, 26, [0x7fd8ff, 0xffffff], 7, .35); buzz(60); return; }
  if (G.second) { G.second = false; G.grace = 2.6; for (const q of G.objs) if (!q.dead && q.d < G.D + 48 && !q.f.ramp) smash(q); burst(P.x, 1, 0, 50, [0x7dff9b, 0xf3ead2, 0xffffff], 10, .45, 1.2, 5); Snd.play('win'); Snd.play('boom'); buzz([60, 40, 60]); G.shake = .5; UI.pop(L('Jetë e dytë!', 'Second life!')); return; }
  if (G.on && raceHit(o)) return;
  P.dead = .001; fallStart();
}
function stumble() { if (G.ev && G.ev.k == 'barrel') G.ev.t = Math.min(G.ev.t, G.ev.t), G.ev.bonus = (G.ev.bonus || 0) - .6; P.lane = P.from; if (G.stum > 0) return hurt(null); G.stum = 5; G.shake = .35; Snd.play('smash'); buzz(50); UI.pop(L('Kujdes!', 'Careful!')); burst(P.x, 1, 0, 10, 0xffffff, 5); }
function revive() { G.dd = 0; P.x = (P.lane - 1) * LANE; for (const o of G.objs) o.m.visible = true; save.gems -= reviveCost(); G.rev++; store(); P.dead = 0; P.y = 0; P.vy = 0; P.air = false; P.duck = 0; G.s = 'run'; G.grace = 3; G.shield = true; for (const o of G.objs) if (o.d < G.D + Math.max(70, G.sp * 2)) o.dead = 1, o.t = 9; if (G.ev) { for (const s of G.ev.st) if (s.m) give(s.m); G.ev.st = []; } Snd.playing = true; Snd.play('power'); UI.hud(true); }
const reviveCost = () => 5 * Math.pow(2, G.rev);
function finish() {
  G.D = Math.max(G.D, G.dd || 0); G.dd = 0;
  const lv = level(); G.score = Math.round(G.score); save.coins += G.got; save.gems += G.gemsGot; save.xp += Math.round(Math.max(0, G.D) / 10 + G.got / 2); G.newBest = G.score > save.best; if (G.newBest) save.best = G.score;
  save.top.push({ s: G.score, d: Math.max(0, Math.round(G.D)), r: save.rider, t: day() }); save.top.sort((a, b) => b.s - a.s); save.top.length = Math.min(10, save.top.length);
  rankRun(); G.lvUp = level() > lv ? level() : 0; if (G.lvUp) { save.coins += G.lvUp * 50; save.gems += 2; } save.tut = true; store();
}
function collect(k, p) {
  if (G.on && (k == 'chest' || k == 'gem' || k == 'boxy')) { G.abil = 1; Snd.play('power'); buzz(25); burst(p.x, 1.2, 0, 18, [0xffd23f, 0xffffff], 6, .3); UI.pop('Turbo ready'); return; }
  if (k == 'gem') { G.gemsGot++; Snd.play('gem'); burst(p.x, 1.3, 0, 12, [0x2fd8ff, 0xffffff], 5, .28); return; }
  if (k == 'chest') { save.ch.w++; Snd.play('win'); buzz([30, 30, 60]); burst(p.x, 1.2, 0, 34, [0xffd23f, 0xffffff, 0xff8a1f], 8, .34, 1); UI.pop('+1 Wooden chest'); return; }
  Snd.play('power'); buzz(25); count('power'); burst(P.x, 1.2, 0, 16, [0xffffff, 0xffe14d], 6, .3);
  if (k == 'shield') { G.shield = true; UI.pop(L('Mburojë', 'Shield')); }
  else if (k == 'boxy' && Math.random() < .2) { const b = pick(Object.keys(BOOST)); save.bst[b]++; UI.pop('+1 ' + L(...BNAME[b])); }
  else if (k == 'boxy') { const g = Math.random() < .25, n = g ? 2 + (rnd(3) | 0) : 25 * (1 + (rnd(4) | 0)); if (g) G.gemsGot += n; else { G.got += n; count('coins', n); } UI.pop('+' + n + ' ' + (g ? L('gurë', 'gems') : L('monedha', 'coins'))); }
  else { G.fx[k] = (POWERS[k] + (G.on ? 0 : save.pw[k] * 1.2)) * (petOn('snap') ? 1.3 : 1); UI.pop({ magnet: 'Magnet', x2: L('Pikë x2', 'Score x2'), rocket: L('Raketë', 'Rocket'), star: L('I pathyeshëm', 'Invincible') }[k]); if (k == 'rocket' && !G.on) { for (let i = 0; i < 4; i++) line(pick([0, 1, 2]), G.D + 25 + i * 26, 11, 6.3, 2.1); G.next = Math.max(G.next, G.D + G.sp * 2); } }
}

// ---------- board superpowers ----------
const ICEM = new THREE.MeshPhysicalMaterial({ color: lin(0x9fe4ff), roughness: .18, clearcoat: 1, emissive: lin(0x2f8fd0), emissiveIntensity: .25, side: THREE.DoubleSide });
const hole = new Build().add(sph(1.5, 32, 22), 0x020204).glow(tor(2.0, .10, 8, 60), 0xffb45a).glow(tor(2.5, .07, 8, 60), 0xff6a1f).glow(tor(3.0, .05, 8, 60), 0xb06bff).done(); hole.visible = false; scene.add(hole); noRef.push(hole);
const zapM = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: 0xd8fbff, side: THREE.DoubleSide, transparent: true, opacity: .95 })); zapM.frustumCulled = false; zapM.visible = false; scene.add(zapM); noRef.push(zapM); let zapT = 0; const shots = [];
function zapTo(x, y, z) { const P0 = [], n = 14, s = [P.x, P.y + 1.5, -.6]; let a = s; for (let i = 1; i <= n; i++) { const t = i / n, j = i == n ? 0 : 1, b = [mixn(s[0], x, t) + rnd(-.45, .45) * j, mixn(s[1], y, t) + rnd(-.45, .45) * j, mixn(s[2], z, t)], w = .075 * (1 - t * .5); P0.push(a[0] - w, a[1], a[2], b[0] - w, b[1], b[2], b[0] + w, b[1], b[2], a[0] - w, a[1], a[2], b[0] + w, b[1], b[2], a[0] + w, a[1], a[2]); a = b; } zapM.geometry.setAttribute('position', new THREE.Float32BufferAttribute(P0, 3)); zapM.visible = true; zapT = .13; }
function iceOn(o) { o.ice = 1; o.m.userData.iced = 1; o.m.traverse(q => { if (q.isMesh && (q.material === MAT || q.material === TENT || q.material === MODELS.sharkM)) { q.userData.mt = q.material === TENT ? 2 : q.material === MAT ? 1 : 3; q.material = ICEM; } }); burst(o.x, 1, -(o.d - G.D) * (1 + o.mv), 8, [0xffffff, 0xbfefff], 4, .3, .6); }
function superpowers(dt, run) {
  const zOf = o => -(o.d - G.D) * (1 + o.mv), live = o => !o.dead && !o.suck && !o.f.ramp;
  if (run && !P.dead) {
    if (G.fx.freeze > 0) for (const o of G.objs) if (live(o) && !o.ice && zOf(o) > -62) iceOn(o);
    if (G.fx.bolt > 0 && (G.shotT -= dt) <= 0) { let b = null, bz = -52; for (const o of G.objs) { const z = zOf(o); if (live(o) && z < -3 && z > bz && Math.abs(o.x - P.x) < o.f.hw + 1.7) { bz = z; b = o; } } if (b) { zapTo(b.x, 1.4, bz + Math.min(b.f.hl, 4)); smash(b); Snd.play('boom'); G.shotT = .34; } else G.shotT = .06; }
    if (G.fx.cannon > 0 && (G.shotT -= dt) <= 0) { G.shotT = .42; const m = take('ball'); m.scale.setScalar(.72); shots.push({ m, x: P.x, y: P.y + .8, z: -1.8, vy: 3.2 }); Snd.play('boom'); G.shake = Math.max(G.shake || 0, .14); burst(P.x, P.y + .7, -1.6, 7, [0xffffff, 0xffb02e, 0x9aa0a4], 4, .35, .5); }
    if (G.fx.vortex > 0) for (const o of G.objs) { const z = zOf(o); if (live(o) && z > -58 && z < 1) { o.suck = 1; o.sx = o.m.position.x; o.sy = o.m.position.y; o.sz = z; } }
  }
  const vx = G.fx.vortex > 0 && run; hole.visible = vx || hole.scale.x > .06; const hs = hole.scale.x + ((vx ? 1 : .05) - hole.scale.x) * Math.min(1, dt * 5); hole.scale.setScalar(hs); if (hole.visible) { hole.position.set(0, 6.2 + Math.sin(G.t * 2) * .3, -30); hole.children[1].rotation.set(1.15 + Math.sin(G.t) * .15, .2, G.t * 3.4); if (vx && Math.random() < dt * 50) { const a = rnd(6.28); puff(Math.cos(a) * 7, 6 + Math.sin(a) * 5, -30, -Math.cos(a) * 9, -Math.sin(a) * 7, 0, pick([0xffb45a, 0xb06bff, 0xffffff]), .5, .7, 0); } }
  if ((zapT -= dt) <= 0) zapM.visible = false;
  for (let i = shots.length - 1; i >= 0; i--) { const s = shots[i]; s.vy -= 7 * dt; s.y = Math.max(.7, s.y + s.vy * dt); s.z -= (75 + G.sp) * dt * .85; s.m.position.set(s.x, s.y, s.z); s.m.rotation.x -= dt * 9; if (Math.random() < dt * 60) puff(s.x, s.y, s.z, 0, .5, 0, 0xd9d9d9, .35, .5, -1); let hit = null; for (const o of G.objs) if (live(o)) { const z = zOf(o); if (z + o.f.hl > s.z && z - o.f.hl < s.z + 4 && Math.abs(o.x - s.x) < o.f.hw + .8) { hit = o; break; } } if (hit) { smash(hit); burst(s.x, 1, s.z, 18, [0xff8a1f, 0xffe14d, 0xffffff], 9, .55, .8); Snd.play('boom'); } if (hit || s.z < -95 || G.s == 'menu') { give(s.m); shots.splice(i, 1); } }
}
// ---------- the hunter: a shark that shadows the run and closes in after every mistake ----------
const hunt = { m: null, k: 0, x: 0, side: 1, was: 0, bite: 0 };
function stepHunt(dt, run) {
  const on = run && G.cin < 0 && !(G.ev && G.ev.k == 'meg' && G.ev.phase != 'wait'), th = on && !P.dead && (G.stum > 0 || G.near > 0) ? 1 : 0; G.near = Math.max(0, (G.near || 0) - dt);
  hunt.k += (th - hunt.k) * (1 - Math.exp(-dt * (th ? 3.2 : 1.1))); $('vg').style.opacity = on && hunt.k > .03 && !P.dead ? (hunt.k * (.55 + .25 * Math.sin(G.t * 9))).toFixed(2) : 0;
  const cyc = on && G.D > 90 ? G.t % 19 : 0, pat = cyc > 3 && cyc < 11 ? Math.sin((cyc - 3) / 8 * Math.PI) : 0; if (cyc < 1) hunt.side = P.x > .5 ? -1 : 1;
  if (!on || (hunt.k < .02 && pat < .01 && !hunt.bite)) { if (hunt.m) { give(hunt.m); hunt.m = null; } hunt.bite = 0; return; }
  if (!hunt.m) { hunt.m = take('shark'); hunt.x = hunt.side * 4.6; } const m = hunt.m, t = G.t, k = hunt.k; m.scale.setScalar(1.35);
  if (th && !hunt.was) { Snd.play('horn'); splash(P.x, 5, 1.6); } hunt.was = th;
  if (P.dead && (k > .25 || hunt.bite)) { // the leap that ends the run
    if (!hunt.bite) { hunt.bite = .001; hunt.x = P.x; splash(P.x, 3, 3, 1.4); ringWave(P.x, 3, .8); Snd.play('boom'); } hunt.bite += dt; const q = Math.min(1, hunt.bite / 1.15); m.position.set(P.x, waveH(P.x, 0, G.D, t) - 1.6 + Math.sin(q * Math.PI) * 3.9, mixn(4.4, -5, q)); m.rotation.set((q - .42) * 1.9, Math.PI, Math.sin(t * 16) * .14); if (q == 1 && !hunt.fell) { hunt.fell = 1; splash(P.x, -5, 4, 1.8); ringWave(P.x, -5, 1.4); Snd.play('land'); G.shake = .5; } if (q < 1) hunt.fell = 0; return;
  }
  const lun = Math.max(0, Math.sin(t * 2.7)) * k, x = mixn(hunt.side * (3.9 + .5 * Math.sin(t * .8)), P.x + Math.sin(t * 2.1) * .5, k); hunt.x += (x - hunt.x) * (1 - Math.exp(-dt * 3.4)); const z = mixn(mixn(9, -6.5, pat), 4.3 - lun * 1.5, k), w = waveH(hunt.x, z, G.D, t);
  m.position.set(hunt.x, w - mixn(.86, .62, k) + lun * .85, z); m.rotation.set(lun * .42 - .05, Math.PI - Math.max(-.5, Math.min(.5, (x - hunt.x) * .35)), Math.sin(t * (5 + k * 6)) * (.05 + .07 * k));
  if (Math.random() < dt * (18 + 60 * k)) for (const s of [-1, 1]) puff(hunt.x + s * .25, w + .15, z - .4, s * rnd(.6, 2.4 + k * 2), rnd(1.2, 2.6 + k * 2.4), rnd(0, 3), 0xffffff, .30 + .22 * k, .6);
}
// ---------- dolphins, whales and jet skis that cross the scene ----------
const life = []; let lifeT = 5;
function stepLife(dt, run) {
  lifeT -= dt; const W = WORLDS[worldI].id;
  if (run && !P.dead && G.cin < 0 && !G.ev && lifeT <= 0 && !G.cave) { lifeT = rnd(6, 12); const s = Math.random() < .5 ? -1 : 1, r = Math.random(); if (W == 'deep') { for (let i = 0; i < 2; i++) life.push({ k: 'fish', m: take('fish'), x: -s * 13, z: -rnd(16, 34) - i * 12, y: rnd(2.6, 6.5), t: 0, s }); lifeT = rnd(1.6, 3.4); } else if (W == 'volcano' || W == 'neon' || r < .28) life.push({ k: 'jetski', m: take('jetski'), x: s * rnd(6.2, 8.5), z: 12, t: 0, v: -rnd(9, 15) }); else if (r < .74) for (let i = 0; i < 3; i++) life.push({ k: 'dolphin', m: take('dolphin'), x: s * (4.7 + i * 1.15), z: 9 + i * 1.7, t: -i * .28, v: -7.5, up: 0 }); else life.push({ k: 'whale', m: take('whale'), x: s * rnd(13, 17), z: -96, t: 0, s }); }
  for (let i = life.length - 1; i >= 0; i--) {
    const a = life[i], m = a.m; a.t += dt; let end = false;
    if (a.k == 'fish') { a.x += a.s * dt * 7; a.z += G.sp * dt * .5; m.position.set(a.x, a.y + Math.sin(a.t * 2) * .3, a.z); m.rotation.set(0, a.s * 1.4, Math.sin(a.t * 9) * .05); end = a.z > 9 || Math.abs(a.x) > 24; }
    else if (a.k == 'jetski') { a.z += a.v * dt; m.position.set(a.x + Math.sin(a.t * 1.3) * .8, waveH(a.x, a.z, G.D, G.t) + .05 + Math.abs(Math.sin(a.t * 2.2)) * .22, a.z); m.rotation.set(Math.cos(a.t * 2.2) * .12, Math.PI + Math.cos(a.t * 1.3) * .16, Math.cos(a.t * 1.3) * -.22); if (Math.random() < dt * 60) puff(m.position.x, .3, a.z + 1.4, rnd(-.6, .6), rnd(3, 5.5), 5, 0xffffff, .4, .7); end = a.z < -75; }
    else if (a.k == 'dolphin') { a.z += a.v * dt; const p = ((a.t % 1.75) + 1.75) % 1.75 / 1.75, y = Math.sin(p * 6.283 - .35) * 1.75 - .35, w = waveH(a.x, a.z, G.D, G.t), up = y > 0 ? 1 : 0; m.position.set(a.x, w + y, a.z); m.rotation.set(Math.cos(p * 6.283 - .35) * .85, Math.PI, 0); if (up != a.up) { a.up = up; splash(a.x, a.z, up ? .55 : .8, .6); } end = a.z < -60; }
    else { a.z += G.sp * dt; const q = Math.max(0, Math.min(1, (a.z + 74) / Math.max(26, G.sp * 2.1))), y = -5.5 + Math.sin(Math.min(1, q * 1.02) * Math.PI) * 10.5; m.position.set(a.x, y, a.z); m.rotation.set(mixn(-1.15, 1.0, q) * -1, a.s * -.5 + Math.PI, a.s * q * 1.1); if (q > .10 && !a.b) { a.b = 1; splash(a.x, a.z, 3.4, 2.6); ringWave(a.x, a.z, .8); } if (q > .9 && a.b == 1) { a.b = 2; splash(a.x, a.z, 6, 4); splash(a.x + 2, a.z + 2, 4, 3); ringWave(a.x, a.z, 1.9); Snd.play('land'); Snd.play('boom'); G.shake = Math.max(G.shake || 0, .16); } if (a.b == 1 && Math.random() < dt * 60) puff(a.x + rnd(-2, 2), y - 1, a.z + rnd(-3, 3), 0, -1, 0, 0xffffff, .9, .8, 6); end = a.z > 16 || q >= 1; }
    if (end || G.s == 'menu') { give(m); life.splice(i, 1); }
  }
}
// ---------- every board leaves its own mark; the rarer it is, the more it does ----------
function boardFx(dt, w0, low) {
  if (trailFx(dt, w0)) return;
  const id = boardD.id, r = boardD.r, k = dt * (TI < 2 ? 26 : TI < 4 ? 42 : 60), y = P.y + w0, R = () => Math.random() < k; if (P.dead) return;
  const tail = (c, sz, l, gr, sp = 1.2, kind) => puff(P.x + rnd(-.28, .28), y + .16, rnd(.7, 1.3), rnd(-1, 1) * sp, rnd(.3, 1.8) * sp, G.sp * .3 + rnd(2), pick(c), sz, l, gr, kind);
  if (id == 'draco') { if (R()) tail([0xff5316, 0xff8a1f, 0xffd24d], rnd(.35, .62), .45, -5); if (Math.random() < k * .4) puff(P.x + rnd(-.3, .3), y + .3, 1.4, rnd(-.5, .5), rnd(1, 2), G.sp * .3, 0x3a3030, .5, .8, -2, 1); }
  else if (id == 'glacier') { if (Math.random() < k * .7) tail([0xdff6ff, 0x9fe4ff], rnd(.16, .26), .8, 2, 1.3, 3); if (Math.random() < k * .5) tail([0xe9fbff], .8, .9, -.3, .5, 1); }
  else if (id == 'volt') { if (Math.random() < k * .8) { const s = pick([-1, 1]); puff(P.x + s * .4, y + .15, rnd(-1, 1.1), s * rnd(1, 4), rnd(1, 4), G.sp * .25, pick([0x9fefff, 0xffe02e, 0xffffff]), rnd(.10, .2), .28, 14, 3); } }
  else if (id == 'halo') { if (R()) for (const s of [-1, 1]) puff(P.x + s * .42, y + .1, 1.1, 0, .1, G.sp * .5, s > 0 ? 0x26f3ff : 0xff3fd4, .26, .42, 0, 3); }
  else if (id == 'phantom') { if (Math.random() < k * .6) tail([0xcdf2ff, 0x9fdcff], .7, 1.0, -1.6, .8, 1); }
  else if (id == 'rip') { if (Math.random() < k * .5) tail([0x7dff9b, 0x3fd46a], rnd(.2, .5), .9, -2, .8, 3); }
  else if (id == 'void') { if (R()) { const a = rnd(6.28); puff(P.x + Math.cos(a) * .9, y + .3 + Math.sin(a) * .7, rnd(-.4, 1), -Math.cos(a) * 2, -Math.sin(a) * 1.6, G.sp * .2, pick([0xff8a1f, 0xb06bff, 0x5a2fd0]), .22, .45, 0, 3); } }
  else if (id == 'nebula') { if (Math.random() < k * .7) tail([0xff5fd2, 0x6fe9ff, 0xffe28a, 0xffffff], rnd(.1, .26), 1.1, -.4, 1.2, 3); }
  else if (id == 'aurora') { if (Math.random() < k * .8) tail([0xfff6c8, 0xffe28a, 0xbff6ff], rnd(.14, .34), 1.1, -1.4, .9, 3); }
  else if (id == 'midas') { if (Math.random() < k * .4) tail([0xffd84d, 0xfff0a0], rnd(.12, .2), .7, 8, 1.6, 3); }
  else if (id == 'magma') { if (R()) tail([0xff5316, 0xffb02e, 0xffe14d], rnd(.22, .5), .5, -3); if (Math.random() < k * .5) puff(P.x + rnd(-.3, .3), y + .3, 1.2, rnd(-1, 1), rnd(3, 5), G.sp * .3, 0xffc62e, .14, .7, 12, 3); }
  else if (id == 'acid') { if (Math.random() < k * .7) tail([0xb6ff3a, 0x8dff3a, 0x2fae2a], rnd(.12, .34), .9, -1.6, 1, 3); }
  else if (id == 'sakura') { if (Math.random() < k * .5) tail([0xffa9c6, 0xff6f98, 0xffffff], rnd(.12, .22), 1.2, .6, 1.6, 3); }
  else if (id == 'dimri') { if (Math.random() < k * .6) tail([0xffffff, 0xdff6ff, 0xffd23f], rnd(.1, .2), 1, 1, 1.4, 3); }
  else if (id == 'karamel') { if (Math.random() < k * .4) tail([0xff8fc8, 0x5fe0e8, 0xffd23f, 0xffffff], rnd(.12, .2), .8, 5, 1.6, 3); }
  else if (id == 'cyber') { if (R()) for (const s of [-1, 1]) puff(P.x + s * .42, y + .1, 1.1, 0, .1, G.sp * .5, s > 0 ? 0xffe02e : 0xff2f8f, .24, .42, 0, 3); }
  else if (id == 'titan') { if (R()) for (const s of [-1, 1]) puff(P.x + s * .46, y + .12, 1.5, 0, .1, G.sp * .6, pick([0x26d9ff, 0xbff6ff]), .28, .32, 0, 3); }
  else if (id == 'shqipe') { if (Math.random() < k * .6) tail([0xff2a2a, 0x3a1014, 0xff7a5a], rnd(.16, .34), .7, -1, 1.2, 3); }
  else if (r >= 1 && low && Math.random() < k * .12 * r) tail([boardD.tr], .16, .5, 6, 1.4, 3);
}
// ---------- air tricks: swipe up again while flying, once for 360, twice for 720 ----------
function trick() {
  if (!P.air || P.fly || P.dead || (P.trk || 0) >= 2) return; const T = Math.max(.34, (P.vy + Math.sqrt(P.vy * P.vy + 60 * Math.max(0, P.y))) / 30 * .92);
  if (P.spin > 0 && P.turns) { const e = s => s * s * (3 - 2 * s), s = Math.min(.9999, (e(P.spin) * P.turns + 1) / (P.turns + 1)); P.turns++; P.spin = .5 - Math.sin(Math.asin(1 - 2 * s) / 3); } else { P.turns = 1; P.spin = 1; } P.spr = P.spin / T; P.trk = (P.trk || 0) + 1; P.tn = P.turns = P.trk > 1 ? Math.max(2, P.turns) : P.turns;
  P.sp1 = P.sp1 || P.turns > 1 || P.vy > 13; Snd.play('jump'); buzz(20); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; puff(P.x + Math.cos(a) * .7, P.y + .4, Math.sin(a) * .7, Math.cos(a) * 3, .6, Math.sin(a) * 3, pick([boardD.tr, 0xffffff]), .22, .5, 1, 3); }
}
function landTrick() { if (P.trk) { count('trick'); G.trk++; const p = P.tn > 1 ? 400 : 150; G.score += p; G.abil = Math.min(1, G.abil + .06 * P.trk); UI.pop((P.tn > 1 ? '720°' : '360°') + ' +' + p); Snd.play('gem'); } P.trk = 0; P.sp1 = false; if (P.spin > 0) P.spr = 5; }
// ---------- pose ----------
const po = { roll: 0, pit: 0 };
function pose(dt) {
  const t = G.t, T = P.dead ? { roll: 0, pit: 0 } : { roll: 0, pit: P.duck > 0 || G.fx.rocket > 0 ? -.03 : P.air ? (P.vy > 0 ? .2 : -.13) : 0 };
  for (const n in T) po[n] = P.dead ? T[n] : spr(po.s || (po.s = {}), n, T[n], 11, .7, dt);
  const ln = (P.lane - 1) * LANE - P.x; P.roll = spr(po.s || (po.s = {}), 'lean', -ln * .27, 14, .62, dt);
  P.spinA = (s => s * s * (3 - 2 * s))(P.spin || 0) * 6.283 * (P.turns || 1); if (!(P.spin > 0)) P.turns = 0;
  P.squash += (0 - P.squash) * (1 - Math.exp(-dt * 12)); FXU.uT.value = G.t; { const q = G.s == 'run' && !P.dead && !(G.on && (G.on.fin || G.on.ph == 'count')) ? 1 : 0; FXU.uRn.value += (q - FXU.uRn.value) * (1 - Math.exp(-dt * 3)); FXU.uFd.value = 1 - .50 * FXU.uRn.value; } FXU.uPw.value = G.s == 'run' && !G.on ? 1 + Math.min(2.2, Math.max(0, G.D) / 2600) : G.on ? 1.3 : 1; animate(rider, dt); gearTick(rider, dt);
  // the board rides the water: nose and rails follow the slope under it, late and a little too far, like foam and fibreglass do
  const low = P.y < .3 && !P.dead, D = G.D, wx = (waveH(P.x + .7, 0, D, t) - waveH(P.x - .7, 0, D, t)) / 1.4, wz = (waveH(P.x, -1.3, D, t) - waveH(P.x, 1.3, D, t)) / 2.6, S = po.s, wp = spr(S, 'wp', low ? wz * 2.3 : 0, 9, .42, dt), wr = spr(S, 'wr', low ? wx * 1.7 : 0, 8, .4, dt), yw = spr(S, 'yaw', G.s == 'run' && !P.dead ? -ln * .20 : 0, 10, .55, dt), wb = low && !P.dead ? Math.sin(t * 7.3) * .012 * Math.min(1, G.sp / 40) : 0;
  const cv = G.s == 'run' && !P.dead && !P.air && !(P.duck > 0) && !(G.on && G.on.pod) ? 1 : 0; po.cv = (po.cv || 0) + (cv - (po.cv || 0)) * (1 - Math.exp(-dt * 5)); const ca = Math.sin(t * 2.3) * po.cv, cb = Math.cos(t * 2.3) * po.cv; P.roll += ca * -.085; // carving from rail to rail
  po.sl = (po.sl || 0) + ((G.s == 'run' && !P.dead && P.onR ? P.sl || 0 : 0) - (po.sl || 0)) * (1 - Math.exp(-dt * (P.onR ? 26 : 7)));
  hero.rotation.set(po.sl + po.pit * (P.dead ? 1 : .8) + wp + wb + Math.sin(t * 4.6 + .6) * .022 * po.cv, yw + cb * .11 + P.spinA, P.roll + po.roll + wr + Math.sin((P.spin || 0) * Math.PI) * -.28);
}

// ---------- main update ----------
function update(rdt) {
  let dt = rdt; G.t += dt; const run = G.s == 'run';
  if (G.fx.slow > 0 && !P.dead) dt *= .55; if (run && G.cin > 1.95 && G.cin < 2.85) dt *= .5; if (P.spin > 0) P.spin = Math.max(0, P.spin - dt * (P.spr || 1.1)); seaU.dt = dt; { const M = MODELS.sharkM; if (M) M.userData.U.value += dt * (hunt.k > .3 || G.cin > 1.4 ? 15 : 8); }  // slow motion as the jaws open
  if (run) {
    if (P.dead) { P.dead += rdt; G.sp *= Math.exp(-rdt * 3); if (P.dead > FALL) { G.s = 'over'; paceEnd(); UI.over(); } }
    else { const dd = Math.max(0, G.D), tgt = G.on ? raceSpeed() : G.cin >= 0 ? (G.cin > 2.9 ? 32 : 17) : (21 + 42 * (1 - Math.exp(-dd / 2300)) + dd * .003) * (G.fx.rocket > 0 ? 1.55 : 1) * (G.ev && G.ev.k == 'tsunami' && G.ev.phase == 'run' ? 1.15 : 1); G.sp += (tgt - G.sp) * Math.min(1, dt * 1.5); }
  } else if (G.s == 'over') { G.sp *= Math.exp(-rdt * 2); if (P.dead) P.dead += rdt; }
  const ds = G.sp * dt; G.D += ds;
  stepGrade(rdt); if (blend < 1) { blend += rdt / 3.5; mixWorld(1 - Math.exp(-rdt * 1.5)); if (blend >= 1) mixWorld(1); envT -= rdt; if (envT <= 0 || blend >= 1) { envT = .8; bakeEnv(); } }
  seaU.uD.value = G.D; seaU.uT.value = tentacleTime.value = G.t;

  if (run && G.cin >= 0) stepCin(dt);
  if (run && !P.dead) {
    if (G.cin < 0) G.score += ds * (petOn('kiwi') ? 1.15 : 1) * (G.wm || 1) * (G.fx.x2 > 0 ? 2 : 1) * (1 + level() * .05); const rk = rankOf(G.D); if (!G.on && rk > G.rank && G.cin < 0 && !G.ev) { G.rank = rk; const c = rk * 50; G.got += c; Snd.play('win'); buzz(40); UI.show('rank', fmt(RANKS[rk][0]) + ' m', L('Më shpejt!', 'Faster!') + ' +' + c + ' ' + L('monedha', 'coins'), 1700); } G.dAcc = (G.dAcc || 0) + (G.cin < 0 ? ds : 0); if (G.dAcc > 25) { count('dist', Math.round(G.dAcc)); G.dAcc = 0; }
    G.abil = Math.min(1, G.abil + dt * (petOn('pearl') ? 1.2 : 1) / (ABIL[boardD.a].cd * (1 - (G.on ? 0 : save.bl[boardD.id] || 0) * .1)));
    for (const k in G.fx) if (G.fx[k] > 0) { G.fx[k] -= rdt; if (G.fx[k] <= 0) { G.fx[k] = 0; if (k == 'phase') G.grace = Math.max(G.grace, .9); if (k == 'rocket' || k == 'hover') { G.grace = 1.6; P.air = true; P.vy = 0; } } }
    G.grace = Math.max(0, G.grace - dt); G.stum = Math.max(0, G.stum - dt); G.intro = Math.max(0, G.intro - rdt);
    // lane
    const tx = (P.lane - 1) * LANE; P.x += (tx - P.x) * (1 - Math.exp(-rdt * (13 + G.sp * .12)));
    // ground: containers and ramps
    let gr = 0, onR = false; P.sl = 0;
    for (const o of G.objs) { if (o.dead || !(o.f.plat || o.f.ramp)) continue; const z = G.D - o.d; if (Math.abs(P.x - o.x) > (o.f.w == 3 ? 6 : 1.05) || Math.abs(z) > o.f.hl) continue; if (o.f.plat) { if (P.y > o.f.plat - .5) gr = Math.max(gr, o.f.plat); } else { gr = Math.max(gr, o.f.cv ? wvG(o, z) : (z + o.f.hl) / (2 * o.f.hl) * 1.75); onR = true; P.sl = Math.max(P.sl, o.f.cv ? wvT(o, z) : Math.atan(1.75 / (2 * o.f.hl))); } }
    if (P.onR && !onR && !P.air && !(G.fx.rocket > 0)) { P.vy = 14; P.air = true; P.spin = 1; P.turns = P.tn = 1; P.spr = .98; P.trk = 0; P.sp1 = true; Snd.play('jump'); splash(P.x, 1.6, 1.3); if (!save.tk) { save.tk = 1; UI.pop(L('Rrëshqit lart: 720°!', 'Swipe up: 720°!')); } }
    P.onR = onR && !P.air;
    if (G.fx.rocket > 0 || G.fx.hover > 0) { const low = tnOver(9, 10 + G.sp * .8), ty = low ? 2 : G.fx.rocket > 0 ? 5.6 : 4; /* the rocket goes through the tunnel, not over it */ P.y += (ty - P.y) * (1 - Math.exp(-rdt * 5)); P.vy = 0; P.air = false; P.fly = true; }
    else {
      if (P.fly) { P.fly = false; P.air = true; }
      if (!P.air && P.y > gr + .05 && !onR) { P.air = true; P.vy = 0; }
      if (P.air) { P.vy -= 30 * dt; P.y += P.vy * dt; if (P.y <= gr && P.vy <= 0) { P.y = gr; P.air = false; const hv0 = Math.min(1.6, -P.vy / 11); P.squash = .22; landTrick(); G.shake = Math.max(G.shake || 0, .06 * hv0); if (gr < .1) { splash(P.x, .4, .5 + hv0 * .8); if (hv0 > 1) ringWave(P.x, 0, .16 * hv0); Snd.play('land'); } if (P.wantDuck) { P.duck = .8; P.wantDuck = false; } P.vy = 0; } } else { if (onR && P.g0 > 0 && gr > P.g0) P.y = Math.min(gr, P.y + gr - P.g0); P.y += (gr - P.y) * (1 - Math.exp(-dt * 25)); }
    }
    P.g0 = onR ? gr : 0;
    P.duck = Math.max(0, P.duck - dt);
    if (P.duck > 0 && P.duck < .12) for (const o of G.objs) if (o.f.bot && !o.dead) { const z = G.D - o.d; if (z < o.f.hl + .9 && z > -G.sp * .3 - o.f.hl) { P.duck = .12; break; } } // stay down until the bridge has passed
    // spawn
    if (!G.ev && G.D > G.evAt - 120 && G.wAt - G.D > 260 && worldI != DEEP) startEvent(pick(Object.keys(EVENTS).filter(k => k != G.lastEv)));
    const hold = G.ev && (G.ev.phase != 'run' || G.ev.k == 'meg' || G.ev.k == 'pirates' || G.ev.k == 'kraken' || G.ev.t + (G.next - G.D) / G.sp > 12); // nothing is placed that you would meet after the event is over
    if (!hold && G.cin < 0) while (G.next < G.D + 165 && !(G.ev && G.ev.t + (G.next - G.D) / G.sp > 12)) if (G.on) raceRow(row); else row();
  } else if (P.dead) P.vy = 0;
  else if (G.s == 'menu') { P.x = 0; P.y = 0; }
  if (G.ev && G.s == 'run') stepEvent(dt);
  stepMaps(rdt, run); stepModes(rdt, run); if (G.on) stepRace(rdt);

  plusStep(rdt, run); superpowers(dt, run); stepHunt(dt, run); stepLife(dt, run); G.cave = G.objs.some(o => o.key == 'cave' && Math.abs(G.D - o.d) < o.f.hl + 5);
  // obstacles
  const ht = P.duck > 0 ? .95 : 1.75;
  for (let i = G.objs.length - 1; i >= 0; i--) {
    const o = G.objs[i], f = o.f, z = -(o.d - G.D) * (1 + (G.D < o.d ? o.mv : o.mv)), m = o.m;
    if (z - f.hl > 14 || (o.dead && (o.t += dt) > 1)) { give(m); G.objs.splice(i, 1); continue; }
    if (o.suck) { o.suck += dt * 1.7; const k = Math.min(1, o.suck - 1), e = k * k; m.position.set(mixn(o.sx, hole.position.x, e), mixn(o.sy, hole.position.y, e), mixn(o.sz, hole.position.z, e)); m.scale.setScalar(Math.max(.01, 1 - e)); m.rotation.y += dt * 6; if (k >= 1) { G.score += 40; count('smash'); give(m); G.objs.splice(i, 1); } continue; }
    if (o.dead) { m.position.x += o.vx * dt * 3; m.position.y += (9 - o.t * 22) * dt; m.position.z = z - o.t * 6; m.rotation.x += dt * 5; m.rotation.z += dt * 4; continue; }
    if (o.burn && z > -G.sp * 2.2 && z < 0 && G.fx.fire > 0) { smash(o); continue; }
    if (run && !P.dead && (o.key == 'jetski' || o.key == 'shark') && o.cut === undefined && z > -G.sp * 1.9 && G.D > 700) {
      o.cut = null; if (Math.random() < Math.min(.75, .25 + G.D / 5000)) { const l = Math.round(o.x / LANE) + 1, t = [l - 1, l + 1].filter(q => q >= 0 && q < 3 && !G.objs.some(p => p !== o && !p.dead && Math.abs(p.d - o.d) < p.f.hl + 5 && Math.abs(p.x - (q - 1) * LANE) < p.f.hw + .7)); if (t.length) { o.cut = (pick(t) - 1) * LANE; if (z < -20) Snd.play('move'); } } }
    if (o.cut != null && z < -G.sp * .36) { const h2 = o.key == 'shark' ? .6 : Math.min(3, G.D / 1500), k = o.cut - o.x; o.x += Math.sign(k) * Math.min(Math.abs(k), dt * (3 + h2)); m.rotation.y = Math.sign(k) * Math.min(.5, Math.abs(k)); if (Math.abs(k) > .05 && Math.random() < dt * 40) puff(o.x - Math.sign(k) * .5, .4, z, -Math.sign(k) * rnd(2, 4), rnd(2, 4), 0, 0xffffff, .5, .5); } else if (o.cut != null) m.rotation.y *= .85;
    const w = waveH(o.x, z, G.D, G.t), fr = z < -60 || o.key == 'shark'; if (o.far !== fr) lod(m, o.far = fr);
    m.position.set(o.x, w, z);
    if (o.key == 'shark') { m.position.y = w - .15 + Math.sin(G.t * 4 + o.r) * .18; m.rotation.x = Math.cos(G.t * 4 + o.r) * .12; }
    else if (!f.ramp && !f.bot) { m.rotation.x = Math.sin(G.t * 1.3 + o.r) * .035; m.rotation.z = Math.sin(G.t * 1.1 + o.r) * .045; }
    if (f.mv && z > -70 && Math.random() < dt * 14) puff(o.x + rnd(-.5, .5), .3, z - f.hl, rnd(-1.5, 1.5), rnd(2, 4), -2, 0xffffff, .4, .5);
    if (o.key == 'cave') { m.position.y = -.2; m.rotation.set(0, 0, 0); }
    if (P.dead) m.visible = z < .6 || z - f.hl > 10; // nothing stands between the camera and the surfer
    if (!run || P.dead || f.ramp || f.deco) continue;
    // the whole way since the last picture counts, so nothing can be skipped on a slow phone or at high speed
    const L = f.hl + .45, z0 = o.pz ?? z; o.pz = z; let dz = Math.abs(z) < L, hx = P.x, hy = P.y; if (!dz && z0 < 0 && z > 0) { const q = -z0 / (z - z0); dz = true; hx = mixn(P.px ?? P.x, P.x, q); hy = mixn(P.py ?? P.y, P.y, q); }
    const dx = Math.abs(hx - o.x) < f.hw + .3;
    if (dz && !dx) o.side = 1;
    if (dz && dx) {
      if (f.plat && hy > f.plat - .5) continue;
      if (hy > f.top - .12) continue;
      if (f.bot && hy + ht < f.bot + .15) continue;
      if (o.side && !safeNow() && !G.shield && G.grace <= 0 && z > -f.hl + .9 && P.from !== undefined) { stumble(); o.side = 0; o.bump = 1; continue; }
      if (o.bump && Math.abs((P.lane - 1) * LANE - o.x) > f.hw) continue;
      hurt(o);
    }
  }
  P.px = P.x; P.py = P.y;
  // coins
  const mag = G.fx.magnet > 0 || G.fx.divine > 0 || G.fx.vortex > 0; let n = 0, nq = 0; eu.set(0, G.t * 4, 0); qt.setFromEuler(eu);
  for (let i = G.coins.length - 1; i >= 0; i--) {
    const c = G.coins[i], z = G.D - c.d; if (z > 8) { G.coins.splice(i, 1); continue; }
    if (run && !P.dead) {
      if (z > -14 && z < 4 && (mag || z > -6 && Math.abs(c.x - P.x) < 2.7 && petOn('pico'))) { const k = 1 - Math.exp(-dt * 11); c.x += (P.x - c.x) * k; c.y += (P.y + 1 - c.y) * k; c.d += (G.D - c.d) * k * .5; }
      if (Math.abs(z) < .95 + ds * .5 && Math.abs(c.x - P.x) < .95 && c.y > P.y - .6 && c.y < P.y + 2.4) { if (c.q) crateGot(c); const v = (G.fx.gold > 0 ? 3 : G.on && G.fx.x2 > 0 ? 2 : 1) + (petOn('bloop') && ++G.pc % 10 == 0 ? 1 : 0); G.got += v; G.score += 5 * v; G.abil = Math.min(1, G.abil + .004); count('coins', v); Snd.play('coin'); burst(c.x, c.y, -.3, 4, 0xffe14d, 3.5, .2, .4, 5); G.coins.splice(i, 1); continue; }
    }
    if (n < 190) { eu.set(0, G.t * 3.2 + c.d * .22, 0); qt.setFromEuler(eu); v1.set(c.x, c.y + waveH(c.x, z, G.D, G.t), z); mtx.compose(v1, qt, v2); c.q ? nq < 40 && crMesh.setMatrixAt(nq++, mtx) : coinMesh.setMatrixAt(n++, mtx); }
  }
  coinMesh.geometry = coinGeo[TI > 2 ? 1 : 0]; coinMesh.count = n; coinMesh.instanceMatrix.needsUpdate = true; crMesh.count = nq; crMesh.instanceMatrix.needsUpdate = true;
  for (let i = G.picks.length - 1; i >= 0; i--) {
    const p = G.picks[i], z = G.D - p.d; p.m.position.set(p.x, p.y + Math.sin(G.t * 3 + p.d) * .15 + .1, z); p.m.rotation.y = p.k == 'x2' ? Math.sin(G.t * 2) * .5 : G.t * 2;
    const hit = run && !P.dead && Math.abs(z) < 1.1 + ds * .5 && Math.abs(p.x - P.x) < 1.1 && Math.abs(p.y - P.y - .9) < 1.7; if (hit) collect(p.k, p);
    if (hit || z > 9) { give(p.m); G.picks.splice(i, 1); }
  }

  // hero
  const w0 = waveH(P.x, 0, G.D, G.t), wF = waveH(P.x, -1.2, G.D, G.t), wB = waveH(P.x, 1.2, G.D, G.t), low = P.y < .3;
  pose(rdt); hero.position.set(P.x, P.y + spr(po.s, 'hv', w0, 15, .55, rdt) + .12 + (po.sl || 0) * .5, 0);
  const hov = boardD.id == 'halo' ? .14 : 0; boardPivot.position.y = hov * .5 - throneO.k * 1.6; boardPivot.visible = throneO.k > .55 ? false : throneO.k > .01 || po.thr ? true : boardPivot.visible; po.thr = throneO.k > .01;
  if (P.dead) stepFall(rdt); else { if (boardPivot.parent === scene) fallEnd(); boardPivot.rotation.set(0, G.s == 'menu' ? (po.stg || 0) * 1.5708 : 0, 0); boardPivot.position.x = boardPivot.position.z = 0; }
  hero.visible = !(G.grace > 0 && run && !G.shield && Math.sin(G.t * 40) > .3);
  boardM.tick(G.t); const ph = G.fx.phase > 0 && run; if (ph && Math.random() < rdt * 40) puff(P.x + rnd(-.7, .7), P.y + rnd(0, 2), rnd(-.3, 1), rnd(-1, 1), rnd(1, 3), 6, pick([0xd8f4ff, 0x8fd0f2, 0xffffff]), .3, .7, -2);
  const aura = G.shield || G.second || ph || G.fx.star > 0 || G.fx.divine > 0; shieldM.visible = !!aura && run; if (aura) { shieldM.material.opacity = ph ? .42 : .25; shieldM.material.color.set(ph ? 0xbff0ff : G.fx.star > 0 || G.fx.divine > 0 ? 0xffe14d : G.second && !G.shield ? 0x7dff9b : 0x7fd8ff).convertSRGBToLinear(); shieldM.scale.setScalar(1 + Math.sin(G.t * 7) * .04); }
  flame.visible = run && (G.fx.rocket > 0 || G.fx.turbo > 0); flame.scale.set(.6, .6, .7 + Math.random() * .35); flame.position.set(0, .05, .55);
  blob.position.set(P.x, w0 + .1, .1); blob.scale.setScalar(Math.max(.3, 1 - P.y * .12)); blob.visible = P.y > .25 && !P.dead && !sunL.castShadow;
  if (low && !P.dead && G.sp > 3) {
    const cv = Math.max(-1, Math.min(1, ((P.lane - 1) * LANE - P.x) / 1.2)), n = rdt * (26 + Math.min(40, G.sp) * .9), f = cur.foam.getHex(); // rails cut the water: thin fans while cruising, a wall of spray on the inside of a turn
    for (const s of [-1, 1]) { const c = Math.max(0, cv * s); if (Math.random() < n) puff(P.x + s * .32, w0 + .12, rnd(-.1, .9), s * rnd(.8, 2.2 + c * 3), rnd(1, 2.4 + c * 3.4), G.sp * .12, f, rnd(.16, .34) * (1 + c), rnd(.35, .6), 10, 0); if (c > .25) for (let i = 0; i < 2; i++) puff(P.x + s * rnd(.3, .6), w0 + .1, rnd(-.6, 1.1), s * rnd(2, 5.5) * c, rnd(2, 6) * c, G.sp * .15, f, rnd(.35, .75), rnd(.5, .85), 11, 0); }
    if (Math.random() < n * .7) puff(P.x + rnd(-.2, .2), w0 + .12, 1.25, rnd(-.7, .7), rnd(1.4, 3), G.sp * .1, f, rnd(.26, .5), .6, 8, 0); if (Math.random() < n * .22) puff(P.x + rnd(-.4, .4), w0 + .3, 1.4, 0, .8, 0, f, .9, .9, .5, 1);
  } else if (P.fly && Math.random() < rdt * 50) puff(P.x + rnd(-.2, .2), P.y, 1.6, rnd(-1, 1), rnd(-2, 0), 9, pick([0xffa51f, 0xffe14d, 0xffffff]), .34, .5, 0);
  if (G.s != 'over') boardFx(rdt, w0, low);
  if (G.fx.fire > 0) for (let i = 0; i < 3; i++) puff(P.x + rnd(-.3, .3), P.y + .6, -1.6, rnd(-4, 4), rnd(0, 2), -28, pick([0xff5316, 0xffb02e, 0xffe14d]), rnd(.5, 1), .6, -2);
  // trail
  trD += ds; while (trD > .25) { trD -= .25; trX.unshift(low ? P.x : 99); trX.pop(); }
  for (let i = 0; i < TR; i++) { const z = .7 + i * .36, x = trX[Math.min(399, Math.round(z / .25))], ok = x < 50 && G.s != 'over', wd = ok ? (.34 + i * .062) * Math.min(1, (TR - i) / 12) : 0, xx = ok ? x : P.x, y = waveH(xx, z, G.D, G.t) + .07; trP.set([xx - wd, y, z, xx + wd, y, z], i * 6); }
  trG.attributes.position.needsUpdate = true; trail.visible = !P.dead && worldI != DEEP && !(typeof FXW != 'undefined' && FXW.on());

  stepPts(dt); stepWeather(dt, G.sp, G.t); stepScenery(G.D, G.t); stepShores(G.objs, G.D); cam(rdt); storm(rdt, run);
  postU.uLn.value = run && !P.dead && !calm && G.cin < 0 ? Math.max(sst(30, 62, G.sp) * .8, G.fx.rocket > 0 ? 1 : 0) * (G.cave ? .5 : 1) : 0; postU.uTm.value = G.t;
  sea.position.set(0, 0, 0); if (TI < 2) { const q = 1 / (1 + Math.max(0, P.y) * .8); seaU.uBl.value.set(P.x + P.y * .5, .1 + P.y * .3, P.dead ? 0 : .4 + .6 * q, .9 + .8 * q); } sky.position.copy(camera.position); if (run && !P.dead) UI.tick(rdt); if (Snd.seaG) Snd.seaG.gain.value = .045 + G.sp * .0022;
}

let boltT = 6, boltK = 0;
function storm(dt) { storm_(dt); G.fl = (G.fl || 0) * Math.exp(-dt * 6); if (G.fl > .01) postU.uFl.value += G.fl; else if (G.s == 'menu') postU.uFl.value = 0; }
function storm_(dt) { boltK *= Math.exp(-dt * 5); if (cur.st > .6 && worldI != DEEP && (boltT -= dt) < 0) { boltT = rnd(5, 11); boltK = calm ? .3 : 1; setTimeout(() => G.s == 'run' && Snd.play('boom'), rnd(250, 900)); if (!calm && G.s == 'run') skyBolt(); } postU.uFl.value = boltK * .16; sunL.intensity = cur.li * 1.25 * (1 + boltK * 1.6) * (G.cave ? .8 : 1); }
// ---------- camera ----------
const cp = new THREE.Vector3(1.9, 1.7, -4.4), cl = new THREE.Vector3(0, 1, 0), tp = new THREE.Vector3(), tl = new THREE.Vector3();
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
function cam(dt) {
  let k = 1 - Math.exp(-dt * 7); { const mn = G.s == 'menu' || G.s == 'intro', tz = mn ? 0 : -15; if (sunL.mn !== mn) { sunL.mn = mn; const s = sunL.shadow, c = s.camera; [c.left, c.right, c.top, c.bottom] = mn ? [-5, 5, 6, -5] : [-19, 19, 34, -30]; c.updateProjectionMatrix(); s.normalBias = mn ? .022 : .055; s.bias = mn ? -.0012 : -.0011; } sunL.target.position.set(0, 0, tz); sunL.position.set(26, 44, tz + (mn ? -32 : 15)); }
  const cine = G.ev && (G.ev.phase == 'cine' || G.ev.phase == 'win') && G.s == 'run';
  boardPivot.scale.setScalar(1); rider.g.visible = true;
  if (G.s == 'menu') {
    k = 1 - Math.exp(-dt * 5); const pan = G.view != 'home';
    if (plusCam(dt, tp, tl)) { }
    else if (G.view == 'maps') { tp.set(0, 3.5, 8.6); tl.set(0, -1.9, -12); hero.rotation.y = 0; }
    else if (G.view == 'boards') { rider.g.visible = false; trail.visible = false; boardPivot.rotation.set(1.34, Math.PI + Math.sin(G.t * .8) * .62, 0, 'YXZ'); boardPivot.position.set(0, 1.62, 0); { const q = Math.min(1, (G.t - (G.selT ?? -9)) / .8), e = 1 - Math.pow(1 - q, 3), k = 1 + 2.2 * Math.pow(q - 1, 3) + 1.2 * Math.pow(q - 1, 2); boardPivot.rotation.y += (1 - e) * 9.4; boardPivot.scale.setScalar(Math.max(.05, k)); boardPivot.position.y += (1 - e) * -1.6; } if (UI.sub) { tp.set(0, 2.2, -6.6); tl.set(0, -.5, 0); } else { tp.set(0, 1.9, -4.7); tl.set(0, .72, 0); } hero.rotation.set(0, 0, 0); }
    else { const q = Math.min(1, (G.t - (G.selT ?? -9)) / .75), e = 1 - Math.pow(1 - q, 3); hero.rotation.y = G.view == 'riders' ? Math.sin(G.t * .5) * .5 + (1 - e) * -6.283 : 0; if (G.view == 'riders') hero.position.y += Math.sin(q * Math.PI) * .75; if (pan) { tp.set(1.3, 1.9, -4); tl.set(0, .62, 0); } else { const h = innerHeight, tn = Math.tan(camera.fov * Math.PI / 360), top = h > 760 ? 205 : 160, bot = h > 760 ? 215 : 185, d = Math.max(5.4, Math.min(10.5, 2.95 * h / (2 * tn * Math.max(120, h - top - bot)))), nd = 1 - (top + h - bot) / h; { const sx = Math.min(.42, tn * d * innerWidth / h * .17), ty = 1.02 - nd * tn * d; tp.set(d * .24 - sx * .97, 1.22 + beachK * .62, -d * .97 - sx * .24); tl.set(-sx * .97, ty + (1.22 - 1.02), -sx * .24); } const q = waveH(0, 0, G.D, G.t) * .75; tp.y += q; tl.y += q; } }
  } else if (G.cin >= 0 && G.s == 'run') {
    const c = G.cin; if (c < 1.55) { tp.set(3.2 - c * .9, 1.1 + c * .1, -6.2 + c * .5); tl.set(0, 1.5, 4); k = 1 - Math.exp(-dt * 5); }
    else if (c < 3.15) { tp.set(-3.4, .95, -6.4); tl.set(0, 2.5, 3.5); k = 1 - Math.exp(-dt * 8); }
    else { tp.set(P.x * .6, 4.9 + P.y * .5, 8.4); tl.set(P.x, 1.6 + P.y * .4, -8); k = 1 - Math.exp(-dt * 5.5); tl.z = mixn(-1, -8, sst(3.3, 4.4, c)); if (c < 3.9) { tp.x = -3.4 * (1 - sst(3.15, 3.9, c)); } }
  } else if (cine) { const e = G.ev; k = 1 - Math.exp(-dt * 5); if (e.k == 'kraken') k = 1 - Math.exp(-dt * krCam(e, tp, tl)); else if (e.k == 'meg') k = 1 - Math.exp(-dt * mgCam(e, tp, tl)); else if (e.k == 'pirates') k = 1 - Math.exp(-dt * arCam(e, tp, tl)); else if (e.k == 'barrel') { if (e.t < 1.7) { tp.set(P.x + 3.0, 1.0, -7.4); tl.set(P.x - 1.2, 3.4, 4); } else { tp.set(P.x * .7, 2.9, 7.2); tl.set(P.x * .7, 2.0, -9); k = 1 - Math.exp(-dt * 8); if (!e.cut) { e.cut = 1; cp.set(P.x * .7 + 1.5, 1.6, 9.5); cl.copy(tl); hadVP = false; } } } else if (e.k == 'tsunami' || e.k == 'meg') { if (e.t < 1.75) { tp.set(P.x + 2.6, 1.5, -6.5); tl.set(P.x * .5, e.k == 'tsunami' ? 5.5 : 2.2, 8); } else { tp.set(P.x * .6, 5, 8.4); tl.set(P.x * .75, 1.4, -9); k = 1 - Math.exp(-dt * 9); } } else { tp.set(P.x + (e.k == 'pirates' ? 3 : 0), 3, 9.5); tl.set(0, 2.4, -24); } }
  else if (G.intro > 0 && G.s == 'run') { k = 1 - Math.exp(-dt * 6); tp.set(P.x * .6, 4.05, 7.0); tl.set(P.x, 1.5, -8); }
  else { const y = P.dead ? 0 : P.y; const fl = P.fly ? .95 : .62; tp.set(P.x * .82, 4.05 + y * fl + hunt.k * .75, 7.0 + (P.duck > 0 ? -.35 : 0) + hunt.k * 2.1 + (P.sp1 && P.air ? -.9 : 0)); tl.set(P.x * .90, 1.42 + y * (P.fly ? .9 : .55), -8); if (G.fx.rocket > 0) tp.z = 8.4; const rock = !P.dead && tnOver(10, 6 + G.sp * .5); if (rock) { tp.y = Math.min(tp.y, 4.6); tl.y = Math.min(tl.y, 2.6); } if (tube_.k > .5 && !P.dead) { tp.set(P.x * .72 + Math.sin(G.t * .7) * .45, 3.0 + P.y * .5 + Math.sin(G.t * 1.1) * .25, 6.5 + Math.sin(G.t * .5) * .5); tl.set(P.x * .85 - .3, 1.9 + P.y * .45, -9); } else if (worldI == DEEP && !P.dead) { tp.y -= .55; tl.y += .25; } else if (cur.am > .2) { const q = waveH(P.x, 0, G.D, G.t) * .75; tp.y += q; tl.y += q * .8; } k = 1 - Math.exp(-dt * 11); }
  if (G.s == 'run') { recCam(tp, tl); const q = raceCam(tp, tl); if (q) k = 1 - Math.exp(-dt * q); } if (P.dead) k = 1 - Math.exp(-dt * fallCam());
  cp.lerp(tp, k); cl.lerp(tl, k);
  if (G.s == 'run' && !P.dead) for (const o of G.objs) { // the camera never flies through a ship, a rock wall or a column
    const h = CAMH[o.key]; if (!h || o.dead || cp.y > h + .5) continue; const z = G.D - o.d, w = h > 8 ? o.f.hw + .75 : o.f.hw + .5; if (z - o.f.hl > cp.z + .6 || z + o.f.hl < cp.z - .8 - G.sp * .06) continue; const s = Math.sign(cp.x - o.x) || 1, q = w - Math.abs(cp.x - o.x); if (q > 0) { cp.x += s * q; cl.x += s * q * .5; } }
  if (G.s == 'run' && tnOver(cp.z + 1, 1 - cp.z)) { cp.y = Math.min(cp.y, 4.8); cp.x = Math.max(-2.1, Math.min(2.1, cp.x)); } // under the roof
  camera.position.copy(cp); if (P.dead) camera.position.y = Math.max(camera.position.y, waveH(cp.x, cp.z, G.D, G.t) + .45);
  if (G.shake > 0) { G.shake = Math.max(0, G.shake - dt * 1.3); if (!calm) { camera.position.x += rnd(-1, 1) * G.shake * .3; camera.position.y += rnd(-1, 1) * G.shake * .3; } }
  camera.lookAt(cl); if (!cine && G.s == 'run') camera.rotateZ(P.roll * -.09 + (tube_.k > .5 && !calm ? .055 + Math.sin(G.t * .8) * .03 : 0));
  const f = baseFov + (P.dead ? -12 : G.s == 'run' ? Math.min(20, (G.sp - 20) * .52) : 0); camera.fov += (f - camera.fov) * k; camera.updateProjectionMatrix();
}
let baseFov = 64, beachK = 0; const CAMH = { yacht: 4.3, pylon: 3.7, column: 3.8, cargo: 8.6, pirate: 11.4, navsub: 5.8 };
let seaGap = 0;
if (document.documentElement.classList.contains('app')) { // the page may grow a moment after the start, without telling; if it never does, the picture alone is stretched over the missing strip
  let W = 0, H = 0, n = 0; const look = () => { const d = innerHeight > innerWidth && navigator.standalone && ++n > 4 ? screen.height - innerHeight : 0, gap = d > 8 && d < 110 ? d : 0; if (gap != seaGap || innerWidth != W || innerHeight != H) { W = innerWidth; H = innerHeight; seaGap = gap; document.documentElement.style.setProperty('--gap', gap + 'px'); if (window.ready) resize(); else W = 0; } }; setInterval(look, 400);
}
function resize() {
  const w = innerWidth, h = innerHeight + seaGap, pr = Math.min(devicePixelRatio || 1, TQ.pr); if (wantTier() != TI && G.s != 'run') { setTier(); return resize(); } applyQ(w, h, pr); renderer.setPixelRatio(pr); renderer.setSize(w, h, false); camera.aspect = w / h; baseFov = w / h < .8 ? 66 : 54; pMat.uniforms.uS.value = h * pr * rScale * .8; camera.updateProjectionMatrix();
}
addEventListener('resize', resize);

let last = 0, slowN = 0, manual = false;
// keeps the game smooth: while you surf only the number of pixels changes, a little at a time; heavier changes wait for the next menu, because they would stop the picture for a moment
const pc = { n: 0, t: 0, good: 0, down: 0, base: 0, hold: false, time: 0, low: 1 };
function paceStart() { pc.n = pc.t = pc.good = pc.down = pc.time = 0; pc.hold = false; pc.low = 1; cutRef = false; if (rScale != 1) { rScale = 1; resize(); } }
function pace(el) {
  if (G.s != 'run' || el > 250) { pc.n = pc.t = 0; return; }
  pc.time += el; pc.t += el; if (++pc.n < 32) return; const a = pc.t / pc.n, goal = save.fps == 30 ? 33.4 : 16.7; pc.n = pc.t = 0; if (pc.hold) return;
  if (a > goal * 1.13) {
    pc.good = 0; if (!pc.down) pc.base = a; pc.down++;
    if (rScale > (appleT ? .77 : .63)) { rScale = Math.max(appleT ? .76 : .62, rScale * (a > goal * 1.6 ? .8 : .88)); pc.low = Math.min(pc.low, rScale); resize(); }
    else if (!cutRef && (TQ.ref || TQ.mb)) cutRef = true;
    else { pc.hold = true; if (a > pc.base * .93 && a < goal * 2.2) { rScale = pc.low = 1; cutRef = false; resize(); } } // fewer pixels do not help: the phone itself holds back (battery saver), so keep the good picture
  } else if (a < goal * 1.04 && rScale < 1 && ++pc.good > 12 && pc.down < 6) { pc.good = 0; pc.down++; rScale = Math.min(1, rScale * 1.1); resize(); }
}
function paceEnd() { // after a run: remember what this phone can do
  if (save.q != 'auto' || pc.time < 8000 || pc.hold && pc.low == 1) return; const t = wantTier();
  if (cutRef || pc.low < (appleT ? .78 : .72)) { save.tbad = (save.tbad || 0) + 1; save.tgood = 0; if (save.tbad > 1 && t > (appleT ? 3 : 0)) { save.tier = save.tcap = t - 1; save.tbad = 0; } } // only two slow runs in a row lower it
  else if (save.tbad = 0, pc.time > 40000 && save.tcap !== undefined && (save.tgood = (save.tgood || 0) + 1) > 2) { delete save.tcap; save.tgood = 0; } // three good runs, and it may climb again
  else if (pc.low == 1 && pc.time > 40000 && t < Math.min(save.tcap ?? 4, 4)) save.tier = t + 1;
  store();
}
function frame(now) {
  if (!manual) requestAnimationFrame(frame);
  const el = now - last; if (save.fps == 30 && el < 31) return;
  if (G.s != 'run' && G.s != 'intro' && el < (G.s == 'pause' ? 240 : 15.2)) return; // a still picture needs no sixty new ones a second, and a menu never more than sixty
  last = now; const dt = Math.min(.05, el / 1000);
  pace(el);
  if (G.s != 'pause') update(dt); draw();
}
