// procedural-audio.js — every sound is synthesized with WebAudio:
// cast whoosh, splash, nibble plips, reel clicks, catch chimes, wave wash.

export class LanternAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.ambientOn = false;
  }

  wake() {
    if (this.ctx) { if (this.ctx.state === "suspended") this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.ctx.destination);
    this.startWaveWash();
  }

  tone(freq, dur, type = "sine", gain = 0.18, slideTo = null, delay = 0) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(this.master);
    osc.start(t); osc.stop(t + dur + 0.02);
  }

  noise(dur, filterFreq, gain = 0.2, delay = 0, sweepTo = null) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + delay;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(filterFreq, t);
    if (sweepTo) filter.frequency.exponentialRampToValueAtTime(sweepTo, t + dur);
    const g = this.ctx.createGain();
    g.gain.value = gain;
    src.connect(filter).connect(g).connect(this.master);
    src.start(t);
  }

  startWaveWash() {
    if (!this.ctx || this.ambientOn) return;
    this.ambientOn = true;
    const len = this.ctx.sampleRate * 3;
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      last = last * 0.98 + (Math.random() * 2 - 1) * 0.02;
      data[i] = last * 3;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buffer; src.loop = true;
    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass"; filter.frequency.value = 420;
    const g = this.ctx.createGain(); g.gain.value = 0.12;
    const lfo = this.ctx.createOscillator();
    lfo.frequency.value = 0.09;
    const lfoGain = this.ctx.createGain(); lfoGain.gain.value = 0.05;
    lfo.connect(lfoGain).connect(g.gain);
    src.connect(filter).connect(g).connect(this.master);
    src.start(); lfo.start();
    // soft pad chord, very quiet
    [196, 246.9, 293.7].forEach((f) => {
      const osc = this.ctx.createOscillator();
      osc.type = "triangle"; osc.frequency.value = f;
      const og = this.ctx.createGain(); og.gain.value = 0.012;
      osc.connect(og).connect(this.master);
      osc.start();
    });
  }

  castWhoosh(power) { this.noise(0.35, 500 + power * 900, 0.16, 0, 1800); }
  splash(big = false) { this.noise(big ? 0.5 : 0.28, big ? 700 : 1100, big ? 0.3 : 0.18, 0, 300); }
  nibble() { this.tone(880, 0.09, "sine", 0.12, 620); }
  biteAlarm() { this.tone(1320, 0.14, "square", 0.1); this.tone(1760, 0.18, "square", 0.1, null, 0.1); }
  hookSet() { this.noise(0.12, 2000, 0.2); this.tone(520, 0.16, "triangle", 0.16, 780); }
  reelClick() { this.noise(0.03, 3200, 0.05); }
  lineSnap() { this.tone(1400, 0.22, "sawtooth", 0.14, 180); this.noise(0.2, 2400, 0.14); }
  coinChime(combo = 1) {
    const base = 784 * Math.pow(1.059, Math.min(8, combo));
    [0, 4, 7, 12].forEach((semi, i) =>
      this.tone(base * Math.pow(2, semi / 12), 0.34, "triangle", 0.15, null, i * 0.07));
  }
  questFanfare() { [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.4, "triangle", 0.16, null, i * 0.11)); }
  buyClink() { this.tone(1568, 0.12, "sine", 0.14); this.tone(2093, 0.2, "sine", 0.12, null, 0.06); }
}
