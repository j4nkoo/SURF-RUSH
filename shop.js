// The Item Shop (new every 24 hours) and mastery
Object.assign(ACT, {
  robot: [4.8, (u, t) => { const s = Math.floor(u * 3.2), k = Math.min(1, (u * 3.2 - s) * 3.4), A = [[-.52, .10, -.16], [-.30, .46, -.20], [-.56, -.24, -.04], [-.24, .10, -.40]], B = [[.30, .46, -.20], [.52, .10, -.16], [.24, .10, -.40], [.56, -.24, -.04]], m = (L, i) => L[i % 4].map((v, j) => v + (L[(i + 1) % 4][j] - v) * k); return { h: .80 - (s % 2) * .04 * k, pitch: 0, st: .22, aL: m(A, s), aR: m(B, s), tw: (s % 2 ? .35 : -.35) * (k * 2 - 1), ry: Math.floor(u * 1.6) * .4, smile: 0, brow: .3 }; }],
  disco: [5.0, (u, t) => { const b = u * 7, up = Math.sin(b * .5) > 0; return { h: .76 + Math.abs(Math.cos(b * .5)) * .06, pitch: .05, st: .32, tw: up ? .35 : -.35, aL: [-.30, -.20, -.14], aR: up ? [.46, .66, -.06] : [-.34, -.24, -.32], rz: up ? .10 : -.10, smile: 1, brow: .6 }; }],
  hype: [4.0, (u, t) => { const b = Math.abs(Math.sin(u * 6)); return { h: .70 + b * .12, pitch: .14, y: b * .10, st: .30, aL: [-.44, .30 + b * .34, -.14], aR: [.44, .30 + b * .34, -.14], smile: 1, gasp: b * .5, brow: .8 }; }],
  guitar: [5.2, (u, t) => { const s = Math.sin(u * 15), w = Math.sin(u * 3.6); return { h: .72 + Math.abs(w) * .05, pitch: -.12 + w * .10, st: .40, tw: .30, aL: [-.46, .22 + w * .06, -.30], aR: [.10, -.10 + s * .10, -.36], rz: w * .12, smile: 1, gasp: .3, brow: .5 }; }],
  whirl: [3.6, (u, t, at) => { const q = ease(.3, 2.9, u); if (at(.4)) ring_(24, [0x5ff0ff, 0xffffff], .2, 6, 3); return { h: .58 + .2 * (1 - Math.sin(q * 3.14)), pitch: .10, st: .16, aL: [-.64, .06, 0], aR: [.64, .06, 0], ry: q * 6.283 * 4, smile: 1, brow: .4 }; }],
  laugh: [3.6, (u, t) => { const k = Math.sin(u * 17) * .02; return { h: .72 + k * 1.2, pitch: .22 + k * 2, aL: [-.20, -.14, -.34], aR: [.20, -.16, -.34], smile: 1, gasp: .7, brow: .7 }; }]
});
for (const [id, n, r, p, c] of [['robot', 'Robot', 2, 1500, 0x5fd8ff], ['disco', 'Disco Fever', 3, 2500, 0xff5fd2], ['hype', 'Hype', 2, 1200, 0xffc62e], ['guitar', 'Air Guitar', 3, 2800, 0xff7a3a], ['whirl', 'Whirlwind', 4, 4000, 0x5ff0ff], ['laugh', 'Big Laugh', 2, 1000, 0xffe14d]]) BPI.push({ t: 0, k: 'emote', id, n, r, co: p, c });
if (save.vip) { bpOwnAll(); for (const d of RIDERS) gain_(d.id); }
// ---------- mastery: goals that no diamond can buy ----------
save.ms = Object.assign({ p: save.top.reduce((s, q) => s + q.s, 0) || save.best, g: save.on.g }, save.ms);
for (const [id, n, r, ...mas] of [['champ', 'Grand Champion', 4, 'w', 100, 'Win 100 online races'], ['million', 'Golden Million', 5, 'p', 1000000, 'Score 1,000,000 points in total'], ['endless', 'Endless Surfer', 5, 'g', 500, 'Finish 500 online races']]) BPI.push({ t: 0, k: 'title', id, n, r, mas }); // each comes with diamonds
if (save.vip) bpOwnAll();
const MASG = 300, MAS = BPI.filter(d => d.mas), masNow = k => k == 'w' ? save.on.w : save.ms[k] || 0, masW = [];
function masCheck() { for (const d of MAS) if (!bpHas(d) && masNow(d.mas[0]) >= d.mas[1]) { gain_(bk(d)); if (d.ar) { store(); continue; } save.gems += MASG; masW.push(d); store(); } }
{ const fin = finish, rd = raceDone, menu = UI.menu; finish = function () { fin(); if (G.score > 0) { save.ms.p += Math.round(G.score); store(); } masCheck(); }; raceDone = function (L) { const n = save.on.g; rd(L); const m = L.find(q => q.me); if (m && !m.gone && L.length > 1 && !G.on.out) { save.ms.g++; store(); } masCheck(); };
  UI.menu = function () { menu.call(this); if (masW.length && !BP.on && !ON.scr && !(window.RV && RV.on)) { const c = masW.shift(); setTimeout(() => { UI.yay(); UI.toast(c.n, 'New title and ' + MASG + ' diamonds'); }, 500); } }; }
// the others see the creature too
async function remFx(id, k, f) {
  const o = G.on, v = o && rems.get(id); if (!v || v.gone || !v.rd) return; const n = performance.now(); v.fxT = v.fxT || {}; if (n - (v.fxT[k] || 0) < 600) return; v.fxT[k] = n; const g = v.g.position;
  if (k == 'rush' && RUSHB[v.p.b]) { if (!v.bst) { v.bst = beastOf(v.p.b); v.bst.visible = false; v.g.add(v.bst); } v.rT = RUSH.len; v.rK = v.rK || 0; }
}
{ const ev = ON.ev, rs = stepRems, re = raceEnd; ON.ev = function () { const e = ev.call(this), m = e.msg; e.msg = o => { if (m) m(o); if (o && o.t == 'fx' && o.k == 'rush') remFx(o.id, o.k, o.f); }; return e; };
  stepRems = function (dt) { rs(dt); for (const v of rems.values()) if (v.bst) { v.rT = G.on && G.on.pod ? 0 : Math.max(0, v.rT - dt); v.rK += ((v.rT > 0 ? 1 : 0) - v.rK) * (1 - Math.exp(-dt * 9)); const k = v.rK; v.bst.visible = k > .02; v.bst.scale.setScalar(Math.max(.001, k * .92)); const b = v.g.children[1]; if (b && b !== v.bst && !(G.on && G.on.pod)) b.visible = k < .5; if (k > .5 && Math.random() < .4) rushFx(v.g.position.x, v.g.position.y, v.g.position.z, v.p.b); } };
  raceEnd = function (q) { for (const v of rems.values()) { if (v.bst) { v.g.remove(v.bst); v.bst = null; const b = v.g.children[1]; if (b) b.visible = true; } } rushOff(); return re(q); }; }
// ---------- the shop ----------
const DEALS = [ // collections: a surfer and what goes with it
  { n: 'Dragon Heart', c: ['#ffb43a', '#d8280a'], L: [['skin', 'ember'], ['board', 'draco'], ['pet', 'ember'], ['emote', 'laugh']] }, { n: 'Purple Galaxy', c: ['#8a5aff', '#2a1a70'], L: [['skin', 'nova'], ['board', 'nebula'], ['pet', 'luma'], ['emote', 'whirl']] },
  { n: 'Arctic Thunder', c: ['#8fe0ff', '#2468d8'], L: [['skin', 'bolt'], ['board', 'aurora'], ['pet', 'solar'], ['emote', 'hype']] }, { n: 'Tiger Strike', c: ['#ffb02a', '#d8501a'], L: [['skin', 'dash'], ['board', 'titan'], ['pet', 'gizmo'], ['emote', 'robot']] }];
const dayK = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; }, dayLeft = () => { const d = new Date(); return Math.max(0, new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1) - d) / 1000 | 0; }, hms = s => `${s / 3600 | 0}h ${s / 60 % 60 | 0}m ${String(s % 60).padStart(2, '0')}s`;
const datOf = c => (c.k == 'skin' ? RIDERS : c.k == 'board' ? BOARDS : c.k == 'pet' ? PETS : [c]).find(d => d.id == c.id), listP = c => { const d = datOf(c); return c.sh ? [c.sh, 'g'] : c.co ? [c.co, 'c'] : d.gems ? [d.gems, 'g'] : [d.cost || 0, 'c']; };
const priceOf = (c, off = 0) => { const [p, u] = listP(c); return [off ? u == 'g' ? Math.max(1, Math.round(p * (1 - off / 100))) : Math.round(p * (1 - off / 100) / 10) * 10 : p, u]; }, pTxt = ([p, u], s = 18) => (u == 'g' ? IC.gem(s) : IC.coin(s)) + fmt(p);
const SHOP = {
  make(again) { const S = save.shop || {}, had = new Set(again ? (S.L || []).map(q => q[0] + q[1]) : []), G_ = k => [...LOCK(k)].filter(c => c.sh || c.co || c.base && listP(c)[0] > 0), pickN = (k, n, f = () => true) => { const A = G_(k).filter(f), sh = a => a.map(q => [Math.random(), q]).sort((x, y) => x[0] - y[0]).map(q => q[1]), fr = sh(A.filter(c => !bpHas(c) && !had.has(c.k + c.id))), ol = sh(A.filter(c => !bpHas(c) && had.has(c.k + c.id))), ow = sh(A.filter(bpHas)); return [...fr, ...ol, ...ow].slice(0, n); };
    let D = DEALS.map((_, i) => i).filter(i => !again || i != S.set), un = D.filter(i => DEALS[i].L.some(([k, id]) => !bpHas(lockGet(k, id)))); if (un.length) D = un; const set = D[Math.random() * D.length | 0], inS = c => !DEALS[set].L.some(q => q[0] == c.k && q[1] == c.id), L = [...pickN('skin', 1, c => c.sh && inS(c)), ...pickN('skin', 2, c => c.base), ...pickN('board', 2, inS), ...pickN('pet', 1, inS), ...pickN('emote', 2, inS)]; const cut = [0, 0, 10, 20, 0, 15, 0, 30];
    save.shop = { d: dayK(), set, rf: S.rf || 0, L: L.map(c => [c.k, c.id, cut[Math.random() * cut.length | 0]]) }; store(); },
  fix() { if (!save.shop || save.shop.d != dayK() || !DEALS[save.shop.set]) this.make(); }, canRf: () => Date.now() - (save.shop.rf || 0) >= 864e5 || save.shop.rf > Date.now(), rfLeft: () => Math.max(0, save.shop.rf + 864e5 - Date.now()) / 1000 | 0,
  set() { return DEALS[save.shop.set]; }, setL() { return this.set().L.map(([k, id]) => lockGet(k, id)); }, setP() { // a quarter off everything you do not have yet, in diamonds
    return Math.round(this.setL().filter(c => !bpHas(c)).reduce((s, c) => { const [p, u] = listP(c); return s + (u == 'g' ? p : p / 110); }, 0) * .75); },
  off(c) { const q = save.shop.L.find(q => q[0] == c.k && q[1] == c.id); return q ? q[2] : 0; }, today(c) { this.fix(); return save.shop.L.some(q => q[0] == c.k && q[1] == c.id) || this.set().L.some(q => q[0] == c.k && q[1] == c.id); },
  open(c) { this.fix(); BP.ask = 0; BP.from = 'menu'; BP.open('shop', c || this.setL()[0]); }
};
{ const act = BP.act, pick_ = BP.pick, stage = BP.stage, cam = BP.cam, close = BP.close, isOn = BP.isOn, open = UI.open, menu = UI.menu;
  const seen = () => save.shop && save.shop.d == dayK() && save.shop.sn == dayK();
  UI.open = function (k) { if (k == 'shop') { SHOP.fix(); save.shop.sn = dayK(); store(); return SHOP.open(); } if (k == 'shop1' || k == 'gems') { open.call(this, 'shop'); if (k == 'gems') { this.sub = 'gem'; this.draw(); } return; } return open.call(this, k); };
  UI.menu = function () { menu.call(this); const b = $('nav').querySelector('[data-k=shop]'); if (b && !seen()) b.insertAdjacentHTML('beforeend', '<i class="dot">!</i>'); for (const q of $('top').querySelectorAll('[data-k=shop]')) q.dataset.k = 'gems'; };
  BP.pick = function (c, q) { this.ask = 0; pick_.call(this, c, q); };
  BP.close = function () { rushOff(); return close.call(this); };
  BP.cam = function (tp, tl) { const v = G.pv, r = cam.call(this, tp, tl); if (v && v.k == 'board' && v.rush) { boardPivot.rotation.set(.12, Math.PI + v.ry, 0, 'YXZ'); boardPivot.position.set(0, 1.0, 0); const d = Math.hypot(tp.y - tl.y, tp.z), k = 1.36; const off = tl.y - 1.3; tp.set(0, 1.3 + off * k + 2.9 + Math.sin(v.rx) * 3, -Math.abs(tp.z) * k); tl.set(0, .8 + off * k, 0); } return r; };
  BP.stage = function () {
    const c = this.sel, v = G.pv, own = bpHas(c); let h = stage.call(this); const B = (k, val, n, on) => `<button data-p="${k}" data-v="${val}" class="${on ? 'on' : ''}">${n}</button>`;
    if (c.k == 'board' && RUSHB[c.id]) h = h.replace(/<\/h3>/, `</h3><div class="fms">${B('rushv', 0, 'Board', !v.rush)}${B('rushv', 1, RUSHB[c.id][1], v.rush)}</div><p>Rush Mode: its power wakes the creature</p>`);
    if (c.mas) { const n = Math.min(c.mas[1], masNow(c.mas[0])); h = h.replace(/<\/h3>/, `</h3><p>${c.mas[2]}</p><span class="pbar mpb"><u style="width:${n / c.mas[1] * 100}%"></u></span><p><b>${fmt(n)} / ${fmt(c.mas[1])}</b></p>`); }
    if (!own) { let b = ''; if (c.mas) b = `<button class="b lk" disabled>${LK} Earn it</button>`; else if (this.mode == 'shop' || c.t === 0 && SHOP.today(c)) { const p = priceOf(c, SHOP.off(c)), can = (p[1] == 'g' ? save.gems : save.coins) >= p[0]; b = `<button class="b ${this.ask ? 'g' : ''}" data-p="sbuy" ${can ? '' : 'disabled'}>${this.ask ? 'Confirm' : 'Buy'} ${pTxt(p, 20)}</button>`; } else if (c.t === 0) b = `<button class="b lk" disabled>${LK} ${c.ev ? 'Event only' : 'Item Shop'}</button>`; if (b) h = h.replace(/<div class="act">[\s\S]*?<\/div><\/div>$/, `<div class="act">${b}</div></div>`); }
    return h;
  };
  BP.shop = function () {
    SHOP.fix(); const S = SHOP.set(), L = SHOP.setL(), left = L.filter(c => !bpHas(c)), p = SHOP.setP(), sel = c => this.sel === c ? 'on' : '', rf = SHOP.canRf();
    const card = c => { const o = SHOP.off(c), own = bpHas(c); return `<button class="rw sc r${c.r} ${sel(c)}" data-p="pk" data-v="${c.k},${c.id}">${o && !own ? `<em class="sale">-${o}%</em>` : ''}${bpPic(c)}<b>${c.n.split(':')[0]}</b><span class="pr2">${own ? 'Owned' : (o ? `<s>${fmt(listP(c)[0])}</s>` : '') + pTxt(priceOf(c, o), 16)}</span></button>`; };
    return `${this.head('Item Shop', `New items in <b id="sht">${hms(dayLeft())}</b>`)}${this.stage()}<div class="low"><div class="grd shp"><div class="set" style="--a:${S.c[0]};--b:${S.c[1]}"><p><small>Collection</small><b>${S.n}</b></p><div>${L.map(c => `<button class="rw r${c.r} ${sel(c)}" data-p="pk" data-v="${c.k},${c.id}" aria-label="${c.n}">${bpPic(c)}${bpHas(c) ? `<em class="ok">${IC.check}</em>` : ''}</button>`).join('')}</div>${left.length ? `<button class="b" data-p="sset" ${save.gems >= p ? '' : 'disabled'}>${this.ask == 'set' ? 'Confirm' : left.length == L.length ? 'Buy all' : 'Buy the rest'} ${IC.gem(20)}${fmt(p)} <small>25% off</small></button>` : '<p class="cnt">You have the whole collection</p>'}</div>${save.shop.L.map(([k, id]) => lockGet(k, id)).filter(Boolean).map(card).join('')}</div><div class="sft"><button class="b w" data-p="srf" ${rf ? '' : 'disabled'}>${rf ? 'Refresh, 1 a day' : `Refresh in <span id="srf">${hms(SHOP.rfLeft())}</span>`}</button><button class="b w" data-p="spw">Powers</button></div></div>`;
  };
  const got = c => gain_(bk(c));
  BP.act = async function (a, v) {
    const c = this.sel; if (a == 'rushv') { G.pv.rush = +v; if (+v) G.pv.ry = 3.75; Snd.play(+v ? 'warp' : 'click'); if (+v) { G.fl = .2; ring_(30, [RUSHB[c.id][2].glow, 0xffffff], .6, 7, 5); } return this.draw(); }
    if (a == 'sbuy') { if (bpHas(c)) return; if (this.ask != 1) { this.ask = 1; Snd.play('click'); return this.draw(); } this.ask = 0; const p = priceOf(c, SHOP.off(c)), w = p[1] == 'g' ? 'gems' : 'coins'; if (save[w] < p[0]) return; save[w] -= p[0]; got(c); store(); UI.yay(); this.draw(); if (['skin', 'board', 'pet'].includes(c.k) && c.r > 2) return reveal(c, () => { this.pick(c, true); this.draw(); }); return UI.toast(c.n, 'Added to your locker'); }
    if (a == 'sset') { const p = SHOP.setP(), L = SHOP.setL().filter(q => !bpHas(q)); if (!L.length || save.gems < p) return; if (this.ask != 'set') { this.ask = 'set'; Snd.play('click'); return this.draw(); } this.ask = 0; save.gems -= p; L.forEach(got); store(); UI.yay(); this.draw(); this.sum = L; this.queue = L.filter(q => q.k != 'emote'); return this.next(); }
    if (a == 'srf') { if (!SHOP.canRf()) return; SHOP.make(true); save.shop.rf = Date.now(); save.shop.sn = dayK(); store(); Snd.play('warp'); this.pick(SHOP.setL()[0], true); this.draw(); return UI.toast('New items', 'Your next refresh is in 24 hours'); }
    if (a == 'spw') { this.close(); return UI.open('shop1'); } if (a == 'back' && this.mode == 'shop') { Snd.play('click'); return this.close(); } return act.call(this, a, v);
  };
  setInterval(() => { if (!BP.on || BP.mode != 'shop' || window.RV && RV.on) return; const s = dayLeft(), n = $('sht'), r = $('srf'); if (save.shop.d != dayK()) { SHOP.fix(); BP.pick(SHOP.setL()[0], true); return BP.draw(); } if (n) n.textContent = hms(s); if (r) { if (SHOP.canRf()) BP.draw(); else r.textContent = hms(SHOP.rfLeft()); } }, 1000);
  // the old surfer pages walk past what cannot be bought there
  const tabL = { riders: RIDERS, boards: BOARDS, pets: PETS }, ua = UI.act; UI.act = function (a, v) { const r = ua.call(this, a, v); const A = tabL[this.tab]; if (a == 'nav' && A) { let n = 0; while (A[this.idx].bp === -1 && n++ < 60) this.idx = (this.idx + (+v < 0 ? -1 : 1) + A.length) % A.length; this.draw(); } return r; };
  const uo = UI.draw; UI.draw = function () { const A = tabL[this.tab]; if (A && A[this.idx] && A[this.idx].bp === -1) this.idx = 0; const r = uo.call(this); if (A) for (const q of $('sheet').querySelectorAll('.sub')) if (/^\d+ \/ \d+$/.test(q.textContent)) q.textContent = `${this.idx + 1} / ${A.filter(d => d.bp !== -1).length}`; return r; };
}
{ // mastery in the profile
  const pr = ON.profile, act = ON.act; ON.profile = function () { return pr.call(this).replace('<h3>Records</h3>', `<h3>Mastery</h3><div class="mst">${MAS.map(d => { const n = Math.min(d.mas[1], masNow(d.mas[0])), ok = bpHas(d); return `<button data-o="mas" data-v="${d.id}" class="lr">${bpPic(d)}<span>${d.n}<small>${ok ? 'Earned' : d.mas[2]}</small><span class="pbar" style="display:block"><u style="width:${n / d.mas[1] * 100}%"></u></span></span><small>${ok ? IC.check : fmt(n) + ' / ' + (d.mas[1] >= 1e6 ? '1M' : d.mas[1])}</small></button>`; }).join('')}</div><h3>Records</h3>`); };
  ON.act = async function (a, v) { if (a == 'mas') { Snd.play('click'); await act.call(this, 'close'); BP.cat = 'title'; BP.from = 'menu'; return BP.open('inv', lockGet('title', v)); } return act.call(this, a, v); };
}
masCheck();
if (window.ready && G.s == 'menu') UI.menu();
