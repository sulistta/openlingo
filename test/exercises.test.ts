import { describe, expect, it, vi } from "vitest";
import english from "../src-tauri/courses/en_from_pt.json";
import spanish from "../src-tauri/courses/es_from_pt.json";
import { doesAudioSpoilAnswer } from "../src/components/ExerciseViews";
import { randomShuffle } from "../src/lib/utils";
import { buildCourseGlossary, tokenizeForHints } from "../src/lib/wordGlossary";
import { buildAdaptiveMixLesson } from "../src/lib/adaptiveMix";
import type { Course, Exercise } from "../src/lib/types";

function exerciseIn(course: Course, id: string): Exercise {
  const exercise = course.units.flatMap((unit) => unit.lessons)
    .flatMap((lesson) => lesson.exercises)
    .find((item) => item.id === id);
  if (!exercise) throw new Error(`Missing exercise ${id}`);
  return exercise;
}

describe("Exercise clues", () => {
  it("suppresses full and partial spoken answers across choice formats", () => {
    expect(doesAudioSpoilAnswer(exerciseIn(english as Course, "en7_1_1"))).toBe(true);
    expect(doesAudioSpoilAnswer(exerciseIn(spanish as Course, "es6_3_1"))).toBe(true);
    expect(doesAudioSpoilAnswer(exerciseIn(spanish as Course, "es1_1_6"))).toBe(true);
    const example = exerciseIn(english as Course, "en7_1_1");
    expect(doesAudioSpoilAnswer({ ...example, kind: "listen_select" })).toBe(false);
  });

  it("suppresses a direct translation inside a longer sentence", () => {
    const course = spanish as Course;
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

  it("uses the course source language for synthetic choices in English UI", () => {
    const original = english as Course;
    const course: Course = {
      ...original,
      units: original.units.map((unit) => ({
        ...unit,
        lessons: unit.lessons.map((lesson) => ({ ...lesson, exercises: [], vocab_items: [] })),
      })),
    };
    const test = buildAdaptiveMixLesson({ course, mode: "smart", isPt: false });
    const phrases = new Map(course.units.flatMap((unit) => unit.guidebook.key_phrases)
      .map((phrase) => [phrase.target, phrase.translation_pt]));
    expect(test.exercises.length).toBeGreaterThan(0);
    for (const exercise of test.exercises) {
      for (const pair of exercise.pairs) {
        expect(pair.right).toBe(phrases.get(pair.left));
      }
      if (exercise.source_text && phrases.has(exercise.source_text) && exercise.kind === "multiple_choice") {
        expect(exercise.accepted_answers).toContain(phrases.get(exercise.source_text));
      }
    }
  });
});
