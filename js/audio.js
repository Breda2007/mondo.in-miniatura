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

  playTone(freq, endFreq, duration, type = 'sine', vol = 0.14, delay = 0) {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime + delay;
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

  // ───── Candy-Man ─────
  cmStart() {
    [523, 659, 784, 1046].forEach((f, i) => this.playTone(f, f, 0.14, 'triangle', 0.12, i * 0.09));
  }

  cmChomp() {
    this._alt = !this._alt;
    this.playTone(this._alt ? 420 : 520, this._alt ? 560 : 700, 0.07, 'square', 0.05);
  }

  cmPower(mechanic) {
    const f = mechanic === 'freeze' ? [1318, 1046, 784, 523] : mechanic === 'turbo' ? [392, 523, 659, 988] : [330, 440, 554, 740];
    f.forEach((x, i) => this.playTone(x, x * 1.25, 0.12, 'sawtooth', 0.09, i * 0.06));
  }

  cmGhost(combo = 1) {
    const b = 380 + combo * 90;
    this.playTone(b, b * 2.2, 0.18, 'square', 0.1);
  }

  cmBonus() {
    [784, 988, 1175, 1568].forEach((f, i) => this.playTone(f, f, 0.14, 'triangle', 0.13, i * 0.07));
  }

  cmDie() {
    this.playTone(520, 70, 0.7, 'sawtooth', 0.14);
    this.playTone(260, 40, 0.8, 'triangle', 0.1, 0.1);
  }

  cmClear() {
    [523, 659, 784, 1046, 1318].forEach((f, i) => this.playTone(f, f, 0.2, 'triangle', 0.14, i * 0.1));
    [392, 523, 659, 784].forEach((f, i) => this.playTone(f, f, 0.5, 'sine', 0.07, 0.5 + i * 0.02));
  }

  cmOver() {
    [392, 330, 262, 196].forEach((f, i) => this.playTone(f, f * 0.96, 0.3, 'triangle', 0.13, i * 0.22));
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
