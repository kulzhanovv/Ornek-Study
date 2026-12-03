"use client";
let context: AudioContext | null = null;
export function playSound(
  kind: "click" | "correct" | "incorrect",
  enabled: boolean,
  volume: number,
) {
  if (!enabled || volume <= 0) return;
  try {
    context ??= new AudioContext();
    void context.resume().catch(() => {});
    const notes =
      kind === "correct"
        ? [523, 659, 784]
        : kind === "incorrect"
          ? [294, 247]
          : [600];
    notes.forEach((frequency, index) => {
      const oscillator = context!.createOscillator(),
        gain = context!.createGain();
      const start = context!.currentTime + index * 0.09,
        duration = kind === "click" ? 0.035 : 0.14;
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(
        volume * (kind === "click" ? 0.045 : 0.12),
        start + 0.008,
      );
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      oscillator.connect(gain);
      gain.connect(context!.destination);
      oscillator.start(start);
      oscillator.stop(start + duration + 0.01);
      oscillator.onended = () => {
        oscillator.disconnect();
        gain.disconnect();
      };
    });
  } catch {
    /* Audio is optional. */
  }
}
