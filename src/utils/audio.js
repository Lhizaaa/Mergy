// Lightweight procedural sound via the Web Audio API — no asset files needed.
// Respects a mute flag and stays silent until the AudioContext is unlocked by
// the first user gesture (browser autoplay policy).

import { getMuted, setMuted } from './storage.js';

class SoundManager {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = getMuted();
    this._unlocked = false;
    this._musicNodes = null;
  }

  // Create context lazily on first gesture.
  unlock() {
    if (this._unlocked) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.9;
      this.master.connect(this.ctx.destination);
      this._unlocked = true;
      if (this.ctx.state === 'suspended') this.ctx.resume();
    } catch {
      /* audio unavailable */
    }
  }

  get isMuted() {
    return this.muted;
  }

  toggleMute() {
    this.muted = !this.muted;
    setMuted(this.muted);
    if (this.master) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.9, this.ctx.currentTime, 0.02);
    }
    return this.muted;
  }

  _blip({ freq = 440, type = 'sine', dur = 0.15, vol = 0.3, slideTo = null, delay = 0 }) {
    if (!this._unlocked || !this.ctx) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  drop() {
    this._blip({ freq: 320, type: 'triangle', dur: 0.12, vol: 0.22, slideTo: 180 });
  }

  // Pitch rises with tier so bigger merges sound more rewarding.
  merge(tierId = 0) {
    const base = 380 + tierId * 55;
    this._blip({ freq: base, type: 'sine', dur: 0.18, vol: 0.3, slideTo: base * 1.5 });
    this._blip({ freq: base * 1.5, type: 'sine', dur: 0.16, vol: 0.16, delay: 0.05, slideTo: base * 2 });
  }

  gameOver() {
    this._blip({ freq: 300, type: 'sawtooth', dur: 0.5, vol: 0.25, slideTo: 90 });
    this._blip({ freq: 220, type: 'triangle', dur: 0.6, vol: 0.2, slideTo: 70, delay: 0.08 });
  }

  newBest() {
    [523, 659, 784, 1047].forEach((f, i) =>
      this._blip({ freq: f, type: 'triangle', dur: 0.18, vol: 0.25, delay: i * 0.09 })
    );
  }
}

// Singleton shared across scenes.
export const sfx = new SoundManager();
