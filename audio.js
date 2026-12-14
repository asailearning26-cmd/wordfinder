// ------------------------------------------------------------
// WORDFINDER AUDIO
// An original, synthesized soundtrack: a soft, jaunty tune in C major with a
// marimba-style melody over an "oom-pah" bass and chord pattern, plus a
// ticking-clock sound for the last 10 seconds of a round.
//
// Everything is generated live with the Web Audio API. There are no samples
// and no third-party recordings, so there is nothing to license or credit.
// The tune and sounds were written for this project.
//
// Browsers only allow sound after a user gesture, so GameAudio.init() /
// startMusic() must be called from a click handler (the Start button does).
// ------------------------------------------------------------
(function (root) {

  // ---------- Composition ----------

  const BPM = 100;
  const STEP = 60 / BPM / 2;          // one eighth note, in seconds
  const STEPS_PER_BAR = 8;

  // Bass notes are [root, fifth]; stab is the chord played on the off-beats.
  const CHORDS = {
    C:  { bass: [48, 55], stab: [64, 67, 72] },
    Am: { bass: [45, 52], stab: [64, 69, 72] },
    F:  { bass: [41, 48], stab: [65, 69, 72] },
    G:  { bass: [43, 50], stab: [62, 67, 71] }
  };

  // 16 bars: an 8-bar verse, then an 8-bar answer that resolves back to C.
  const PROGRESSION = [
    'C', 'Am', 'F',  'G',  'C', 'Am', 'F', 'G',
    'F', 'C',  'G',  'Am', 'F', 'C',  'G', 'C'
  ];

  // Melody, one array of 8 eighth-note slots per bar (MIDI note, 0 = rest).
  const MELODY = [
    [76, 0, 79, 76, 72, 0, 76, 0],
    [72, 0, 76, 81, 76, 0, 72, 0],
    [77, 0, 81, 77, 72, 0, 69, 0],
    [74, 0, 79, 74, 71, 0, 67, 0],
    [76, 0, 79, 0, 84, 0, 79, 76],
    [81, 0, 76, 0, 72, 76, 81, 0],
    [77, 0, 81, 0, 84, 0, 81, 77],
    [79, 0, 74, 0, 71, 74, 79, 0],
    [81, 0, 77, 0, 72, 0, 77, 81],
    [79, 0, 76, 0, 72, 0, 76, 79],
    [83, 0, 79, 0, 74, 0, 79, 83],
    [81, 0, 76, 0, 72, 0, 76, 0],
    [77, 0, 81, 0, 84, 0, 81, 0],
    [79, 0, 84, 0, 79, 0, 76, 0],
    [74, 0, 79, 0, 83, 0, 79, 74],
    [76, 0, 79, 0, 72, 0, 67, 72]   // pickup notes lead back into bar 1
  ];

  const TOTAL_STEPS = PROGRESSION.length * STEPS_PER_BAR; // 128 steps = ~38 seconds

  // ---------- Levels ----------

  const MUSIC_LEVEL = 0.55;      // music bus gain while playing normally
  const MUSIC_DUCKED = 0.3;      // music bus gain during the last 10 seconds
  const SFX_LEVEL = 0.4;       // clock ticks: clearly audible over the ducked music, never startling

  function midiToFreq(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  // ---------- Instruments ----------

  // Marimba-like pluck: a sine plus a fast-fading 4th partial.
  function playMallet(ctx, dest, midi, t, vel) {
    const f = midiToFreq(midi);
    const out = ctx.createGain();
    out.connect(dest);
    out.gain.setValueAtTime(0.0001, t);
    out.gain.linearRampToValueAtTime(vel, t + 0.005);
    out.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);

    const body = ctx.createOscillator();
    body.type = 'sine';
    body.frequency.value = f;
    body.connect(out);

    const partial = ctx.createOscillator();
    partial.type = 'sine';
    partial.frequency.value = f * 4;
    const partialGain = ctx.createGain();
    partialGain.gain.setValueAtTime(0.28, t);
    partialGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
    partial.connect(partialGain);
    partialGain.connect(out);

    body.start(t); partial.start(t);
    body.stop(t + 0.75); partial.stop(t + 0.75);
  }

  // Soft plucked bass: a triangle wave, which carries enough upper harmonics
  // to be heard on small laptop speakers.
  function playBass(ctx, dest, midi, t, vel) {
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.value = midiToFreq(midi);
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(vel, t + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
    osc.connect(env);
    env.connect(dest);
    osc.start(t);
    osc.stop(t + 0.55);
  }

  // Short chord pluck on the off-beats.
  function playStab(ctx, dest, midis, t, vel) {
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(vel, t + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 2200;
    lp.connect(env);
    env.connect(dest);
    midis.forEach(m => {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.value = midiToFreq(m);
      osc.connect(lp);
      osc.start(t);
      osc.stop(t + 0.32);
    });
  }

  // Schedules everything that happens on one eighth-note step.
  function scheduleStep(ctx, dest, stepIndex, t) {
    const bar = Math.floor(stepIndex / STEPS_PER_BAR) % PROGRESSION.length;
    const s = stepIndex % STEPS_PER_BAR;
    const chord = CHORDS[PROGRESSION[bar]];

    const note = MELODY[bar][s];
    if (note) playMallet(ctx, dest, note, t, (s % 4 === 0) ? 0.34 : 0.27);

    if (s === 0) playBass(ctx, dest, chord.bass[0], t, 0.34);
    if (s === 4) playBass(ctx, dest, chord.bass[1], t, 0.26);
    if (s === 2 || s === 6) playStab(ctx, dest, chord.stab, t, 0.07);
  }

  // ---------- Ticking clock ----------

  let noiseBuffer = null;
  function getNoise(ctx) {
    if (!noiseBuffer || noiseBuffer.sampleRate !== ctx.sampleRate) {
      const len = Math.floor(ctx.sampleRate * 0.06);
      noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    }
    return noiseBuffer;
  }

  // A wooden clock click. `high` alternates tick (higher) and tock (lower).
  function playTick(ctx, dest, t, high) {
    const click = ctx.createBufferSource();
    click.buffer = getNoise(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = high ? 3300 : 2300;
    bp.Q.value = 2.5;
    const clickEnv = ctx.createGain();
    clickEnv.gain.setValueAtTime(0.0001, t);
    clickEnv.gain.linearRampToValueAtTime(0.9, t + 0.002);
    clickEnv.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
    click.connect(bp); bp.connect(clickEnv); clickEnv.connect(dest);
    click.start(t);
    click.stop(t + 0.06);

    const knock = ctx.createOscillator();
    knock.type = 'sine';
    knock.frequency.setValueAtTime(high ? 1500 : 1050, t);
    knock.frequency.exponentialRampToValueAtTime(high ? 900 : 600, t + 0.04);
    const knockEnv = ctx.createGain();
    knockEnv.gain.setValueAtTime(0.0001, t);
    knockEnv.gain.linearRampToValueAtTime(0.55, t + 0.002);
    knockEnv.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
    knock.connect(knockEnv); knockEnv.connect(dest);
    knock.start(t);
    knock.stop(t + 0.08);
  }

  // ---------- Audio graph ----------
  // musicBus -> lowpass -> (dry + reverb) -> master -> compressor -> speakers
  // sfxBus ------------------------------> master

  function makeReverbImpulse(ctx) {
    const seconds = 1.6;
    const len = Math.floor(ctx.sampleRate * seconds);
    const impulse = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
      }
    }
    return impulse;
  }

  function createGraph(ctx) {
    const master = ctx.createGain();
    master.gain.value = 1;

    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.knee.value = 20;
    comp.ratio.value = 3;
    comp.attack.value = 0.01;
    comp.release.value = 0.25;
    master.connect(comp);
    comp.connect(ctx.destination);

    const musicBus = ctx.createGain();
    musicBus.gain.value = MUSIC_LEVEL;
    const soften = ctx.createBiquadFilter();
    soften.type = 'lowpass';
    soften.frequency.value = 5200;
    musicBus.connect(soften);
    soften.connect(master);

    const reverb = ctx.createConvolver();
    reverb.buffer = makeReverbImpulse(ctx);
    const wet = ctx.createGain();
    wet.gain.value = 0.22;
    soften.connect(reverb);
    reverb.connect(wet);
    wet.connect(master);

    const sfxBus = ctx.createGain();
    sfxBus.gain.value = SFX_LEVEL;
    sfxBus.connect(master);

    return { master, musicBus, sfxBus };
  }

  // ---------- Live engine (browser only) ----------

  const GameAudio = {
    _internals: {
      BPM, STEP, TOTAL_STEPS, STEPS_PER_BAR, PROGRESSION, MELODY, CHORDS,
      MUSIC_LEVEL, MUSIC_DUCKED, midiToFreq, createGraph, scheduleStep, playTick
    }
  };

  const AudioCtor = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
  let ctx = null;
  let graph = null;
  let playing = false;
  let schedulerTimer = null;
  let nextStepTime = 0;
  let stepIndex = 0;
  let tickHigh = true;
  let muted = false;

  try {
    if (typeof localStorage !== 'undefined' && localStorage.getItem('boggleSound') === 'off') muted = true;
  } catch (e) { /* storage unavailable, keep sound on */ }

  function ramp(param, target, seconds) {
    const now = ctx.currentTime;
    param.cancelScheduledValues(now);
    param.setValueAtTime(param.value, now);
    param.linearRampToValueAtTime(target, now + seconds);
  }

  function scheduler() {
    // Look ahead a quarter second so notes stay on time even if the page stutters.
    while (nextStepTime < ctx.currentTime + 0.25) {
      scheduleStep(ctx, graph.musicBus, stepIndex, nextStepTime);
      nextStepTime += STEP;
      stepIndex = (stepIndex + 1) % TOTAL_STEPS;
    }
  }

  // Create (or resume) the audio context. Call from a click handler.
  GameAudio.init = function () {
    if (!AudioCtor) return false;
    if (!ctx) {
      ctx = new AudioCtor();
      graph = createGraph(ctx);
      graph.master.gain.value = muted ? 0 : 1;
    }
    if (ctx.state === 'suspended') ctx.resume();
    return true;
  };

  GameAudio.startMusic = function () {
    if (!GameAudio.init()) return;
    if (playing) {
      // Already playing (for example a new board mid-round): just undo any ducking.
      ramp(graph.musicBus.gain, MUSIC_LEVEL, 0.3);
      return;
    }
    playing = true;
    stepIndex = 0;
    nextStepTime = ctx.currentTime + 0.1;
    graph.musicBus.gain.cancelScheduledValues(ctx.currentTime);
    graph.musicBus.gain.setValueAtTime(0.0001, ctx.currentTime);
    graph.musicBus.gain.linearRampToValueAtTime(MUSIC_LEVEL, ctx.currentTime + 0.8);
    scheduler();
    schedulerTimer = setInterval(scheduler, 60);
  };

  GameAudio.stopMusic = function (fadeSeconds) {
    if (!ctx || !playing) return;
    playing = false;
    clearInterval(schedulerTimer);
    schedulerTimer = null;
    ramp(graph.musicBus.gain, 0.0001, fadeSeconds === undefined ? 1.2 : fadeSeconds);
  };

  // Lower the music so the clock ticks stand out in the final seconds.
  GameAudio.duck = function (on) {
    if (!ctx || !playing) return;
    ramp(graph.musicBus.gain, on ? MUSIC_DUCKED : MUSIC_LEVEL, 0.6);
  };

  // One clock tick. Alternates tick and tock. Skipped if the audio is not running.
  GameAudio.tick = function () {
    if (!ctx || ctx.state !== 'running') return;
    playTick(ctx, graph.sfxBus, ctx.currentTime + 0.01, tickHigh);
    tickHigh = !tickHigh;
  };

  GameAudio.setMuted = function (value) {
    muted = !!value;
    try { localStorage.setItem('boggleSound', muted ? 'off' : 'on'); } catch (e) { /* ignore */ }
    if (ctx) ramp(graph.master.gain, muted ? 0 : 1, 0.15);
  };
  GameAudio.isMuted = function () { return muted; };
  GameAudio.isSupported = function () { return !!AudioCtor; };

  // Pause everything while the tab is in the background.
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => {
      if (!ctx) return;
      if (document.hidden) ctx.suspend();
      else ctx.resume();
    });
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = GameAudio._internals;
  else root.GameAudio = GameAudio;

})(typeof window !== 'undefined' ? window : globalThis);
