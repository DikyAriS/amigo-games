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
      this.soundGain.gain.value = 0.85;
      this.soundGain.connect(this.masterGain);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.22;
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

  // Realistic synthesized balloon pop (for Pop-Learn)
  public playPop() {
    if (!this.isSoundEnabled) return;
    this.init();
    this.resume();
    if (!this.ctx || !this.soundGain) return;

    const t = this.ctx.currentTime;
    const pitchOffset = 0.9 + Math.random() * 0.25;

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
  }

  // Tactile suction/pop when picking up an object
  public playPickup() {
    if (!this.isSoundEnabled) return;
    this.init();
    this.resume();
    if (!this.ctx || !this.soundGain) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(320, t);
    osc.frequency.exponentialRampToValueAtTime(740, t + 0.08);

    gain.gain.setValueAtTime(0.3, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.09);

    osc.connect(gain);
    gain.connect(this.soundGain);

    osc.start(t);
    osc.stop(t + 0.1);
  }

  // Gentle drop sound when releasing in free space
  public playDrop() {
    if (!this.isSoundEnabled) return;
    this.init();
    this.resume();
    if (!this.ctx || !this.soundGain) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(440, t);
    osc.frequency.exponentialRampToValueAtTime(220, t + 0.06);

    gain.gain.setValueAtTime(0.2, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.07);

    osc.connect(gain);
    gain.connect(this.soundGain);

    osc.start(t);
    osc.stop(t + 0.08);
  }

  // Playful cartoon monster chomping/eating sound! (nom nom nom)
  public playChomp() {
    if (!this.isSoundEnabled) return;
    this.init();
    this.resume();
    if (!this.ctx || !this.soundGain) return;

    const t = this.ctx.currentTime;
    // Two rapid cute bite clicks
    [0, 0.09].forEach((offset) => {
      if (!this.ctx || !this.soundGain) return;
      const biteTime = t + offset;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(580, biteTime);
      osc.frequency.exponentialRampToValueAtTime(160, biteTime + 0.05);

      gain.gain.setValueAtTime(0.35, biteTime);
      gain.gain.exponentialRampToValueAtTime(0.001, biteTime + 0.06);

      osc.connect(gain);
      gain.connect(this.soundGain);

      osc.start(biteTime);
      osc.stop(biteTime + 0.07);
    });
  }

  // Uplifting celebration fanfare for correct sorting
  public playCorrect() {
    if (!this.isSoundEnabled) return;
    this.init();
    this.resume();
    if (!this.ctx || !this.soundGain) return;

    const t = this.ctx.currentTime;
    // C5, E5, G5, C6 arpeggio with warm triangle tone
    const notes = [523.25, 659.25, 783.99, 1046.50];

    notes.forEach((freq, idx) => {
      if (!this.ctx || !this.soundGain) return;
      const noteTime = t + idx * 0.06;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, noteTime);

      gain.gain.setValueAtTime(0, noteTime);
      gain.gain.linearRampToValueAtTime(0.35, noteTime + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, noteTime + 0.38);

      osc.connect(gain);
      gain.connect(this.soundGain);

      osc.start(noteTime);
      osc.stop(noteTime + 0.4);
    });
  }

  // Soft, encouraging cartoon boing for wrong category (no harsh buzzing)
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
    osc.frequency.exponentialRampToValueAtTime(130, t + 0.22);

    gain.gain.setValueAtTime(0.25, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.23);

    osc.connect(gain);
    gain.connect(this.soundGain);

    osc.start(t);
    osc.stop(t + 0.24);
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
    osc.frequency.setValueAtTime(840, t);
    osc.frequency.exponentialRampToValueAtTime(420, t + 0.03);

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
    osc.frequency.setValueAtTime(1046.50, t); // C6

    gain.gain.setValueAtTime(0.08, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.07);

    osc.connect(gain);
    gain.connect(this.soundGain);

    osc.start(t);
    osc.stop(t + 0.08);
  }

  // Natural speech synthesizer for Indonesian educational prompts
  public speak(text: string) {
    if (!this.isSoundEnabled) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.95;
      utterance.pitch = 1.1; // Friendly higher pitch for kids
      utterance.lang = 'id-ID';

      // Pick Indonesian voice if available
      const voices = window.speechSynthesis.getVoices();
      const idVoice = voices.find((v) => v.lang.startsWith('id') || v.lang.includes('Indonesian'));
      if (idVoice) {
        utterance.voice = idVoice;
      }

      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.warn('Speech synthesis error:', e);
    }
  }

  // Playful peaceful marimba/music-box background music loop
  public startBgm() {
    if (!this.isMusicEnabled || this.isBgmPlaying) return;
    this.init();
    this.resume();
    this.isBgmPlaying = true;

    // Cheerful pentatonic lullaby pattern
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
