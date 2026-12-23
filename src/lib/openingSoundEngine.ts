// Original synchronized nature growth sound effects + soft Tamil-inspired Mohanam instrumental
// 100% procedurally synthesized via Web Audio API — zero copyrighted recordings.
// Handles Android/iOS autoplay restrictions gracefully with clean fade-out on exit.

export interface OpeningSoundState {
  started: boolean;
  blockedByAutoplay: boolean;
  muted: boolean;
}

class OpeningSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private bgmBus: GainNode | null = null;
  private natureBus: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private activeTimers: number[] = [];
  private activeNodes: AudioScheduledSourceNode[] = [];
  private muted = false;
  private running = false;

  // Carnatic Mohanam scale rooted at D4 (warm peaceful dawn register)
  private readonly sa3 = 146.83;
  private readonly mohanam = [
    293.66, // Sa (D4)
    329.63, // Ri2 (E4)
    369.99, // Ga3 (F#4)
    440.0,  // Pa (A4)
    493.88, // Dha2 (B4)
    587.33, // Sa' (D5)
    659.25, // Ri' (E5)
    739.99, // Ga' (F#5)
    880.0,  // Pa' (A5)
    1174.66, // Sa'' (D6)
  ];

  private ensureContext(): AudioContext | null {
    try {
      if (!this.ctx || this.ctx.state === 'closed') {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();

        // Warm gentle master limiter-like gain
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.setValueAtTime(this.muted ? 0 : 0.72, this.ctx.currentTime);
        this.masterGain.connect(this.ctx.destination);

        this.natureBus = this.ctx.createGain();
        this.natureBus.gain.setValueAtTime(0.32, this.ctx.currentTime);
        this.natureBus.connect(this.masterGain);

        this.bgmBus = this.ctx.createGain();
        this.bgmBus.gain.setValueAtTime(0.24, this.ctx.currentTime);
        this.bgmBus.connect(this.masterGain);

        this.sfxBus = this.ctx.createGain();
        this.sfxBus.gain.setValueAtTime(0.58, this.ctx.currentTime);
        this.sfxBus.connect(this.masterGain);

        this.noiseBuffer = this.createPinkNoiseBuffer(this.ctx, 3.0);
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private createPinkNoiseBuffer(ctx: AudioContext, seconds: number): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let b4 = 0;
    let b5 = 0;
    let b6 = 0;
    for (let i = 0; i < length; i += 1) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.05;
      b6 = white * 0.115926;
    }
    return buffer;
  }

  private createPanner(ctx: AudioContext, pan: number, dest: AudioNode): AudioNode {
    if (typeof ctx.createStereoPanner === 'function') {
      const panner = ctx.createStereoPanner();
      panner.pan.setValueAtTime(Math.max(-1, Math.min(1, pan)), ctx.currentTime);
      panner.connect(dest);
      return panner;
    }
    return dest;
  }

  private trackNode<T extends AudioScheduledSourceNode>(node: T): T {
    this.activeNodes.push(node);
    return node;
  }

  private scheduleAt(delayMs: number, fn: () => void) {
    const id = window.setTimeout(() => {
      if (!this.running || !this.ctx || this.ctx.state !== 'running') return;
      fn();
    }, delayMs);
    this.activeTimers.push(id);
  }

  // Starts or restarts the full 6.4s synchronized opening experience
  public async startSequence(): Promise<OpeningSoundState> {
    this.clearScheduledOnly();

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) {
      return { started: false, blockedByAutoplay: true, muted: this.muted };
    }

    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        // Autoplay blocked until user gesture
      }
    }

    if (ctx.state !== 'running') {
      return { started: false, blockedByAutoplay: true, muted: this.muted };
    }

    this.running = true;
    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(0.0001, now);
    if (!this.muted) {
      this.masterGain.gain.exponentialRampToValueAtTime(0.72, now + 0.18);
    }

    // 4. Nature Background Sound: gentle breeze + subtle birds chirping (starts immediately)
    this.startGentleBreeze();
    this.scheduleAt(450, () => this.playSoftBirdChirp(-0.45, 2150, 2650));
    this.scheduleAt(1950, () => this.playSoftBirdChirp(0.52, 2380, 3020, true));
    this.scheduleAt(3800, () => this.playSoftBirdChirp(-0.32, 1980, 2520));
    this.scheduleAt(5100, () => this.playSoftBirdChirp(0.38, 2560, 3180));

    // Soft original Tamil-inspired instrumental BGM (tanpura drone + gentle bamboo flute phrase)
    this.startSoftTanpuraAndFlute();

    // 1. Seed Sprouting Sound (matches .anim-seed-drop at 0.25s)
    this.scheduleAt(250, () => this.playSeedSprout());

    // 2. Plant Growing Sound (matches .anim-stem-grow at 0.80s)
    this.scheduleAt(800, () => this.playPlantGrowth());

    // 3. Leaf Opening Sounds (match .anim-leaf-left 1.40s, .anim-leaf-right 1.55s, .anim-leaf-top 1.85s)
    this.scheduleAt(1400, () => this.playLeafUnfold(-0.42, 0));
    this.scheduleAt(1560, () => this.playLeafUnfold(0.45, 1));
    this.scheduleAt(1850, () => this.playLeafUnfold(0.0, 2));

    // 6. App Logo Reveal Sound (matches BrandLogo fade-up at 2.10s)
    this.scheduleAt(2100, () => this.playLogoReveal());

    // 5. Final Growth Sound: soft magical chime when plant finishes growing (2.55s)
    this.scheduleAt(2550, () => this.playFinalGrowthChime());

    return { started: true, blockedByAutoplay: false, muted: this.muted };
  }

  // Soft natural morning breeze using slowly modulated bandpass pink noise
  private startGentleBreeze() {
    if (!this.ctx || !this.noiseBuffer || !this.natureBus) return;
    const now = this.ctx.currentTime;

    const src = this.trackNode(this.ctx.createBufferSource());
    src.buffer = this.noiseBuffer;
    src.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(340, now);
    filter.Q.setValueAtTime(0.75, now);

    // Slow wind swell LFO
    const lfo = this.trackNode(this.ctx.createOscillator());
    const lfoGain = this.ctx.createGain();
    lfo.frequency.setValueAtTime(0.22, now);
    lfoGain.gain.setValueAtTime(160, now);
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.exponentialRampToValueAtTime(0.36, now + 0.9);
    env.gain.setValueAtTime(0.32, now + 4.8);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 6.6);

    src.connect(filter);
    filter.connect(env);
    env.connect(this.natureBus);

    src.start(now);
    lfo.start(now);
    src.stop(now + 6.7);
    lfo.stop(now + 6.7);
  }

  // Distant subtle birds chirping (natural gentle warble, never piercing)
  private playSoftBirdChirp(pan: number, baseFreq: number, peakFreq: number, doubleChirp = false) {
    if (!this.ctx || !this.natureBus) return;
    const dest = this.createPanner(this.ctx, pan, this.natureBus);

    const chirpOnce = (offset: number, f1: number, f2: number, dur: number) => {
      if (!this.ctx) return;
      const t = this.ctx.currentTime + offset;
      const osc = this.trackNode(this.ctx.createOscillator());
      const env = this.ctx.createGain();
      const lp = this.ctx.createBiquadFilter();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(f1, t);
      osc.frequency.exponentialRampToValueAtTime(f2, t + dur * 0.45);
      osc.frequency.exponentialRampToValueAtTime(f1 * 1.08, t + dur);

      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(3400, t);

      env.gain.setValueAtTime(0.0001, t);
      env.gain.exponentialRampToValueAtTime(0.055, t + dur * 0.18);
      env.gain.exponentialRampToValueAtTime(0.0001, t + dur);

      osc.connect(lp);
      lp.connect(env);
      env.connect(dest);
      osc.start(t);
      osc.stop(t + dur + 0.04);
    };

    chirpOnce(0, baseFreq, peakFreq, 0.18);
    if (doubleChirp) {
      chirpOnce(0.24, baseFreq * 1.04, peakFreq * 0.96, 0.21);
    }
  }

  // Soft Tamil-inspired instrumental BGM (warm tanpura drone + serene bamboo flute Mohanam phrase)
  private startSoftTanpuraAndFlute() {
    if (!this.ctx || !this.bgmBus) return;
    const now = this.ctx.currentTime;

    // Gentle tanpura drone (Pa A2 + Sa D3)
    const droneFreqs = [this.sa3 * 0.75, this.sa3];
    droneFreqs.forEach((f, idx) => {
      if (!this.ctx || !this.bgmBus) return;
      const osc = this.trackNode(this.ctx.createOscillator());
      const lp = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now);
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(380, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(idx === 0 ? 0.12 : 0.18, now + 1.0);
      g.gain.setValueAtTime(idx === 0 ? 0.11 : 0.16, now + 4.9);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 6.5);
      osc.connect(lp);
      lp.connect(g);
      g.connect(this.bgmBus);
      osc.start(now);
      osc.stop(now + 6.6);
    });

    // Peaceful dawn bamboo-flute melody in Carnatic Mohanam (Sa Ri Ga Pa Dha Sa')
    const melody: Array<{ ms: number; noteIdx: number; dur: number; pan: number }> = [
      { ms: 380, noteIdx: 0, dur: 0.95, pan: -0.15 },
      { ms: 1180, noteIdx: 1, dur: 0.75, pan: 0.1 },
      { ms: 1780, noteIdx: 2, dur: 0.9, pan: -0.1 },
      { ms: 2680, noteIdx: 3, dur: 1.05, pan: 0.15 },
      { ms: 3580, noteIdx: 4, dur: 0.9, pan: -0.12 },
      { ms: 4320, noteIdx: 5, dur: 1.85, pan: 0.0 },
    ];

    melody.forEach(({ ms, noteIdx, dur, pan }) => {
      this.scheduleAt(ms, () => this.playBambooFluteNote(this.mohanam[noteIdx], dur, pan));
    });
  }

  private playBambooFluteNote(freq: number, duration: number, pan: number) {
    if (!this.ctx || !this.bgmBus) return;
    const now = this.ctx.currentTime;
    const dest = this.createPanner(this.ctx, pan, this.bgmBus);

    const osc = this.trackNode(this.ctx.createOscillator());
    osc.type = 'sine';
    // Gentle Carnatic gamaka-inspired slide-in from slightly below
    osc.frequency.setValueAtTime(freq * 0.975, now);
    osc.frequency.exponentialRampToValueAtTime(freq, now + 0.13);

    const overtone = this.trackNode(this.ctx.createOscillator());
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, now);
    const overGain = this.ctx.createGain();
    overGain.gain.setValueAtTime(0.05, now);

    // Subtle breath vibrato
    const vib = this.trackNode(this.ctx.createOscillator());
    const vibGain = this.ctx.createGain();
    vib.frequency.setValueAtTime(4.6, now);
    vibGain.gain.setValueAtTime(2.6, now + 0.25);
    vib.connect(vibGain);
    vibGain.connect(osc.frequency);

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1400, now);

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.exponentialRampToValueAtTime(0.28, now + 0.18);
    env.gain.exponentialRampToValueAtTime(0.16, now + duration * 0.7);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(lp);
    overtone.connect(overGain);
    overGain.connect(lp);
    lp.connect(env);
    env.connect(dest);

    osc.start(now);
    overtone.start(now);
    vib.start(now);
    const end = now + duration + 0.06;
    osc.stop(end);
    overtone.stop(end);
    vib.stop(end);
  }

  // 1. Seed Sprouting: soft magical sparkle + gentle rising whoosh
  private playSeedSprout() {
    if (!this.ctx || !this.sfxBus || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;

    // Gentle rising air whoosh
    const noise = this.trackNode(this.ctx.createBufferSource());
    noise.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(220, now);
    bp.frequency.exponentialRampToValueAtTime(1150, now + 0.65);
    bp.Q.setValueAtTime(1.8, now);
    const nEnv = this.ctx.createGain();
    nEnv.gain.setValueAtTime(0.0001, now);
    nEnv.gain.exponentialRampToValueAtTime(0.22, now + 0.25);
    nEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.78);
    noise.connect(bp);
    bp.connect(nEnv);
    nEnv.connect(this.sfxBus);
    noise.start(now);
    noise.stop(now + 0.85);

    // Delicate magical sparkle pings
    [587.33, 739.99, 880.0, 1174.66].forEach((freq, idx) => {
      if (!this.ctx || !this.sfxBus) return;
      const t = now + 0.14 + idx * 0.075;
      const osc = this.trackNode(this.ctx.createOscillator());
      const env = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      env.gain.setValueAtTime(0.0001, t);
      env.gain.exponentialRampToValueAtTime(0.09 - idx * 0.012, t + 0.02);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
      osc.connect(env);
      env.connect(this.sfxBus);
      osc.start(t);
      osc.stop(t + 0.45);
    });
  }

  // 2. Plant Growing: smooth, warm rising magical growth swell
  private playPlantGrowth() {
    if (!this.ctx || !this.sfxBus) return;
    const now = this.ctx.currentTime;

    const osc1 = this.trackNode(this.ctx.createOscillator());
    const osc2 = this.trackNode(this.ctx.createOscillator());
    const lp = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    osc1.type = 'sine';
    osc2.type = 'triangle';

    // Smooth upward glide simulating steady botanical growth
    osc1.frequency.setValueAtTime(220, now);
    osc1.frequency.exponentialRampToValueAtTime(440, now + 0.95);
    osc2.frequency.setValueAtTime(330, now);
    osc2.frequency.exponentialRampToValueAtTime(659.25, now + 0.95);

    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(480, now);
    lp.frequency.exponentialRampToValueAtTime(1600, now + 0.7);
    lp.frequency.exponentialRampToValueAtTime(750, now + 1.05);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.exponentialRampToValueAtTime(0.16, now + 0.42);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 1.1);

    osc1.connect(lp);
    osc2.connect(lp);
    lp.connect(env);
    env.connect(this.sfxBus);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 1.15);
    osc2.stop(now + 1.15);
  }

  // 3. Leaf Opening: natural gentle rustling + delicate leaf-dew unfurl tone
  private playLeafUnfold(pan: number, stepIndex: number) {
    if (!this.ctx || !this.sfxBus || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const dest = this.createPanner(this.ctx, pan, this.sfxBus);

    // Soft leaf rustle burst
    const rustle = this.trackNode(this.ctx.createBufferSource());
    rustle.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    const center = 1450 + stepIndex * 280;
    bp.frequency.setValueAtTime(center * 0.75, now);
    bp.frequency.exponentialRampToValueAtTime(center * 1.35, now + 0.28);
    bp.Q.setValueAtTime(1.4, now);
    const rEnv = this.ctx.createGain();
    rEnv.gain.setValueAtTime(0.0001, now);
    rEnv.gain.exponentialRampToValueAtTime(0.24, now + 0.08);
    rEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.44);

    rustle.connect(bp);
    bp.connect(rEnv);
    rEnv.connect(dest);
    rustle.start(now, stepIndex * 0.4, 0.5);

    // Subtle organic pop / harmonic bloom
    const notes = [587.33, 659.25, 739.99];
    const osc = this.trackNode(this.ctx.createOscillator());
    const nEnv = this.ctx.createGain();
    osc.type = 'sine';
    const f = notes[stepIndex % notes.length];
    osc.frequency.setValueAtTime(f * 0.85, now);
    osc.frequency.exponentialRampToValueAtTime(f, now + 0.14);
    nEnv.gain.setValueAtTime(0.0001, now);
    nEnv.gain.exponentialRampToValueAtTime(0.075, now + 0.03);
    nEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
    osc.connect(nEnv);
    nEnv.connect(dest);
    osc.start(now);
    osc.stop(now + 0.46);
  }

  // 6. App Logo Reveal: gentle cinematic warm pad swell + shimmering top glow
  private playLogoReveal() {
    if (!this.ctx || !this.sfxBus) return;
    const now = this.ctx.currentTime;

    const chord = [146.83, 220.0, 293.66, 369.99, 440.0]; // D major 5/3 serene bloom
    chord.forEach((freq, idx) => {
      if (!this.ctx || !this.sfxBus) return;
      const osc = this.trackNode(this.ctx.createOscillator());
      const lp = this.ctx.createBiquadFilter();
      const env = this.ctx.createGain();

      osc.type = idx < 2 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now);

      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(320, now);
      lp.frequency.exponentialRampToValueAtTime(1650, now + 0.55);
      lp.frequency.exponentialRampToValueAtTime(600, now + 1.9);

      const peak = idx < 2 ? 0.10 : 0.065;
      env.gain.setValueAtTime(0.0001, now);
      env.gain.exponentialRampToValueAtTime(peak, now + 0.48);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 2.1);

      osc.connect(lp);
      lp.connect(env);
      env.connect(this.sfxBus);
      osc.start(now);
      osc.stop(now + 2.2);
    });
  }

  // 5. Final Growth Sound: soft crystalline magical chime arpeggio
  private playFinalGrowthChime() {
    if (!this.ctx || !this.sfxBus) return;
    const now = this.ctx.currentTime;

    const chimeNotes = [587.33, 739.99, 880.0, 1174.66]; // D5 - F#5 - A5 - D6
    chimeNotes.forEach((freq, idx) => {
      if (!this.ctx || !this.sfxBus) return;
      const t = now + idx * 0.11;
      const pan = -0.35 + idx * 0.24;
      const dest = this.createPanner(this.ctx, pan, this.sfxBus);

      const osc = this.trackNode(this.ctx.createOscillator());
      const harmonic = this.trackNode(this.ctx.createOscillator());
      const hGain = this.ctx.createGain();
      const env = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      harmonic.type = 'sine';
      harmonic.frequency.setValueAtTime(freq * 2, t);
      hGain.gain.setValueAtTime(0.025, t);

      env.gain.setValueAtTime(0.0001, t);
      env.gain.exponentialRampToValueAtTime(0.11 - idx * 0.014, t + 0.025);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 1.55);

      osc.connect(env);
      harmonic.connect(hGain);
      hGain.connect(env);
      env.connect(dest);

      osc.start(t);
      harmonic.start(t);
      osc.stop(t + 1.65);
      harmonic.stop(t + 1.65);
    });
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.72, now, 0.12);
      if (!muted && this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private clearScheduledOnly() {
    this.activeTimers.forEach((id) => window.clearTimeout(id));
    this.activeTimers = [];
    this.activeNodes.forEach((node) => {
      try {
        node.stop();
      } catch {
        // already stopped
      }
    });
    this.activeNodes = [];
  }

  public stopWithFade() {
    this.running = false;
    this.activeTimers.forEach((id) => window.clearTimeout(id));
    this.activeTimers = [];

    if (this.ctx && this.masterGain && this.ctx.state === 'running') {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(0.0001, now, 0.14);
      const nodesToStop = [...this.activeNodes];
      this.activeNodes = [];
      window.setTimeout(() => {
        nodesToStop.forEach((node) => {
          try {
            node.stop();
          } catch {
            // already stopped
          }
        });
      }, 420);
    } else {
      this.clearScheduledOnly();
    }
  }
}

export const openingSound = new OpeningSoundEngine();
