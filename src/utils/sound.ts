type SoundKind =
  | 'draw'
  | 'plant'
  | 'sprout'
  | 'bloom'
  | 'shield'
  | 'foam'
  | 'action'
  | 'zap'
  | 'impact'
  | 'turn'
  | 'challenge'
  | 'coin'
  | 'wheelTick'
  | 'giftOpen'
  | 'legendary'
  | 'passUnlock'
  | 'codeUnlock'
  | 'animeTroll'
  | 'galassiaWin'
  | 'turbo'
  | 'tokenUnlock'
  | 'victory'
  | 'error';

class BotanicalAudio {
  private ctx: AudioContext | null = null;
  public muted = false;

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playFilteredNoise(
    ctx: AudioContext,
    startOffset: number,
    duration: number,
    filterFreq: number,
    gainLevel = 0.06
  ) {
    const now = ctx.currentTime + startOffset;
    const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / sampleCount);
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, now);
    filter.Q.setValueAtTime(1.4, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(gainLevel, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
    src.stop(now + duration + 0.01);
  }

  private tone(
    ctx: AudioContext,
    freq: number,
    startOffset: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainLevel = 0.07,
    endFreq?: number
  ) {
    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainLevel, now + 0.016);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public play(kind: SoundKind): void {
    const ctx = this.getContext();
    if (!ctx) return;

    switch (kind) {
      case 'draw':
        this.playFilteredNoise(ctx, 0, 0.09, 1700, 0.075);
        this.tone(ctx, 320, 0.02, 0.08, 'sine', 0.025, 420);
        break;

      case 'plant':
        this.playFilteredNoise(ctx, 0, 0.06, 650, 0.06);
        this.tone(ctx, 196, 0, 0.16, 'triangle', 0.085, 164);
        this.tone(ctx, 293.66, 0.04, 0.22, 'sine', 0.055);
        break;

      case 'sprout':
        this.playFilteredNoise(ctx, 0, 0.05, 2100, 0.035);
        this.tone(ctx, 392, 0, 0.16, 'sine', 0.055);
        this.tone(ctx, 493.88, 0.06, 0.18, 'sine', 0.055);
        this.tone(ctx, 587.33, 0.12, 0.24, 'triangle', 0.05);
        break;

      case 'bloom':
        this.tone(ctx, 523.25, 0, 0.34, 'sine', 0.065);
        this.tone(ctx, 659.25, 0.05, 0.38, 'sine', 0.06);
        this.tone(ctx, 783.99, 0.11, 0.42, 'triangle', 0.055);
        this.tone(ctx, 987.77, 0.17, 0.48, 'sine', 0.045);
        this.tone(ctx, 1174.66, 0.23, 0.55, 'sine', 0.035);
        break;

      case 'shield':
        this.tone(ctx, 349.23, 0, 0.24, 'triangle', 0.055);
        this.tone(ctx, 523.25, 0.05, 0.28, 'sine', 0.055);
        this.tone(ctx, 880, 0.1, 0.34, 'sine', 0.035);
        break;

      case 'foam':
        this.playFilteredNoise(ctx, 0, 0.11, 2400, 0.05);
        this.tone(ctx, 480, 0.01, 0.08, 'sine', 0.045, 760);
        this.tone(ctx, 620, 0.07, 0.09, 'sine', 0.04, 940);
        this.tone(ctx, 780, 0.13, 0.1, 'sine', 0.035, 1120);
        break;

      case 'action':
        this.playFilteredNoise(ctx, 0, 0.06, 1300, 0.065);
        this.tone(ctx, 440, 0.01, 0.14, 'triangle', 0.055);
        this.tone(ctx, 554.37, 0.06, 0.18, 'sine', 0.045);
        break;

      case 'zap':
        this.playFilteredNoise(ctx, 0, 0.14, 2900, 0.075);
        this.tone(ctx, 760, 0, 0.16, 'sawtooth', 0.045, 290);
        this.tone(ctx, 1180, 0.04, 0.22, 'sine', 0.05, 520);
        this.tone(ctx, 165, 0.06, 0.24, 'triangle', 0.075, 92);
        break;

      case 'impact':
        this.playFilteredNoise(ctx, 0, 0.15, 540, 0.09);
        this.tone(ctx, 146.83, 0, 0.26, 'triangle', 0.095, 74);
        this.tone(ctx, 220, 0.03, 0.22, 'sine', 0.06, 110);
        this.tone(ctx, 440, 0.08, 0.22, 'sine', 0.038);
        break;

      case 'turn':
        this.tone(ctx, 329.63, 0, 0.13, 'sine', 0.045);
        this.tone(ctx, 440, 0.07, 0.18, 'sine', 0.045);
        break;

      case 'challenge':
        this.tone(ctx, 587.33, 0, 0.22, 'sine', 0.06);
        this.tone(ctx, 880, 0.11, 0.34, 'sine', 0.055);
        break;

      case 'coin':
        this.tone(ctx, 987.77, 0, 0.14, 'sine', 0.055);
        this.tone(ctx, 1318.51, 0.06, 0.24, 'sine', 0.06);
        break;

      case 'wheelTick':
        this.playFilteredNoise(ctx, 0, 0.024, 1950, 0.045);
        this.tone(ctx, 640, 0, 0.03, 'triangle', 0.045, 420);
        break;

      case 'giftOpen':
        this.playFilteredNoise(ctx, 0, 0.14, 2100, 0.06);
        this.tone(ctx, 440, 0.02, 0.22, 'sine', 0.06);
        this.tone(ctx, 554.37, 0.09, 0.26, 'sine', 0.06);
        this.tone(ctx, 659.25, 0.16, 0.36, 'triangle', 0.065);
        this.tone(ctx, 880, 0.24, 0.45, 'sine', 0.05);
        break;

      case 'legendary':
        this.playFilteredNoise(ctx, 0, 0.22, 2400, 0.075);
        this.tone(ctx, 220, 0, 0.36, 'triangle', 0.08, 196);
        this.tone(ctx, 440, 0.04, 0.28, 'triangle', 0.07);
        this.tone(ctx, 554.37, 0.12, 0.32, 'triangle', 0.07);
        this.tone(ctx, 659.25, 0.2, 0.38, 'triangle', 0.07);
        this.tone(ctx, 880, 0.3, 0.58, 'sine', 0.085);
        this.tone(ctx, 1108.73, 0.42, 0.68, 'sine', 0.065);
        this.tone(ctx, 1318.51, 0.54, 0.78, 'sine', 0.055);
        break;

      case 'passUnlock':
        // Fase 1: risveglio profondo con tremore e soffio d'oro
        this.playFilteredNoise(ctx, 0, 0.35, 1600, 0.09);
        this.tone(ctx, 130.81, 0, 0.55, 'triangle', 0.1, 110);
        this.tone(ctx, 261.63, 0.06, 0.4, 'triangle', 0.08);
        this.tone(ctx, 329.63, 0.18, 0.42, 'triangle', 0.08);
        this.tone(ctx, 392.0, 0.3, 0.46, 'triangle', 0.085);
        // Fase 2: esplosione reale e ascesa arpeggiata
        this.playFilteredNoise(ctx, 0.75, 0.28, 2800, 0.085);
        this.tone(ctx, 196.0, 0.75, 0.55, 'triangle', 0.09);
        this.tone(ctx, 523.25, 0.75, 0.62, 'sine', 0.095);
        this.tone(ctx, 659.25, 0.88, 0.64, 'sine', 0.085);
        this.tone(ctx, 783.99, 1.02, 0.7, 'triangle', 0.085);
        this.tone(ctx, 987.77, 1.16, 0.78, 'sine', 0.075);
        // Fase 3: accordo imperiale finale scintillante
        this.tone(ctx, 523.25, 1.35, 1.05, 'triangle', 0.07);
        this.tone(ctx, 783.99, 1.38, 1.05, 'sine', 0.065);
        this.tone(ctx, 1046.5, 1.42, 1.15, 'sine', 0.075);
        this.tone(ctx, 1318.51, 1.52, 1.05, 'sine', 0.055);
        this.tone(ctx, 1567.98, 1.64, 1.1, 'sine', 0.045);
        break;

      case 'codeUnlock':
        this.playFilteredNoise(ctx, 0, 0.24, 2400, 0.08);
        this.tone(ctx, 392, 0, 0.28, 'triangle', 0.08);
        this.tone(ctx, 523.25, 0.08, 0.34, 'sine', 0.085);
        this.tone(ctx, 659.25, 0.16, 0.42, 'sine', 0.08);
        this.tone(ctx, 783.99, 0.26, 0.56, 'triangle', 0.085);
        this.tone(ctx, 1046.5, 0.36, 0.72, 'sine', 0.09);
        break;

      case 'animeTroll':
        // Anime power-up charge + lightning transformation + shockwave impact
        this.playFilteredNoise(ctx, 0, 0.55, 1900, 0.09);
        this.tone(ctx, 110, 0, 0.9, 'sawtooth', 0.06, 440);
        this.tone(ctx, 220, 0.4, 0.7, 'triangle', 0.075, 880);
        this.playFilteredNoise(ctx, 1.3, 0.35, 3200, 0.11);
        this.tone(ctx, 92.5, 1.3, 0.65, 'sawtooth', 0.09, 55);
        this.tone(ctx, 587.33, 1.32, 0.55, 'triangle', 0.085);
        this.tone(ctx, 880, 1.44, 0.72, 'sine', 0.09);
        this.tone(ctx, 1174.66, 1.6, 0.9, 'sine', 0.075);
        this.tone(ctx, 1480, 1.78, 0.95, 'sine', 0.06);
        break;

      case 'galassiaWin':
        this.playFilteredNoise(ctx, 0, 0.42, 2600, 0.09);
        this.tone(ctx, 196, 0, 0.65, 'triangle', 0.085);
        this.tone(ctx, 392, 0.12, 0.65, 'sine', 0.08);
        this.tone(ctx, 587.33, 0.28, 0.75, 'sine', 0.085);
        this.tone(ctx, 783.99, 0.46, 0.85, 'triangle', 0.09);
        this.tone(ctx, 987.77, 0.66, 0.95, 'sine', 0.085);
        this.tone(ctx, 1174.66, 0.86, 1.1, 'sine', 0.08);
        this.tone(ctx, 1567.98, 1.08, 1.25, 'sine', 0.07);
        break;

      case 'turbo':
        this.playFilteredNoise(ctx, 0, 0.22, 1650, 0.085);
        this.tone(ctx, 146.83, 0, 0.22, 'sawtooth', 0.045, 293.66);
        this.tone(ctx, 293.66, 0.12, 0.26, 'triangle', 0.07, 587.33);
        this.tone(ctx, 659.25, 0.24, 0.34, 'sine', 0.065);
        this.tone(ctx, 880, 0.32, 0.38, 'sine', 0.055);
        break;

      case 'tokenUnlock':
        this.playFilteredNoise(ctx, 0, 0.32, 2800, 0.095);
        this.tone(ctx, 261.63, 0, 0.42, 'triangle', 0.09);
        this.tone(ctx, 523.25, 0.06, 0.44, 'sine', 0.085);
        this.tone(ctx, 659.25, 0.14, 0.48, 'sine', 0.085);
        this.tone(ctx, 783.99, 0.22, 0.56, 'triangle', 0.09);
        this.tone(ctx, 1046.5, 0.32, 0.72, 'sine', 0.095);
        this.tone(ctx, 1318.51, 0.44, 0.85, 'sine', 0.075);
        this.tone(ctx, 1567.98, 0.58, 0.98, 'sine', 0.065);
        break;

      case 'victory':
        this.tone(ctx, 392, 0, 0.22, 'triangle', 0.07);
        this.tone(ctx, 493.88, 0.1, 0.24, 'triangle', 0.07);
        this.tone(ctx, 587.33, 0.2, 0.28, 'triangle', 0.07);
        this.tone(ctx, 783.99, 0.32, 0.6, 'sine', 0.08);
        this.tone(ctx, 987.77, 0.42, 0.65, 'sine', 0.05);
        break;

      case 'error':
        this.tone(ctx, 210, 0, 0.12, 'triangle', 0.045, 160);
        break;
    }
  }
}

export const soundFX = new BotanicalAudio();
