// SURF RUSH - menus, HUD, panels
const $ = i => document.getElementById(i);
const fmt = n => Math.round(n).toLocaleString('en-US');
const S = (p, s = 28, v = 24) => `<svg width="${s}" height="${s}" viewBox="0 0 ${v} ${v}" aria-hidden="true">${p}</svg>`;
const IC = {
  coin: (s = 24) => itPic('coin', s),
  gem: (s = 24) => itPic('gem', s),
  riders: S('<circle cx="12" cy="8" r="5" fill="#ffcf9f"/><path d="M6 8c0-8 12-8 12 0-3-3-8-3-12 0z" fill="#ff5a4e"/><path d="M3 23c0-10 18-10 18 0z" fill="#ffd23f"/>'),
  boards: S('<path d="M17 1c5 6 0 19-9 22C3 17 8 3 17 1z" fill="#fff"/><path d="M17 1c0 8-4 17-9 22" stroke="#ff5a4e" stroke-width="2.6" fill="none"/>'),
  shop: S('<path d="M3 9h18l-2 13H5z" fill="#ffd23f"/><path d="M7 11V7c0-7 10-7 10 0v4" stroke="#fff" stroke-width="2.4" fill="none"/>'),
  maps: S('<path d="M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3z" fill="#2fc4b2"/><path d="M9 2l6 3v17l-6-3z" fill="#ffe08a"/><path d="M12 6c-3 0-5 2-5 5 0 4 5 8 5 8s5-4 5-8c0-3-2-5-5-5z" fill="#ff3b4e"/><circle cx="12" cy="11" r="2" fill="#fff"/>'),
  pets: S('<ellipse cx="12" cy="16.500" rx="6" ry="5.200" fill="#ffd23f"/><ellipse cx="4.500" cy="11" rx="2.300" ry="3" fill="#ffd23f"/><ellipse cx="19.500" cy="11" rx="2.300" ry="3" fill="#ffd23f"/><ellipse cx="9" cy="5.800" rx="2.300" ry="3.200" fill="#ffd23f"/><ellipse cx="15" cy="5.800" rx="2.300" ry="3.200" fill="#ffd23f"/>'),
  chests: S('<path d="M2 11C2 4 6 3 12 3s10 1 10 8z" fill="#a9652f"/><path d="M2 12h20v9H2z" fill="#8a4d20"/><path d="M5 4h2.500v17H5zM16.500 4H19v17h-2.500zM2 10.500h20V13H2z" fill="#ffc62e"/><path d="M9.800 9h4.400v6.500H9.800z" fill="#ffe680"/><circle cx="12" cy="12" r="1.200" fill="#6a3a1a"/>'),
  mis: S('<rect x="3" y="2" width="18" height="21" rx="4" fill="#fff"/><path d="M7 9l2 2 4-4M7 16l2 2 4-4" stroke="#0fb5cf" stroke-width="2.6" fill="none"/><path d="M15 10h3M15 17h3" stroke="#0b2f4e" stroke-width="2"/>'),
  gift: S('<rect x="3" y="10" width="18" height="13" rx="2" fill="#b868ff"/><rect x="1" y="6" width="22" height="6" rx="2" fill="#d59bff"/><path d="M12 6v17M12 6C6 7 5 0 9 1c2 0 3 5 3 5s1-5 3-5c4-1 3 6-3 5z" stroke="#ffd23f" stroke-width="2.6" fill="none"/>'),
  top: S('<path d="M6 2h12v8c0 8-12 8-12 0z" fill="#ffd23f"/><path d="M6 4H2c0 6 2 7 5 7M18 4h4c0 6-2 7-5 7" stroke="#ffd23f" stroke-width="2.2" fill="none"/><path d="M10 15h4v4h3v3H7v-3h3z" fill="#fff"/>'),
  gear: S('<path d="M12 1v22M1 12h22M4 4l16 16M20 4L4 20" stroke="#0b2f4e" stroke-width="4"/><circle cx="12" cy="12" r="7.5" fill="#0b2f4e"/><circle cx="12" cy="12" r="3.2" fill="#fff"/>', 26),
  pause: S('<path d="M8 5v14M16 5v14" stroke="#0b2f4e" stroke-width="5" stroke-linecap="round"/>'),
  x: S('<path d="M6 6l12 12M18 6L6 18" stroke="#0b2f4e" stroke-width="4" stroke-linecap="round"/>', 24),
  l: S('<path d="M15 4l-8 8 8 8" stroke="#0b2f4e" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'),
  r: S('<path d="M9 4l8 8-8 8" stroke="#0b2f4e" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'),
  play: S('<path d="M6 3l15 9-15 9z" fill="#fff" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>', 32),
  check: S('<circle cx="12" cy="12" r="11" fill="#fff"/><circle cx="12" cy="12" r="9.5" fill="#1fb96b"/><path d="M7.5 12.3l3.200 3.200 5.800-6.300" stroke="#fff" stroke-width="2.800" fill="none" stroke-linecap="round" stroke-linejoin="round"/>', 24),
  bolt: S('<path d="M14 1L4 14h7l-2 9 11-14h-7z" fill="#ffd23f" stroke="#ffd23f" stroke-linejoin="round"/>', 34),
  arr: a => S(`<path transform="rotate(${a} 12 12)" d="M12 21V4M5 11l7-7 7 7" stroke="#ff5a4e" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`, 34)
};
const RAR = [['I zakonshëm', 'Common', '#7b8794'], ['I pazakontë', 'Uncommon', '#2f9e5b'], ['I rrallë', 'Rare', '#2477d4'], ['Epik', 'Epic', '#8b3fe0'], ['Legjendar', 'Legendary', '#b97700'], ['Mitik', 'Mythical', '#d4213a'], ['Sekret', 'Secret', '#2a1a5e'], ['Hyjnor', 'Divine', '#0a8f9c']];
const GIFT = [[100, 0], [0, 3], [200, 0], [300, 0], [0, 6], [500, 0], [1000, 15]];
const UI = {
  tab: '', idx: 0,
  boot() {
    $('px').innerHTML = IC.x; $('pz').innerHTML = IC.pause; 
    $('px').onclick = () => { Snd.play('click'); this.close(); }; $('pz').onclick = () => this.pause(); $('ab').onpointerdown = e => { e.preventDefault(); ability(); };
    $('play').onclick = () => { Snd.init(); Snd.play('warp'); ON.show('modes'); }; ON.boot();
    $('ld').onclick = e => this.tapLoad(e); $('sides').onclick = $('nav').onclick = e => { const b = e.target.closest('button'); if (b) { Snd.init(); Snd.play('click'); this.open(b.dataset.k); } };
    $('body').onclick = e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) this.act(b.dataset.a, b.dataset.v); };
    $('box').onclick = e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) this.act(b.dataset.a, b.dataset.v); };
    this.menu();
  },
  loadout: () => `<h3>${L('Nis me fuqi', 'Start with a power')}</h3><div>${Object.keys(BOOST).map(k => { const own = save.bst[k], on = picked.has(k), no = !on && !own && save.coins < pickCost() + BOOST[k]; return `<button data-b="${k}" class="${on ? 'on' : ''}" aria-pressed="${on}" ${no ? 'disabled' : ''}>${pic(k, 42)}<span>${L(...BNAME[k])}</span><small class="${own ? 'own' : ''}">${own ? L('Ke ', 'Own ') + own : IC.coin(16) + BOOST[k]}</small>${on ? '<span class="ck">' + IC.check + '</span>' : ''}</button>`; }).join('')}</div>`,
  tapLoad(e) { const b = e.target.closest('[data-b]'); if (!b || b.disabled) return; Snd.init(); Snd.play(picked.has(b.dataset.b) ? 'click' : 'power'); const k = b.dataset.b; if (!picked.delete(k)) picked.add(k); e.currentTarget.innerHTML = this.loadout(); },
  wallet: () => `<span class="chip">${IC.coin()}${fmt(save.coins)}</span> <span class="chip">${IC.gem()}${fmt(save.gems)}</span>`,
  menu() {
    document.documentElement.lang = save.lang; $('hud').hidden = true; $('box').hidden = true; $('sheet').hidden = true; $('menu').hidden = false; $('home').hidden = false; $('logo').hidden = false; $('ban').hidden = true; $('tip').hidden = true; G.view = 'home';
    const lv = level(), a = 120 * (lv - 1) ** 2, z = 120 * lv * lv;
    $('top').innerHTML = `<div class="lvl"><b>${lv}</b><div>${L('Niveli', 'Level')}<i><u style="width:${Math.max(4, (save.xp - a) / (z - a) * 100)}%"></u></i></div></div>${this.wallet()}<button class="i" id="gear" aria-label="${L('Cilësimet', 'Settings')}">${IC.gear}</button>`; $('gear').onclick = () => { Snd.init(); Snd.play('click'); this.open('set'); }; $('ld').innerHTML = this.loadout();
    $('play').innerHTML = IC.play + L('Luaj', 'Play');
    const claim = [...save.daily.l, ...save.weekly.l].some(m => m.p >= m.n && !m.done) || ACH.some((a, i) => (save.st[a[0]] || 0) >= a[1] && !save.ach.includes(i));
    const sd = (k, a, b, dot) => `<button data-k="${k}"><span>${IC[k].replace(/width="28" height="28"/, 'width="34" height="34"').replace(k == 'mis' ? 'fill="#fff"/>' : '\0', 'fill="#0fb5cf"/>').replace(k == 'mis' ? 'stroke="#0fb5cf"' : '\0', 'stroke="#fff"').replace(k == 'top' ? 'fill="#fff"' : '\0', 'fill="#0b2f4e"')}</span>${dot ? '<i></i>' : ''}${L(a, b)}</button>`;
    $('sides').innerHTML = `<div>${sd('gift', 'Dhurata', 'Gifts', save.gift.day != day())}${sd('mis', 'Misione', 'Missions', claim)}${sd('chests', 'Arkat', 'Chests', save.ch.w + save.ch.r + save.ch.a + save.ch.x > 0)}</div><div>${sd('maps', 'Hartat', 'Maps')}<button data-k="top"><span>${badge(save.rp, 40)}</span>${TIERS_R[tierOf(save.rp)][0]}</button></div>`;
    $('nav').innerHTML = [['riders', 'Surferat', 'Surfers'], ['boards', 'Dërrasat', 'Boards'], ['pets', 'Kafshët', 'Pets'], ['shop', 'Dyqani', 'Shop']].map(([k, a, b]) => `<button data-k="${k}">${IC[k]}${L(a, b)}</button>`).join('');
  },
  open(k) { this.tab = k; G.view = k; $('home').hidden = true; $('logo').hidden = true; $('top').parentElement.hidden = true; $('sheet').hidden = false; mkMissions(); if (k == 'riders') this.idx = RIDERS.findIndex(r => r.id == save.rider); if (k == 'boards') this.idx = BOARDS.findIndex(r => r.id == save.board); if (k == 'maps') this.idx = mapI(); if (k == 'pets') this.idx = Math.max(0, PETS.findIndex(p => p.id == save.pet)); if (k == 'chests') this.idx = Math.max(0, Object.keys(CHESTS).findIndex(c => save.ch[c] > 0)); this.sub = k == 'top' ? 'rank' : ''; G.selT = G.t; this.draw(); $('body').scrollTop = 0; },
  close() { dress(save.rider, save.board); store(); if (this.tab == 'maps') mapShow(mapI()); if (G.s == 'menu') this.menu(); else $('sheet').hidden = true; },
  price: d => d.gems ? IC.gem(22) + d.gems : IC.coin(22) + fmt(d.cost),
  can: d => d.gems ? save.gems >= d.gems : save.coins >= d.cost,
  draw() {
    const k = this.tab; let h = '', t = ''; $('wal').innerHTML = this.wallet(); $('wal').hidden = !['riders', 'boards', 'pets', 'chests', 'shop'].includes(k);
    if (k == 'riders' || k == 'boards') {
      const A = k == 'riders' ? RIDERS : BOARDS, d = A[this.idx], own = save.own.includes(d.id), on = d.id == (k == 'riders' ? save.rider : save.board); dress(k == 'riders' ? d.id : save.rider, k == 'boards' ? d.id : save.board); if (k == 'riders') for (const q of [1, A.length - 1]) loadRider(A[(this.idx + q) % A.length].id).catch(() => { });
      t = k == 'riders' ? L('Surferat', 'Surfers') : L('Dërrasat', 'Boards'); let mid;
      if (k == 'riders') mid = `<h3>${d.n}</h3><p class="sub">${d[save.lang]}</p>`;
      else { const r = RAR[d.r], a = ABIL[d.a][save.lang]; mid = `<span class="rar" style="background:${r[2]}">${L(r[0], r[1])}</span><h3>${d.n}</h3><div class="sup">${pic(d.a, 44)}<p><b>${a[0]}</b><br><span class="sub">${a[1]}</span></p></div>`; }
      h = `<div class="car"><button class="i" data-a="nav" data-v="-1" aria-label="${L('Para', 'Previous')}">${IC.l}</button><div>${mid}</div><button class="i" data-a="nav" data-v="1" aria-label="${L('Tjetër', 'Next')}">${IC.r}</button></div>`;
      h += own ? `<button class="b" data-a="use" ${on ? 'disabled' : ''}>${on ? L('Në përdorim', 'In use') : L('Zgjidh', 'Use')}</button>` : `<button class="b" data-a="buy" ${this.can(d) ? '' : 'disabled'}>${this.price(d)}</button>`;
      if (k == 'boards' && own) h += `<button class="b w" data-a="cust">Customize</button>`;
      if (k == 'boards' && own) { const l = save.bl[d.id] || 0, c = 400 * (l + 1); h += `<div class="row"><div>${L('Aftësia mbushet', 'Ability charges')} ${l * 10}% ${L('më shpejt', 'faster')}<div class="bar"><b style="width:${l * 20}%"></b></div></div>${l < 5 ? `<button class="b" data-a="bup" ${save.coins >= c ? '' : 'disabled'}>${IC.coin(20)}${fmt(c)}</button>` : L('Maksimumi', 'Max')}</div>`; }
      h += `<p class="sub" style="text-align:center">${this.idx + 1} / ${A.length}</p>`;
    }
    if (k == 'boards' && this.sub) { t = 'Customize'; h = workshop(this); }
    if (k == 'pets') { const d = PETS[this.idx], own = has('p:' + d.id), on = own && save.pet == d.id, r = RAR[d.r]; t = 'Pets'; h = `<div class="car"><button class="i" data-a="pnav" data-v="-1" aria-label="Previous">${IC.l}</button><div><span class="rar" style="background:${r[2]}">${r[1]}</span><h3>${d.n}</h3><p class="sub">${d.k}</p></div><button class="i" data-a="pnav" data-v="1" aria-label="Next">${IC.r}</button></div><div class="sup" style="justify-content:center"><p><b>${d.e}</b></p></div>` + (own ? `<button class="b" data-a="puse">${on ? 'Leave at home' : 'Take along'}</button>` : d.only ? `<button class="b" disabled>${d.only}</button>` : `<button class="b" data-a="pbuy" ${this.can(d) ? '' : 'disabled'}>${this.price(d)}</button>`) + `<p class="sub" style="text-align:center">${this.idx + 1} / ${PETS.length}</p>`; }
    if (k == 'chests') { t = 'Chests'; h = chestPanel(this); }
    if (k == 'maps') { t = 'Maps'; h = mapPanel(this); }
    if (k == 'shop') {
      t = L('Dyqani', 'Shop'); const N = { magnet: ['Magnet', 'Magnet'], x2: ['Pikë x2', 'Score x2'], rocket: ['Raketë', 'Rocket'], star: ['I pathyeshëm', 'Invincible'] };
      h = Object.keys(N).map(p => { const l = save.pw[p], c = 300 * (l + 1) * (l + 1); return `<div class="row">${pic(p, 40)}<div>${L(...N[p])}<br><small>${(POWERS[p] + l * 1.2).toFixed(1).replace('.', L(',', '.'))} ${L('sekonda', 'seconds')}</small><div class="bar"><b style="width:${l * 20}%"></b></div></div>${l < 5 ? `<button class="b" data-a="pup" data-v="${p}" ${save.coins >= c ? '' : 'disabled'}>${IC.coin(20)}${fmt(c)}</button>` : L('Maksimumi', 'Max')}</div>`; }).join('') + `<h3>${L('Fuqi për nisje', 'Starting powers')}</h3>` + Object.keys(BOOST).map(k => `<div class="row">${pic(k, 40)}<div>${L(...BNAME[k])}<br><small>${L('Ke', 'You own')} ${save.bst[k]}</small></div><button class="b" data-a="bst" data-v="${k}" ${save.coins >= BOOST[k] ? '' : 'disabled'}>${IC.coin(20)}${BOOST[k]}</button></div>`).join('') + `<div class="row"><div>10 ${L('gurë', 'gems')}<br><small>${L('Shkëmbe monedhat', 'Trade in coins')}</small></div><button class="b" data-a="gems" ${save.coins >= 1000 ? '' : 'disabled'}>${IC.coin(20)}1.000</button></div>`;
    }
    if (k == 'mis') {
      t = L('Misionet', 'Missions'); const li = (g, n) => `<h3>${n}</h3>` + save[g].l.map((m, i) => `<div class="row"><div>${misText(m)}<br><small>${fmt(m.p)} / ${fmt(m.n)}</small><div class="bar"><b style="width:${m.p / m.n * 100}%"></b></div></div>${m.done ? L('E marrë', 'Claimed') : `<button class="b" data-a="mis" data-v="${g},${i}" ${m.p >= m.n ? '' : 'disabled'}>${IC.coin(20)}${m.c}${m.g ? IC.gem(20) + m.g : ''}</button>`}</div>`).join('');
      const all = (g, n, c) => { const q = save[g], k = q.l.filter(m => m.done).length; return `<div class="row me">${IC.chests}<div>${n}<br><small>${k} of 3 claimed</small></div>${q.ch ? L('E marrë', 'Claimed') : `<button class="b" data-a="mall" data-v="${g},${c}" ${k < 3 ? 'disabled' : ''}>Claim</button>`}</div>`; }; h = li('daily', L('Sot', 'Today')) + all('daily', 'All three: a Wooden chest', 'w') + li('weekly', L('Këtë javë', 'This week')) + all('weekly', 'All three: the exclusive Weekly chest', 'x') + `<h3>${L('Arritjet', 'Achievements')}</h3>` + ACH.map((a, i) => { const p = Math.min(a[1], save.st[a[0]] || 0), got = save.ach.includes(i), M = MIS.find(m => m[0] == a[0]); return `<div class="row"><div>${L(a[2], a[3])}<br><small>${M ? M[save.lang == 'sq' ? 2 : 3].replace('#', fmt(a[1])) : L('Luaj 50 lojëra', 'Play 50 runs')}</small><div class="bar"><b style="width:${p / a[1] * 100}%"></b></div></div>${got ? L('E marrë', 'Claimed') : `<button class="b" data-a="ach" data-v="${i}" ${p >= a[1] ? '' : 'disabled'}>${IC.gem(20)}10</button>`}</div>`; }).join('');
    }
    if (k == 'gift') { t = L('Dhurata ditore', 'Daily gift'); const n = save.gift.n % 7, av = save.gift.day != day(); h = `<div class="days">${GIFT.map((g, i) => `<div class="${i < n ? 'got' : i == n && av ? 'now' : ''}">${L('Dita', 'Day')} ${i + 1}${g[0] ? IC.coin(30) : IC.gem(30)}<b class="n">${g[0] ? fmt(g[0]) : ''}${g[0] && g[1] ? ' + ' : ''}${g[1] ? g[1] + (g[0] ? ' ' + L('gurë', 'gems') : '') : ''}</b></div>`).join('')}</div><button class="b" data-a="gift" ${av ? '' : 'disabled'}>${av ? L('Merre dhuratën', 'Claim gift') : L('Kthehu nesër', 'Come back tomorrow')}</button>`; }
    if (k == 'top') { t = this.sub == 'rank' ? 'Rank' : 'Leaderboard'; h = rankPanel(this); }
    if (k == 'set') {
      t = L('Cilësimet', 'Settings'); const sg = (n, key, o) => `<div class="row"><div>${n}</div><div class="seg">${o.map(([v, l]) => `<button data-a="set" data-v="${key},${v}" class="${String(save[key]) == v ? 'on' : ''}">${l}</button>`).join('')}</div></div>`, oo = [['true', L('Po', 'On')], ['false', L('Jo', 'Off')]];
      h = sg(L('Muzika', 'Music'), 'music', oo) + sg(L('Efektet', 'Sounds'), 'sfx', oo) + sg(L('Dridhja', 'Vibration'), 'buzz', oo) + sg(L('Grafika', 'Graphics'), 'q', [['auto', 'Auto'], ['low', L('Ulët', 'Low')], ['mid', L('Mes', 'Mid')], ['high', L('Lartë', 'High')]]) + sg(L('Turbullim lëvizjeje', 'Motion blur'), 'mb', oo) + sg('FPS', 'fps', [['30', '30'], ['60', '60']]) + `${save.vip ? '' : '<button class="b w" data-a="me">Enter code</button>'}<div class="two"><button class="b w" data-a="svc">Copy progress</button><button class="b w" data-a="svp">Paste progress</button></div><button class="b w" data-a="tut">${L('Shfaq udhëzimet përsëri', 'Show the tutorial again')}</button><p class="sub">${L('Përparimi ruhet vetëm në këtë telefon.', 'Progress is saved on this phone only.')}</p><p class="sub" style="text-align:center">Created by j4nkoo${window.GV ? " · version " + GV : ""}</p>`;
    }
    $('pt').textContent = t; const st = $('body').scrollTop; $('body').innerHTML = h; $('body').scrollTop = st; if (k == 'top') rankWire();
  },
  // the owner's code. Only its fingerprint is stored here, so reading this file does not reveal it
  async code() {
    const i = $('cd'), m = $('cdm'), t = i.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (!t) return i.focus(); let h = '';
    try { h = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('foxsurf:' + t))), b => b.toString(16).padStart(2, '0')).join(''); } catch (e) { }
    if (h != '4919503225931930f0b8ec2e51b5b86904de5045cae5f72faaff2da623438b9b') { m.textContent = 'That code is not right'; Snd.play('warn'); return; }
    if (!save.vip) { save.coins = Math.max(save.coins, 1360); save.gems = Math.max(save.gems, 18); } save.vip = 1; ownAll(); store(); i.blur(); $('box').hidden = true; this.yay(); this.toast('Everything unlocked', 'Surfers, boards, pets and maps are yours'); this.menu(); this.open('riders');
  },
  act(a, v) {
    if (a == 'me') { this.box(`<h2>Enter code</h2><input id="cd" type="text" autocapitalize="characters" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="Code" style="font:900 19px Nunito,sans-serif;text-align:center;letter-spacing:1px;padding:14px 8px;border:3px solid #b9dfe9;border-radius:16px;background:#fff;color:#0b2f4e;width:100%;-webkit-user-select:text;user-select:text"><p class="sub" id="cdm" role="status"></p><button class="b" data-a="code">OK</button><button class="b w" data-a="cx">Close</button>`); $('cd').addEventListener('keydown', e => { e.stopPropagation(); if (e.key == 'Enter') this.code(); }); return $('cd').focus(); }
    if (a == 'code') return this.code(); if (a == 'cx') { $('box').hidden = true; return; } if (a == 'rq') { $('box').hidden = true; ON.drop(); return ON.show('hub'); }
    const A = this.tab == 'riders' ? RIDERS : BOARDS, d = A[this.idx]; Snd.play('click');
    if (a == 'mnav' || a == 'mgo') { this.idx = a == 'mgo' ? +v : (this.idx + +v + WORLDS.length) % WORLDS.length; return this.draw(); }
    if (a == 'map') { save.map = WORLDS[this.idx].id; Snd.play('power'); splash(0, 0, 1.4, 1.5); }
    if (a == 'pnav') { this.idx = (this.idx + +v + PETS.length) % PETS.length; G.selT = G.t; splash(0, 0, 1.1, 1.4); }
    if (a == 'puse') { const p = PETS[this.idx].id; save.pet = save.pet == p ? '' : p; Snd.play('power'); }
    if (a == 'pbuy') { const p = PETS[this.idx]; if (!this.can(p) || has('p:' + p.id)) return; if (p.gems) save.gems -= p.gems; else save.coins -= p.cost; gain_('p:' + p.id); return ceremony({ kind: 'pet', d: p }, 'New pet'); }
    if (a == 'chnav' && chestBox.t < 0) { const n = Object.keys(CHESTS).length; this.idx = (this.idx + +v + n) % n; G.selT = G.t; }
    if ((a == 'chopen' || a == 'chbuy') && chestBox.t < 0) { const k = chestBox.k, C = CHESTS[k]; if (a == 'chopen') { if (!save.ch[k]) return; save.ch[k]--; } else if (C.gems ? save.gems < C.gems : save.coins < C.coins) return; else if (C.gems) save.gems -= C.gems; else save.coins -= C.coins; chestBox.t = 0; chestBox.op = 0; chestBox.res = null; Snd.play('horn'); }
    if (a == 'cust') this.sub = 'h'; if (a == 'czx') this.sub = '';
    if (a == 'sub') { this.sub = v; if (v == 'nat' || v == 'world') { lb[v] = null; lb.err = ''; if (save.nm && (v == 'world' || save.cc)) lbLoad(v); } $('body').scrollTop = 0; }
    if (a == 'cz') { const [k, x] = v.split(','), z = save.cz[d.id] || (save.cz[d.id] = {}), free = x === '' || has(k + ':' + x) || k == 'h' && x == 0 || x == 'gloss'; if (!free) { if (save.coins < CZP[k] || x == 'prism' || x == 'comet') return; save.coins -= CZP[k]; gain_(k + ':' + x); this.yay(); } z[k] = k == 'h' ? +x : x == 'gloss' ? '' : x; czRefresh(d.id); if (k == 't') for (let i = 0; i < 40; i++) puff(rnd(-.5, .5), .5 + rnd(0, 2), rnd(-.2, .6), rnd(-2, 2), rnd(0, 4), 0, x ? TRAILS[x][1] : d.tr, rnd(.12, .34), rnd(.6, 1.2), 3, 3); }
    if (a == 'mall') { const [g, c] = v.split(','), q = save[g]; if (!q.ch && q.l.every(m => m.done)) { q.ch = 1; save.ch[c]++; this.yay(); store(); this.open('chests'); this.idx = Object.keys(CHESTS).indexOf(c); return this.draw(); } }
    if (a == 'fshare') return shareScore(); if (a == 'fadd') return askFriend(); if (a == 'fok') { const f = addFriend($('fc').value); if (!f) { $('fcm').textContent = 'That link does not work'; return Snd.play('warn'); } $('box').hidden = true; this.toast(f.n + ' added', fmt(f.s) + ' points'); }
    if (a == 'nav') { this.idx = (this.idx + +v + A.length) % A.length; G.selT = G.t; this.sub = ''; const c = this.tab == 'boards' ? A[this.idx].tr : 0xffd23f; for (let i = 0; i < 26; i++) { const q = i / 26 * 6.283; puff(Math.cos(q) * .9, .3, Math.sin(q) * .9, Math.cos(q) * 3, rnd(2, 6), Math.sin(q) * 3, i % 3 ? c : 0xffffff, .22, .9, 7, 3); } splash(0, 0, 1.1, 1.4); }
    if (a == 'use' || a == 'buy') { G.selT = G.t; G.cheer = G.t; } if (a == 'use') save[this.tab == 'riders' ? 'rider' : 'board'] = d.id;
    if (a == 'buy' && !d.bp && this.can(d)) { if (d.gems) save.gems -= d.gems; else save.coins -= d.cost; save.own.push(d.id); save[this.tab == 'riders' ? 'rider' : 'board'] = d.id; if (d.gems || d.cost >= 4500) return ceremony({ kind: this.tab == 'riders' ? 'rider' : 'board', d }, this.tab == 'riders' ? 'New surfer' : 'New board'); this.yay(); }
    if (a == 'bup') { const l = save.bl[d.id] || 0; save.coins -= 400 * (l + 1); save.bl[d.id] = l + 1; this.yay(); }
    if (a == 'pup') { const l = save.pw[v]; save.coins -= 300 * (l + 1) * (l + 1); save.pw[v]++; this.yay(); }
    if (a == 'bst') { save.coins -= BOOST[v]; save.bst[v]++; this.yay(); }
    if (a == 'gems') { save.coins -= 1000; save.gems += 10; this.yay(); }
    if (a == 'mis') { const [g, i] = v.split(','), m = save[g].l[i]; if (!m.done && m.p >= m.n) { m.done = true; save.coins += m.c; save.gems += m.g; this.yay(); } }
    if (a == 'ach' && !save.ach.includes(+v)) { save.ach.push(+v); save.gems += 10; this.yay(); }
    if (a == 'gift' && save.gift.day != day()) { const g = GIFT[save.gift.n % 7]; save.coins += g[0]; save.gems += g[1]; save.gift = { n: save.gift.n + 1, day: day() }; this.yay(); }
    if (a == 'set') { const [k, x] = v.split(','); save[k] = x == 'true' ? true : x == 'false' ? false : k == 'fps' ? +x : x; Snd.on.music = save.music; Snd.on.sfx = save.sfx; Snd.vol(); resize(); }
    if (a == 'svc') { const o = JSON.parse(JSON.stringify(save)); delete o.lbc; const t = 'FUX1.' + btoa(unescape(encodeURIComponent(JSON.stringify(o)))); const show = () => { this.box(`<h2>Your progress</h2><p class="sub">Hold the text, select all and copy it.</p><textarea readonly rows="5" class="fi">${t}</textarea><button class="b w" data-a="cx">Close</button>`); }; try { navigator.clipboard.writeText(t).then(() => this.box(`<h2>Copied</h2><p>Paste it into Notes and keep it. In the new app: Settings, Paste progress.</p><p class="sub">It holds your coins, items and player ID. Do not share it.</p><button class="b" data-a="cx">OK</button>`), show); } catch (e) { show(); } return; }
    if (a == 'svp') { this.box(`<h2>Paste progress</h2><p class="sub">This replaces what is on this app now.</p><textarea id="svt" rows="4" class="fi" aria-label="Progress text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false"></textarea><p class="sub" id="svm" role="status"></p><button class="b" data-a="svok">Load</button><button class="b w" data-a="cx">Close</button>`); $('svt').addEventListener('keydown', e => e.stopPropagation()); return; }
    if (a == 'svok') { let o = null; try { const m = $('svt').value.replace(/\s/g, '').match(/^FUX1\.([\w+/=]+)$/); o = JSON.parse(decodeURIComponent(escape(atob(m[1])))); } catch (e) { } if (!o || typeof o.coins != 'number' || typeof o.gems != 'number' || !Array.isArray(o.own) || !/^[a-z2-7]{9}$/.test(o.uid)) { $('svm').textContent = 'That text is not complete'; return Snd.play('warn'); } window.store = store = () => { }; localStorage.setItem(KEY, packSave(fairSave(o))); location.reload(); return; }
    if (a == 'tut') { save.tut = false; this.toast(L('Gati', 'Done'), L('Udhëzimet shfaqen në lojën tjetër', 'The tutorial shows on your next run')); }
    if (a == 'resume') return this.pause();
    if (a == 'home') { if (G.s == 'pause') finish(); toMenu(); return this.menu(); }
    if (a == 'again') return this.go();
    if (a == 'rev') { clearInterval(this.iv); $('box').hidden = true; return revive(); }
    if (a == 'no') { clearInterval(this.iv); return this.end(); }
    store(); if (!$('sheet').hidden) this.draw();
  },
  yay() { Snd.play('buy'); buzz(30); burst(0, 1.4, -.6, 34, [0xffd23f, 0xff5a4e, 0x2fd8ff, 0xffffff], 6, .24, 1.1); },
  go(scene) { payBoosts(); $('menu').hidden = true; $('box').hidden = true; startRun(mapI(), scene); },
  cin(on) { $('cin').hidden = !on; $('skip').textContent = L('Prek ekranin për ta kaluar', 'Tap to skip'); if (on) { $('hud').hidden = true; $('ban').hidden = true; $('tip').hidden = true; } },
  hud(on) { $('hud').hidden = !on; $('menu').hidden = true; $('hs').textContent = L('Rekordi', 'Best') + ' ' + fmt(save.best); $('ab').firstElementChild.innerHTML = pic(boardD.a, 44); $('ab').setAttribute('aria-label', ABIL[boardD.a][save.lang][0]); $('pz').setAttribute('aria-label', L('Pauzë', 'Pause')); this.c = {}; },
  put(id, v) { if (this.c[id] !== v) { this.c[id] = v; $(id).innerHTML = v; } },
  tick() {
    if (G.cin >= 0) return; if (G.on) return raceHud();
    this.put('sc', fmt(G.score)); this.put('cn', IC.coin() + fmt(G.got) + (G.gemsGot ? ' ' + IC.gem(20) + G.gemsGot : '') + crateHud()); this.put('ds', fmt(Math.max(0, G.D)) + ' m'); $('ab').style.setProperty('--v', G.abil.toFixed(2)); $('ab').classList.toggle('ok', G.abil >= 1);
    const RC = { magnet: '#ff6470', x2: '#a070ff', rocket: '#ff8a1f', star: '#ffd23f', shield: '#6cb6ff' }, ab = boardD.a, act = ['magnet', 'x2', 'rocket', 'star'].filter(k => G.fx[k] > 0 && k != ab); if (G.fx[ab] > 0) act.push(ab);
    this.put('fx', (G.second ? `<div style="--c:#7dff9b" role="img" aria-label="${L('Jetë e dytë', 'Second life')}"><span>${pic('second', 34)}</span></div>` : '') + (G.shield ? `<div style="--c:${RC.shield}" role="img" aria-label="${L('Mburojë', 'Shield')}"><span>${pic('shield', 34)}</span></div>` : '') + act.map(k => `<div data-k="${k}" style="--c:${RC[k] || '#4fd2ff'}"><span>${pic(k, 34)}</span><em></em></div>`).join(''));
    $('fx').querySelectorAll('[data-k]').forEach(b => { const k = b.dataset.k, m = Math.max(k == ab ? ABIL[k].d : 0, POWERS[k] ? POWERS[k] + save.pw[k] * 1.2 : 0), t = String(Math.ceil(G.fx[k])), e = b.lastElementChild; b.style.setProperty('--v', Math.min(1, G.fx[k] / m).toFixed(3)); if (e.textContent != t) e.textContent = t; b.classList.toggle('low', G.fx[k] < 1.6); });
    if (G.tut >= 0) { if (G.tut == 3 && G.abil < 1) G.abil = 1; const T = [[IC.arr(-90) + IC.arr(90), 'Rrëshqit majtas ose djathtas', 'Swipe left or right'], [IC.arr(0), 'Rrëshqit lart për të kërcyer', 'Swipe up to jump'], [IC.arr(180), 'Rrëshqit poshtë për t’u përkulur', 'Swipe down to duck'], [IC.bolt, 'Prek dy herë për aftësinë', 'Double-tap for your ability']][G.tut]; const h = !T || G.D > 230 ? '' : `<span>${T[0]}${L(T[1], T[2])}</span>`; if (this.c.tip !== h) { this.c.tip = h; $('tip').innerHTML = h; $('tip').hidden = !h; } if (!h) { G.tut = -1; save.tut = true; } }
  },
  show(cls, a, b, ms) { const e = $('ban'); e.className = cls; e.innerHTML = `<h2>${a}</h2><p>${b || ''}</p>`; e.hidden = false; clearTimeout(this.bt); this.bt = setTimeout(() => e.hidden = true, ms); },
  banner(x, c = 'ev') { this.show(c, x[0], x[1], 2400); },
  world(w) { if (G.ev) return; this.show('', w[save.lang], '', 1900); },
  pop(t) { $('pop').innerHTML = `<span>${t}</span>`; },
  toast(a, b) { const d = document.createElement('div'); d.innerHTML = `<b>${a}</b>${b}`; $('toast').replaceChildren(d); setTimeout(() => d.remove(), 2800); },
  pause(force) {
    if (G.on) { if (!force && !G.on.fin) this.box(`<h2>Leave the race?</h2><p class="sub">${G.on.k == 'r' ? 'You lose rating if you leave.' : 'The others keep racing.'}</p><button class="b c" data-a="cx">Keep racing</button><button class="b w" data-a="rq">Leave</button>`); return; }
    if (G.s == 'pause' && !force) { $('box').hidden = true; G.s = 'run'; Snd.playing = true; last = performance.now(); return; } if (G.s != 'run' || P.dead) return; G.s = 'pause'; Snd.playing = false;
    this.box(`<h2>${L('Pauzë', 'Paused')}</h2><button class="b c" data-a="resume">${L('Vazhdo', 'Resume')}</button><button class="b w" data-a="again">${L('Nga fillimi', 'Restart')}</button><button class="b w" data-a="home">${L('Menyja', 'Menu')}</button>`);
  },
  box(h) { $('box').innerHTML = `<section>${h}</section>`; $('box').hidden = false; },
  over() {
    if (G.on) return raceOut();
    $('tip').hidden = true; const c = reviveCost(); if (save.gems < c || G.rev > 2) return this.end(); let n = 5; clearInterval(this.iv);
    this.box(`<h2>${L('Të vazhdojmë?', 'Keep going?')}</h2><div class="big" id="cd">5</div><button class="b" data-a="rev">${L('Vazhdo', 'Continue')} ${IC.gem(22)}${c}</button><p class="sub">${L('Ke', 'You have')} ${save.gems} ${L('gurë', 'gems')}</p><button class="b w" data-a="no">${L('Jo, mbaro', 'No, finish')}</button>`);
    this.iv = setInterval(() => { if (--n <= 0) { clearInterval(this.iv); this.end(); } else $('cd').textContent = n; }, 1000);
  },
  end() {
    finish(); $('hud').hidden = true; if (G.newBest) Snd.play('win');
    this.box(`<h2>${G.newBest ? L('Rekord i ri!', 'New best!') : L('Fund loje', 'Game over')}</h2><div class="big">${fmt(G.score)}</div>${rankEnd()}<div class="tri"><div>${IC.coin(28)}<b>${fmt(G.got)}</b>${L('Monedha', 'Coins')}</div><div>${IC.gem(28)}<b>${G.gemsGot}</b>${L('Gurë', 'Gems')}</div><div>${IC.top.replace(/#fff/g, '#0fb5cf')}<b>${fmt(Math.max(0, G.D))}</b>${L('Metra', 'Metres')}</div></div>${crateEnd()}${G.lvUp ? `<p>${L('Arrite nivelin', 'You reached level')} ${G.lvUp}: +${G.lvUp * 50} ${L('monedha', 'coins')}, +2 ${L('gurë', 'gems')}</p>` : `<p class="sub">${L('Rekordi yt', 'Your best')}: ${fmt(save.best)}</p>`}<div class="load" id="ld2">${this.loadout()}</div><button class="b c" data-a="again">${L('Luaj përsëri', 'Play again')}</button><button class="b w" data-a="home">${L('Menyja', 'Menu')}</button>`); $('ld2').onclick = e => this.tapLoad(e);
  }
};
Snd.on.music = save.music; Snd.on.sfx = save.sfx;
const ownAll = () => { for (const r of [...RIDERS, ...BOARDS]) if (!save.own.includes(r.id)) save.own.push(r.id); for (const w of WORLDS) if (!hasMap(w.id)) save.maps.push(w.id); for (const k of [...PETS.map(p => 'p:' + p.id), ...HUES.slice(1).map(h => 'h:' + h), ...Object.keys(MATS).map(m => 'm:' + m), ...Object.keys(NEON).map(n => 'n:' + n), ...Object.keys(TRAILS).map(t => 't:' + t)]) gain_(k); if (typeof bpOwnAll != 'undefined') bpOwnAll(); };
// the opening film plays to its end, or until a tap. The rest of the game is prepared meanwhile
function titlePic() {
  let up = 0; try { up = sessionStorage.getItem('fz-up'); sessionStorage.removeItem('fz-up'); } catch (e) { } if (window.noIntro || up) return; SP.b = 1; setTimeout(buildLater, 300); $('lm').textContent = 'Tap to skip';
  return new Promise(ok => { let t = 0; const end = () => { clearInterval(t); SP.f = null; Snd.init(); const l = $('load'); l.classList.add('out'); setTimeout(ok, 210); }; if (SP.go || SP.over) return end(); t = setInterval(() => { if (SP.over || performance.now() - SP.t > 30000) end(); }, 120); SP.f = end; });
}
async function boot() {
  if (!save.crew2) { // the first surfers left the game: everyone who had one gets a new surfer worth at least as much, and what is then owned twice is paid back
    const M = { shark: ['reef', 9000], luna: ['luna', 800], bora: ['pip', 2500], nuk: ['koa', 5000], ninja: ['finn', 7000], frost: ['miso', 8000], racer: ['rio', 10000], vamp: ['ruby', 12000], toxic: ['ziggy', 14000], vex: ['bolt', 0, 50], astro: ['bolt', 0, 65], kraken: ['bolt', 0, 80], shade: ['dash', 0, 80], skeleton: ['dash', 0, 90], ghost: ['dash', 0, 100], santa: ['dash', 0, 100], nerea: ['splash', 0, 110], royal: ['rex', 0, 110], robo: ['splash', 0, 150], captain: ['bolt', 0, 100], abyssal: ['dash', 0, 120], coral: ['splash', 0, 180], storm: ['nova', 0, 240], aether: ['ember', 0, 300], angel: ['splash', 0, 160], demon: ['nova'], icedrag: ['bolt', 0, 180], firedrag: ['ember'], cyberx: ['dash', 0, 200], corrupt: ['nova'], oceang: ['splash', 0, 260], abyssgod: ['nova'], champ: ['nova', 0, 200], million: ['ember', 0, 300], endless: ['ember', 0, 300], kitsune: ['ember', 0, 300], northstar: ['ember', 0, 300], krampus: ['nova', 0, 220], nutcracker: ['rex', 0, 150], evergreen: ['splash', 0, 150], ginger: ['dash', 0, 110] };
    const was = save.own.filter(i => M[i]), key = i => BOARDS.some(b => b.id == i), had = new Set(save.own.filter(i => !M[i])); let c = 0, g = 0; for (const i of was) { const [to, a = 0, b = 0] = M[i]; if (had.has(to)) { if (!save.vip && i != 'shark') { c += a; g += b; } } had.add(to); if (i == 'shark' && !save.vip) c += a; }
    for (const [i, t] of [['champ', 'champ'], ['million', 'million'], ['endless', 'endless']]) if (was.includes(i)) had.add('b:title:' + t); for (const i of was) if (key(i)) had.add(i); had.add('kai'); had.add('reef'); save.own = [...had]; save.coins += c; save.gems += g; if (M[save.rider]) save.rider = M[save.rider][0]; if (save.eq && M[save.eq.ava] && !['captain', 'abyssal', 'coral', 'storm', 'aether'].includes(save.eq.ava)) save.eq.ava = M[save.eq.ava][0]; if (save.shop) save.shop.L = (save.shop.L || []).filter(q => q[0] != 'skin' || RIDERS.some(r => r.id == q[1])); save.crew2 = 1; if (was.length) save.crewN = [c, g]; store();
  }
  if (save.vip) ownAll(); // new surfers and boards too
  setTier(); setWorld(0, true);
  $('lm').textContent = L('Duke përgatitur surferin', 'Getting your surfer ready'); if (!RIDERS.some(r => r.id == save.rider)) save.rider = 'reef';
  try { await loadRider(save.rider).catch(() => loadRider(save.rider = 'reef')); } catch (e) { $('lm').textContent = L('Loja nuk u ngarkua. Kontrollo internetin dhe hape përsëri.', 'The game did not load. Check your connection and open it again.'); return; }
  await msReady; makeTextures(TQ.tex); await addScript('geo-0.js').catch(() => { }); if (mapI()) while (GP.length) await addScript(GP.shift()).catch(() => { }); const first = prewarm(); resize(); toMenu(); fallProps(); gateModel(); deepModel(); waveModel(); warm([...first, ...[fall.star, fall.pow, gate.g, deep.g, tube_.m].map(o => { const c = o.clone(); c.visible = true; return c; })]); UI.boot(); linkFriend(); update(.016); if (/[?&]room=/.test(location.search) || ON.wantRoom) window.noIntro = true; await Promise.race([Promise.all(PXW), new Promise(r => setTimeout(r, 3000))]); draw(); texCheck(); draw(); window.ready = true; await titlePic();
  $('load').classList.add('bye'); setTimeout(() => $('load').remove(), 600); if (!window.noIntro) { const l = $('logo'); l.classList.add('slam'); setTimeout(() => l.classList.remove('slam'), 900); } requestAnimationFrame(t => { last = t; frame(t); }); if (!SP.b) setTimeout(buildLater, 900); ON.invited();
  if ('caches' in window && navigator.serviceWorker && navigator.serviceWorker.controller) for (const r of RIDERS) if (save.own.includes(r.id) && r.id != 'dghost') for (const x of ['.js', '-a.webp', '-n.webp', '-m.webp']) { await inMenu(600); try { const u = 'h-' + r.id + x; if (!await caches.match(u, { ignoreSearch: true })) await (await fetch(u)).arrayBuffer(); } catch (e) { } await new Promise(r => setTimeout(r, 120)); } // the ones you own are stored on the phone, but only the one you use is unpacked
}
boot();
