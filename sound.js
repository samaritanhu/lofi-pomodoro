'use strict';

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.source = null;
    this.filter = null;
    this.lfo = null;
    this.lfoGain = null;
    this.playing = false;
    this.noiseType = null;
    this._vol = 0.3;
    this.pauseTimeout = null;
  }

  _boot() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
  }

  _makeBuffer(type) {
    const sr = this.ctx.sampleRate;
    const len = sr * 10;  // 10-second loop
    const buf = this.ctx.createBuffer(2, len, sr);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      if (type === 'wind' || type === 'cafe') {
        // Brown noise
        let last = 0;
        for (let i = 0; i < len; i++) {
          const w = Math.random() * 2 - 1;
          last = (last + 0.02 * w) / 1.02;
          d[i] = last * 3.5;
        }
      } else {
        // Pink noise (rain / forest)
        let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
        for (let i = 0; i < len; i++) {
          const w = Math.random() * 2 - 1;
          b0 = 0.99886 * b0 + w * 0.0555179;
          b1 = 0.99332 * b1 + w * 0.0750759;
          b2 = 0.96900 * b2 + w * 0.1538520;
          b3 = 0.86650 * b3 + w * 0.3104856;
          b4 = 0.55000 * b4 + w * 0.5329522;
          b5 = -0.7616 * b5 - w * 0.0168980;
          d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.18;
          b6 = w * 0.115926;
        }
      }
    }
    return buf;
  }

  _build(type) {
    this._teardown();
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this._makeBuffer(type);
    src.loop = true;

    const f = ctx.createBiquadFilter();
    switch (type) {
      case 'wind':
        f.type = 'bandpass'; f.frequency.value = 350; f.Q.value = 0.4; break;
      case 'rain':
        f.type = 'highpass'; f.frequency.value = 700; f.Q.value = 0.8; break;
      case 'forest':
        f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 0.6; break;
      case 'cafe':
        f.type = 'lowpass'; f.frequency.value = 280; f.Q.value = 0.4; break;
    }

    // Slow LFO for natural movement
    const lfo = ctx.createOscillator();
    const lg = ctx.createGain();
    lfo.frequency.value = 0.07 + Math.random() * 0.08;
    lg.gain.value = f.frequency.value * 0.25;
    lfo.connect(lg); lg.connect(f.frequency); lfo.start();

    src.connect(f); f.connect(this.masterGain); src.start();
    this.source = src; this.filter = f;
    this.lfo = lfo; this.lfoGain = lg;
    this.noiseType = type;
  }

  _teardown() {
    try { this.source?.stop(); } catch (_) { }
    try { this.lfo?.stop(); } catch (_) { }
    this.source?.disconnect();
    this.filter?.disconnect();
    this.lfo?.disconnect();
    this.lfoGain?.disconnect();
    this.source = this.filter = this.lfo = this.lfoGain = null;
    this.noiseType = null;
  }

  play(type) {
    clearTimeout(this.pauseTimeout);
    this._boot();
    if (this.noiseType !== type) this._build(type);
    this.masterGain.gain.setTargetAtTime(this._vol, this.ctx.currentTime, 0.8);
    this.playing = true;
  }

  pause() {
    if (!this.masterGain) return;
    this.masterGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.8);
    this.playing = false;
    clearTimeout(this.pauseTimeout);
    this.pauseTimeout = setTimeout(() => this._teardown(), 2500);
  }

  setVolume(v) {
    this._vol = v;
    if (this.masterGain && this.playing)
      this.masterGain.gain.setTargetAtTime(v, this.ctx.currentTime, 0.15);
  }
}

