/**
 * Synthesised Web Audio API sound engine.
 * - Sound is ON by default; remembers explicit mute preference in localStorage.
 * - Detects browser autoplay block so the mic icon can show slashed until unlocked.
 */

const MUTE_STORAGE_KEY = 'achintya_sound_muted_v1';

type Listener = (state: { muted: boolean; blocked: boolean }) => void;

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private muted: boolean;
  private blocked = false;
  private humOsc: OscillatorNode | null = null;
  private humSub: OscillatorNode | null = null;
  private humGain: GainNode | null = null;
  private listeners = new Set<Listener>();

  constructor() {
    this.muted = this.readStoredMute();
  }

  private readStoredMute(): boolean {
    if (typeof window === 'undefined') return false;
    try {
      return window.localStorage.getItem(MUTE_STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  }

  private writeStoredMute(mute: boolean): void {
    try {
      window.localStorage.setItem(MUTE_STORAGE_KEY, mute ? '1' : '0');
    } catch {
      // ignore storage errors
    }
  }

  private notify(): void {
    const snap = { muted: this.muted, blocked: this.blocked };
    this.listeners.forEach((fn) => fn(snap));
  }

  subscribe(fn: Listener): () => void {
    this.listeners.add(fn);
    fn({ muted: this.muted, blocked: this.blocked });
    return () => {
      this.listeners.delete(fn);
    };
  }

  getState(): { muted: boolean; blocked: boolean } {
    return { muted: this.muted, blocked: this.blocked };
  }

  private initContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.26;
      this.masterGain.connect(this.ctx.destination);
      this.createNoiseBuffer();
    }
    return this.ctx;
  }

  private ensurePlayableContext(): AudioContext | null {
    if (this.muted) return null;
    const ctx = this.initContext();
    if (!ctx) return null;
    if (ctx.state === 'suspended') {
      this.blocked = true;
      this.notify();
      return null;
    }
    return ctx;
  }

  private createNoiseBuffer(): void {
    if (!this.ctx) return;
    const length = Math.floor(this.ctx.sampleRate * 1.4);
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buffer;
  }

  /**
   * Attempt to start AudioContext immediately on page load (sound ON by default).
   * Returns true if running, false if blocked by browser autoplay policy.
   */
  async tryAutoStart(): Promise<boolean> {
    if (this.muted) {
      this.blocked = false;
      this.notify();
      return false;
    }
    const ctx = this.initContext();
    if (!ctx) return false;
    if (ctx.state === 'running') {
      this.blocked = false;
      this.notify();
      return true;
    }
    try {
      await ctx.resume();
    } catch {
      // blocked
    }
    const running = (ctx.state as AudioContextState) === 'running';
    this.blocked = !running;
    this.notify();
    return running;
  }

  /** Call from any user gesture (click, tap, keydown) to unlock blocked audio. */
  async unlockFromGesture(): Promise<boolean> {
    if (this.muted) return false;
    const ctx = this.initContext();
    if (!ctx) return false;
    if (ctx.state !== 'running') {
      try {
        await ctx.resume();
      } catch {
        return false;
      }
    }
    const wasBlocked = this.blocked;
    this.blocked = ctx.state !== 'running';
    if (wasBlocked !== this.blocked) {
      this.notify();
    }
    return !this.blocked;
  }

  setMuted(mute: boolean): void {
    this.muted = mute;
    this.writeStoredMute(mute);
    if (!mute) {
      void this.unlockFromGesture();
    } else {
      this.blocked = false;
      this.stopHum();
    }
    if (this.masterGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(mute ? 0 : 0.26, now, 0.03);
    }
    this.notify();
  }

  isMuted(): boolean {
    return this.muted;
  }

  isBlocked(): boolean {
    return this.blocked;
  }

  startRisingHum(durationSec = 3.5): void {
    const ctx = this.ensurePlayableContext();
    if (!ctx || !this.masterGain) return;
    this.stopHum();

    const now = ctx.currentTime;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(140, now);
    filter.frequency.exponentialRampToValueAtTime(920, now + durationSec);
    filter.Q.value = 3.2;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.18, now + durationSec * 0.78);
    gain.gain.exponentialRampToValueAtTime(0.28, now + durationSec);

    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(52, now);
    osc.frequency.exponentialRampToValueAtTime(148, now + durationSec);

    const sub = ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(104, now);
    sub.frequency.exponentialRampToValueAtTime(296, now + durationSec);

    osc.connect(filter);
    sub.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    sub.start(now);

    this.humOsc = osc;
    this.humSub = sub;
    this.humGain = gain;
  }

  stopHum(fadeSec = 0.08): void {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    if (this.humGain) {
      try {
        this.humGain.gain.cancelScheduledValues(now);
        this.humGain.gain.setValueAtTime(Math.max(0.0001, this.humGain.gain.value), now);
        this.humGain.gain.exponentialRampToValueAtTime(0.0001, now + fadeSec);
      } catch {}
    }
    const osc = this.humOsc;
    const sub = this.humSub;
    this.humOsc = null;
    this.humSub = null;
    this.humGain = null;

    if (osc || sub) {
      window.setTimeout(() => {
        try { osc?.stop(); osc?.disconnect(); } catch {}
        try { sub?.stop(); sub?.disconnect(); } catch {}
      }, Math.ceil(fadeSec * 1000) + 25);
    }
  }

  playKeyTick(): void {
    const ctx = this.ensurePlayableContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1150 + Math.random() * 650, now);
    osc.frequency.exponentialRampToValueAtTime(280, now + 0.025);
    gain.gain.setValueAtTime(0.045, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.028);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.032);
  }

  playBulletWhoosh(): void {
    const ctx = this.ensurePlayableContext();
    if (!ctx || !this.masterGain || !this.noiseBuffer) return;
    this.stopHum(0.05);

    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 2.6;
    filter.frequency.setValueAtTime(320, now);
    filter.frequency.exponentialRampToValueAtTime(2800, now + 0.16);
    filter.frequency.exponentialRampToValueAtTime(420, now + 0.45);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.55, now + 0.14);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.48);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start(now);
    src.stop(now + 0.5);
  }

  playImpactCrack(): void {
    const ctx = this.ensurePlayableContext();
    if (!ctx || !this.masterGain || !this.noiseBuffer) return;
    const now = ctx.currentTime;

    const kick = ctx.createOscillator();
    const kickGain = ctx.createGain();
    kick.type = 'sine';
    kick.frequency.setValueAtTime(160, now);
    kick.frequency.exponentialRampToValueAtTime(34, now + 0.22);
    kickGain.gain.setValueAtTime(0.75, now);
    kickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);
    kick.connect(kickGain);
    kickGain.connect(this.masterGain);
    kick.start(now);
    kick.stop(now + 0.28);

    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(1200, now);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.48, now);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
    noise.connect(hp);
    hp.connect(nGain);
    nGain.connect(this.masterGain);
    noise.start(now);
    noise.stop(now + 0.14);
  }

  playPaperRip(): void {
    const ctx = this.ensurePlayableContext();
    if (!ctx || !this.masterGain || !this.noiseBuffer) return;
    const now = ctx.currentTime;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1400, now);
    bp.frequency.linearRampToValueAtTime(2600, now + 0.25);
    bp.frequency.linearRampToValueAtTime(980, now + 0.62);
    bp.Q.value = 1.8;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.42, now + 0.04);
    gain.gain.setValueAtTime(0.32, now + 0.18);
    gain.gain.linearRampToValueAtTime(0.46, now + 0.34);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.68);

    src.connect(bp);
    bp.connect(gain);
    gain.connect(this.masterGain);
    src.start(now);
    src.stop(now + 0.72);
  }

  /** Short crisp rip sound for tearing open a certification card. */
  playMiniRip(): void {
    const ctx = this.ensurePlayableContext();
    if (!ctx || !this.masterGain || !this.noiseBuffer) return;
    const now = ctx.currentTime;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1800, now);
    bp.frequency.exponentialRampToValueAtTime(860, now + 0.22);
    bp.Q.value = 2.0;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.36, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);

    src.connect(bp);
    bp.connect(gain);
    gain.connect(this.masterGain);
    src.start(now);
    src.stop(now + 0.26);
  }

  playRevealChime(): void {
    const ctx = this.ensurePlayableContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const notes = [293.66, 440.0, 587.33];

    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const t = now + i * 0.065;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.11 / (i + 1), t + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.05);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(t);
      osc.stop(t + 1.1);
    });
  }

  playHoverTick(): void {
    const ctx = this.ensurePlayableContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(760, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.03);
    gain.gain.setValueAtTime(0.035, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.035);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.04);
  }

  stopAllIntroSounds(): void {
    this.stopHum(0.02);
  }
}

export const soundEngine = new SoundEngine();
