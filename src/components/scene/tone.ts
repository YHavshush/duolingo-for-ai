/** Small beeps for the scene. Silent when sound is switched off on this device. */

import { readPrefs } from "@/lib/prefs";

let audio: AudioContext | null = null;

export function tone(frequency: number, at = 0, duration = 0.12, type: OscillatorType = "sine", volume = 0.12) {
  if (!readPrefs().sound) return;
  try {
    audio ??= new AudioContext();
    void audio.resume();
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    const start = audio.currentTime + at;
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
    oscillator.connect(gain).connect(audio.destination);
    oscillator.start(start);
    oscillator.stop(start + duration);
  } catch {
    // No sound on this device.
  }
}

export function tune(frequencies: number[], gap = 0.1, duration = 0.16, type?: OscillatorType) {
  frequencies.forEach((frequency, i) => tone(frequency, i * gap, duration, type));
}
