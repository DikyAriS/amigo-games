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
      this.soundGain.gain.value = 0.8;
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

  // Pick up card/fish sound (rising bubble swoosh)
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
    osc.frequency.exponentialRampToValueAtTime(740, t + 0.12);

    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(0.25, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);

    osc.connect(gain);
    gain.connect(this.soundGain);

    osc.start(t);
    osc.stop(t + 0.15);
  }

  // Drop card/fish sound (watery plop)
  public playDrop() {
    if (!this.isSoundEnabled) return;
    this.init();
    this.resume();
    if (!this.ctx || !this.soundGain) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(540, t);
    osc.frequency.exponentialRampToValueAtTime(180, t + 0.1);

    gain.gain.setValueAtTime(0.22, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);

    osc.connect(gain);
    gain.connect(this.soundGain);

    osc.start(t);
    osc.stop(t + 0.11);
  }

  // Snap / Lock into correct slot
  public playSnap() {
    if (!this.isSoundEnabled) return;
    this.init();
    this.resume();
    if (!this.ctx || !this.soundGain) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(880, t); // A5
    osc.frequency.exponentialRampToValueAtTime(1320, t + 0.08);

    gain.gain.setValueAtTime(0.3, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);

    osc.connect(gain);
    gain.connect(this.soundGain);

    osc.start(t);
    osc.stop(t + 0.16);
  }

  // Uplifting celebration chime for correct sequence slot placement
  public playCorrect() {
    if (!this.isSoundEnabled) return;
    this.init();
    this.resume();
    if (!this.ctx || !this.soundGain) return;

    const t = this.ctx.currentTime;
    // C5, E5, G5, C6 major arpeggio
    const notes = [523.25, 659.25, 783.99, 1046.5];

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

  // Soft cartoon boing for wrong answers (encouraging, friendly)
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
    osc.frequency.exponentialRampToValueAtTime(140, t + 0.28);

    gain.gain.setValueAtTime(0.3, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);

    osc.connect(gain);
    gain.connect(this.soundGain);

    osc.start(t);
    osc.stop(t + 0.29);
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
    osc.frequency.setValueAtTime(850, t);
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
    osc.frequency.setValueAtTime(987.77, t); // B5

    gain.gain.setValueAtTime(0.08, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);

    osc.connect(gain);
    gain.connect(this.soundGain);

    osc.start(t);
    osc.stop(t + 0.09);
  }

  // Fanfare for level completion
  public playLevelComplete() {
    if (!this.isSoundEnabled) return;
    this.init();
    this.resume();
    if (!this.ctx || !this.soundGain) return;

    const t = this.ctx.currentTime;
    // Fanfare: G4, C5, E5, G5, held C6
    const sequence = [
      { f: 392.0, time: 0, dur: 0.12 },
      { f: 523.25, time: 0.12, dur: 0.12 },
      { f: 659.25, time: 0.24, dur: 0.12 },
      { f: 783.99, time: 0.36, dur: 0.28 },
      { f: 1046.5, time: 0.65, dur: 0.7 },
    ];

    sequence.forEach((note) => {
      if (!this.ctx || !this.soundGain) return;
      const nt = t + note.time;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(note.f, nt);

      gain.gain.setValueAtTime(0, nt);
      gain.gain.linearRampToValueAtTime(0.35, nt + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, nt + note.dur);

      osc.connect(gain);
      gain.connect(this.soundGain);

      osc.start(nt);
      osc.stop(nt + note.dur + 0.02);
    });
  }

  // Text-To-Speech reader for instruction speaker icon
  public speakInstruction(text: string) {
    if (!('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      utterance.pitch = 1.1;

      // Select natural voice if available
      const voices = window.speechSynthesis.getVoices();
      const idVoice = voices.find((v) => v.lang.startsWith('id') || v.lang.startsWith('in'));
      const enVoice = voices.find((v) => v.lang.startsWith('en'));

      if (/[a-zA-Z]/.test(text) && (text.includes('order') || text.includes('Put') || text.includes('Spell'))) {
        if (enVoice) utterance.voice = enVoice;
      } else {
        if (idVoice) utterance.voice = idVoice;
      }

      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.warn('SpeechSynthesis error:', e);
    }
  }

  // Playful peaceful marimba/underwater lullaby background music loop
  public startBgm() {
    if (!this.isMusicEnabled || this.isBgmPlaying) return;
    this.init();
    this.resume();
    this.isBgmPlaying = true;

    // Cheerful pentatonic underwater pattern: C, E, G, A, G, E, D, C
    const melody = [
      { note: 523.25, dur: 0.35, pause: 0.1 },  // C5
      { note: 659.25, dur: 0.35, pause: 0.1 },  // E5
      { note: 783.99, dur: 0.4, pause: 0.1 },   // G5
      { note: 880.0, dur: 0.45, pause: 0.15 },  // A5
      { note: 783.99, dur: 0.35, pause: 0.1 },  // G5
      { note: 659.25, dur: 0.35, pause: 0.1 },  // E5
      { note: 587.33, dur: 0.35, pause: 0.1 },  // D5
      { note: 523.25, dur: 0.6, pause: 0.3 },   // C5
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
