/* audio.js — every sound in the game, made from WebAudio tones.
   No audio files are shipped: each effect is a few oscillators and a
   gain envelope, so the game plays offline with zero network requests.
   Sound starts only after the player's first key or click, as browsers
   require, and M toggles mute. */

const GobbleSounds = {
  context: null,
  muted: false,

  ensureContext() {
    if (!this.context) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return null;
      this.context = new AudioContextClass();
    }
    if (this.context.state === 'suspended') this.context.resume();
    return this.context;
  },

  /* One tone: frequency, how long, what wave, how loud, and a slide. */
  tone(freq, seconds, type, volume, slideTo) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + seconds);
    gain.gain.setValueAtTime(volume || 0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + seconds);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + seconds + 0.02);
  },

  /* The turkey's own voice: three fast descending gobbles. */
  gobble() {
    const self = this;
    [520, 430, 340].forEach(function (freq, i) {
      setTimeout(function () { self.tone(freq, 0.09, 'square', 0.12, freq * 0.7); }, i * 90);
    });
  },

  jump() {
    this.tone(280, 0.18, 'sine', 0.12, 620);
  },

  land() {
    this.tone(140, 0.08, 'triangle', 0.1, 90);
  },

  pickupCorn() {
    const self = this;
    self.tone(880, 0.08, 'sine', 0.14);
    setTimeout(function () { self.tone(1320, 0.12, 'sine', 0.14); }, 70);
  },

  feather() {
    const self = this;
    [660, 880, 1100].forEach(function (freq, i) {
      setTimeout(function () { self.tone(freq, 0.12, 'sine', 0.12); }, i * 80);
    });
  },

  stumble() {
    this.tone(160, 0.25, 'sawtooth', 0.16, 60);
  },

  /* Two-tone alarm while the farmer is close behind. */
  farmerAlarm() {
    const self = this;
    self.tone(392, 0.12, 'square', 0.08);
    setTimeout(function () { self.tone(311, 0.14, 'square', 0.08); }, 130);
  },

  knifeWhoosh() {
    this.tone(900, 0.22, 'sawtooth', 0.07, 180);
  },

  caught() {
    const self = this;
    [392, 330, 262, 196].forEach(function (freq, i) {
      setTimeout(function () { self.tone(freq, 0.28, 'triangle', 0.16); }, i * 180);
    });
  },

  escaped() {
    const self = this;
    [523, 659, 784, 1047].forEach(function (freq, i) {
      setTimeout(function () { self.tone(freq, 0.22, 'sine', 0.15); }, i * 130);
    });
    setTimeout(function () { self.gobble(); }, 560);
  },

  click() {
    this.tone(700, 0.05, 'sine', 0.1);
  },

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  },
};
