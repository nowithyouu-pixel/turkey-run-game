// Gobble Run — all sound is synthesized with WebAudio. No audio files, no
// network: every effect is a few oscillators shaped in code.
export class SoundFX {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
  }

  // Browsers only let audio start after a user gesture; call from one.
  unlock() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.35;
    this.master.connect(this.ctx.destination);
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.master) this.master.gain.value = muted ? 0 : 0.35;
  }

  tone(freq, dur, type = 'sine', vol = 0.5, slideTo = null, delay = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  noise(dur, vol = 0.3, delay = 0, lowpass = 1200) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const gain = this.ctx.createGain();
    gain.gain.value = vol;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    src.start(t0);
  }

  click() { this.tone(700, 0.06, 'square', 0.18); }
  flap() { this.noise(0.12, 0.25, 0, 900); this.tone(320, 0.1, 'triangle', 0.2, 520); }
  pickup() { this.tone(880, 0.09, 'sine', 0.4); this.tone(1318, 0.12, 'sine', 0.35, null, 0.07); }
  feather() { [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.12, 'sine', 0.35, null, i * 0.06)); }
  gobble() {
    // Giblet's signature: three descending clucks.
    [420, 360, 300].forEach((f, i) => {
      this.tone(f, 0.09, 'sawtooth', 0.22, f * 0.7, i * 0.11);
      this.tone(f * 2, 0.07, 'square', 0.1, f, i * 0.11);
    });
  }
  alarm() { this.tone(196, 0.16, 'square', 0.3, 392); this.tone(196, 0.16, 'square', 0.3, 392, 0.18); }
  thud() { this.noise(0.25, 0.5, 0, 500); this.tone(120, 0.25, 'sine', 0.5, 50); }
  stumble() { this.tone(220, 0.15, 'sawtooth', 0.3, 110); }
  win() {
    [523, 659, 784, 1046, 1318].forEach((f, i) => this.tone(f, 0.28, 'triangle', 0.35, null, i * 0.12));
  }
  lose() { [392, 330, 262, 196].forEach((f, i) => this.tone(f, 0.3, 'triangle', 0.3, null, i * 0.14)); }
}
