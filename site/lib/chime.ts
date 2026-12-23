"use client";

import { isMuted } from "@/lib/sound";

export type Chime = "listen" | "heard" | "done" | "lost";
type Note = { hertz: number; after: number; seconds: number };

const LOUDNESS = 0.055;
const SOFTEN_ABOVE_HERTZ = 1800;
const ATTACK_SECONDS = 0.018;
const SILENCE = 0.0001;
const OVERTONE_SHARE = 0.16;

/** Short, round notes: up when it starts to listen, down when it stops. */
const NOTES: Record<Chime, Note[]> = {
  listen: [{ hertz: 392, after: 0, seconds: 0.22 }, { hertz: 587.33, after: 0.085, seconds: 0.34 }],
  heard: [{ hertz: 587.33, after: 0, seconds: 0.18 }, { hertz: 392, after: 0.08, seconds: 0.3 }],
  done: [{ hertz: 523.25, after: 0, seconds: 0.24 }, { hertz: 783.99, after: 0.09, seconds: 0.42 }],
  lost: [{ hertz: 293.66, after: 0, seconds: 0.3 }],
};

let context: AudioContext | null = null;

function ring(audio: AudioContext, out: AudioNode, note: Note): void {
  const at = audio.currentTime + 0.01 + note.after;
  for (const [ratio, share] of [[1, 1], [2, OVERTONE_SHARE]]) {
    const tone = audio.createOscillator();
    const level = audio.createGain();
    tone.frequency.value = note.hertz * ratio;
    level.gain.setValueAtTime(SILENCE, at);
    level.gain.linearRampToValueAtTime(LOUDNESS * share, at + ATTACK_SECONDS);
    level.gain.exponentialRampToValueAtTime(SILENCE, at + note.seconds);
    tone.connect(level).connect(out);
    tone.start(at);
    tone.stop(at + note.seconds + 0.02);
  }
}

/** Play one of the page's few sounds, unless sound or motion is unwelcome. */
export async function chime(name: Chime): Promise<void> {
  if (isMuted() || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  context ??= new AudioContext();
  await context.resume();
  const soften = context.createBiquadFilter();
  soften.type = "lowpass";
  soften.frequency.value = SOFTEN_ABOVE_HERTZ;
  soften.connect(context.destination);
  for (const note of NOTES[name]) ring(context, soften, note);
}
