export class SoundFX {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  playTone(freq, endFreq, duration, type = 'sine', vol = 0.14) {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  jump(hasSpring = false) {
    this.playTone(hasSpring ? 320 : 240, hasSpring ? 780 : 540, 0.16, 'triangle', 0.14);
  }

  bounce(isBell = false) {
    if (isBell) {
      this.playTone(1046, 1318, 0.22, 'sine', 0.16);
      setTimeout(() => this.playTone(1568, 1568, 0.25, 'sine', 0.1), 50);
    } else {
      this.playTone(190, 620, 0.22, 'sine', 0.18);
    }
  }

  button() {
    this.playTone(880, 1320, 0.11, 'sine', 0.12);
  }

  battery() {
    this.playTone(587, 880, 0.12, 'triangle', 0.15);
    setTimeout(() => this.playTone(880, 1175, 0.18, 'triangle', 0.15), 90);
  }

  stomp() {
    this.playTone(220, 70, 0.14, 'square', 0.12);
  }

  hurt() {
    this.playTone(180, 55, 0.28, 'sawtooth', 0.16);
  }

  checkpoint() {
    [523, 659, 784].forEach((f, i) => {
      setTimeout(() => this.playTone(f, f, 0.16, 'triangle', 0.13), i * 85);
    });
  }

  win(isChristmas = false) {
    const notes = isChristmas
      ? [659, 659, 659, 659, 659, 659, 659, 784, 523, 587, 659]
      : [523, 659, 784, 1046];
    notes.forEach((f, i) => {
      setTimeout(() => this.playTone(f, f, 0.2, 'triangle', 0.15), i * 110);
    });
  }
}
