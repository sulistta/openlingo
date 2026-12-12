import { describe, expect, it, vi } from "vitest";
import { doesAudioSpoilAnswer } from "../src/components/ExerciseViews";
import { randomShuffle } from "../src/lib/utils";
import { buildCourseGlossary, tokenizeForHints } from "../src/lib/wordGlossary";
import type { Course, Exercise } from "../src/lib/types";

describe("Exercise clues", () => {
  it("suppresses full and partial spoken answers across choice formats", () => {
    const example: Exercise = {
      id: "ai_1_0", kind: "multiple_choice", prompt_pt: "", prompt_en: "",
      source_text: "We cannot miss tomorrow's ___.", audio_text: "We cannot miss tomorrow's deadline.",
      accepted_answers: ["deadline"], options: [], word_bank: [], pairs: [],
    };
    expect(doesAudioSpoilAnswer(example)).toBe(true);
    expect(doesAudioSpoilAnswer({...example, audio_text: "deadline"})).toBe(true);
    expect(doesAudioSpoilAnswer({...example, kind: "fill_blank", source_text: "¡De ___!", audio_text: "De nada.", accepted_answers: ["nada"]})).toBe(true);
    expect(doesAudioSpoilAnswer({ ...example, kind: "listen_select" })).toBe(false);
  });

  it("suppresses a direct translation inside a longer sentence", () => {
    const course = { target_lang: "es", from_lang: "pt", units: [] } as unknown as Course;
    const tokens = tokenizeForHints("¿Cuál es tu apellido?", "es", buildCourseGlossary(course), {
      blockedAnswers: ["sobrenome (nome de família)"],
    });
    const spoiler = tokens.find((token) => token.display.toLowerCase() === "apellido");
    expect(spoiler?.clickable).toBe(false);
  });

  it("keeps repeated word tiles when display order changes", () => {
    const random = vi.spyOn(Math, "random").mockReturnValue(0);
    try {
      const tokens = ["I", "know", "I", "can"];
      const shuffled = randomShuffle(tokens);
      expect(shuffled).not.toEqual(tokens);
      expect([...shuffled].sort()).toEqual([...tokens].sort());
      expect(tokens).toEqual(["I", "know", "I", "can"]);
    } finally {
      random.mockRestore();
    }
  });
});
