// Uplifting acoustic sunrise harp / veena melody (Raga Hamsadhwani-inspired bright pentatonic)
// Synthesized via Web Audio API so playback is crisp, instant, offline-ready, and zero external audio URLs.

let activeCtx: AudioContext | null = null;
let activeMaster: GainNode | null = null;
let activeTimers: number[] = [];

export function stopOpeningMusic(): void {
  activeTimers.forEach((t) => window.clearTimeout(t));
  activeTimers = [];
  if (activeMaster && activeCtx) {
    try {
      const now = activeCtx.currentTime;
      activeMaster.gain.cancelScheduledValues(now);
      activeMaster.gain.setValueAtTime(activeMaster.gain.value, now);
      activeMaster.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
    } catch {
      // ignore
    }
  }
  const ctxToClose = activeCtx;
  activeCtx = null;
  activeMaster = null;
  if (ctxToClose) {
    window.setTimeout(() => {
      ctxToClose.close().catch(() => {});
    }, 450);
  }
}

export async function startOpeningMusic(durationSeconds = 10): Promise<boolean> {
  stopOpeningMusic();
  if (typeof window === 'undefined') return false;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return false;

  try {
    const ctx = new AudioCtx();
    activeCtx = ctx;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);
    master.connect(ctx.destination);
    activeMaster = master;

    if (ctx.state === 'suspended') {
      await ctx.resume().catch(() => {});
    }
    if (ctx.state !== 'running') {
      return false;
    }

    const now = ctx.currentTime;
    // Bright crisp envelope over 10 seconds
    master.gain.exponentialRampToValueAtTime(0.28, now + 0.6);
    master.gain.setValueAtTime(0.28, now + Math.max(1.5, durationSeconds - 1.5));
    master.gain.exponentialRampToValueAtTime(0.0001, now + durationSeconds);

    // 1. Soft sunlit chord pad (Gmaj9 warm swell: G3, B3, D4, F#4)
    const padChords = [
      { start: 0.0, dur: 5.0, freqs: [196.0, 246.94, 293.66, 369.99] }, // Gmaj7
      { start: 4.8, dur: 5.2, freqs: [220.0, 293.66, 369.99, 440.0] }, // D/A rising resolve
    ];
    padChords.forEach((chord) => {
      chord.freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + chord.start);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(780 + idx * 90, now + chord.start);
        g.gain.setValueAtTime(0.0001, now + chord.start);
        g.gain.exponentialRampToValueAtTime(0.065, now + chord.start + 0.9);
        g.gain.setValueAtTime(0.065, now + chord.start + chord.dur - 1.1);
        g.gain.exponentialRampToValueAtTime(0.0001, now + chord.start + chord.dur);
        osc.connect(filter);
        filter.connect(g);
        g.connect(master);
        osc.start(now + chord.start);
        osc.stop(now + chord.start + chord.dur + 0.05);
      });
    });

    // 2. Joyful plucked acoustic harp / veena arpeggio sequence (Raga Hamsadhwani feel)
    const plucks: Array<{ t: number; f: number; v: number }> = [
      // Phrase 1: gentle morning rise
      { t: 0.25, f: 293.66, v: 0.22 }, // D4
      { t: 0.65, f: 369.99, v: 0.2 },  // F#4
      { t: 1.05, f: 440.0, v: 0.24 },  // A4
      { t: 1.45, f: 554.37, v: 0.21 }, // C#5
      { t: 1.9, f: 587.33, v: 0.26 },  // D5
      // Phrase 2: sparkling cascade
      { t: 2.55, f: 659.25, v: 0.24 }, // E5
      { t: 2.95, f: 587.33, v: 0.21 }, // D5
      { t: 3.35, f: 554.37, v: 0.19 }, // C#5
      { t: 3.75, f: 440.0, v: 0.25 },  // A4
      // Phrase 3: uplifting bloom
      { t: 4.55, f: 369.99, v: 0.2 },  // F#4
      { t: 4.95, f: 440.0, v: 0.24 },  // A4
      { t: 5.35, f: 587.33, v: 0.26 }, // D5
      { t: 5.75, f: 659.25, v: 0.24 }, // E5
      { t: 6.15, f: 739.99, v: 0.28 }, // F#5 (peak)
      // Phrase 4: serene resolution
      { t: 6.95, f: 659.25, v: 0.22 }, // E5
      { t: 7.4, f: 587.33, v: 0.24 },  // D5
      { t: 7.9, f: 440.0, v: 0.21 },   // A4
      { t: 8.45, f: 587.33, v: 0.23 }, // D5
      { t: 9.0, f: 739.99, v: 0.19 },  // F#5 harmonic shimmer
    ];

    plucks.forEach(({ t, f, v }) => {
      if (t >= durationSeconds) return;
      // Fundamental plucked string
      const osc = ctx.createOscillator();
      const harm = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const g = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + t);

      harm.type = 'sine';
      harm.frequency.setValueAtTime(f * 2, now + t);

      const hg = ctx.createGain();
      hg.gain.setValueAtTime(0.28, now + t);
      hg.gain.exponentialRampToValueAtTime(0.001, now + t + 0.35);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2600, now + t);
      filter.frequency.exponentialRampToValueAtTime(650, now + t + 1.1);

      g.gain.setValueAtTime(0.0001, now + t);
      g.gain.exponentialRampToValueAtTime(v, now + t + 0.018);
      g.gain.exponentialRampToValueAtTime(0.0001, now + t + 1.35);

      osc.connect(filter);
      harm.connect(hg);
      hg.connect(filter);
      filter.connect(g);
      g.connect(master);

      osc.start(now + t);
      harm.start(now + t);
      osc.stop(now + t + 1.45);
      harm.stop(now + t + 0.5);
    });

    const endTimer = window.setTimeout(() => {
      stopOpeningMusic();
    }, durationSeconds * 1000 + 200);
    activeTimers.push(endTimer);
    return true;
  } catch {
    return false;
  }
}
