// SURF RUSH - all sound is synthesised, so nothing has to download
const Snd = {
  c: null, on: { music: true, sfx: true }, step: 0, next: 0, playing: false, w: WORLDS[0], coinN: 0, coinT: 0, hot: 0,
  init() {
    if (this.c) { if (this.c.state == 'suspended') this.c.resume(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    try {
      const c = this.c = new A(); this.out = c.createDynamicsCompressor(); this.lpf = c.createBiquadFilter(); this.lpf.type = 'lowpass'; this.lpf.frequency.value = 20000; this.out.connect(this.lpf); this.lpf.connect(c.destination);
      this.mus = c.createGain(); this.fx = c.createGain(); this.mus.connect(this.out); this.fx.connect(this.out); this.vol();
      const b = this.nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const s = c.createBufferSource(); s.buffer = b; s.loop = true; const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 520; const g = this.seaG = c.createGain(); g.gain.value = .05; s.connect(f); f.connect(g); g.connect(this.fx); s.start();
      const loop = (ty, f) => { const s = c.createBufferSource(), q = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; s.loop = true; q.type = ty; q.frequency.value = f; g.gain.value = 0; s.connect(q); q.connect(g); g.connect(this.fx); s.start(0, Math.random()); return g; }; this.rainG = loop('highpass', 3800); this.rushG = loop('lowpass', 900);
      { // a soft hall, made of fading noise
        const n = c.sampleRate * 1.7 | 0, r = c.createBuffer(2, n, c.sampleRate); for (let k = 0; k < 2; k++) { const q = r.getChannelData(k); let z = 0; for (let i = 0; i < n; i++) { const e = i / n; z += ((Math.random() * 2 - 1) - z) * (.75 - .6 * e); q[i] = z * Math.pow(1 - e, 3.2) * Math.min(1, i / 300); } }
        const v = c.createConvolver(), g2 = c.createGain(); v.buffer = r; g2.gain.value = .55; v.connect(g2); g2.connect(this.fx); this.rv = v; }
      setInterval(() => this.tick(), 60);
    } catch (e) { this.c = null; }
  },
  under(on) { if (this.c) this.lpf.frequency.setTargetAtTime(on ? 620 : 20000, this.c.currentTime, .12); },
  vol() { if (!this.c) return; this.mus.gain.value = this.on.music ? .32 : 0; this.fx.gain.value = this.on.sfx ? .7 : 0; },
  tone(f, d, o = {}) {
    const c = this.c; if (!c) return; const t = o.at || c.currentTime, s = c.createOscillator(), g = c.createGain(); s.type = o.w || 'sine'; s.frequency.setValueAtTime(f, t); if (o.to) s.frequency.exponentialRampToValueAtTime(o.to, t + d);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(o.v || .2, t + (o.a || .008)); if (o.hd) g.gain.setValueAtTime(o.v || .2, t + d * o.hd); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(g); if (o.vb) { const l = c.createOscillator(), q = c.createGain(); l.frequency.value = o.vb[0]; q.gain.value = o.vb[1]; l.connect(q); q.connect(s.detune); l.start(t); l.stop(t + d); } if (o.rv && this.rv) { const q = c.createGain(); q.gain.value = o.rv; g.connect(q); q.connect(this.rv); }
    if (o.lp) { const l = c.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = o.lp; g.connect(l); l.connect(o.m ? this.mus : this.fx); } else g.connect(o.m ? this.mus : this.fx); s.start(t); s.stop(t + d + .02);
  },
  noise(d, f, v, o = {}) {
    const c = this.c; if (!c) return; const t = o.at || c.currentTime, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.nb; b.type = o.t || 'bandpass'; b.frequency.setValueAtTime(f, t); if (o.to) b.frequency.exponentialRampToValueAtTime(o.to, t + d);
    if (o.a) { g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + o.a); } else g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(b); b.connect(g); if (o.rv && this.rv) { const q = c.createGain(); q.gain.value = o.rv; g.connect(q); q.connect(this.rv); } g.connect(o.m ? this.mus : this.fx); s.start(t, Math.random()); s.stop(t + d);
  },
  play(k) {
    if (!this.c) return; const T = this.tone.bind(this), N = this.noise.bind(this), n = this.c.currentTime;
    if (k == 'coin') { if (n - this.coinT > .7) this.coinN = 0; this.coinT = n; const f = 880 * Math.pow(2, [0, 2, 4, 7, 9, 12, 14, 16][Math.min(7, this.coinN++)] / 12); T(f, .09, { w: 'square', v: .05 }); T(f * 1.5, .16, { w: 'square', v: .04, at: n + .05 }); }
    if (k == 'gem') [0, 4, 7, 12, 16].forEach((s, i) => T(1046 * Math.pow(2, s / 12), .2, { v: .1, at: n + i * .05 }));
    if (k == 'jump') { T(260, .22, { to: 620, w: 'triangle', v: .2 }); N(.25, 900, .22, { to: 2600 }); }
    if (k == 'land') { N(.35, 1400, .35, { to: 300, t: 'lowpass' }); }
    if (k == 'duck') T(420, .16, { to: 180, w: 'triangle', v: .16 });
    if (k == 'move') N(.16, 1500, .16, { to: 700 });
    if (k == 'power') [0, 5, 9, 12].forEach((s, i) => T(523 * Math.pow(2, s / 12), .16, { w: 'square', v: .07, at: n + i * .06 }));
    if (k == 'smash') { N(.4, 900, .5, { to: 120, t: 'lowpass' }); T(160, .25, { to: 50, w: 'square', v: .16 }); }
    if (k == 'crash') { N(.8, 1800, .7, { to: 90, t: 'lowpass' }); T(220, .6, { to: 40, w: 'sawtooth', v: .2 }); [7, 4, 0, -5].forEach((s, i) => T(330 * Math.pow(2, s / 12), .28, { w: 'triangle', v: .14, at: n + .35 + i * .16 })); }
    if (k == 'join') [0, 7, 12].forEach((s, i) => T(587 * Math.pow(2, s / 12), .26, { w: 'triangle', v: .13, at: n + i * .07, rv: .5 }));
    if (k == 'leave') [7, 0].forEach((s, i) => T(440 * Math.pow(2, s / 12), .24, { w: 'triangle', v: .11, at: n + i * .09, rv: .4 }));
    if (k == 'beep') { T(523, .22, { v: .30, rv: .5 }); T(1046, .10, { v: .07 }); }
    if (k == 'go') { for (const s of [0, 4, 7, 12]) T(523 * Math.pow(2, s / 12), .7, { w: 'triangle', v: .13, rv: .6 }); N(.7, 500, .35, { to: 4200, a: .05, rv: .4 }); T(90, .5, { to: 40, v: .4 }); }
    if (k == 'pass') { T(660, .10, { to: 990, w: 'triangle', v: .15 }); T(990, .16, { w: 'triangle', v: .12, at: n + .08, rv: .3 }); }
    if (k == 'lose') T(494, .20, { to: 330, w: 'triangle', v: .11 });
    if (k == 'warp') { N(.55, 300, .40, { to: 5200, a: .30, rv: .6 }); N(1.3, 6000, .22, { to: 500, a: .04, at: n + .30, rv: .7 }); T(70, .8, { to: 34, v: .45, at: n + .28 }); T(220, .5, { to: 1320, w: 'triangle', v: .10, a: .2, rv: .6 }); [0, 7, 12, 16, 19, 24].forEach((s, i) => T(392 * Math.pow(2, s / 12), .9, { v: .075, at: n + .34 + i * .055, rv: .8 })); }
    // the fall, one sound for each moment of it
    if (k == 'bonk') { T(190, .26, { to: 46, v: .55 }); T(560, .09, { to: 410, w: 'triangle', v: .30, rv: .4 }); T(842, .06, { to: 640, w: 'triangle', v: .16, at: n + .012, rv: .4 }); N(.07, 2600, .34, { to: 700 }); N(.35, 6500, .07, { t: 'highpass', at: n + .02, rv: .5 }); }
    if (k == 'fall') { T(1250, .94, { to: 330, w: 'sine', v: .14, a: .05, hd: .72, vb: [7.5, 38], rv: .45 }); T(2500, .94, { to: 660, w: 'sine', v: .025, a: .08, hd: .7, vb: [7.5, 38], rv: .3 }); N(.95, 500, .10, { to: 1900, a: .5 }); }
    if (k == 'bigsplash') { T(105, .55, { to: 32, v: .70 }); N(.16, 5200, .55, { to: 900, t: 'lowpass' }); N(1.25, 3600, .72, { to: 240, t: 'lowpass', a: .02, rv: .5 }); N(1.5, 5200, .18, { t: 'highpass', a: .10, at: n + .06, rv: .6 }); N(.8, 900, .20, { to: 300, at: n + .30, a: .15 });
      for (let i = 0; i < 13; i++) { const f = 380 + Math.random() * 900; T(f, .07 + Math.random() * .05, { to: f * 2.1, v: .035 + Math.random() * .05, at: n + .22 + Math.pow(Math.random(), .7) * 1.05, rv: .6 }); } // drops falling back
      for (let i = 0; i < 6; i++) { const f = 130 + i * 22 + Math.random() * 40; T(f, .11, { to: f * 2, v: .13, at: n + .14 + i * .062, lp: 700 }); } } // bubbles
    if (k == 'slap') { N(.12, 1700, .36, { to: 500, t: 'lowpass', rv: .3 }); T(150, .10, { to: 80, w: 'triangle', v: .22 }); }
    if (k == 'pop') { T(310, .10, { to: 980, v: .24, rv: .4 }); N(.45, 2600, .22, { to: 500, t: 'lowpass', rv: .4 }); [0, 1].forEach(i => T(620 + i * 240, .08, { to: 1300 + i * 300, v: .07, at: n + .10 + i * .07, rv: .5 }));
      [[.42, 16, .10], [.56, 12, .10], [.70, 9, .10], [.84, 4, .11]].forEach(([d, s, v]) => { const f = 523 * Math.pow(2, s / 12); T(f, .5, { v, at: n + d, rv: .7 }); T(f * 4, .14, { v: v * .22, at: n + d, rv: .5 }); }); // small bells, stepping down
      for (const s of [0, 4, 7, 11, 16]) T(261.6 * Math.pow(2, s / 12), 1.5, { w: 'triangle', v: .055, a: .03, at: n + 1.12 + s * .012, rv: .7, lp: 2400 }); }
    if (k == 'spit') { N(.34, 2300, .10, { to: 3400, a: .03 }); for (let i = 0; i < 6; i++) T(700 + Math.random() * 700, .05, { to: 1500, v: .035, at: n + .10 + i * .055, rv: .4 }); }
    if (k == 'click') T(700, .07, { to: 1000, w: 'triangle', v: .14 });
    if (k == 'buy') [0, 4, 7, 12].forEach((s, i) => T(660 * Math.pow(2, s / 12), .25, { w: 'triangle', v: .14, at: n + i * .08 }));
    if (k == 'horn') { for (const f of [55, 82.5, 110]) T(f, 1.8, { w: 'sawtooth', v: .16, a: .3, lp: 500 }); N(2, 200, .4, { to: 900, t: 'lowpass' }); }
    if (k == 'warn') { T(880, .1, { w: 'square', v: .05 }); T(880, .1, { w: 'square', v: .05, at: n + .16 }); }
    if (k == 'boom') { N(.7, 700, .7, { to: 60, t: 'lowpass' }); T(110, .5, { to: 30, v: .4 }); }
    if (k == 'win') [0, 4, 7, 12, 7, 12, 16].forEach((s, i) => T(523 * Math.pow(2, s / 12), .22, { w: 'square', v: .06, at: n + i * .09 }));
  },
  tick() {
    const c = this.c; if (!c || !this.playing || c.state != 'running') { this.next = 0; return; }
    if (!this.next || this.next < c.currentTime - .3) this.next = c.currentTime + .05;
    const w = this.w, sp = 60 / (w.bpm * (this.hot ? 1.15 : 1)) / 4;
    while (this.next < c.currentTime + .18) {
      const s = this.step++, b = s % 16, bar = (s / 16 | 0), root = w.key + w.ch[bar % 4], t = this.next, F = m => 440 * Math.pow(2, (m - 69) / 12);
      if (b % 8 == 0 || (this.hot && b % 4 == 0)) this.tone(120, .16, { to: 45, v: .5, at: t, m: 1 });
      if (b % 8 == 4) this.noise(.12, 1900, .22, { at: t, m: 1 });
      if (b % 2 == 0) this.noise(.03, 7500, b % 4 == 2 ? .13 : .06, { at: t, m: 1, t: 'highpass' });
      if ([0, 3, 6, 10, 12].includes(b)) this.tone(F(root - 24), .2, { w: 'sawtooth', v: .26, at: t, m: 1, lp: 420 });
      const h = Math.sin((bar % 8) * 7.3 + b * 3.1); if (b % 2 == 0 && h > -.45) { const n = w.sc_[Math.abs(Math.floor(h * 9 + b)) % 5]; this.tone(F(w.key + 12 + n + (h > .6 ? 12 : 0)), .2, { w: w.wv, v: w.wv == 'sine' || w.wv == 'triangle' ? .16 : .06, at: t, m: 1, lp: 2600 }); }
      if (b == 0) for (const n of [0, 7, 12]) this.tone(F(root - 12 + n), sp * 15, { w: 'triangle', v: .07, a: .12, at: t, m: 1 });
      this.next += sp;
    }
  }
};
