/* LUKE CARDER · RAILWAY VOID — effetti sonori sintetizzati con WebAudio (nessun file audio).
   Treno (rombo + "tum-tum" dei giunti), galleria (pressione, eco), carte, trappole, stati, passi, porta, voci a "blip". */
window.SFX = (function () {
  const VOL = .3;   /* volume generale: 30% */
  let ac = null, master, sfxBus, ambBus, verb, verbIn, white, brown;
  let muted = false, started = false, tunnel = 0, tunnelTarget = 0, speed = 1, nextClack = 0, timer = 0;
  let rumbleG, rumbleF, hissG, hissF, droneG;
  const R = (a, b) => a + Math.random() * (b - a);

  function init() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return true; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
    ac = new AC();
    master = ac.createGain(); master.gain.value = muted ? 0 : VOL; master.connect(ac.destination);
    sfxBus = ac.createGain(); sfxBus.gain.value = 1; sfxBus.connect(master);
    ambBus = ac.createGain(); ambBus.gain.value = 1; ambBus.connect(master);
    /* rumore bianco e bruno */
    const n = ac.sampleRate * 3;
    white = ac.createBuffer(1, n, ac.sampleRate); brown = ac.createBuffer(1, n, ac.sampleRate);
    const w = white.getChannelData(0), b = brown.getChannelData(0); let last = 0;
    for (let i = 0; i < n; i++) { const x = Math.random() * 2 - 1; w[i] = x; last = (last + .02 * x) / 1.02; b[i] = last * 3.5; }
    /* riverbero sintetico (coda di rumore che decade) */
    const len = ac.sampleRate * 2.6, ir = ac.createBuffer(2, len, ac.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
    verb = ac.createConvolver(); verb.buffer = ir; verbIn = ac.createGain(); verbIn.gain.value = .22; verbIn.connect(verb);
    const vo = ac.createGain(); vo.gain.value = .8; verb.connect(vo); vo.connect(master);
    return true;
  }
  function src(buf, loop) { const s = ac.createBufferSource(); s.buffer = buf; s.loop = !!loop; if (loop) s.loopStart = 0; return s; }
  function out(node, wet) { node.connect(sfxBus); if (wet) { const g = ac.createGain(); g.gain.value = wet; node.connect(g); g.connect(verbIn); } }
  /* burst di rumore filtrato */
  function noise(t, dur, type, f, q, gain, wet, fEnd, attack) {
    if (!ac) return; const s = src(white), fl = ac.createBiquadFilter(), g = ac.createGain();
    fl.type = type; fl.frequency.setValueAtTime(f, t); if (fEnd) fl.frequency.exponentialRampToValueAtTime(fEnd, t + dur); fl.Q.value = q || 1;
    const a = attack || .004; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(gain, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(fl); fl.connect(g); out(g, wet); s.start(t, Math.random() * 2, dur + .05);
  }
  function tone(t, f, dur, type, gain, fEnd, wet, attack) {
    if (!ac) return; const o = ac.createOscillator(), g = ac.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (fEnd) o.frequency.exponentialRampToValueAtTime(fEnd, t + dur);
    const a = attack || .005; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(gain, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); out(g, wet); o.start(t); o.stop(t + dur + .05);
  }
  const now = () => ac.currentTime;
  const ok = () => ac && !muted;

  /* ---------- ambiente: treno ---------- */
  function startAmbient() {
    if (!init() || started) return; started = true;
    const t = now();
    const r = src(brown, true), rf = ac.createBiquadFilter(); rf.type = 'lowpass'; rf.frequency.value = 150; rumbleF = rf;
    rumbleG = ac.createGain(); rumbleG.gain.value = .55; r.connect(rf); rf.connect(rumbleG); rumbleG.connect(ambBus); r.start(t);
    const h = src(white, true), hf = ac.createBiquadFilter(); hf.type = 'bandpass'; hf.frequency.value = 850; hf.Q.value = .5; hissF = hf;
    hissG = ac.createGain(); hissG.gain.value = .035; h.connect(hf); hf.connect(hissG); hissG.connect(ambBus); h.start(t);
    /* drone cupo di sottofondo */
    droneG = ac.createGain(); droneG.gain.value = 0; droneG.connect(ambBus); const dv = ac.createGain(); dv.gain.value = .5; droneG.connect(dv); dv.connect(verbIn);
    for (const [f, d] of [[55, 0], [82.5, 6], [110.4, -5]]) {
      const o = ac.createOscillator(), fl = ac.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = d; fl.type = 'lowpass'; fl.frequency.value = 260;
      const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = .07 + Math.random() * .05; lg.gain.value = 90; l.connect(lg); lg.connect(fl.frequency); l.start(t);
      o.connect(fl); fl.connect(droneG); o.start(t);
    }
    clearInterval(timer); timer = setInterval(schedule, 90); nextClack = now() + .3;
  }
  function clack(t, amp) {
    const a = amp * (1 + tunnel * .9);
    noise(t, .07, 'lowpass', 700 + tunnel * 300, .8, .22 * a, .12 + tunnel * .45, null, .002);
    tone(t, 82, .12, 'sine', .3 * a, 48, .1);
    noise(t + .095, .06, 'lowpass', 560, .8, .16 * a, .1 + tunnel * .4, null, .002);
    tone(t + .095, 74, .1, 'sine', .22 * a, 44, .1);
  }
  function schedule() {
    if (!ac || muted) { if (ac) nextClack = Math.max(nextClack, now()); return; }
    tunnel += (tunnelTarget - tunnel) * .06;
    const t = now();
    rumbleG.gain.setTargetAtTime(.5 + tunnel * .5, t, .3); rumbleF.frequency.setTargetAtTime(150 + tunnel * 90, t, .3);
    hissG.gain.setTargetAtTime(.032 + tunnel * .07, t, .3); hissF.frequency.setTargetAtTime(850 - tunnel * 450, t, .3);
    while (nextClack < t + .25) { clack(Math.max(nextClack, t), R(.7, 1)); nextClack += (.5 + R(-.02, .03)) / speed; }
  }
  const setSpeed = v => { speed = v; };
  function drone(v) { if (droneG) droneG.gain.setTargetAtTime(v, now(), 1.2); }
  /* fischio lontano */
  function whistle() {
    if (!ok()) return; const t = now() + .05;
    for (const [d, f, dur] of [[0, 392, .5], [.62, 330, 1.5]]) {
      const o = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain(), lp = ac.createBiquadFilter(), vib = ac.createOscillator(), vg = ac.createGain();
      o.type = o2.type = 'triangle'; o.frequency.value = f; o2.frequency.value = f * 1.26; lp.type = 'lowpass'; lp.frequency.value = 1400;
      vib.frequency.value = 5; vg.gain.value = 4; vib.connect(vg); vg.connect(o.frequency); vib.start(t + d); vib.stop(t + d + dur + .3);
      g.gain.setValueAtTime(.0001, t + d); g.gain.linearRampToValueAtTime(.05, t + d + .12); g.gain.setValueAtTime(.05, t + d + dur * .7); g.gain.exponentialRampToValueAtTime(.0001, t + d + dur);
      o.connect(lp); o2.connect(lp); lp.connect(g); out(g, 1.4); o.start(t + d); o2.start(t + d); o.stop(t + d + dur + .1); o2.stop(t + d + dur + .1);
    }
  }
  /* galleria: pressione in entrata, eco; uscita con risucchio */
  function tunnelIn() {
    if (!ok()) return; const t = now(); tunnelTarget = 1;
    noise(t, 2.2, 'bandpass', 160, 1.2, .5, .9, 900, .9);
    tone(t + .3, 48, 2.4, 'sine', .35, 36, .8, .8);
  }
  function tunnelOut() {
    if (!ok()) return; const t = now(); tunnelTarget = 0;
    noise(t, 2.0, 'bandpass', 1000, 1, .45, .6, 180, .35);
    tone(t, 60, 1.6, 'sine', .25, 40, .5, .3);
  }
  const tunnelAmount = () => tunnel;

  /* ---------- carte ---------- */
  const card = {
    place() { if (!ok()) return; const t = now(); noise(t, .09, 'bandpass', 2400, .9, .22, .1); noise(t, .12, 'lowpass', 500, .8, .35, .08); tone(t, 130, .13, 'sine', .35, 55, .06); },
    slide() { if (!ok()) return; const t = now(); noise(t, .22, 'bandpass', 3200, .7, .09, .05, 1500, .05); },
    draw() { if (!ok()) return; const t = now(); noise(t, .14, 'bandpass', 4200, .8, .1, .05, 1800, .02); noise(t + .1, .06, 'highpass', 5000, .8, .05); },
    shuffle() { if (!ok()) return; const t = now(); for (let i = 0; i < 16; i++) noise(t + i * .055 + R(0, .02), .06, 'bandpass', R(2500, 5000), .9, R(.06, .12), .04); noise(t + .95, .1, 'lowpass', 600, .8, .25); },
    hover() { if (!ok()) return; noise(now(), .03, 'bandpass', 4500, 1, .035); },
    select() { if (!ok()) return; const t = now(); noise(t, .05, 'bandpass', 3000, 1, .09); tone(t, 520, .06, 'triangle', .05, 700); },
    cancel() { if (!ok()) return; tone(now(), 360, .09, 'triangle', .06, 240); },
    err() { if (!ok()) return; const t = now(); tone(t, 150, .14, 'square', .06, 110); },
    destroy() { if (!ok()) return; const t = now(); noise(t, .5, 'bandpass', 2600, .8, .2, .3, 400); tone(t, 220, .4, 'sawtooth', .07, 60, .3); },
    flip() { if (!ok()) return; const t = now(); noise(t, .08, 'highpass', 4000, .6, .12); }
  };
  /* ---------- trappole, stati, punti ---------- */
  const fx = {
    bomb() { if (!ok()) return; const t = now(); noise(t, 1.3, 'lowpass', 900, .6, .8, .6, 70, .005); tone(t, 110, .9, 'sine', .7, 32, .4, .005); noise(t, .12, 'highpass', 1500, .7, .3); },
    fuse() { if (!ok()) return; const t = now(); noise(t, .4, 'highpass', 3500, .8, .08, .1); },
    spike() { if (!ok()) return; const t = now(); tone(t, 1600, .25, 'triangle', .1, 1000, .4); tone(t, 2400, .2, 'triangle', .06, 1700, .4); noise(t, .06, 'highpass', 5000, .8, .2); },
    web() { if (!ok()) return; const t = now(); noise(t, .4, 'bandpass', 1500, 3, .1, .2, 600); tone(t, 700, .3, 'sine', .04, 350); },
    ice() { if (!ok()) return; const t = now(); for (let i = 0; i < 7; i++) tone(t + i * .045, R(2400, 5200), .35, 'sine', .045, null, .6); noise(t, .5, 'highpass', 5200, .6, .1, .4); },
    poison() { if (!ok()) return; const t = now(); for (let i = 0; i < 5; i++) { const f = R(260, 520); tone(t + i * .09 + R(0, .04), f, .1, 'sine', .08, f * 2, .3); } noise(t, .5, 'bandpass', 900, 2, .06, .1); },
    block() { if (!ok()) return; const t = now(); tone(t, 90, .25, 'square', .1, 60, .2); noise(t, .12, 'lowpass', 900, 1, .3); },
    dig() { if (!ok()) return; const t = now(); noise(t, .35, 'lowpass', 700, .8, .25, .1); noise(t + .3, .35, 'lowpass', 600, .8, .2, .1); },
    up() { if (!ok()) return; const t = now(); tone(t, 660, .16, 'triangle', .06, null, .25); tone(t + .08, 990, .3, 'triangle', .06, null, .35); },
    down() { if (!ok()) return; const t = now(); tone(t, 330, .22, 'triangle', .07, 180, .2); },
    aura() { if (!ok()) return; const t = now(); tone(t, 440, 1, 'sine', .05, 660, .8, .3); tone(t, 663, 1, 'sine', .035, 990, .8, .3); },
    coffee() { if (!ok()) return; const t = now(); tone(t, 1900, .5, 'sine', .08, null, .5); tone(t + .02, 2850, .35, 'sine', .04, null, .5); noise(t, .08, 'bandpass', 3500, 2, .12); card.slide(); },
    boom() { if (!ok()) return; fx.bomb(); }
  };
  /* ---------- interfaccia, passi, porta, sedia ---------- */
  const ui = {
    click() { if (!ok()) return; const t = now(); tone(t, 520, .07, 'triangle', .07, 360); noise(t, .03, 'highpass', 3000, 1, .05); },
    blip(who) {
      if (!ok()) return; const t = now();
      if (who === 'shadow') { tone(t, R(78, 92), .075, 'sawtooth', .05, null, .3, .004); noise(t, .06, 'lowpass', 300, 1, .05); }
      else if (who === 'stranger') tone(t, R(150, 185), .05, 'square', .028);
      else tone(t, R(300, 380), .045, 'triangle', .04);
    },
    step() { if (!ok()) return; const t = now(); noise(t, .09, 'lowpass', R(220, 340), .8, .32, .15); tone(t, R(60, 75), .1, 'sine', .22, 40, .1); },
    door() {
      if (!ok()) return; const t = now();
      noise(t, .9, 'bandpass', 420, 2.5, .11, .35, 260, .12); tone(t, 95, .9, 'sawtooth', .025, 70, .2, .2);
      noise(t + .9, .07, 'lowpass', 1400, 1, .3); tone(t + .9, 190, .08, 'square', .05, 120);
    },
    creak() { if (!ok()) return; const t = now(); tone(t, 190, .55, 'sawtooth', .02, 130, .2, .1); noise(t, .5, 'bandpass', 700, 6, .04, .15, 450, .12); },
    heart() { if (!ok()) return; const t = now(); for (const d of [0, .26, 1.1, 1.36]) tone(t + d, 62, .2, 'sine', .45, 36, .1, .006); },
    lose() { if (!ok()) return; const t = now(); for (const f of [110, 130.8, 164.8]) tone(t, f, 3.4, 'sine', .12, f * .8, .9, .4); tone(t, 55, 3.6, 'sawtooth', .05, 44, .6, .4); },
    win() { if (!ok()) return; const t = now(); [392, 494, 587, 784].forEach((f, i) => tone(t + i * .11, f, .8, 'triangle', .08, null, .6)); },
    stinger() { if (!ok()) return; const t = now(); tone(t, 49, 2.6, 'sawtooth', .09, 38, .8, .05); noise(t, 1.6, 'lowpass', 400, 1, .22, .7, 80, .02); }
  };
  function setMuted(m) { muted = m; if (master) master.gain.setTargetAtTime(m ? 0 : VOL,ac.currentTime, .05); }
  return { init, startAmbient, setSpeed, drone, whistle, tunnelIn, tunnelOut, tunnelAmount, card, fx, ui, setMuted, isMuted: () => muted, ctx: () => ac };
})();
