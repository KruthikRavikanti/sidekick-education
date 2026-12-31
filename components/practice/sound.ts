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
/** Says one line, or several one after the other. `started` is told which one is being said, and -1 when all are done. */
export function speak(text: string | string[], started?: (index: number) => void) {
  const lines = (Array.isArray(text) ? text : [text]).map((line) => line.trim());
  if (!canSpeak() || !lines.some(Boolean)) return;
  quiet();
  lines.forEach((words, index) => {
    if (!words) return;
    const line = new SpeechSynthesisUtterance(words);
    line.lang = "en-US";
    line.rate = 0.92;
    if (started) {
      line.onstart = () => started(index);
      if (index === lines.length - 1) line.onend = () => started(-1);
      line.onerror = () => started(-1);
    }
    window.speechSynthesis.speak(line);
  });
}

/**
 * What a card says when it is tapped. `sayCards` has a line for each card with words, in the order they are listed, and
 * then one for each bin. A picture has no line and stays quiet: naming what it shows would give its match away.
 */
export function cardLine(question: Pick<PracticeQuestion, "setup" | "sayCards">, id: string): string {
  return question.sayCards?.[cardsWithWords(question).indexOf(id)] ?? "";
}
/** The cards and bins that have words, in the order `sayCards` has their lines. */
export function cardsWithWords({ setup }: Pick<PracticeQuestion, "setup">): string[] {
  const cards: CardData[] = setup.left ? [...setup.left, ...setup.right] : (setup.cards ?? setup.pieces ?? []);
  return [...cards, ...((setup.bins ?? []) as CardData[])].filter((item) => item.text).map((item) => item.id);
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
