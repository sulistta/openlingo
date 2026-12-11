import { isPortugueseTargetExercise } from "../../components/ExerciseViews";
import type { ChoiceOption, Exercise, MistakeRow } from "../../lib/types";
import { randomShuffle } from "../../lib/utils";

export interface ParsedMistakeDrill {
  uid: string;
  mistake: MistakeRow;
  exercise: Exercise | null;
  promptText: string;
  sourceText: string | null;
  audioText: string | null;
  speakerName: string | null;
  replyPrefix: string | null;
  isDictation: boolean;
  voiceId?: number;
  acceptedAnswers: string[];
  mode: "choice" | "word_bank" | "type";
  options: ChoiceOption[];
  wordBank: { id: string; word: string }[];
  explanation: string;
  retried?: boolean;
}

export function normalizeLocalAnswer(raw: string): string {
  return raw
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[.,!?;:"'()¿¡]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function parseExerciseJson(raw?: string | null): Exercise | null {
  if (!raw || typeof raw !== "string") return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return parsed as Exercise;
    }
  } catch {
    return null;
  }
  return null;
}

export function isPortugueseTargetMistake(
  exercise: Exercise | null,
  promptText: string,
  phraseText: string,
  ttsLang: string
): boolean {
  const normLang = (ttsLang || "").trim().toLowerCase();
  if (normLang === "pt" || normLang.startsWith("pt-")) return false;

  if (exercise) {
    const safeExercise: Exercise = {
      ...exercise,
      accepted_answers: Array.isArray(exercise.accepted_answers)
        ? exercise.accepted_answers.filter((a): a is string => typeof a === "string")
        : [],
    };
    if (isPortugueseTargetExercise(safeExercise)) return true;
    const prompts = `${exercise.prompt_pt || ""} ${exercise.prompt_en || ""}`;
    if (/(?:o que significa|what does .* mean|meaning of|tradu[çc][ãa]o)/i.test(prompts)) {
      return true;
    }
  }

  if (
    /(?:para\s+(?:o\s+)?portugu[eê]s|em\s+portugu[eê]s|(?:into|to)\s+portuguese|o que significa|what does .* mean|meaning of)/i.test(
      promptText
    )
  ) {
    return true;
  }

  if (/[ãõ]/i.test(phraseText)) return true;
  return false;
}

export function canSpeakDrillOption(
  drill: ParsedMistakeDrill,
  optionText: string,
  ttsLang: string
): boolean {
  if (!optionText.trim()) return false;
  if (drill.exercise?.kind === "listen_select") return false;
  if (
    drill.audioText &&
    drill.exercise?.kind !== "fill_blank" &&
    drill.exercise?.kind !== "dialogue_complete"
  ) {
    return false;
  }
  return !isPortugueseTargetMistake(drill.exercise, drill.promptText, optionText, ttsLang);
}

export function canSpeakMistakeExpected(m: MistakeRow, ttsLang: string): boolean {
  if (!m.expected_answer?.trim()) return false;
  const ex = parseExerciseJson(m.exercise_json);
  return !isPortugueseTargetMistake(ex, m.prompt || "", m.expected_answer, ttsLang);
}

export function isExerciseSourceTargetLang(
  exercise: Exercise | null,
  promptText: string,
  expectedText: string,
  ttsLang: string,
  fromLang = "pt"
): boolean {
  if (!exercise?.source_text?.trim()) return false;
  if (exercise.kind === "dialogue_complete" || exercise.kind === "fill_blank") {
    return true;
  }
  const srcNorm = normalizeLocalAnswer(exercise.source_text);
  const audioNorm = exercise.audio_text ? normalizeLocalAnswer(exercise.audio_text) : "";
  if (srcNorm && audioNorm && srcNorm === audioNorm) {
    return true;
  }
  const normTts = (ttsLang || "").trim().toLowerCase().split(/[-_]/)[0];
  const normFrom = (fromLang || "pt").trim().toLowerCase().split(/[-_]/)[0];
  if (normTts && normTts !== "pt") {
    return isPortugueseTargetMistake(exercise, promptText, expectedText, ttsLang);
  }
  if (normTts === "pt" && normFrom === "en") {
    const prompts = `${exercise.prompt_pt || ""} ${exercise.prompt_en || ""} ${promptText}`;
    if (/(?:what does .* mean|meaning of|into english|em ingl[eê]s)/i.test(prompts)) {
      return true;
    }
  }
  return false;
}

export function parseMistakeForDrill(m: MistakeRow, isPt: boolean): ParsedMistakeDrill {
  const ex = parseExerciseJson(m.exercise_json);
  if (ex?.kind === "match_pairs") {
    const pairs = (ex.pairs ?? []).filter((pair) => pair.left?.trim() && pair.right?.trim());
    const pair = pairs[0];
    if (pair) {
      const translations = [...new Set(pairs.map((item) => item.right))];
      const promptText = isPt ? `Qual é a tradução de “${pair.left}”?` : `What does “${pair.left}” mean?`;
      return {
        uid: `mistake_${m.id}_${m.exercise_id}`, mistake: m, exercise: ex,
        promptText, sourceText: pair.left, audioText: pair.left,
        speakerName: null, replyPrefix: null, isDictation: false,
        acceptedAnswers: [pair.right], mode: translations.length > 1 ? "choice" : "type",
        options: randomShuffle(translations.map((text) => ({ text }))),
        wordBank: [], explanation: `${pair.left} → ${pair.right}`,
      };
    }
  }
  const isSpeakRepeat = ex?.kind === "speak_repeat";
  const isDictation = isSpeakRepeat || ex?.kind === "listen_type";

  const rawPrompt = (ex ? (isPt ? ex.prompt_pt : ex.prompt_en) : m.prompt) || m.prompt || "";
  const promptText = isSpeakRepeat
    ? isPt
      ? "Ouça e digite a frase corretamente"
      : "Listen and type the phrase correctly"
    : rawPrompt;

  const parsedAccepted =
    ex && Array.isArray(ex.accepted_answers)
      ? ex.accepted_answers.filter((a): a is string => typeof a === "string" && a.trim().length > 0)
      : [];
  const expectedFallback = typeof m.expected_answer === "string" ? m.expected_answer.trim() : "";
  const accepted =
    parsedAccepted.length > 0
      ? parsedAccepted
      : expectedFallback
      ? [expectedFallback]
      : [];

  const rawOptions: unknown[] = ex && Array.isArray(ex.options) ? ex.options : [];
  const options: ChoiceOption[] = rawOptions
    .map((item): ChoiceOption | null => {
      if (typeof item === "string") {
        const text = item.trim();
        return text ? { text } : null;
      }
      if (item && typeof item === "object") {
        const rec = item as Record<string, unknown>;
        const text = typeof rec.text === "string" ? rec.text.trim() : "";
        if (!text) return null;
        return {
          text,
          icon: typeof rec.icon === "string" && rec.icon.trim() ? rec.icon.trim() : null,
          subtext: typeof rec.subtext === "string" && rec.subtext.trim() ? rec.subtext.trim() : null,
        };
      }
      return null;
    })
    .filter((o): o is ChoiceOption => o !== null);

  const rawBank =
    ex && Array.isArray(ex.word_bank)
      ? ex.word_bank.filter((w): w is string => typeof w === "string" && w.trim().length > 0)
      : [];

  let mode: "choice" | "word_bank" | "type" = "type";
  if (isSpeakRepeat) {
    mode = "type";
  } else if (
    ex &&
    (ex.kind === "multiple_choice" ||
      ex.kind === "listen_select" ||
      ex.kind === "fill_blank" ||
      ex.kind === "dialogue_complete") &&
    options.length > 0
  ) {
    mode = "choice";
  } else if (ex && ex.kind === "word_bank_translate" && rawBank.length > 0) {
    mode = "word_bank";
  }

  const rawSource =
    typeof ex?.source_text === "string" && ex.source_text.trim() ? ex.source_text.trim() : null;
  const rawAudio =
    typeof ex?.audio_text === "string" && ex.audio_text.trim() ? ex.audio_text.trim() : null;

  const sourceText = isDictation ? null : rawSource;
  const audioText = rawAudio ?? (isSpeakRepeat ? rawSource || expectedFallback || null : null);

  const speakerName =
    typeof ex?.speaker_name === "string" && ex.speaker_name.trim() ? ex.speaker_name.trim() : null;
  const replyPrefix =
    typeof ex?.reply_prefix === "string" && ex.reply_prefix.trim() ? ex.reply_prefix.trim() : null;

  const explanation =
    (ex ? (isPt ? ex.explanation_pt : ex.explanation_en) : "") || expectedFallback;

  return {
    uid: `mistake_${m.id}_${m.exercise_id}`,
    mistake: m,
    exercise: ex,
    promptText,
    sourceText,
    audioText,
    speakerName,
    replyPrefix,
    isDictation,
    voiceId: typeof ex?.speaker_voice_id === "number" ? ex.speaker_voice_id : undefined,
    acceptedAnswers: accepted,
    mode,
    // Authored data lists the correct choice first; randomize display order.
    options: randomShuffle(options),
    wordBank: randomShuffle(rawBank.map((w, idx) => ({ id: `${m.id}_${idx}_${w}`, word: w }))),
    explanation,
  };
}
