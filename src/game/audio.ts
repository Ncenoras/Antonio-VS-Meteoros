import { MusicDirector, MusicTrack } from './music';
import { DEFAULT_SETTINGS, GameSettings } from './settings';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private settings: GameSettings = { ...DEFAULT_SETTINGS };
  private music = new MusicDirector();
  private musicTrack: MusicTrack | 'none' = 'none';
  private musicDucked = false;

  public applySettings(next: GameSettings): void {
    this.settings = { ...next };
    this.syncMusic();
  }

  private getSfxScale(): number {
    if (this.settings.masterMuted || this.settings.sfxMuted) return 0;
    return this.settings.masterVolume * this.settings.sfxVolume;
  }

  private getUiScale(): number {
    if (this.settings.masterMuted || this.settings.uiMuted) return 0;
    return this.settings.masterVolume * this.settings.uiVolume;
  }

  private getMusicScale(): number {
    if (this.settings.masterMuted || this.settings.musicMuted) return 0;
    return this.settings.masterVolume * this.settings.musicVolume;
  }

  private syncMusic(): void {
    this.music.sync(
      this.ctx,
      this.getMusicScale(),
      this.musicTrack,
      this.musicDucked
    );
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
      this.ctx
        .resume()
        .then(() => {
          this.syncMusic();
        })
        .catch(() => {});
    }
    return this.ctx;
  }

  public unlock(): void {
    const ctx = this.ensureContext();
    if (ctx && ctx.state === 'running') {
      this.syncMusic();
    }
  }

  public setMusicState(track: MusicTrack | 'none', ducked = false): void {
    this.musicTrack = track;
    this.musicDucked = ducked;
    this.syncMusic();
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

  public playMeteorDestroy(heavy = false, isCrit = false): void {
    const scale = this.getSfxScale();
    if (scale <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    // 1. Punchy low-mid stone crunch thump
    const thump = ctx.createOscillator();
    const thumpGain = ctx.createGain();
    thump.type = 'triangle';
    thump.frequency.setValueAtTime(heavy ? 165 : 225, now);
    thump.frequency.exponentialRampToValueAtTime(heavy ? 44 : 62, now + 0.14);
    thumpGain.gain.setValueAtTime((heavy ? 0.16 : 0.12) * scale, now);
    thumpGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.15);
    thump.connect(thumpGain);
    thumpGain.connect(ctx.destination);
    thump.start(now);
    thump.stop(now + 0.16);

    // 2. Crisp rock-shatter crackle burst
    const duration = heavy ? 0.24 : 0.17;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 1.5);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(heavy ? 680 : 1050, now);
    filter.frequency.exponentialRampToValueAtTime(160, now + duration);
    filter.Q.setValueAtTime(1.1, now);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime((heavy ? 0.13 : 0.095) * scale, now);
    nGain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);

    // 3. Extra bright snap overtone on critical finishes
    if (isCrit) {
      const ping = ctx.createOscillator();
      const pingGain = ctx.createGain();
      ping.type = 'sine';
      ping.frequency.setValueAtTime(880, now);
      ping.frequency.exponentialRampToValueAtTime(1320, now + 0.09);
      pingGain.gain.setValueAtTime(0.065 * scale, now);
      pingGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.11);
      ping.connect(pingGain);
      pingGain.connect(ctx.destination);
      ping.start(now);
      ping.stop(now + 0.12);
    }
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

  public playChelyabinskRoar(): void {
    const scale = this.getSfxScale();
    if (scale <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    // Blinding crystalline solar-flare chime + resonant sky-flash echo
    const echoOffsets = [0, 0.36, 0.72];
    echoOffsets.forEach((offset, idx) => {
      const echoScale = Math.pow(0.55, idx) * scale;
      const t = now + offset;
      const dur = 0.9;

      [587.33, 880, 1174.66].forEach((freq, vIdx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = vIdx === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq * 1.12, t);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.78, t + dur);

        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime((vIdx === 0 ? 0.095 : 0.065) * echoScale, t + 0.06);
        gain.gain.exponentialRampToValueAtTime(0.0008, t + dur);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + dur + 0.04);
      });

      const flare = ctx.createOscillator();
      const flareGain = ctx.createGain();
      flare.type = 'sawtooth';
      flare.frequency.setValueAtTime(220, t);
      flare.frequency.exponentialRampToValueAtTime(110, t + dur * 0.85);
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(920, t);
      filter.Q.setValueAtTime(2.0, t);
      flareGain.gain.setValueAtTime(0.001, t);
      flareGain.gain.linearRampToValueAtTime(0.08 * echoScale, t + 0.07);
      flareGain.gain.exponentialRampToValueAtTime(0.0008, t + dur * 0.85);
      flare.connect(filter);
      filter.connect(flareGain);
      flareGain.connect(ctx.destination);
      flare.start(t);
      flare.stop(t + dur);
    });
  }

  public playChelyabinskFlashbang(): void {
    const scale = this.getSfxScale();
    if (scale <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    // Crisp high flashbang stun ring + burst noise
    const duration = 0.55;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 1.8);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const nFilter = ctx.createBiquadFilter();
    nFilter.type = 'highpass';
    nFilter.frequency.setValueAtTime(900, now);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.18 * scale, now);
    nGain.gain.exponentialRampToValueAtTime(0.0008, now + duration);
    noise.connect(nFilter);
    nFilter.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);

    // Classic gentle flashbang ring tone (not piercing, clean fade)
    const ring = ctx.createOscillator();
    const rGain = ctx.createGain();
    ring.type = 'sine';
    ring.frequency.setValueAtTime(1960, now);
    ring.frequency.exponentialRampToValueAtTime(1480, now + 0.85);
    rGain.gain.setValueAtTime(0.001, now);
    rGain.gain.linearRampToValueAtTime(0.065 * scale, now + 0.03);
    rGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.85);
    ring.connect(rGain);
    rGain.connect(ctx.destination);
    ring.start(now);
    ring.stop(now + 0.88);
  }

  public playEnsisheimRoar(): void {
    const scale = this.getSfxScale();
    if (scale <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    // Heavy metallic chain rattle + imprisoned cavernous iron groan
    const echoOffsets = [0, 0.38, 0.76];
    echoOffsets.forEach((offset, idx) => {
      const echoScale = Math.pow(0.54, idx) * scale;
      const t = now + offset;
      const dur = 0.95;

      const bass = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      bass.type = 'sawtooth';
      bass.frequency.setValueAtTime(92, t);
      bass.frequency.linearRampToValueAtTime(72, t + 0.28);
      bass.frequency.exponentialRampToValueAtTime(42, t + dur);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(420, t);
      filter.frequency.exponentialRampToValueAtTime(150, t + dur);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.15 * echoScale, t + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + dur);
      bass.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      bass.start(t);
      bass.stop(t + dur + 0.04);

      // Metallic chain clanks per echo
      [0.02, 0.11, 0.21].forEach((clankDelay, cIdx) => {
        const ct = t + clankDelay;
        const osc = ctx.createOscillator();
        const cGain = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(640 + cIdx * 175, ct);
        osc.frequency.exponentialRampToValueAtTime(290, ct + 0.08);
        cGain.gain.setValueAtTime(0.055 * echoScale, ct);
        cGain.gain.exponentialRampToValueAtTime(0.0008, ct + 0.09);
        osc.connect(cGain);
        cGain.connect(ctx.destination);
        osc.start(ct);
        osc.stop(ct + 0.095);
      });
    });
  }

  public playEnsisheimWhip(): void {
    const scale = this.getSfxScale();
    if (scale <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    // Sharp metallic chain whip lash + clink
    const duration = 0.22;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 1.5);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1600, now);
    filter.frequency.exponentialRampToValueAtTime(480, now + duration);
    filter.Q.setValueAtTime(2.2, now);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.16 * scale, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);

    const clink = ctx.createOscillator();
    const clinkGain = ctx.createGain();
    clink.type = 'triangle';
    clink.frequency.setValueAtTime(980, now);
    clink.frequency.exponentialRampToValueAtTime(410, now + 0.14);
    clinkGain.gain.setValueAtTime(0.09 * scale, now);
    clinkGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.15);
    clink.connect(clinkGain);
    clinkGain.connect(ctx.destination);
    clink.start(now);
    clink.stop(now + 0.16);
  }

  public playEnsisheimSlam(): void {
    const scale = this.getSfxScale();
    if (scale <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    // Heavy chained iron impact slam + rattle
    const duration = 0.45;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 1.4);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(520, now);
    filter.frequency.exponentialRampToValueAtTime(60, now + duration);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.24 * scale, now);
    nGain.gain.exponentialRampToValueAtTime(0.0008, now + duration);
    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);

    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(115, now);
    sub.frequency.exponentialRampToValueAtTime(34, now + 0.36);
    subGain.gain.setValueAtTime(0.24 * scale, now);
    subGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.38);
    sub.connect(subGain);
    subGain.connect(ctx.destination);
    sub.start(now);
    sub.stop(now + 0.4);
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

  public playFichaUnlock(): void {
    const scale = Math.max(this.getUiScale(), this.getSfxScale());
    if (scale <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
      const t = now + idx * 0.055;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.085 * scale, t);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.34);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.36);
    });
  }

  public playElectricArc(): void {
    const scale = this.getSfxScale();
    if (scale <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(1180, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.09);
    gain.gain.setValueAtTime(0.045 * scale, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.095);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  public playCountTick(progress = 0): void {
    const scale = Math.max(this.getUiScale(), this.getSfxScale() * 0.65);
    if (scale <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    const clamped = Math.max(0, Math.min(1, progress));
    const freq = 520 + clamped * 440;
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.14, now + 0.025);
    gain.gain.setValueAtTime(0.038 * scale, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.036);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.04);
  }

  public playCountComplete(isNewRecord = false): void {
    const scale = Math.max(this.getUiScale(), this.getSfxScale() * 0.75);
    if (scale <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = isNewRecord
      ? [587.33, 739.99, 880, 1174.66]
      : [659.25, 880];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.065;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime((isNewRecord ? 0.08 : 0.065) * scale, t);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.26);
    });
  }

  public playWillametteRoar(): void {
    const scale = this.getSfxScale();
    if (scale <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    // Industrial steam-whistle chord + heavy iron boiler rumble
    const echoOffsets = [0, 0.38, 0.76];
    echoOffsets.forEach((offset, idx) => {
      const echoScale = Math.pow(0.54, idx) * scale;
      const t = now + offset;
      const dur = 0.92;

      [196, 246.94, 293.66].forEach((freq, vIdx) => {
        const whistle = ctx.createOscillator();
        const wGain = ctx.createGain();
        whistle.type = vIdx === 0 ? 'sawtooth' : 'triangle';
        whistle.frequency.setValueAtTime(freq, t);
        whistle.frequency.linearRampToValueAtTime(freq * 0.93, t + dur);

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(860, t);

        wGain.gain.setValueAtTime(0.001, t);
        wGain.gain.linearRampToValueAtTime(0.075 * echoScale, t + 0.07);
        wGain.gain.exponentialRampToValueAtTime(0.0008, t + dur);

        whistle.connect(filter);
        filter.connect(wGain);
        wGain.connect(ctx.destination);
        whistle.start(t);
        whistle.stop(t + dur + 0.03);
      });
    });
  }

  public playWillametteSteam(): void {
    const scale = this.getSfxScale();
    if (scale <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const dur = 0.38;
    const bufSize = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufSize, 1.2);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1100, now);
    filter.frequency.exponentialRampToValueAtTime(340, now + dur);
    filter.Q.setValueAtTime(1.4, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.14 * scale, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + dur);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
  }

  public playScrapClang(): void {
    const scale = this.getSfxScale();
    if (scale <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    const base = 540 + Math.random() * 260;
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 0.58, now + 0.085);
    gain.gain.setValueAtTime(0.045 * scale, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.09);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.095);
  }

  public playCardHover(
    rarity: 'comum' | 'rara' | 'epica' | 'especial' = 'comum'
  ): void {
    const scale = this.getUiScale();
    if (scale <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const baseFreq =
      rarity === 'especial'
        ? 784
        : rarity === 'epica'
          ? 698.46
          : rarity === 'rara'
            ? 622.25
            : 523.25;

    // Tactile soft brush + airy harmonic tick
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.18, now + 0.045);
    gain.gain.setValueAtTime(0.036 * scale, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.055);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.06);

    const shimmer = ctx.createOscillator();
    const sGain = ctx.createGain();
    shimmer.type = 'triangle';
    shimmer.frequency.setValueAtTime(baseFreq * 1.5, now + 0.01);
    sGain.gain.setValueAtTime(0.018 * scale, now + 0.01);
    sGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.065);
    shimmer.connect(sGain);
    sGain.connect(ctx.destination);
    shimmer.start(now + 0.01);
    shimmer.stop(now + 0.07);
  }

  public playTrioActivate(): void {
    const scale = Math.max(this.getUiScale(), this.getSfxScale() * 0.78);
    if (scale <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    // Golden rising power chord swell
    const chord = [523.25, 659.25, 783.99, 1046.5];
    chord.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
      const t = now + idx * 0.035;
      osc.frequency.setValueAtTime(freq * 0.92, t);
      osc.frequency.exponentialRampToValueAtTime(freq, t + 0.14);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.065 * scale, t + 0.035);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.34);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.36);
    });
  }

  public playTrioFinish(): void {
    const scale = Math.max(this.getUiScale(), this.getSfxScale() * 0.78);
    if (scale <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [783.99, 1046.5, 1318.51, 1567.98];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const t = now + idx * 0.045;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.058 * scale, t);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.3);
    });
  }

  public playStatStepDone(stepIndex: number): void {
    const scale = Math.max(this.getUiScale(), this.getSfxScale() * 0.65);
    if (scale <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const base = 460 + Math.min(8, stepIndex) * 48;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 1.25, now + 0.055);
    gain.gain.setValueAtTime(0.048 * scale, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.09);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.095);
  }

  public playMultiplierSpark(): void {
    const scale = Math.max(this.getUiScale(), this.getSfxScale() * 0.72);
    if (scale <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    [659.25, 880, 1174.66].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const t = now + idx * 0.04;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.055 * scale, t);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.22);
    });
  }

  public playBarringerRoar(): void {
    const scale = this.getSfxScale();
    if (scale <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    // Deep desert canyon rumble + howling dry wind swell
    const echoOffsets = [0, 0.36, 0.72];
    echoOffsets.forEach((offset, idx) => {
      const echoScale = Math.pow(0.55, idx) * scale;
      const t = now + offset;
      const dur = 0.88;

      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(128, t);
      osc.frequency.exponentialRampToValueAtTime(52, t + dur);

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(420, t);

      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.14 * echoScale, t + 0.08);
      g.gain.exponentialRampToValueAtTime(0.0008, t + dur);

      osc.connect(lp);
      lp.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + dur + 0.03);
    });

    const windDur = 1.25;
    const bufSize = Math.floor(ctx.sampleRate * windDur);
    const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufSize) * Math.PI);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(520, now);
    bp.frequency.exponentialRampToValueAtTime(1180, now + 0.55);
    bp.frequency.exponentialRampToValueAtTime(440, now + windDur);
    bp.Q.setValueAtTime(2.2, now);
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.14 * scale, now);
    ng.gain.exponentialRampToValueAtTime(0.0008, now + windDur);
    noise.connect(bp);
    bp.connect(ng);
    ng.connect(ctx.destination);
    noise.start(now);
  }

  public playBarringerSandstorm(): void {
    const scale = this.getSfxScale();
    if (scale <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const dur = 0.72;
    const bufSize = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(Math.sin((i / bufSize) * Math.PI), 0.7);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(620, now);
    filter.frequency.exponentialRampToValueAtTime(1650, now + 0.28);
    filter.frequency.exponentialRampToValueAtTime(540, now + dur);
    filter.Q.setValueAtTime(2.4, now);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.18 * scale, now);
    nGain.gain.exponentialRampToValueAtTime(0.0008, now + dur);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);

    // Subtle disorienting warble chord
    [330, 415.3].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const og = ctx.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.06;
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.78, t + 0.36);
      og.gain.setValueAtTime(0.065 * scale, t);
      og.gain.exponentialRampToValueAtTime(0.0008, t + 0.38);
      osc.connect(og);
      og.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.4);
    });
  }

  public playCactusPop(): void {
    const scale = this.getSfxScale();
    if (scale <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(980, now + 0.06);
    gain.gain.setValueAtTime(0.075 * scale, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.085);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  public playAchievementUnlock(): void {
    const scale = Math.max(this.getUiScale(), this.getSfxScale() * 0.8);
    if (scale <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [587.33, 739.99, 880, 1174.66];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx === notes.length - 1 ? 'triangle' : 'sine';
      const t = now + idx * 0.065;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.075 * scale, t);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.32);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.34);
    });
  }

  public playWaveEvent(
    type: 'gravity_shift' | 'solar_storm' | 'meteor_rain' | 'sandstorm'
  ): void {
    if (type === 'sandstorm') {
      this.playBarringerSandstorm();
      return;
    }
    const scale = this.getSfxScale();
    if (scale <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const freqs =
      type === 'gravity_shift'
        ? [329.63, 440, 659.25]
        : type === 'solar_storm'
          ? [523.25, 659.25, 783.99, 1046.5]
          : [293.66, 392, 523.25];

    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type === 'solar_storm' ? 'triangle' : 'sine';
      const t = now + idx * 0.07;
      osc.frequency.setValueAtTime(f, t);
      if (type === 'gravity_shift') {
        osc.frequency.exponentialRampToValueAtTime(f * 1.18, t + 0.28);
      }
      gain.gain.setValueAtTime(0.065 * scale, t);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.32);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.34);
    });
  }

  public playBolidoBurst(): void {
    const scale = this.getSfxScale();
    if (scale <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    // Bright radiant light-flare chime + punchy air pop
    [880, 1174.66, 1567.98].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx === 0 ? 'triangle' : 'sine';
      const t = now + idx * 0.015;
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.65, t + 0.22);
      gain.gain.setValueAtTime(0.095 * scale, t);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.25);
    });
  }

  public playAllendeRoar(): void {
    const scale = this.getSfxScale();
    if (scale <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    // Deep multi-piece chondrite resonance + eerie dissonant cluster chord
    const tones = [92.5, 116.54, 146.83];
    tones.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      osc.type = idx === 0 ? 'sawtooth' : 'triangle';
      const t = now + idx * 0.06;
      const dur = 1.1;
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.62, t + dur);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(480, t);
      filter.frequency.exponentialRampToValueAtTime(160, t + dur);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime((0.12 - idx * 0.02) * scale, t + 0.12);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + dur);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + dur + 0.04);
    });
  }

  public playAllendeShift(reuniting = false): void {
    const scale = this.getSfxScale();
    if (scale <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    if (reuniting) {
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(320, now + 0.22);
    } else {
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.exponentialRampToValueAtTime(95, now + 0.24);
    }
    gain.gain.setValueAtTime(0.11 * scale, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.25);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.26);
  }

  private playTechGlitchBurst(
    ctx: AudioContext,
    startTime: number,
    duration: number,
    centerFreq: number,
    endFreq: number,
    volume: number,
    q = 2.8
  ): void {
    const sampleCount = Math.max(64, Math.floor(ctx.sampleRate * duration));
    const buf = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buf.getChannelData(0);
    // Quantized sample-and-hold noise steps for crisp digital/glitch texture
    const stepLen = Math.max(2, Math.floor(ctx.sampleRate / 4800));
    let held = 0;
    for (let i = 0; i < sampleCount; i++) {
      if (i % stepLen === 0) {
        held = Math.random() * 2 - 1;
      }
      const env = Math.pow(1 - i / sampleCount, 1.35);
      data[i] = held * env;
    }

    const src = ctx.createBufferSource();
    src.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(centerFreq, startTime);
    filter.frequency.exponentialRampToValueAtTime(
      Math.max(120, endFreq),
      startTime + duration
    );
    filter.Q.setValueAtTime(q, startTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, startTime);
    gain.gain.exponentialRampToValueAtTime(0.0008, startTime + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(startTime);
  }

  public playCodexOpen(): void {
    const scale = this.getUiScale();
    if (scale <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // 1. CRT power-on magnetic bloom sweep
    const bloom = ctx.createOscillator();
    const bloomGain = ctx.createGain();
    bloom.type = 'triangle';
    bloom.frequency.setValueAtTime(85, now);
    bloom.frequency.exponentialRampToValueAtTime(340, now + 0.14);
    bloomGain.gain.setValueAtTime(0.095 * scale, now);
    bloomGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.17);
    bloom.connect(bloomGain);
    bloomGain.connect(ctx.destination);
    bloom.start(now);
    bloom.stop(now + 0.18);

    // 2. Digital static glitch burst
    this.playTechGlitchBurst(ctx, now, 0.12, 1300, 3400, 0.095 * scale, 2.6);

    // 3. Rapid stepped data-packet chirps
    const packets = [987.77, 1479.98, 783.99, 1975.53];
    packets.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = now + idx * 0.028;
      osc.type = idx % 2 === 0 ? 'square' : 'sawtooth';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.032 * scale, t);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.032);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.036);
    });

    // 4. Clean terminal lock-in chime
    const lock = ctx.createOscillator();
    const lockGain = ctx.createGain();
    lock.type = 'sine';
    lock.frequency.setValueAtTime(1318.51, now + 0.11);
    lockGain.gain.setValueAtTime(0.065 * scale, now + 0.11);
    lockGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.28);
    lock.connect(lockGain);
    lockGain.connect(ctx.destination);
    lock.start(now + 0.11);
    lock.stop(now + 0.3);
  }

  public playCodexClose(): void {
    const scale = this.getUiScale();
    if (scale <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(760, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.14);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2200, now);
    filter.frequency.exponentialRampToValueAtTime(220, now + 0.14);

    gain.gain.setValueAtTime(0.065 * scale, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.15);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.16);

    this.playTechGlitchBurst(ctx, now, 0.06, 2200, 750, 0.075 * scale, 2.4);
  }

  public playCodexGlitchNav(): void {
    const scale = this.getUiScale();
    if (scale <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    this.playTechGlitchBurst(ctx, now, 0.075, 2600, 1150, 0.08 * scale, 3.0);

    const hops = [1320, 660, 1760];
    hops.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = now + idx * 0.02;
      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.03 * scale, t);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.024);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.028);
    });

    const ping = ctx.createOscillator();
    const pingGain = ctx.createGain();
    ping.type = 'sine';
    ping.frequency.setValueAtTime(1046.5, now + 0.045);
    ping.frequency.exponentialRampToValueAtTime(1567.98, now + 0.11);
    pingGain.gain.setValueAtTime(0.06 * scale, now + 0.045);
    pingGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.13);
    ping.connect(pingGain);
    pingGain.connect(ctx.destination);
    ping.start(now + 0.045);
    ping.stop(now + 0.14);
  }

  public playCodexClick(): void {
    const scale = this.getUiScale();
    if (scale <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const pitchJitter = 0.94 + Math.random() * 0.12;

    // Sharp cyber-blip chirp
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(1180 * pitchJitter, now);
    osc.frequency.exponentialRampToValueAtTime(1780 * pitchJitter, now + 0.028);
    gain.gain.setValueAtTime(0.032 * scale, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.036);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.04);

    // Subtle sine overtone for crispness
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(1640 * pitchJitter, now + 0.01);
    subGain.gain.setValueAtTime(0.05 * scale, now + 0.01);
    subGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.052);
    sub.connect(subGain);
    subGain.connect(ctx.destination);
    sub.start(now + 0.01);
    sub.stop(now + 0.058);

    // Tiny micro-glitch static grain
    this.playTechGlitchBurst(
      ctx,
      now,
      0.024,
      3000 * pitchJitter,
      1900,
      0.055 * scale,
      3.2
    );
  }
}

export const soundEngine = new SoundEngine();
