// =============================================================================
// Sound: everything synthesized with WebAudio (no files, works under file://).
// Short effects per power type, deaths, UI clicks, and a quiet wind / drone ambience.
// M or the speaker button mutes; the choice is remembered per browser.
// =============================================================================
const SFX = { master: 0.5, reverb: 0.22, windWorld: 0.5, windBattle: 0.3, gustAhead: 60, loopSeconds: 11, fade: 0.75 };
const Sfx = {
  ctx: null, master: null, bus: null, amb: null, muted: false, volume: 1,
  init() {
    // Off by default (sound is opt-in via M or the speaker button); the choice is remembered.
    this.muted = true;
    try { this.muted = localStorage.getItem('harmbringer_sound') !== 'on'; const v = parseFloat(localStorage.getItem('harmbringer_volume')); if (v >= 0 && v <= 1.5) this.volume = v; } catch (e) { /* ignore */ }
    const start = () => { this.ensure(); window.removeEventListener('pointerdown', start); window.removeEventListener('keydown', start); };
    window.addEventListener('pointerdown', start); window.addEventListener('keydown', start);
    // Hidden tab, minimized window or a closed panel: silence; back again: resume. Leaving the page closes the audio.
    const pause = () => { if (this.ctx && this.ctx.state === 'running') this.ctx.suspend(); };
    const resume = () => { if (this.ctx && this.ctx.state === 'suspended' && !document.hidden) this.ctx.resume(); };
    document.addEventListener('visibilitychange', () => (document.hidden ? pause() : resume()));
    window.addEventListener('blur', pause); window.addEventListener('focus', resume);
    window.addEventListener('pagehide', () => this.close());
    // A soft tick for every button.
    document.addEventListener('click', e => { if (this.ctx && e.target && e.target.closest && e.target.closest('button')) this.click(); }, true);
  },
  close() {
    if (this.amb && this.amb.timer) clearInterval(this.amb.timer);
    if (this.ctx) { try { this.ctx.close(); } catch (e) { /* ignore */ } }
    this.ctx = this.amb = this.master = this.bus = null;
  },
  ensure() {
    if (this.ctx) return this.ctx;
    if (this.muted) return null;                     // no audio context at all while the sound is off
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    this.setup(new AC());
    this.ambience(game.mode === 'battle' ? 'battle' : 'world');
    return this.ctx;
  },
  // Builds the mixer on a context (also used with an offline context to measure the sounds):
  // effects -> bus -> master -> limiter -> out, plus a small hall on the bus.
  setup(c) {
    this.ctx = c;
    const lim = c.createDynamicsCompressor(); lim.threshold.value = -14; lim.knee.value = 10; lim.ratio.value = 5; lim.attack.value = 0.004; lim.release.value = 0.25;
    this.master = c.createGain(); this.master.gain.value = SFX.master * this.volume; this.master.connect(lim).connect(c.destination);
    this.bus = c.createGain(); this.bus.connect(this.master);
    const sr = c.sampleRate;
    // Hall: decaying noise as impulse response.
    const n = Math.floor(sr * 1.8), ir = c.createBuffer(2, n, sr);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.8); }
    const verb = c.createConvolver(); verb.buffer = ir; const send = c.createGain(); send.gain.value = SFX.reverb;
    this.bus.connect(send).connect(verb).connect(this.master);
    // Short white noise for hits; long pink and brown loops for the wind (a short loop is heard as a pulse).
    const w = c.createBuffer(1, sr * 2, sr), wd = w.getChannelData(0);
    for (let i = 0; i < wd.length; i++) wd[i] = Math.random() * 2 - 1;
    this.noise = w; this.pink = this.makeLoop('pink'); this.brown = this.makeLoop('brown');
  },
  // Noise loop whose tail is cross-faded into its head, so the seam cannot be heard.
  makeLoop(kind) {
    const c = this.ctx, sr = c.sampleRate, n = Math.floor(sr * SFX.loopSeconds), buf = c.createBuffer(1, n, sr), d = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, last = 0;
    for (let i = 0; i < n; i++) {
      const w = Math.random() * 2 - 1;
      if (kind === 'brown') { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; }
      else {                                                    // pink noise after Paul Kellet
        b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.969 * b2 + w * 0.153852; b3 = 0.8665 * b3 + w * 0.3104856;
        b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898;
        d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11; b6 = w * 0.115926;
      }
    }
    const x = Math.floor(sr * SFX.fade);
    for (let i = 0; i < x; i++) { const k = i / x; d[i] = d[i] * Math.sqrt(k) + d[n - x + i] * Math.sqrt(1 - k); }   // equal power
    return buf;
  },
  toggle() {
    this.muted = !this.muted;
    try { localStorage.setItem('harmbringer_sound', this.muted ? 'off' : 'on'); } catch (e) { /* ignore */ }
    if (this.muted) this.close();   // switched off: close it completely
    if (!this.muted) this.ensure();
    const b = document.getElementById('btnSound'); if (b) b.textContent = this.muted ? 'Ton: aus (M)' : 'Ton: an (M)';
    UI.toast(this.muted ? 'Ton aus' : 'Ton an');
  },
  setVolume(v) {
    this.volume = Math.max(0, Math.min(1.5, v));
    try { localStorage.setItem('harmbringer_volume', String(this.volume)); } catch (e) { /* ignore */ }
    if (this.master) this.master.gain.setTargetAtTime(SFX.master * this.volume, this.ctx.currentTime, 0.05);
  },
  // A little chance in every sound: the same hit never sounds exactly the same twice.
  vary(x, pct = 0.07) { return x * (1 + (Math.random() * 2 - 1) * pct); },
  env(g, t, a, peak, dur) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); },
  tone(freq, dur, type = 'sine', peak = 0.3, slide = 0, delay = 0, attack = 0.01) {
    const c = this.ctx; if (!c || this.muted) return;
    const t = c.currentTime + delay, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq * slide), t + dur);
    this.env(g, t, attack, peak, dur); o.connect(g).connect(this.bus); o.start(t); o.stop(t + dur + 0.05);
  },
  hiss(dur, freq, q = 1, peak = 0.3, delay = 0, type = 'bandpass') {
    const c = this.ctx; if (!c || this.muted) return;
    const t = c.currentTime + delay, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noise; f.type = type; f.frequency.value = freq; f.Q.value = q;
    this.env(g, t, 0.005, peak, dur); s.connect(f).connect(g).connect(this.bus); s.start(t, Math.random()); s.stop(t + dur + 0.05);
  },
  // A buzzy voice through a low-pass: horns, groans.
  voice(freq, dur, cutoff, peak, slide = 0, delay = 0, attack = 0.06) {
    const c = this.ctx; if (!c || this.muted) return;
    const t = c.currentTime + delay, o = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(freq, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq * slide), t + dur);
    f.type = 'lowpass'; f.frequency.value = cutoff; f.Q.value = 1;
    this.env(g, t, attack, peak, dur); o.connect(f).connect(g).connect(this.bus); o.start(t); o.stop(t + dur + 0.05);
  },
  hit(power) {
    if (!this.ensure()) return;
    const v = x => this.vary(x);
    switch (power) {
      case 'SOUL': this.tone(v(520), 0.55, 'sine', 0.16, 0.4); this.tone(v(780), 0.45, 'triangle', 0.07, 0.5); this.hiss(0.5, v(2600), 5, 0.04); break;
      case 'HOLY': this.tone(v(880), 0.9, 'sine', 0.13); this.tone(v(1320), 0.7, 'sine', 0.07); this.tone(v(1760), 0.5, 'sine', 0.035); break;
      case 'ARCANE': case 'CHAOS': this.tone(v(300), 0.35, 'sawtooth', 0.06, 2.2); this.hiss(0.25, v(3000), 4, 0.08); break;
      case 'FIRE': this.hiss(0.55, v(900), 0.7, 0.5); this.hiss(0.3, v(2400), 1.5, 0.18, 0.04); this.tone(v(90), 0.3, 'sine', 0.2, 0.6); break;
      case 'POISON': this.hiss(0.4, v(1800), 6, 0.12); this.tone(v(180), 0.25, 'sine', 0.1, 0.7); break;
      case 'PIERCE': this.hiss(0.1, v(2600), 2, 0.45); this.tone(v(2100), 0.16, 'sine', 0.09); this.tone(v(3170), 0.11, 'sine', 0.05); this.tone(v(150), 0.1, 'sine', 0.3, 0.6); break;
      case 'SHOT': this.hiss(0.12, v(1800), 0.7, 0.6); this.tone(v(60), 0.5, 'sine', 0.5, 0.4); this.hiss(0.9, v(220), 0.7, 0.25, 0.04, 'lowpass'); break;
      case 'SIEGE': this.tone(v(70), 0.55, 'sine', 0.45, 0.5); this.hiss(0.35, v(300), 1, 0.3); this.hiss(0.6, v(140), 0.8, 0.2, 0.05, 'lowpass'); break;
      case 'HEAL': this.tone(v(660), 0.4, 'sine', 0.11, 1.5); this.tone(v(990), 0.35, 'sine', 0.05, 1.5, 0.08); break;
      case 'REND': this.hiss(0.16, v(1500), 1.2, 0.26); this.hiss(0.1, v(3400), 2, 0.1, 0.03); this.tone(v(120), 0.15, 'sine', 0.3, 0.5); break;
      default: this.tone(v(105), 0.2, 'sine', 0.42, 0.5); this.hiss(0.12, v(650), 1, 0.24); this.hiss(0.08, v(180), 0.8, 0.2, 0, 'lowpass');   // blunt
    }
  },
  death() { if (this.ensure()) { this.voice(this.vary(150, 0.15), 0.7, 520, 0.09, 0.4); this.tone(this.vary(85), 0.5, 'sine', 0.2, 0.45, 0.12); this.hiss(0.45, 380, 1, 0.13, 0.1); } },
  click() { if (this.ensure()) this.hiss(0.035, 2400, 3, 0.28); },
  ping() { if (this.ensure()) { this.tone(660, 0.6, 'sine', 0.15); this.tone(990, 0.8, 'sine', 0.12, 0, 0.18); } },   // coop: someone joined
  ability() { if (this.ensure()) { this.tone(this.vary(440), 0.5, 'triangle', 0.11, 1.8); this.hiss(0.45, 5000, 3, 0.045); this.tone(this.vary(220), 0.6, 'sine', 0.07, 0.5); } },
  // One step on the battlefield: bones clack, flesh thuds, ghosts are silent. Louder units step louder.
  step(u) {
    if (!this.ctx || this.muted || !u || !u.def) return;
    const loud = Math.min(4, u.def.noise || 0); if (!loud || u.def.spectral || u.def.flying) return;
    const p = 0.1 + 0.09 * loud;
    if (/skelett|knochen|bogner|schleuderer|gruft|huenen|totenjaeger/.test(u.type)) { this.hiss(0.04, this.vary(1900, 0.2), 7, p * 1.3); this.hiss(0.05, this.vary(260, 0.2), 1, p, 0, 'lowpass'); }
    else this.hiss(0.07, this.vary(170, 0.2), 0.8, p * 2, 0, 'lowpass');
    if (u.def.size >= 3) this.tone(this.vary(60), 0.14, 'sine', 0.045 * loud, 0.6);
  },
  // Church bell: a strike of inharmonic partials that ring out slowly.
  bell(base = 196) {
    if (!this.ensure()) return;
    for (const [r, p, d] of [[0.5, 0.12, 3.2], [1, 0.16, 2.6], [1.19, 0.085, 2.0], [1.5, 0.06, 1.6], [2, 0.07, 1.3], [2.51, 0.035, 0.9], [3.01, 0.025, 0.7]]) this.tone(base * r, d, 'sine', p, 0, 0, 0.004);
    this.hiss(0.05, 2200, 1.5, 0.12);
  },
  // A guard raises the alarm: two short horn calls.
  horn() { if (this.ensure()) { this.voice(294, 0.32, 1100, 0.14); this.voice(392, 0.5, 1300, 0.16, 0, 0.3); } },
  // Battle won / lost.
  fanfare(won) {
    if (!this.ensure()) return;
    if (won) { this.voice(147, 1.6, 700, 0.1, 0, 0, 0.25); this.voice(220, 1.4, 800, 0.075, 0, 0.35, 0.25); this.tone(74, 1.8, 'sine', 0.15, 0, 0, 0.2); }
    else { this.voice(131, 1.8, 480, 0.085, 0.7, 0, 0.3); this.tone(65, 2.0, 'sine', 0.13, 0.7, 0, 0.3); }
  },
  drum() { if (this.ensure()) { this.tone(this.vary(72), 0.3, 'sine', 0.3, 0.55); this.hiss(0.08, 200, 0.8, 0.12, 0, 'lowpass'); } },
  // Looping ambience. World: wind over the heath. Battle: quieter wind and a slowly beating drone.
  // The wind has four layers of filtered noise (rumble, body, a moving whoosh, a thin whistle in
  // strong gusts); gusts rise and fall at random and are scheduled ahead on the audio clock.
  ambience(kind) {
    const c = this.ctx; if (!c) return;
    if (this.amb) {
      const old = this.amb; clearInterval(old.timer);
      try { old.out.gain.setTargetAtTime(0, c.currentTime, 0.4); } catch (e) { /* ignore */ }
      setTimeout(() => { for (const s of old.sources) { try { s.stop(); } catch (e) { /* ignore */ } } }, 2500);
    }
    const out = c.createGain(); out.gain.value = 0; out.connect(this.master);
    out.gain.setTargetAtTime(kind === 'battle' ? SFX.windBattle : SFX.windWorld, c.currentTime, 1.2);
    const A = this.amb = { kind, out, sources: [], until: c.currentTime };
    const src = (buf, offset) => { const s = c.createBufferSource(); s.buffer = buf; s.loop = true; s.loopEnd = buf.duration - SFX.fade; s.start(0, offset); A.sources.push(s); return s; };
    const filt = (type, f, q) => { const x = c.createBiquadFilter(); x.type = type; x.frequency.value = f; x.Q.value = q; return x; };
    const gain = v => { const g = c.createGain(); g.gain.value = v; return g; };
    A.rumble = gain(0.2); src(this.brown, 1.7).connect(filt('lowpass', 130, 0.5)).connect(A.rumble).connect(out);
    A.lps = []; A.bodies = [];
    [[0, -0.6], [5.3, 0.6]].forEach(([off, side]) => {            // two different stretches of noise, left and right
      const lp = filt('lowpass', 420, 0.4), g = gain(0.14); let x = src(this.pink, off).connect(lp).connect(g);
      if (c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = side; x = x.connect(p); }
      x.connect(out); A.lps.push(lp); A.bodies.push(g);
    });
    A.bp = filt('bandpass', 420, 1.1); A.whoosh = gain(0.1);
    let tail = src(this.pink, 3.9).connect(A.bp).connect(A.whoosh);
    if (c.createStereoPanner) {                                   // the gusts drift slowly from side to side
      const pan = c.createStereoPanner(), lfo = c.createOscillator(), depth = gain(0.6);
      lfo.frequency.value = 0.045; lfo.connect(depth).connect(pan.pan); lfo.start(); A.sources.push(lfo); tail = tail.connect(pan);
    }
    tail.connect(out);
    A.bw = filt('bandpass', 1500, 10); A.whistle = gain(0); src(this.pink, 6.4).connect(A.bw).connect(A.whistle).connect(out);
    if (kind === 'battle') {
      const g = gain(0.045); g.connect(out);
      for (const f of [55, 55.6, 82.5]) { const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = f; o.connect(g); o.start(); A.sources.push(o); }
    }
    this.gusts(A, SFX.gustAhead);
    A.timer = setInterval(() => { if (!this.ctx || this.amb !== A) { clearInterval(A.timer); return; } if (A.until - this.ctx.currentTime < SFX.gustAhead / 2) this.gusts(A, SFX.gustAhead); }, 10000);
  },
  // Schedules gusts from A.until for `seconds`: mostly a light breeze, now and then a strong blow.
  gusts(A, seconds) {
    const c = this.ctx; let t = Math.max(A.until, c.currentTime); const end = t + seconds;
    while (t < end) {
      const k = Math.pow(Math.random(), 1.7), rise = 1.2 + Math.random() * 3.2, hold = 0.8 + Math.random() * 4.5, tc = rise / 3;
      A.rumble.gain.setTargetAtTime(0.14 + 0.2 * k, t, tc);
      for (const g of A.bodies) g.gain.setTargetAtTime(0.08 + 0.24 * k, t, tc);
      for (const f of A.lps) f.frequency.setTargetAtTime(300 + 520 * k, t, tc);
      A.whoosh.gain.setTargetAtTime(0.03 + 0.4 * k, t, tc);
      A.bp.frequency.setTargetAtTime(300 + 760 * k, t, tc);
      A.whistle.gain.setTargetAtTime(k > 0.55 ? 0.09 * (k - 0.55) / 0.45 : 0, t, tc * 1.5);
      A.bw.frequency.setTargetAtTime(1050 + 900 * k + Math.random() * 300, t, rise);
      t += rise + hold;
    }
    A.until = t;
  }
};

