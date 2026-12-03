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
      const AudioCtxClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtxClass();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 1.0;
      this.masterGain.connect(this.ctx.destination);

      this.soundGain = this.ctx.createGain();
      this.soundGain.gain.value = 0.8;
      this.soundGain.connect(this.masterGain);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.25;
      this.musicGain.connect(this.masterGain);

      this.isInitialized = true;
    } catch (e) {
      console.warn('Web Audio API not supported:', e);
    }
  }

  public resume() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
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

  public getSoundEnabled(): boolean {
    return this.isSoundEnabled;
  }

  public getMusicEnabled(): boolean {
    return this.isMusicEnabled;
  }

  // Realistic synthesized balloon pop
  public playPop() {
    if (!this.isSoundEnabled) return;
    this.init();
    this.resume();
    if (!this.ctx || !this.soundGain) return;

    const t = this.ctx.currentTime;
    const pitchOffset = 0.9 + Math.random() * 0.25;

    // 1. Resonant low-pitch air thud
    const osc = this.ctx.createOscillator();
    const oscGain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(420 * pitchOffset, t);
    osc.frequency.exponentialRampToValueAtTime(35, t + 0.08);

    oscGain.gain.setValueAtTime(0.9, t);
    oscGain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);

    osc.connect(oscGain);
    oscGain.connect(this.soundGain);

    osc.start(t);
    osc.stop(t + 0.1);

    // 2. High snap noise (rubber snap)
    const bufferSize = this.ctx.sampleRate * 0.05;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const whiteNoise = this.ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1600;
    filter.Q.value = 3.0;

    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0.6, t);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, t + 0.04);

    whiteNoise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(this.soundGain);

    whiteNoise.start(t);
  }

  // Uplifting celebration chime for correct answers
  public playCorrect() {
    if (!this.isSoundEnabled) return;
    this.init();
    this.resume();
    if (!this.ctx || !this.soundGain) return;

    const t = this.ctx.currentTime;
    // C5, E5, G5, C6 major arpeggio
    const notes = [523.25, 659.25, 783.99, 1046.50];

    notes.forEach((freq, idx) => {
      if (!this.ctx || !this.soundGain) return;
      const noteTime = t + idx * 0.07;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, noteTime);

      gain.gain.setValueAtTime(0, noteTime);
      gain.gain.linearRampToValueAtTime(0.35, noteTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, noteTime + 0.45);

      osc.connect(gain);
      gain.connect(this.soundGain);

      osc.start(noteTime);
      osc.stop(noteTime + 0.5);
    });
  }

  // Soft cartoon boing for wrong answers (encouraging, not harsh)
  public playWrong() {
    if (!this.isSoundEnabled) return;
    this.init();
    this.resume();
    if (!this.ctx || !this.soundGain) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(260, t);
    osc.frequency.exponentialRampToValueAtTime(140, t + 0.25);

    gain.gain.setValueAtTime(0.3, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);

    osc.connect(gain);
    gain.connect(this.soundGain);

    osc.start(t);
    osc.stop(t + 0.26);
  }

  // Tactile pinch snap
  public playPinch() {
    if (!this.isSoundEnabled) return;
    this.init();
    this.resume();
    if (!this.ctx || !this.soundGain) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, t);
    osc.frequency.exponentialRampToValueAtTime(400, t + 0.03);

    gain.gain.setValueAtTime(0.18, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.035);

    osc.connect(gain);
    gain.connect(this.soundGain);

    osc.start(t);
    osc.stop(t + 0.04);
  }

  // Gentle hover sparkle
  public playHover() {
    if (!this.isSoundEnabled) return;
    this.init();
    this.resume();
    if (!this.ctx || !this.soundGain) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(987.77, t); // B5

    gain.gain.setValueAtTime(0.08, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);

    osc.connect(gain);
    gain.connect(this.soundGain);

    osc.start(t);
    osc.stop(t + 0.09);
  }

  // Playful peaceful marimba/music-box background music loop
  public startBgm() {
    if (!this.isMusicEnabled || this.isBgmPlaying) return;
    this.init();
    this.resume();
    this.isBgmPlaying = true;

    // Cheerful pentatonic lullaby pattern
    // C, E, G, A, G, E, D, C
    const melody = [
      { note: 523.25, dur: 0.35, pause: 0.1 },  // C5
      { note: 659.25, dur: 0.35, pause: 0.1 },  // E5
      { note: 783.99, dur: 0.40, pause: 0.1 },  // G5
      { note: 880.00, dur: 0.45, pause: 0.15 }, // A5
      { note: 783.99, dur: 0.35, pause: 0.1 },  // G5
      { note: 659.25, dur: 0.35, pause: 0.1 },  // E5
      { note: 587.33, dur: 0.35, pause: 0.1 },  // D5
      { note: 523.25, dur: 0.60, pause: 0.3 },  // C5
    ];

    let noteIdx = 0;

    const playNextNote = () => {
      if (!this.isBgmPlaying || !this.isMusicEnabled || !this.ctx || !this.musicGain) return;

      const item = melody[noteIdx];
      const t = this.ctx.currentTime;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(item.note, t);

      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.12, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + item.dur);

      osc.connect(gain);
      gain.connect(this.musicGain);

      osc.start(t);
      osc.stop(t + item.dur);

      noteIdx = (noteIdx + 1) % melody.length;
      const nextDelay = (item.dur + item.pause) * 1000;
      this.bgmTimeoutId = window.setTimeout(playNextNote, nextDelay);
    };

    playNextNote();
  }

  public stopBgm() {
    this.isBgmPlaying = false;
    if (this.bgmTimeoutId !== null) {
      clearTimeout(this.bgmTimeoutId);
      this.bgmTimeoutId = null;
    }
  }
}
