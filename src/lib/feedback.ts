import { readPrefs } from "./prefs";

/** Sound and vibration for an answer or a finished lesson; silent when switched off. */
const signals = {
  ok: { vibrate: 15, notes: [660, 880] },
  wrong: { vibrate: [30, 50, 30], notes: [220] },
  done: { vibrate: [20, 40, 20], notes: [523, 659, 784] },
};

let audio: AudioContext | null = null;

export function signal(kind: keyof typeof signals) {
  if (!readPrefs().sound) return;
  const { vibrate, notes } = signals[kind];
  navigator.vibrate?.(vibrate);
  try {
    audio ??= new AudioContext();
    void audio.resume();
    notes.forEach((frequency, i) => {
      const at = audio!.currentTime + i * 0.09;
      const tone = audio!.createOscillator();
      const gain = audio!.createGain();
      tone.frequency.value = frequency;
      gain.gain.setValueAtTime(0.08, at);
      gain.gain.exponentialRampToValueAtTime(0.001, at + 0.15);
      tone.connect(gain).connect(audio!.destination);
      tone.start(at);
      tone.stop(at + 0.15);
    });
  } catch {
    // No sound on this device.
  }
}
