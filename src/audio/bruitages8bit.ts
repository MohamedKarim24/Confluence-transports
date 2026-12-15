class RetroSoundEngine {
  private ctx: AudioContext | null = null;
  public muted = false;

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public playTone(freq: number, duration = 0.09, type: OscillatorType = 'square', volume = 0.05) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);

    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + duration);
  }

  public click() {
    this.playTone(520, 0.05, 'square', 0.04);
  }

  public success() {
    this.playTone(587, 0.08, 'square', 0.05);
    setTimeout(() => this.playTone(880, 0.12, 'square', 0.05), 80);
  }

  public alert() {
    this.playTone(320, 0.12, 'sawtooth', 0.06);
    setTimeout(() => this.playTone(240, 0.14, 'sawtooth', 0.06), 130);
  }

  public penalty() {
    this.playTone(190, 0.18, 'sawtooth', 0.07);
  }
}

export const retroSound = new RetroSoundEngine();