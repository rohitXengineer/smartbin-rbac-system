// Sound effects for the app
// Using Web Audio API to generate sounds programmatically

class SoundPlayer {
  constructor() {
    this.audioContext = null;
    this.enabled = true;
  }

  init() {
    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
    return this.audioContext;
  }

  playTone(frequency, duration, type = 'sine', volume = 0.3) {
    if (!this.enabled) return;
    
    try {
      const ctx = this.init();
      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);
      
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);
      
      gainNode.gain.setValueAtTime(volume, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);
      
      oscillator.start(ctx.currentTime);
      oscillator.stop(ctx.currentTime + duration);
    } catch (e) {
      console.log('Audio not available:', e);
    }
  }

  // Success sound - cheerful ascending tones
  playSuccess() {
    if (!this.enabled) return;
    setTimeout(() => this.playTone(523.25, 0.15, 'sine', 0.2), 0);    // C5
    setTimeout(() => this.playTone(659.25, 0.15, 'sine', 0.2), 100);  // E5
    setTimeout(() => this.playTone(783.99, 0.3, 'sine', 0.2), 200);   // G5
  }

  // Camera shutter sound - quick click
  playShutter() {
    if (!this.enabled) return;
    this.playTone(800, 0.05, 'square', 0.1);
    setTimeout(() => this.playTone(400, 0.05, 'square', 0.05), 50);
  }

  // Capture sound - satisfying click
  playCapture() {
    if (!this.enabled) return;
    this.playTone(1000, 0.08, 'triangle', 0.15);
    setTimeout(() => this.playTone(1500, 0.1, 'triangle', 0.1), 50);
  }

  // Error sound - gentle low tone
  playError() {
    if (!this.enabled) return;
    this.playTone(200, 0.3, 'sine', 0.2);
  }

  // UI click sound
  playClick() {
    if (!this.enabled) return;
    this.playTone(600, 0.05, 'sine', 0.1);
  }

  toggle() {
    this.enabled = !this.enabled;
    return this.enabled;
  }

  setEnabled(enabled) {
    this.enabled = enabled;
  }
}

export const soundPlayer = new SoundPlayer();
