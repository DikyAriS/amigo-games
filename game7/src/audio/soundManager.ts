export class SoundManager {
  private static instance: SoundManager;
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private soundGain: GainNode | null = null;
  private musicGain: GainNode | null = null;

  private isSoundEnabled: boolean = true;
  private isMusicEnabled: boolean = true;
  private isBgmPlaying: boolean = false;
  private bgmTimeoutId: number | null = null;
  private isInitialized: boolean = false;

  private constructor() {}

  public static getInstance(): SoundManager {
    if (!SoundManager.instance) {
      SoundManager.instance = new SoundManager();
    }
    return SoundManager.instance;
  }

  public init() {
    if (this.isInitialized) return;
    try {
      const AudioCtxClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtxClass();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 1.0;
      this.masterGain.connect(this.ctx.destination);

      this.soundGain = this.ctx.createGain();
      this.soundGain.gain.value = 0.75;
      this.soundGain.connect(this.masterGain);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.18;
      this.musicGain.connect(this.masterGain);

      this.isInitialized = true;
    } catch {
      // Web Audio unavailable
    }
  }

  public resume() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public setSoundEnabled(enabled: boolean) {
    this.isSoundEnabled = enabled;
  }

  public setMusicEnabled(enabled: boolean) {
    this.isMusicEnabled = enabled;
    if (!enabled && this.isBgmPlaying) {
      this.stopBgm();
    } else if (enabled && !this.isBgmPlaying) {
      this.startBgm();
    }
  }

  public toggleSound(): boolean {
    this.setSoundEnabled(!this.isSoundEnabled);
    return this.isSoundEnabled;
  }

  public toggleMusic(): boolean {
    this.setMusicEnabled(!this.isMusicEnabled);
    return this.isMusicEnabled;
  }

  public playPinch() {
    if (!this.isSoundEnabled) return;
    this.init();
    this.resume();
    if (!this.ctx || !this.soundGain) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(760, t);
    osc.frequency.exponentialRampToValueAtTime(1040, t + 0.05);

    gain.gain.setValueAtTime(0.16, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.06);

    osc.connect(gain);
    gain.connect(this.soundGain);
    osc.start(t);
    osc.stop(t + 0.07);
  }

  public playCheckpoint(progressRatio: number) {
    if (!this.isSoundEnabled) return;
    this.init();
    this.resume();
    if (!this.ctx || !this.soundGain) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const freq = 480 + progressRatio * 480;

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, t);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.15, t + 0.07);

    gain.gain.setValueAtTime(0.14, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.09);

    osc.connect(gain);
    gain.connect(this.soundGain);
    osc.start(t);
    osc.stop(t + 0.1);
  }

  public playStrokeComplete() {
    if (!this.isSoundEnabled) return;
    this.init();
    this.resume();
    if (!this.ctx || !this.soundGain) return;

    const t = this.ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      if (!this.ctx || !this.soundGain) return;
      const nt = t + idx * 0.06;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, nt);
      gain.gain.setValueAtTime(0.24, nt);
      gain.gain.exponentialRampToValueAtTime(0.001, nt + 0.25);
      osc.connect(gain);
      gain.connect(this.soundGain);
      osc.start(nt);
      osc.stop(nt + 0.27);
    });
  }

  public playCorrect() {
    this.playStrokeComplete();
  }

  public playWrong() {
    this.playGentleWarn();
  }

  public playLevelComplete() {
    if (!this.isSoundEnabled) return;
    this.init();
    this.resume();
    if (!this.ctx || !this.soundGain) return;

    const t = this.ctx.currentTime;
    const notes = [
      { f: 523.25, time: 0, dur: 0.12 },
      { f: 659.25, time: 0.11, dur: 0.12 },
      { f: 783.99, time: 0.22, dur: 0.14 },
      { f: 1046.5, time: 0.36, dur: 0.55 },
    ];
    notes.forEach((n) => {
      if (!this.ctx || !this.soundGain) return;
      const nt = t + n.time;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(n.f, nt);
      gain.gain.setValueAtTime(0.3, nt);
      gain.gain.exponentialRampToValueAtTime(0.001, nt + n.dur);
      osc.connect(gain);
      gain.connect(this.soundGain);
      osc.start(nt);
      osc.stop(nt + n.dur + 0.02);
    });
  }

  public playGentleWarn() {
    if (!this.isSoundEnabled) return;
    this.init();
    this.resume();
    if (!this.ctx || !this.soundGain) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(240, t);
    osc.frequency.exponentialRampToValueAtTime(175, t + 0.14);
    gain.gain.setValueAtTime(0.15, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
    osc.connect(gain);
    gain.connect(this.soundGain);
    osc.start(t);
    osc.stop(t + 0.16);
  }

  public speakInstruction(text: string) {
    if (!('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.92;
      utterance.pitch = 1.08;
      const voices = window.speechSynthesis.getVoices();
      const idVoice = voices.find((v) => v.lang.startsWith('id') || v.lang.startsWith('in'));
      if (idVoice) utterance.voice = idVoice;
      window.speechSynthesis.speak(utterance);
    } catch {
      // ignore speech synthesis errors
    }
  }

  public startBgm() {
    if (!this.isMusicEnabled || this.isBgmPlaying) return;
    this.init();
    this.resume();
    this.isBgmPlaying = true;

    const melody = [
      { note: 587.33, dur: 0.35, pause: 0.14 },
      { note: 659.25, dur: 0.35, pause: 0.14 },
      { note: 783.99, dur: 0.42, pause: 0.16 },
      { note: 659.25, dur: 0.35, pause: 0.14 },
      { note: 523.25, dur: 0.4, pause: 0.16 },
      { note: 587.33, dur: 0.55, pause: 0.3 },
    ];
    let idx = 0;

    const step = () => {
      if (!this.isBgmPlaying || !this.isMusicEnabled || !this.ctx || !this.musicGain) return;
      const item = melody[idx];
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(item.note, t);
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.11, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + item.dur);
      osc.connect(gain);
      gain.connect(this.musicGain);
      osc.start(t);
      osc.stop(t + item.dur);

      idx = (idx + 1) % melody.length;
      this.bgmTimeoutId = window.setTimeout(step, (item.dur + item.pause) * 1000);
    };

    step();
  }

  public stopBgm() {
    this.isBgmPlaying = false;
    if (this.bgmTimeoutId !== null) {
      clearTimeout(this.bgmTimeoutId);
      this.bgmTimeoutId = null;
    }
  }
}
