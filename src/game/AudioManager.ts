import { GameSettings } from './types';

class WorkshopAudioManager {
  private ctx: AudioContext | null = null;
  private settings: GameSettings = {
    musicEnabled: true,
    sfxEnabled: true,
    musicVolume: 0.35,
    sfxVolume: 0.72,
    hapticsEnabled: true,
    animationSpeed: 'normal',
    showSymbolsOnBoard: true,
    glowingScrews: false,
  };
  private musicTimer: number | null = null;
  private noteStep = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => undefined);
    }
    return this.ctx;
  }

  updateSettings(settings: GameSettings) {
    const wasMusicOn = this.settings.musicEnabled;
    this.settings = { ...settings };
    if (!settings.musicEnabled) {
      this.stopMusic();
    } else if (!wasMusicOn && this.ctx) {
      this.startMusic();
    }
  }

  unlock() {
    this.ensureContext();
    if (this.settings.musicEnabled && this.musicTimer === null) {
      this.startMusic();
    }
  }

  private vibrate(pattern: number | number[]) {
    if (!this.settings.hapticsEnabled) return;
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(pattern);
      } catch {
        // Ignore on unsupported browsers
      }
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    slideTo?: number,
    delay = 0
  ) {
    if (!this.settings.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, start + duration);
    }

    const peak = Math.max(0.001, volume * this.settings.sfxVolume);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peak, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  playButton() {
    this.playTone(540, 0.065, 'triangle', 0.12, 620);
  }

  playScrewTurn(durationMs = 200) {
    this.vibrate([8, 18, 10]);
    const scale = Math.max(0.55, Math.min(1.6, durationMs / 210));
    // 3 crisp rising ratchet turns synced to the spin animation
    this.playTone(230, 0.04, 'triangle', 0.14, 310, 0.0);
    this.playTone(305, 0.042, 'triangle', 0.15, 415, 0.055 * scale);
    this.playTone(405, 0.045, 'triangle', 0.16, 540, 0.115 * scale);
    // Soft metallic pop right as the screw tip clears the hole
    this.playTone(620, 0.075, 'sine', 0.14, 880, 0.175 * scale);
  }

  playScrewCrack() {
    this.vibrate(18);
    this.playTone(880, 0.08, 'triangle', 0.16, 420);
    this.playTone(1320, 0.07, 'sine', 0.08, 920, 0.03);
  }

  playCaseLand() {
    this.playTone(680, 0.09, 'sine', 0.18, 960);
    this.playTone(1040, 0.12, 'triangle', 0.12, 1180, 0.04);
  }

  playCaseClose() {
    this.vibrate([15, 20, 15]);
    this.playTone(523.25, 0.12, 'triangle', 0.18);
    this.playTone(659.25, 0.12, 'triangle', 0.18, undefined, 0.07);
    this.playTone(783.99, 0.18, 'triangle', 0.18, undefined, 0.14);
  }

  playStorageThunk() {
    this.playTone(210, 0.09, 'triangle', 0.2, 130);
  }

  playBlocked() {
    this.vibrate(25);
    this.playTone(170, 0.08, 'sawtooth', 0.08, 125);
    this.playTone(145, 0.08, 'sawtooth', 0.07, 115, 0.07);
  }

  playPanelRelease() {
    this.vibrate(20);
    // Warm wooden creak + soft thud
    this.playTone(240, 0.14, 'triangle', 0.16, 150, 0.02);
    this.playTone(185, 0.22, 'sine', 0.14, 92, 0.14);
  }

  playPanelSwing() {
    this.vibrate(14);
    // Quick wooden hinge pivot creak + soft pendulum settle knock
    this.playTone(290, 0.1, 'triangle', 0.12, 195, 0.01);
    this.playTone(165, 0.09, 'sine', 0.11, 130, 0.22);
  }

  playGoldenCoin() {
    this.playTone(987.77, 0.11, 'sine', 0.18);
    this.playTone(1318.51, 0.24, 'sine', 0.18, undefined, 0.08);
  }

  playToyReveal() {
    this.vibrate([20, 40, 20, 40, 35]);
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((f, idx) => {
      this.playTone(f, 0.28, 'triangle', 0.18, undefined, idx * 0.08);
    });
  }

  playFail() {
    this.playTone(330, 0.2, 'triangle', 0.14, 290);
    this.playTone(260, 0.28, 'triangle', 0.14, 195, 0.15);
  }

  startMusic() {
    if (!this.settings.musicEnabled || this.musicTimer !== null) return;
    // Gentle cheerful C-major music-box / marimba workshop melody
    const melody = [
      523.25, 659.25, 783.99, 659.25,
      587.33, 698.46, 880.0, 698.46,
      523.25, 659.25, 783.99, 1046.5,
      880.0, 783.99, 659.25, 587.33,
    ];
    this.musicTimer = window.setInterval(() => {
      if (!this.settings.musicEnabled || !this.ctx || this.ctx.state !== 'running') return;
      const freq = melody[this.noteStep % melody.length];
      const isDownbeat = this.noteStep % 4 === 0;
      const start = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      const vol = (isDownbeat ? 0.055 : 0.036) * this.settings.musicVolume;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(Math.max(0.001, vol), start + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.42);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(start);
      osc.stop(start + 0.45);
      this.noteStep += 1;
    }, 480);
  }

  stopMusic() {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

export const audioManager = new WorkshopAudioManager();
