import type { GameCard, GameKind } from "./types";
import { randomShuffle } from "./utils";

export const gameKinds: GameKind[] = ["memory", "letters", "verdict"];

export const games = {
  memory: { pt: "Memória", en: "Memory", icon: "brain_fsrs",
    tip: "Vire duas cartas e encontre a palavra e sua tradução.", help: "Flip two cards to pair each word with its translation." },
  letters: { pt: "Letras embaralhadas", en: "Letter shuffle", icon: "pencil",
    tip: "Monte a palavra na ordem certa. Toque em uma letra para devolvê-la.", help: "Spell the word in order. Tap a chosen letter to return it." },
  verdict: { pt: "Verdadeiro ou falso", en: "True or false", icon: "target_quest",
    tip: "Decida se a tradução combina com a palavra.", help: "Decide whether the translation matches the word." },
};

export interface GameSession {
  kind: GameKind;
  cards: GameCard[];
}

// Preserve the original matching task every fourth lesson and on legacy exercises.
export function lessonGame(id: string, pairs: {left: string; right: string}[], preferred?: GameKind | "pairs" | null): GameSession | null {
  const number = /^ai_(\d+)_/.exec(id)?.[1];
  if (!number) return null;
  if (preferred === "pairs") return null;
  const kind = preferred ?? gameKinds[(Number(number) - 1) % 4];
  if (!kind) return null;
  const cards = playable(pairs.map(({left, right}) => ({word: left, translation: right})), kind);
  return cards.length >= 2 ? { kind, cards } : null;
}

export function letters(word: string) {
  const text = word.normalize("NFC").replace(/\s+/gu, "");
  return typeof Intl.Segmenter === "function"
    ? Array.from(new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(text), s => s.segment)
    : Array.from(text);
}

export function playable(cards: GameCard[], kind: GameKind) {
  const left = new Set<string>();
  const right = new Set<string>();
  return cards.filter(card => {
    const word = card.word.trim().toLowerCase();
    const translation = card.translation.trim().toLowerCase();
    if (!word || !translation || left.has(word) || right.has(translation)) return false;
    if (kind === "letters") {
      const parts = letters(word);
      if (new Set(parts).size < 2 || parts.length > 22) return false;
    }
    left.add(word);
    right.add(translation);
    return true;
  });
}

export function verdicts(cards: GameCard[]) {
  const correct = randomShuffle(cards.map((_, i) => i % 2 === 0));
  return cards.map((card, i) => ({
    ...card, correct: correct[i],
    shown: correct[i] ? card.translation : cards[(i + 1) % cards.length].translation,
  }));
}
