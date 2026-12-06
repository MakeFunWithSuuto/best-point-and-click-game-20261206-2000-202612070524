// Every sound is made here with Web Audio, nothing loaded: harbour wind and water under each
// exterior, a slow plucked tune in D dorian, a voice blip per speaker, and short cues for picking
// things up, tying off a thread, doors, the bell and the match. Audio starts on the first click.

const VOICES = { pell: 520, wendle: 300, osk: 150, brine: 380, tock: 700, smudge: 900 };
const TUNE = [62, 65, 69, 67, 65, 64, 62, 57, 60, 62, 64, 65, 64, 60, 62, 0];

export function createAudio() {
  let ctx = null;
  let master = null;
  let ambience = null;
  let muted = false;
  let tuneStep = 0;
  let tuneClock = 0;

  function start() {
    if (ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    ctx = new AudioCtx();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.6;
    master.connect(ctx.destination);
    ambience = makeAmbience();
  }

  function makeAmbience() {
    const length = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < length; i += 1) {
      last = last * 0.97 + (Math.random() * 2 - 1) * 0.03;
      data[i] = last * 6;
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    const gain = ctx.createGain();
    gain.gain.value = 0.0;
    source.connect(filter).connect(gain).connect(master);
    source.start();
    const swell = ctx.createOscillator();
    const depth = ctx.createGain();
    swell.frequency.value = 0.13;
    depth.gain.value = 160;
    swell.connect(depth).connect(filter.frequency);
    swell.start();
    return gain;
  }

  function tone(freq, duration, type = 'sine', volume = 0.2, when = 0, glideTo = null) {
    if (!ctx) return;
    const t0 = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, t0 + duration);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(volume, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(gain).connect(master);
    osc.start(t0);
    osc.stop(t0 + duration + 0.05);
  }

  function noiseBurst(duration, freq, volume = 0.2) {
    if (!ctx) return;
    const length = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 2;
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = freq;
    const gain = ctx.createGain();
    gain.gain.value = volume;
    source.connect(filter).connect(gain).connect(master);
    source.start();
  }

  const midi = (n) => 440 * 2 ** ((n - 69) / 12);

  const CUES = {
    pickup: () => {
      tone(midi(74), 0.18, 'triangle', 0.18);
      tone(midi(81), 0.3, 'triangle', 0.14, 0.08);
    },
    solve: () => [62, 66, 69, 74].forEach((n, i) => tone(midi(n), 0.6, 'triangle', 0.14, i * 0.09)),
    memory: () => tone(midi(79), 0.5, 'sine', 0.1),
    door: () => noiseBurst(0.25, 300, 0.4),
    step: () => noiseBurst(0.05, 900, 0.06),
    bell: () => {
      tone(midi(76), 2.2, 'sine', 0.22);
      tone(midi(76) * 2.76, 1.4, 'sine', 0.06);
    },
    match: () => {
      noiseBurst(0.18, 2400, 0.35);
      tone(180, 0.5, 'sawtooth', 0.03, 0.1, 90);
    },
    tick: () => noiseBurst(0.03, 3000, 0.25),
    clock: () => [72, 67, 69, 60].forEach((n, i) => tone(midi(n), 1.2, 'sine', 0.16, i * 0.45)),
    nope: () => tone(midi(50), 0.18, 'square', 0.04),
    meow: () => tone(midi(84), 0.4, 'sawtooth', 0.04, 0, midi(77)),
    light: () => [50, 57, 62, 66, 69, 74].forEach((n, i) => tone(midi(n), 2.4, 'triangle', 0.1, i * 0.18)),
  };

  return {
    start,
    play(name) {
      CUES[name]?.();
    },
    blip(speaker) {
      const f = VOICES[speaker] ?? 400;
      tone(f, 0.08, 'triangle', 0.08);
      tone(f * 1.25, 0.06, 'triangle', 0.05, 0.07);
    },
    /** How loud the harbour is: 1 outdoors, low indoors. */
    setAmbience(level) {
      if (ambience) ambience.gain.setTargetAtTime(level * 0.35, ctx.currentTime, 0.6);
    },
    toggleMute() {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.6;
      return muted;
    },
    /** Advance the background tune by `dt` seconds. */
    update(dt) {
      if (!ctx || muted) return;
      tuneClock -= dt;
      if (tuneClock > 0) return;
      tuneClock = 0.62;
      const note = TUNE[tuneStep % TUNE.length];
      tuneStep += 1;
      if (note) {
        tone(midi(note), 1.1, 'triangle', 0.035);
        if (tuneStep % 4 === 1) tone(midi(note - 12), 1.8, 'sine', 0.03);
      }
    },
  };
}
