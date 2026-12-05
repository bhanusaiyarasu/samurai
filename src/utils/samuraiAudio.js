/**
 * Samurai Theme Soundtrack Player (/meditativetiger-samurai-siren-440516.mp3)
 * Uses lazy audio loading + smooth volume fades + listener subscription.
 */
const AUDIO_SRC = '/meditativetiger-samurai-siren-440516.mp3';
const TARGET_VOLUME = 0.5;

class SamuraiAudioEngine {
  constructor() {
    this.audio = null;
    this.fadeRaf = null;
    this.isPlaying = false;
    this.listeners = new Set();
  }

  ensureAudio() {
    if (this.audio) return this.audio;
    const audio = new Audio(AUDIO_SRC);
    audio.loop = true;
    audio.preload = 'none';
    audio.volume = 0;
    audio.addEventListener('ended', () => {
      if (!audio.loop) {
        this.isPlaying = false;
        this.notify();
      }
    });
    this.audio = audio;
    return audio;
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  notify() {
    this.listeners.forEach((fn) => fn(this.isPlaying));
  }

  fadeVolume(target, durationMs, onDone) {
    if (this.fadeRaf) {
      cancelAnimationFrame(this.fadeRaf);
      this.fadeRaf = null;
    }
    const audio = this.audio;
    if (!audio) {
      if (onDone) onDone();
      return;
    }

    const startVol = audio.volume;
    const startTime = performance.now();

    const step = (now) => {
      const t = Math.min(1, (now - startTime) / durationMs);
      audio.volume = Math.max(0, Math.min(1, startVol + (target - startVol) * t));
      if (t < 1) {
        this.fadeRaf = requestAnimationFrame(step);
      } else {
        this.fadeRaf = null;
        if (onDone) onDone();
      }
    };

    this.fadeRaf = requestAnimationFrame(step);
  }

  start() {
    const audio = this.ensureAudio();
    if (this.isPlaying) return true;

    this.isPlaying = true;
    this.notify();

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          if (this.isPlaying) {
            this.fadeVolume(TARGET_VOLUME, 700);
          }
        })
        .catch(() => {
          this.isPlaying = false;
          this.notify();
        });
    } else {
      this.fadeVolume(TARGET_VOLUME, 700);
    }

    return true;
  }

  stop() {
    if (!this.isPlaying || !this.audio) return;
    this.isPlaying = false;
    this.notify();

    this.fadeVolume(0, 350, () => {
      if (!this.isPlaying && this.audio) {
        this.audio.pause();
      }
    });
  }

  toggle() {
    if (this.isPlaying) {
      this.stop();
      return false;
    }
    return this.start();
  }
}

export const samuraiAudio = new SamuraiAudioEngine();
