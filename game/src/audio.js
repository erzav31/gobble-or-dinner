// Gobble or Dinner — all sound is synthesized with WebAudio: no audio files, no network.
// Gobbles, alarms, pickups, the oven's sizzle and the win/lose jingles are all oscillators.
export class SoundBank {
  constructor() {
    this.context = null;
    this.muted = false;
    this.master = null;
  }

  ensure() {
    if (this.context) {
      if (this.context.state === 'suspended') this.context.resume();
      return;
    }
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      this.context = new AudioContext();
      this.master = this.context.createGain();
      this.master.gain.value = 0.16;
      this.master.connect(this.context.destination);
    } catch {
      this.context = null;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone(frequency, duration, type = 'sine', volume = 1, slideTo = 0) {
    if (!this.context || this.muted) return;
    const now = this.context.currentTime;
    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, now);
    if (slideTo) oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    oscillator.connect(gain);
    gain.connect(this.master);
    oscillator.start(now);
    oscillator.stop(now + duration + 0.02);
  }

  gobble() {
    this.tone(320, 0.09, 'square', 0.5, 180);
    setTimeout(() => this.tone(280, 0.09, 'square', 0.5, 150), 90);
    setTimeout(() => this.tone(360, 0.12, 'square', 0.5, 200), 180);
  }

  pickup() { this.tone(660, 0.1, 'triangle', 0.7, 990); }
  coin() { this.tone(880, 0.08, 'triangle', 0.6); setTimeout(() => this.tone(1320, 0.12, 'triangle', 0.6), 70); }
  alarm() { this.tone(220, 0.25, 'sawtooth', 0.5, 440); }
  hurt() { this.tone(180, 0.3, 'sawtooth', 0.8, 60); }
  knifeWhizz() { this.tone(1200, 0.18, 'sine', 0.35, 300); }
  sizzle() { this.tone(90, 0.4, 'sawtooth', 0.25, 70); }
  dash() { this.tone(500, 0.15, 'sine', 0.5, 900); }
  missionDone() {
    [523, 659, 784].forEach((f, i) => setTimeout(() => this.tone(f, 0.14, 'triangle', 0.7), i * 90));
  }
  winJingle() {
    [523, 659, 784, 1047, 784, 1047].forEach((f, i) => setTimeout(() => this.tone(f, 0.22, 'triangle', 0.7), i * 130));
  }
  loseJingle() {
    [392, 330, 262, 196].forEach((f, i) => setTimeout(() => this.tone(f, 0.3, 'sawtooth', 0.5), i * 160));
  }
}
