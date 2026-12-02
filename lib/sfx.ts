let audioCtx: AudioContext | null = null;
let sfxEnabled = true;

function getContext(): AudioContext | null {
  if (typeof window === "undefined" || !sfxEnabled) return null;
  if (!audioCtx) {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctor) return null;
    audioCtx = new Ctor();
  }
  if (audioCtx.state === "suspended") {
    void audioCtx.resume().catch(() => {});
  }
  return audioCtx.state === "running" ? audioCtx : null;
}

/** Unlock AudioContext on first user interaction so scroll SFX can play. */
export function unlockSfx(): void {
  if (typeof window === "undefined" || !sfxEnabled) return;
  const ctx = getContext();
  if (ctx && ctx.state === "suspended") {
    void ctx.resume().catch(() => {});
  }
}

export function setSfxEnabled(enabled: boolean): void {
  sfxEnabled = enabled;
  if (enabled) unlockSfx();
}

export function isSfxEnabled(): boolean {
  return sfxEnabled;
}

function playTone(
  freqStart: number,
  freqEnd: number,
  duration: number,
  type: OscillatorType,
  gainPeak: number,
  delay = 0
): void {
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freqStart, now);
  osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(gainPeak, now + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.01);
}

/** Crisp ascending two-note HUD chime when crossing into a new level. */
export function playLevelUpSfx(direction: "up" | "down" = "up"): void {
  if (direction === "up") {
    playTone(520, 620, 0.075, "triangle", 0.035, 0);
    playTone(780, 920, 0.11, "sine", 0.04, 0.055);
  } else {
    playTone(620, 480, 0.08, "triangle", 0.025, 0);
  }
}

/** Subtle micro-tick when hovering or focusing a level checkpoint. */
export function playTickSfx(): void {
  playTone(1150, 880, 0.024, "sine", 0.018, 0);
}

/** Quick tactical confirm chime when clicking a level node to warp. */
export function playWarpSfx(): void {
  playTone(440, 880, 0.09, "sine", 0.035, 0);
  playTone(1040, 1320, 0.08, "triangle", 0.025, 0.04);
}
