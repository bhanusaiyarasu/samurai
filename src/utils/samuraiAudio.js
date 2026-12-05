/**
 * Procedural Dark Samurai Ambient Soundscape (Web Audio API)
 * Zero network assets required; starts cleanly on user interaction with smooth fades.
 */
class SamuraiAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.nodes = [];
    this.pluckTimer = null;
    this.isPlaying = false;
  }

  initContext() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
    this.masterGain.connect(this.ctx.destination);
  }

  start() {
    this.initContext();
    if (!this.ctx || !this.masterGain) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    if (this.isPlaying) return;
    this.isPlaying = true;

    const now = this.ctx.currentTime;

    // Low-pass filter for warm obsidian atmosphere
    const padFilter = this.ctx.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.frequency.setValueAtTime(420, now);
    padFilter.Q.setValueAtTime(0.8, now);
    padFilter.connect(this.masterGain);

    // Subtle slow LFO modulating filter warmth
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.09, now);
    lfoGain.gain.setValueAtTime(140, now);
    lfo.connect(lfoGain);
    lfoGain.connect(padFilter.frequency);
    lfo.start(now);
    this.nodes.push(lfo);

    // D-minor Hirajoshi drone voices (D2, A2, F3)
    const voices = [
      { freq: 73.42, type: 'sawtooth', gain: 0.08, detune: -4 },
      { freq: 73.42, type: 'triangle', gain: 0.14, detune: 3 },
      { freq: 110.0, type: 'sine', gain: 0.10, detune: -2 },
      { freq: 146.83, type: 'sine', gain: 0.05, detune: 5 },
    ];

    voices.forEach((v) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = v.type;
      osc.frequency.setValueAtTime(v.freq, now);
      osc.detune.setValueAtTime(v.detune, now);
      g.gain.setValueAtTime(v.gain, now);
      osc.connect(g);
      g.connect(padFilter);
      osc.start(now);
      this.nodes.push(osc);
    });

    // Gentle Japanese Hirajoshi pentatonic koto harmonic plucks (D4, Eb4, G4, A4, Bb4, D5)
    const scale = [293.66, 311.13, 392.0, 440.0, 466.16, 587.33];
    const schedulePluck = () => {
      if (!this.isPlaying || !this.ctx || !this.masterGain) return;
      const t = this.ctx.currentTime;
      const freq = scale[Math.floor(Math.random() * scale.length)];

      const osc = this.ctx.createOscillator();
      const harmonic = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      harmonic.type = 'sine';
      harmonic.frequency.setValueAtTime(freq * 2, t);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1600, t);
      filter.frequency.exponentialRampToValueAtTime(320, t + 2.4);

      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(0.055, t + 0.025);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 2.6);

      osc.connect(filter);
      harmonic.connect(filter);
      filter.connect(env);
      env.connect(this.masterGain);

      osc.start(t);
      harmonic.start(t);
      osc.stop(t + 2.7);
      harmonic.stop(t + 2.7);

      const nextDelay = 2200 + Math.random() * 2600;
      this.pluckTimer = window.setTimeout(schedulePluck, nextDelay);
    };

    this.pluckTimer = window.setTimeout(schedulePluck, 700);

    // Smooth fade in
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
    this.masterGain.gain.exponentialRampToValueAtTime(0.32, now + 1.2);
  }

  stop() {
    if (!this.isPlaying || !this.ctx || !this.masterGain) return;
    this.isPlaying = false;

    if (this.pluckTimer) {
      window.clearTimeout(this.pluckTimer);
      this.pluckTimer = null;
    }

    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
    this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);

    const oldNodes = this.nodes;
    this.nodes = [];
    window.setTimeout(() => {
      oldNodes.forEach((n) => {
        try {
          n.stop();
          n.disconnect();
        } catch {
          // Ignore already stopped oscillators
        }
      });
    }, 500);
  }

  toggle() {
    if (this.isPlaying) {
      this.stop();
      return false;
    }
    this.start();
    return true;
  }
}

export const samuraiAudio = new SamuraiAudioEngine();
