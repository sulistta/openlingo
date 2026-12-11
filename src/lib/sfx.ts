let ctx: AudioContext | null = null;
let enabled = true;

export function setSfxEnabled(val: boolean) {
  enabled = val;
}

function getCtx(): AudioContext | null {
  if (!enabled || typeof window === "undefined") return null;
  if (!ctx || ctx.state === "closed") {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) ctx = new AudioCtx();
  }
  if (ctx && ctx.state === "suspended") {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

function tone(freq: number, dur: number, type: OscillatorType = "sine", vol = 0.12, delay = 0) {
  try {
    const c = getCtx();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(vol, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  } catch {
    // Audio effects should never interrupt the action that triggered them.
  }
}

export const sfx = {
  tap() {
    tone(520, 0.05, "triangle", 0.06);
  },
  correct(combo = 1) {
    const boost = Math.min(combo, 6) * 24;
    tone(523.25 + boost, 0.14, "triangle", 0.14, 0);
    tone(659.25 + boost, 0.22, "triangle", 0.15, 0.08);
  },
  wrong() {
    tone(220, 0.14, "sawtooth", 0.08, 0);
    tone(175, 0.22, "sawtooth", 0.08, 0.11);
  },
  chest() {
    tone(587.33, 0.12, "triangle", 0.14, 0);
    tone(783.99, 0.12, "triangle", 0.14, 0.09);
    tone(1046.5, 0.3, "triangle", 0.16, 0.18);
  },
  complete() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, i) => tone(f, 0.28, "triangle", 0.15, i * 0.1));
  },
  micStart() {
    tone(660, 0.08, "sine", 0.1, 0);
  },
  micStop() {
    tone(480, 0.08, "sine", 0.09, 0);
  },
};
