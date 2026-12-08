import { DEFAULT_SETTINGS, GameSettings } from './settings';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private settings: GameSettings = { ...DEFAULT_SETTINGS };

  public applySettings(next: GameSettings): void {
    this.settings = { ...next };
  }

  private getSfxScale(): number {
    if (this.settings.masterMuted || this.settings.sfxMuted) return 0;
    return this.settings.masterVolume * this.settings.sfxVolume;
  }

  private getUiScale(): number {
    if (this.settings.masterMuted || this.settings.uiMuted) return 0;
    return this.settings.masterVolume * this.settings.uiVolume;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlock(): void {
    this.ensureContext();
  }

  public playUiClick(): void {
    const scale = this.getUiScale();
    if (scale <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(920, now + 0.035);
    gain.gain.setValueAtTime(0.08 * scale, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.045);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.05);
  }

  public playLaser(isCrit = false): void {
    const scale = this.getSfxScale();
    if (scale <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(isCrit ? 860 : 760, now);
    osc.frequency.exponentialRampToValueAtTime(isCrit ? 260 : 220, now + 0.08);
    gain.gain.setValueAtTime((isCrit ? 0.042 : 0.055) * scale, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.085);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  public playJump(isAirJump = false): void {
    const scale = this.getSfxScale();
    if (scale <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(isAirJump ? 340 : 240, now);
    osc.frequency.exponentialRampToValueAtTime(isAirJump ? 620 : 480, now + 0.12);
    gain.gain.setValueAtTime(0.08 * scale, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.13);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  public playHit(isCrit = false): void {
    const scale = this.getSfxScale();
    if (scale <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(isCrit ? 430 : 300, now);
    osc.frequency.exponentialRampToValueAtTime(isCrit ? 150 : 110, now + 0.07);
    gain.gain.setValueAtTime((isCrit ? 0.04 : 0.048) * scale, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.075);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  public playExplosion(heavy = false): void {
    const scale = this.getSfxScale();
    if (scale <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const duration = heavy ? 0.34 : 0.16;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 1.8);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(heavy ? 380 : 620, now);
    filter.frequency.exponentialRampToValueAtTime(75, now + duration);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime((heavy ? 0.18 : 0.09) * scale, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
  }

  public playPlayerHurt(): void {
    const scale = this.getSfxScale();
    if (scale <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(65, now + 0.22);
    gain.gain.setValueAtTime(0.14 * scale, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.23);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.24);
  }

  public playLevelUp(): void {
    const scale = this.getSfxScale();
    if (scale <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const notes = [440, 554.37, 659.25, 880];
    const now = ctx.currentTime;
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.065;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.09 * scale, t);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.23);
    });
  }

  public playBossWarning(): void {
    const scale = this.getSfxScale();
    if (scale <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    for (let i = 0; i < 2; i++) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      const t = now + i * 0.28;
      osc.frequency.setValueAtTime(160, t);
      osc.frequency.linearRampToValueAtTime(240, t + 0.14);
      osc.frequency.linearRampToValueAtTime(140, t + 0.25);
      gain.gain.setValueAtTime(0.11 * scale, t);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.26);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.27);
    }
  }

  public playPurchase(): void {
    const scale = this.getUiScale();
    if (scale <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const notes = [523.25, 659.25, 783.99];
    const now = ctx.currentTime;
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const t = now + idx * 0.05;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.09 * scale, t);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.17);
    });
  }

  public playBossDeathStart(): void {
    const scale = this.getSfxScale();
    if (scale <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(95, now);
    osc.frequency.exponentialRampToValueAtTime(480, now + 1.45);
    gain.gain.setValueAtTime(0.025 * scale, now);
    gain.gain.linearRampToValueAtTime(0.06 * scale, now + 1.35);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 1.52);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 1.55);
  }

  public playHobaRoar(): void {
    const scale = this.getSfxScale();
    if (scale <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    // Heavy monolithic iron rumble & bored echoing groan for Hoba
    const echoOffsets = [0, 0.38, 0.76];
    echoOffsets.forEach((offset, idx) => {
      const echoScale = Math.pow(0.54, idx) * scale;
      const t = now + offset;
      const dur = 0.95;

      const sub = ctx.createOscillator();
      const subFilter = ctx.createBiquadFilter();
      const subGain = ctx.createGain();
      sub.type = 'sawtooth';
      sub.frequency.setValueAtTime(102, t);
      sub.frequency.linearRampToValueAtTime(86, t + 0.35);
      sub.frequency.exponentialRampToValueAtTime(52, t + dur);

      subFilter.type = 'lowpass';
      subFilter.frequency.setValueAtTime(340, t);
      subFilter.frequency.exponentialRampToValueAtTime(120, t + dur);

      subGain.gain.setValueAtTime(0.001, t);
      subGain.gain.linearRampToValueAtTime(0.16 * echoScale, t + 0.09);
      subGain.gain.exponentialRampToValueAtTime(0.0008, t + dur);

      sub.connect(subFilter);
      subFilter.connect(subGain);
      subGain.connect(ctx.destination);
      sub.start(t);
      sub.stop(t + dur + 0.04);

      const metallic = ctx.createOscillator();
      const metallicGain = ctx.createGain();
      metallic.type = 'triangle';
      metallic.frequency.setValueAtTime(175, t);
      metallic.frequency.exponentialRampToValueAtTime(105, t + dur * 0.85);
      metallicGain.gain.setValueAtTime(0.001, t);
      metallicGain.gain.linearRampToValueAtTime(0.09 * echoScale, t + 0.12);
      metallicGain.gain.exponentialRampToValueAtTime(0.0008, t + dur * 0.9);
      metallic.connect(metallicGain);
      metallicGain.connect(ctx.destination);
      metallic.start(t);
      metallic.stop(t + dur + 0.04);
    });
  }

  public playHobaSlam(): void {
    const scale = this.getSfxScale();
    if (scale <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const thud = ctx.createOscillator();
    const thudGain = ctx.createGain();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(135, now);
    thud.frequency.exponentialRampToValueAtTime(34, now + 0.32);
    thudGain.gain.setValueAtTime(0.24 * scale, now);
    thudGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.34);
    thud.connect(thudGain);
    thudGain.connect(ctx.destination);
    thud.start(now);
    thud.stop(now + 0.36);

    const dur = 0.28;
    const bufSize = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufSize, 2.0);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420, now);
    filter.frequency.exponentialRampToValueAtTime(80, now + dur);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.18 * scale, now);
    nGain.gain.exponentialRampToValueAtTime(0.0008, now + dur);
    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);
  }

  public playShootingStarHit(): void {
    const scale = this.getSfxScale();
    if (scale <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [659.25, 880, 1174.66, 1567.98];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const t = now + idx * 0.055;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.085 * scale, t);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.32);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.34);
    });
  }

  public playTunguskaRoar(): void {
    const scale = this.getSfxScale();
    if (scale <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    // Eerie spectral multi-echo wail for Tunguska
    const echoOffsets = [0, 0.34, 0.68, 1.02];
    echoOffsets.forEach((offset, idx) => {
      const echoScale = Math.pow(0.58, idx) * scale;
      const t = now + offset;
      const dur = 1.1;

      // Deep ghostly low-end resonance
      const sub = ctx.createOscillator();
      const subFilter = ctx.createBiquadFilter();
      const subGain = ctx.createGain();
      sub.type = 'sawtooth';
      sub.frequency.setValueAtTime(145, t);
      sub.frequency.exponentialRampToValueAtTime(68, t + dur);
      subFilter.type = 'lowpass';
      subFilter.frequency.setValueAtTime(520, t);
      subFilter.frequency.exponentialRampToValueAtTime(190, t + dur);
      subGain.gain.setValueAtTime(0.001, t);
      subGain.gain.linearRampToValueAtTime(0.13 * echoScale, t + 0.1);
      subGain.gain.exponentialRampToValueAtTime(0.0008, t + dur);
      sub.connect(subFilter);
      subFilter.connect(subGain);
      subGain.connect(ctx.destination);
      sub.start(t);
      sub.stop(t + dur + 0.04);

      [225, 236, 410].forEach((baseFreq, voiceIdx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();

        osc.type = voiceIdx === 2 ? 'triangle' : 'sawtooth';
        osc.frequency.setValueAtTime(baseFreq * 1.18, t);
        osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.56, t + dur);

        // Haunting spectral vibrato
        lfo.type = 'sine';
        lfo.frequency.setValueAtTime(6.8 + voiceIdx * 1.6, t);
        lfoGain.gain.setValueAtTime(16, t);
        lfo.connect(lfoGain);
        lfoGain.connect(osc.frequency);

        const voiceFilter = ctx.createBiquadFilter();
        voiceFilter.type = 'lowpass';
        voiceFilter.frequency.setValueAtTime(1150, t);

        const peak = (voiceIdx === 2 ? 0.09 : 0.11) * echoScale;
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(peak, t + 0.12);
        gain.gain.exponentialRampToValueAtTime(0.0008, t + dur);

        osc.connect(voiceFilter);
        voiceFilter.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        lfo.start(t);
        osc.stop(t + dur + 0.04);
        lfo.stop(t + dur + 0.04);
      });
    });
  }

  public playChicxulubRoar(): void {
    const scale = this.getSfxScale();
    if (scale <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    // Deep, primal dinosaur roar with echoing tail for Chicxulub
    const echoOffsets = [0, 0.36, 0.72];
    echoOffsets.forEach((offset, idx) => {
      const echoScale = Math.pow(0.5, idx) * scale;
      const t = now + offset;
      const dur = 0.95;

      // Deep sub-growl
      const bass = ctx.createOscillator();
      const bassGain = ctx.createGain();
      bass.type = 'sawtooth';
      bass.frequency.setValueAtTime(118, t);
      bass.frequency.linearRampToValueAtTime(148, t + 0.16);
      bass.frequency.exponentialRampToValueAtTime(48, t + dur);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(620, t);
      filter.frequency.exponentialRampToValueAtTime(180, t + dur);

      bassGain.gain.setValueAtTime(0.001, t);
      bassGain.gain.linearRampToValueAtTime(0.14 * echoScale, t + 0.08);
      bassGain.gain.exponentialRampToValueAtTime(0.0008, t + dur);

      bass.connect(filter);
      filter.connect(bassGain);
      bassGain.connect(ctx.destination);
      bass.start(t);
      bass.stop(t + dur + 0.04);

      // Raspy dinosaur screech formant
      const rasp = ctx.createOscillator();
      const raspFilter = ctx.createBiquadFilter();
      const raspGain = ctx.createGain();
      rasp.type = 'square';
      rasp.frequency.setValueAtTime(240, t);
      rasp.frequency.linearRampToValueAtTime(290, t + 0.14);
      rasp.frequency.exponentialRampToValueAtTime(92, t + dur * 0.85);

      raspFilter.type = 'bandpass';
      raspFilter.frequency.setValueAtTime(520, t);
      raspFilter.Q.setValueAtTime(2.5, t);

      raspGain.gain.setValueAtTime(0.001, t);
      raspGain.gain.linearRampToValueAtTime(0.065 * echoScale, t + 0.07);
      raspGain.gain.exponentialRampToValueAtTime(0.0008, t + dur * 0.88);

      rasp.connect(raspFilter);
      raspFilter.connect(raspGain);
      raspGain.connect(ctx.destination);
      rasp.start(t);
      rasp.stop(t + dur + 0.04);
    });
  }

  public playBossDeathSpark(): void {
    const scale = this.getSfxScale();
    if (scale <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    const baseFreq = 680 + Math.random() * 520;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.45, now + 0.06);
    gain.gain.setValueAtTime(0.055 * scale, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.07);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.075);
  }

  public playBossDeathExplosion(): void {
    const scale = this.getSfxScale();
    if (scale <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const duration = 0.72;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 1.45);
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(750, now);
    filter.frequency.exponentialRampToValueAtTime(65, now + duration);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.24 * scale, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);

    // Sub-bass impact drop
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(140, now);
    sub.frequency.exponentialRampToValueAtTime(36, now + 0.48);
    subGain.gain.setValueAtTime(0.22 * scale, now);
    subGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.5);
    sub.connect(subGain);
    subGain.connect(ctx.destination);
    sub.start(now);
    sub.stop(now + 0.52);

    // Victory shimmer
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      const t = now + 0.08 + idx * 0.055;
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.065 * scale, t);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.28);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.3);
    });
  }

  public playReroll(): void {
    const scale = this.getUiScale();
    if (scale <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    [392, 523.25, 659.25].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.04;
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.15, t + 0.08);
      gain.gain.setValueAtTime(0.075 * scale, t);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.1);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.11);
    });
  }

  public playCardDeal(index: number): void {
    const scale = this.getUiScale();
    if (scale <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    // Soft crisp card slide whoosh + light tap
    const duration = 0.09;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1100 + index * 180, now);
    filter.Q.setValueAtTime(1.8, now);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.065 * scale, now);
    nGain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);

    const osc = ctx.createOscillator();
    const oGain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(280 + index * 45, now);
    osc.frequency.exponentialRampToValueAtTime(420 + index * 55, now + 0.07);
    oGain.gain.setValueAtTime(0.045 * scale, now);
    oGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.075);
    osc.connect(oGain);
    oGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  public playCardFlip(
    index: number,
    rarity: 'comum' | 'rara' | 'epica' | 'especial'
  ): void {
    const scale = this.getUiScale();
    if (scale <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    // Crisp flip snap
    const snap = ctx.createOscillator();
    const snapGain = ctx.createGain();
    snap.type = 'triangle';
    snap.frequency.setValueAtTime(520 + index * 40, now);
    snap.frequency.exponentialRampToValueAtTime(860 + index * 60, now + 0.055);
    snapGain.gain.setValueAtTime(0.075 * scale, now);
    snapGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.07);
    snap.connect(snapGain);
    snapGain.connect(ctx.destination);
    snap.start(now);
    snap.stop(now + 0.075);

    // Subtle rarity reveal shimmer
    const freqs =
      rarity === 'especial'
        ? [783.99, 987.77, 1318.51]
        : rarity === 'epica'
          ? [659.25, 830.61, 987.77]
          : rarity === 'rara'
            ? [587.33, 739.99]
            : [523.25];
    freqs.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      const t = now + 0.03 + i * 0.035;
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime((rarity === 'comum' ? 0.04 : 0.058) * scale, t);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.16);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.17);
    });
  }
}

export const soundEngine = new SoundEngine();
