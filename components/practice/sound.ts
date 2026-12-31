"use client";

import type { CardData, PracticeQuestion } from "@/lib/practice-types";

/** Reading aloud and the soft pop. One button turns sound off, and it stays off on this device. */
const KEY = "sidekick-puzzle-sound";

export function soundOn(): boolean {
  try {
    return window.localStorage.getItem(KEY) !== "off";
  } catch {
    return true;
  }
}
export function setSoundOn(on: boolean) {
  try {
    window.localStorage.setItem(KEY, on ? "on" : "off");
  } catch {
    // Without storage the choice lasts until the page is closed.
  }
  if (!on) quiet();
}

export const canSpeak = () => typeof window !== "undefined" && "speechSynthesis" in window;
export function quiet() {
  if (canSpeak()) window.speechSynthesis.cancel();
}
export function speak(text: string) {
  if (!canSpeak() || !text) return;
  quiet();
  const line = new SpeechSynthesisUtterance(text);
  line.lang = "en-US";
  line.rate = 0.92;
  window.speechSynthesis.speak(line);
}

/**
 * What a card says when it is tapped. `sayCards` has a line for each card with words, in the order they are listed, and
 * then one for each bin. A picture has no line and stays quiet: naming what it shows would give its match away.
 */
export function cardLine({ setup, sayCards }: Pick<PracticeQuestion, "setup" | "sayCards">, id: string): string {
  const cards: CardData[] = setup.left ? [...setup.left, ...setup.right] : (setup.cards ?? setup.pieces ?? []);
  const spoken = [...cards, ...((setup.bins ?? []) as CardData[])].filter((item) => item.text);
  return sayCards?.[spoken.findIndex((item) => item.id === id)] ?? "";
}

let audio: AudioContext | null = null;
/** The same soft pop for every pick up and every drop, right or wrong. */
export function pop(high = false) {
  if (!soundOn()) return;
  try {
    audio ??= new AudioContext();
    if (audio.state === "suspended") void audio.resume();
    const tone = audio.createOscillator();
    const level = audio.createGain();
    const now = audio.currentTime;
    tone.frequency.setValueAtTime(high ? 520 : 360, now);
    tone.frequency.exponentialRampToValueAtTime(high ? 700 : 240, now + 0.07);
    level.gain.setValueAtTime(0.08, now);
    level.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
    tone.connect(level).connect(audio.destination);
    tone.start(now);
    tone.stop(now + 0.12);
  } catch {
    // No sound on this device: the puzzle works the same.
  }
}
