export class SoundManager {
  private static instance: SoundManager;
  private ctx: AudioContext | null = null;
  private soundGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private isSoundEnabled = true;
  private isMusicEnabled = true;
  private isBgmPlaying = false;
  private bgmTimeoutId: number | null = null;
  private initialized = false;

  private constructor() {}

  public static getInstance(): SoundManager {
    if (!SoundManager.instance) SoundManager.instance = new SoundManager();
    return SoundManager.instance;
  }

  public init() {
    if (this.initialized) return;
    try {
      const AudioCtxClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtxClass();
      const master = this.ctx.createGain();
      master.connect(this.ctx.destination);

      this.soundGain = this.ctx.createGain();
      this.soundGain.gain.value = 0.78;
      this.soundGain.connect(master);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.16;
      this.musicGain.connect(master);
      this.initialized = true;
    } catch {
      // ignore
    }
  }

  public resume() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public toggleSound(): boolean {
    this.isSoundEnabled = !this.isSoundEnabled;
    return this.isSoundEnabled;
  }

  public toggleMusic(): boolean {
    this.isMusicEnabled = !this.isMusicEnabled;
    if (!this.isMusicEnabled) this.stopBgm();
    else this.startBgm();
    return this.isMusicEnabled;
  }

  public playTick(step: number) {
    if (!this.isSoundEnabled) return;
    this.init();
    this.resume();
    if (!this.ctx || !this.soundGain) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(500 + step * 350, t);
    gain.gain.setValueAtTime(0.08, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
    osc.connect(gain);
    gain.connect(this.soundGain);
    osc.start(t);
    osc.stop(t + 0.07);
  }

  public playCorrect() {
    if (!this.isSoundEnabled) return;
    this.init();
    this.resume();
    if (!this.ctx || !this.soundGain) return;
    const t = this.ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      if (!this.ctx || !this.soundGain) return;
      const nt = t + i * 0.06;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, nt);
      gain.gain.setValueAtTime(0.28, nt);
      gain.gain.exponentialRampToValueAtTime(0.001, nt + 0.35);
      osc.connect(gain);
      gain.connect(this.soundGain);
      osc.start(nt);
      osc.stop(nt + 0.36);
    });
  }

  public playWrong() {
    if (!this.isSoundEnabled) return;
    this.init();
    this.resume();
    if (!this.ctx || !this.soundGain) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(280, t);
    osc.frequency.exponentialRampToValueAtTime(165, t + 0.22);
    gain.gain.setValueAtTime(0.22, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.23);
    osc.connect(gain);
    gain.connect(this.soundGain);
    osc.start(t);
    osc.stop(t + 0.24);
  }

  public playLevelComplete() {
    if (!this.isSoundEnabled) return;
    this.init();
    this.resume();
    if (!this.ctx || !this.soundGain) return;
    const t = this.ctx.currentTime;
    [392, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      if (!this.ctx || !this.soundGain) return;
      const nt = t + i * 0.1;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, nt);
      gain.gain.setValueAtTime(0.3, nt);
      gain.gain.exponentialRampToValueAtTime(0.001, nt + 0.45);
      osc.connect(gain);
      gain.connect(this.soundGain);
      osc.start(nt);
      osc.stop(nt + 0.46);
    });
  }

  public speakInstruction(text: string) {
    if (!('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.rate = 0.92;
      u.pitch = 1.08;
      const voices = window.speechSynthesis.getVoices();
      const idVoice = voices.find((v) => v.lang.startsWith('id') || v.lang.startsWith('in'));
      if (idVoice) u.voice = idVoice;
      window.speechSynthesis.speak(u);
    } catch {
      // ignore
    }
  }

  public startBgm() {
    if (!this.isMusicEnabled || this.isBgmPlaying) return;
    this.init();
    this.resume();
    this.isBgmPlaying = true;
    const notes = [523.25, 587.33, 659.25, 783.99, 659.25, 587.33];
    let idx = 0;

    const tick = () => {
      if (!this.isBgmPlaying || !this.isMusicEnabled || !this.ctx || !this.musicGain) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(notes[idx], t);
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.11, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.36);
      osc.connect(gain);
      gain.connect(this.musicGain);
      osc.start(t);
      osc.stop(t + 0.38);
      idx = (idx + 1) % notes.length;
      this.bgmTimeoutId = window.setTimeout(tick, 480);
    };
    tick();
  }

  public stopBgm() {
    this.isBgmPlaying = false;
    if (this.bgmTimeoutId !== null) {
      clearTimeout(this.bgmTimeoutId);
      this.bgmTimeoutId = null;
    }
  }
}
