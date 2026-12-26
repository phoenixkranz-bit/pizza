// Lightweight Web Audio API sound synthesizer (zero external assets)

class SoundFX {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensureCtx() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone(freq, duration = 0.12, type = 'sine', volume = 0.12, slideTo = null) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playPickup() {
    this.tone(520, 0.09, 'triangle', 0.13, 740);
    setTimeout(() => this.tone(780, 0.11, 'sine', 0.11, 980), 60);
  }

  playWrong() {
    this.tone(210, 0.16, 'sawtooth', 0.08, 150);
  }

  playPour() {
    this.tone(300, 0.14, 'sine', 0.1, 480);
  }

  playKnead() {
    this.tone(135 + Math.random() * 35, 0.09, 'triangle', 0.12, 82);
  }

  playSwirl() {
    this.tone(280 + Math.random() * 70, 0.08, 'sine', 0.06, 360);
  }

  playPop() {
    const base = 360 + Math.random() * 240;
    this.tone(base, 0.07, 'triangle', 0.09, base * 1.35);
  }

  playOvenTick(urgent = false) {
    this.tone(urgent ? 880 : 620, 0.05, 'sine', urgent ? 0.11 : 0.06);
  }

  playOvenDone() {
    this.tone(880, 0.25, 'sine', 0.14);
    setTimeout(() => this.tone(1174, 0.45, 'triangle', 0.14), 120);
  }

  playWinFanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      setTimeout(() => this.tone(n, 0.28, 'triangle', 0.14), idx * 105);
    });
  }

  playTryAgain() {
    this.tone(440, 0.18, 'triangle', 0.1, 370);
    setTimeout(() => this.tone(349, 0.26, 'triangle', 0.1, 293), 160);
  }

  playCheer() {
    this.tone(660 + Math.random() * 180, 0.12, 'triangle', 0.11, 980);
  }
}

export const sfx = new SoundFX();
