type SoundKind =
  | 'draw'
  | 'plant'
  | 'sprout'
  | 'bloom'
  | 'shield'
  | 'foam'
  | 'action'
  | 'turn'
  | 'challenge'
  | 'coin'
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
        // Fruscio morbido di carta su feltro
        this.playFilteredNoise(ctx, 0, 0.09, 1700, 0.075);
        this.tone(ctx, 320, 0.02, 0.08, 'sine', 0.025, 420);
        break;

      case 'plant':
        // Tocco caldo di legno/terra + nota morbida
        this.playFilteredNoise(ctx, 0, 0.06, 650, 0.06);
        this.tone(ctx, 196, 0, 0.16, 'triangle', 0.085, 164);
        this.tone(ctx, 293.66, 0.04, 0.22, 'sine', 0.055);
        break;

      case 'sprout':
        // Arpeggio ascendente fresco
        this.playFilteredNoise(ctx, 0, 0.05, 2100, 0.035);
        this.tone(ctx, 392, 0, 0.16, 'sine', 0.055);
        this.tone(ctx, 493.88, 0.06, 0.18, 'sine', 0.055);
        this.tone(ctx, 587.33, 0.12, 0.24, 'triangle', 0.05);
        break;

      case 'bloom':
        // Accordo luminoso di fioritura
        this.tone(ctx, 523.25, 0, 0.34, 'sine', 0.065);
        this.tone(ctx, 659.25, 0.05, 0.38, 'sine', 0.06);
        this.tone(ctx, 783.99, 0.11, 0.42, 'triangle', 0.055);
        this.tone(ctx, 987.77, 0.17, 0.48, 'sine', 0.045);
        this.tone(ctx, 1174.66, 0.23, 0.55, 'sine', 0.035);
        break;

      case 'shield':
        // Risonanza cristallina protettiva
        this.tone(ctx, 349.23, 0, 0.24, 'triangle', 0.05);
        this.tone(ctx, 523.25, 0.05, 0.28, 'sine', 0.05);
        this.tone(ctx, 880, 0.1, 0.32, 'sine', 0.03);
        break;

      case 'foam':
        // Bolle leggere effervescenti
        this.playFilteredNoise(ctx, 0, 0.11, 2400, 0.05);
        this.tone(ctx, 480, 0.01, 0.08, 'sine', 0.045, 760);
        this.tone(ctx, 620, 0.07, 0.09, 'sine', 0.04, 940);
        this.tone(ctx, 780, 0.13, 0.1, 'sine', 0.035, 1120);
        break;

      case 'action':
        // Schiocco carta sul tavolo + accordo morbido
        this.playFilteredNoise(ctx, 0, 0.06, 1300, 0.065);
        this.tone(ctx, 440, 0.01, 0.14, 'triangle', 0.055);
        this.tone(ctx, 554.37, 0.06, 0.18, 'sine', 0.045);
        break;

      case 'turn':
        this.tone(ctx, 329.63, 0, 0.13, 'sine', 0.045);
        this.tone(ctx, 440, 0.07, 0.18, 'sine', 0.045);
        break;

      case 'challenge':
        // Campanello gentile per sfida ricevuta
        this.tone(ctx, 587.33, 0, 0.22, 'sine', 0.06);
        this.tone(ctx, 880, 0.11, 0.34, 'sine', 0.055);
        break;

      case 'coin':
        // Tinnito dorato pulito per monete e acquisti
        this.tone(ctx, 987.77, 0, 0.14, 'sine', 0.055);
        this.tone(ctx, 1318.51, 0.06, 0.24, 'sine', 0.06);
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
