// Every sound is synthesised with WebAudio at run time (no audio files): a glassy chime
// that climbs a pentatonic scale with each combo, a soft thud for a miss, a shimmer for a
// hint, a wick tick in the last seconds, a fanfare for a cleared chapter and a low
// ambient pad. The context starts on the first click or key press, as browsers require.

const PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.5];

export function createAudio() {
  let ctx = null;
  let master = null;
  let pad = null;
  let muted = false;

  function unlock() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.7;
    master.connect(ctx.destination);
    startPad();
  }

  function tone(freq, start, dur, type = 'sine', gain = 0.2, glideTo = null) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, start);
    if (glideTo) o.frequency.exponentialRampToValueAtTime(glideTo, start + dur);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(gain, start + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    o.connect(g).connect(master);
    o.start(start);
    o.stop(start + dur + 0.05);
  }

  function noise(start, dur, gain, filterFreq, sweepTo = null) {
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let seed = 7;
    for (let i = 0; i < len; i++) {
      seed = (seed * 16807) % 2147483647;
      data[i] = (seed / 2147483647) * 2 - 1;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.setValueAtTime(filterFreq, start);
    if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, start + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(gain, start);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    src.connect(f).connect(g).connect(master);
    src.start(start);
  }

  function startPad() {
    pad = ctx.createGain();
    pad.gain.value = 0.035;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 520;
    pad.connect(lp).connect(master);
    for (const [f, detune] of [[110, -6], [164.81, 4], [220, 7]]) {
      const o = ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.value = f;
      o.detune.value = detune;
      o.connect(pad);
      o.start();
    }
    const lfo = ctx.createOscillator();
    const depth = ctx.createGain();
    lfo.frequency.value = 0.08;
    depth.gain.value = 180;
    lfo.connect(depth).connect(lp.frequency);
    lfo.start();
  }

  const ready = () => ctx && !muted;

  return {
    unlock,
    get muted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      if (master) master.gain.setTargetAtTime(muted ? 0 : 0.7, ctx.currentTime, 0.05);
      return muted;
    },
    find(combo) {
      if (!ready()) return;
      const t = ctx.currentTime;
      const step = Math.min(PENTATONIC.length - 1, combo - 1);
      tone(PENTATONIC[step], t, 0.9, 'sine', 0.22);
      tone(PENTATONIC[step] * 2, t + 0.05, 0.6, 'sine', 0.07);
      tone(PENTATONIC[Math.min(PENTATONIC.length - 1, step + 2)], t + 0.09, 0.8, 'triangle', 0.08);
    },
    miss() {
      if (!ready()) return;
      const t = ctx.currentTime;
      tone(150, t, 0.25, 'triangle', 0.25, 80);
      noise(t, 0.12, 0.12, 400);
    },
    hint() {
      if (!ready()) return;
      const t = ctx.currentTime;
      noise(t, 0.5, 0.08, 600, 3200);
      tone(1318.5, t + 0.25, 0.7, 'sine', 0.08);
      tone(1760, t + 0.32, 0.6, 'sine', 0.05);
    },
    tick() {
      if (!ready()) return;
      tone(1900, ctx.currentTime, 0.05, 'square', 0.04);
    },
    clear() {
      if (!ready()) return;
      const t = ctx.currentTime;
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => tone(f, t + i * 0.11, 1.1, 'triangle', 0.14));
      tone(261.63, t, 1.6, 'sine', 0.12);
    },
    timeout() {
      if (!ready()) return;
      const t = ctx.currentTime;
      [392, 349.23, 293.66].forEach((f, i) => tone(f, t + i * 0.22, 0.6, 'triangle', 0.14));
    },
  };
}
