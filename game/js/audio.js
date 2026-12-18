// Moonmarket Duel — synthesized sound. No audio files: every chime, thock
// and fanfare is a few oscillators, so the game stays fully offline.
'use strict';

const Sound = {
  ctx: null,
  muted: false,

  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  },

  tone(freq, when, dur, type, gain) {
    if (this.muted || !this.ensure()) return;
    const t = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const amp = this.ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t);
    amp.gain.setValueAtTime(gain || 0.12, t);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(amp).connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  },

  noise(when, dur, gain, lowpass) {
    if (this.muted || !this.ensure()) return;
    const t = this.ctx.currentTime + when;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass || 900;
    const amp = this.ctx.createGain();
    amp.gain.value = gain || 0.15;
    src.connect(filter).connect(amp).connect(this.ctx.destination);
    src.start(t);
  },

  pick()  { this.tone(660, 0, 0.09, 'triangle', 0.08); },
  play()  { this.noise(0, 0.12, 0.18, 1400); this.tone(330, 0.02, 0.14, 'triangle', 0.1); },
  foePlay() { this.noise(0, 0.12, 0.14, 800); this.tone(220, 0.02, 0.16, 'triangle', 0.09); },
  coin()  { this.tone(1320, 0, 0.1, 'square', 0.05); this.tone(1760, 0.07, 0.16, 'square', 0.05); },
  hit(big) {
    this.noise(0, big ? 0.35 : 0.2, big ? 0.3 : 0.2, 500);
    this.tone(big ? 90 : 120, 0, 0.3, 'sine', 0.22);
  },
  counter() { this.tone(880, 0, 0.12, 'sawtooth', 0.05); this.tone(1174, 0.08, 0.18, 'sawtooth', 0.05); },
  buy()   { this.coin(); this.tone(990, 0.14, 0.2, 'triangle', 0.09); },
  turn()  { this.tone(523, 0, 0.14, 'triangle', 0.09); this.tone(784, 0.1, 0.2, 'triangle', 0.09); },
  win()   { [523, 659, 784, 1046, 1318].forEach((f, i) => this.tone(f, i * 0.13, 0.4, 'triangle', 0.12)); },
  lose()  { [392, 330, 262, 196].forEach((f, i) => this.tone(f, i * 0.17, 0.45, 'triangle', 0.11)); },
};
