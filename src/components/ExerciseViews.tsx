import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { MicRecorder, speakText, stopSpeaking } from "../lib/audio";
import { getTranslations } from "../lib/i18n";
import {
  EASE_OUT_EXPO,
  SPRING_BOUNCY,
  SPRING_SNAPPY,
  SPRING_SMOOTH,
} from "../lib/motion";
import { sfx } from "../lib/sfx";
import { api, isTauri } from "../lib/tauri";
import type { Exercise, PronunciationEvalResponse } from "../lib/types";
import { deterministicShuffle } from "../lib/utils";
import { useAppStore } from "../store/useAppStore";
import {
  buildCourseGlossary,
  tokenizeForHints,
  type CourseGlossary,
} from "../lib/wordGlossary";
import { InteractiveText, WordHintCue } from "./InteractiveText";
import { SoundWaveBars, RadialScoreGauge } from "./MotionPrimitives";
import { PicoMascot } from "./PicoMascot";
import { FlatBadge } from "./ui/Primitives";
import {
  CheckCircleIcon,
  CheckIcon,
  ChevronRightIcon,
  EmblemIcon,
  KeyboardIcon,
  LightbulbIcon,
  MicIcon,
  RotateCcwIcon,
  SquareIcon,
  TurtleIcon,
  VolumeIcon,
  XCircleIcon,
} from "./icons";

export interface ExerciseProps {
  exercise: Exercise;
  ttsLang: string;
  asrLang: string;
  isPt: boolean;
  locked: boolean;
  mascotAccessory?: string;
  selectedAnswer?: string;
  feedbackStatus?: "correct" | "almost" | "wrong" | null;
  glossary?: CourseGlossary;
  onAnswerChange: (answer: string, isReady: boolean) => void;
  onInstantResult?: (correct: boolean, summary: string) => void;
  onSkip?: (unavailable: boolean) => void;
  skipOnlyIfUnavailable?: boolean;
  onSubmit?: () => void;
}

export const ACCENT_CHARS = [
  "á",
  "à",
  "â",
  "ã",
  "é",
  "è",
  "ê",
  "í",
  "î",
  "ó",
  "ô",
  "õ",
  "ú",
  "ù",
  "û",
  "ü",
  "ñ",
  "ç",
  "¿",
  "¡",
  "'",
];

function formatFluencyLabel(
  label: "natural" | "slow" | "fast" | string,
  isPt: boolean
): string {
  if (label === "natural") return "Natural";
  if (label === "slow") return isPt ? "Devagar" : "Slow";
  if (label === "fast") return isPt ? "Rápido" : "Fast";
  return label;
}

function normalizeCompareText(value?: string | null): string {
  return (value ?? "")
    .toLowerCase()
    .replace(/[\p{P}\p{S}\s]+/gu, "")
    .trim();
}

export function isPortugueseTargetExercise(exercise: Exercise): boolean {
  if ((exercise.kind as string) === "translate_to_pt") return true;
  const prompts = `${exercise.prompt_pt || ""} ${exercise.prompt_en || ""}`;
  if (
    /(?:para\s+(?:o\s+)?portugu[eê]s|em\s+portugu[eê]s|(?:into|to)\s+portuguese)/i.test(
      prompts
    )
  ) {
    return true;
  }
  const normAudio = normalizeCompareText(exercise.audio_text);
  const normSource = normalizeCompareText(exercise.source_text);
  if (normAudio && normSource && normAudio === normSource) {
    const acceptedMatchesAudio = exercise.accepted_answers.some(
      (ans) => normalizeCompareText(ans) === normAudio
    );
    if (!acceptedMatchesAudio) {
      return true;
    }
  }
  return false;
}

function isTargetLanguageSourceText(exercise: Exercise): boolean {
  if (
    exercise.kind === "fill_blank" ||
    exercise.kind === "dialogue_complete" ||
    exercise.kind === "speak_repeat"
  ) {
    return true;
  }
  if (exercise.kind === "word_bank_translate") {
    return isPortugueseTargetExercise(exercise);
  }
  if (
    exercise.kind === "multiple_choice" ||
    exercise.kind === "type_translate"
  ) {
    if (isPortugueseTargetExercise(exercise)) return true;
    const prompts = `${exercise.prompt_pt || ""} ${exercise.prompt_en || ""}`;
    if (/(?:o que significa|what does .* mean)/i.test(prompts)) {
      return true;
    }
    const normAudio = normalizeCompareText(exercise.audio_text);
    const normSource = normalizeCompareText(exercise.source_text);
    return Boolean(normAudio && normSource && normAudio === normSource);
  }
  return false;
}

function hasClickableHintTokens(
  text: string | null | undefined,
  lang: string,
  glossary: CourseGlossary,
  blockedAnswers: string[] = []
): boolean {
  if (!text) return false;
  return tokenizeForHints(text, lang, glossary, { blockedAnswers }).some(
    (t) => t.clickable
  );
}

const SpeechTail: React.FC<{ align?: "center" | "top" }> = ({
  align = "center",
}) => (
  <svg
    width={11}
    height={18}
    viewBox="0 0 11 18"
    aria-hidden="true"
    className={`pointer-events-none absolute -left-[10px] ${
      align === "top" ? "top-4" : "top-1/2 -translate-y-1/2"
    }`}
  >
    <path d="M10.5 1.2 L1.5 9 L10.5 16.8 Z" fill="var(--surface)" />
    <path
      d="M9.25 1.2 L1.5 9 L9.25 16.8"
      fill="none"
      stroke="var(--border)"
      strokeWidth={1.5}
      strokeLinejoin="round"
      strokeLinecap="round"
    />
  </svg>
);

function isChoiceAccepted(exercise: Exercise, text: string): boolean {
  const norm = text.trim().toLowerCase();
  return exercise.accepted_answers.some((a) => a.trim().toLowerCase() === norm);
}

export function doesAudioSpoilAnswer(exercise: Exercise): boolean {
  const audio = exercise.audio_text?.trim();
  if (!audio) return false;
  if (
    exercise.kind === "listen_select" ||
    exercise.kind === "listen_type" ||
    exercise.kind === "speak_repeat" ||
    exercise.kind === "match_pairs"
  ) {
    return false;
  }
  if (exercise.kind === "word_bank_translate") {
    return !isPortugueseTargetExercise(exercise);
  }
  const normAudio = normalizeCompareText(audio);
  const normSource = normalizeCompareText(exercise.source_text);
  if (
    normSource &&
    normAudio === normSource &&
    !exercise.source_text?.includes("___")
  ) {
    return false;
  }
  if (
    isChoiceAccepted(exercise, audio) ||
    exercise.accepted_answers.some(
      (ans) => Boolean(normAudio) && normalizeCompareText(ans) === normAudio
    )
  ) {
    return true;
  }
  if (exercise.source_text?.includes("___")) {
    const fillsBlank = exercise.accepted_answers.some((ans) => {
      const [before, after = ""] = exercise.source_text!.split(/___+/);
      const answer = normalizeCompareText(ans);
      const start = normalizeCompareText(before);
      const end = normalizeCompareText(after);
      return normalizeCompareText(exercise.source_text!.replace(/___+/g, ans)) === normAudio ||
        (Boolean(answer) && (normAudio.startsWith(start + answer) || normAudio.endsWith(answer + end)));
    });
    if (fillsBlank) return true;
  }
  return false;
}

function formatElapsed(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

const HintToggle: React.FC<{ exercise: Exercise; isPt: boolean }> = ({
  exercise,
  isPt,
}) => {
  const t = getTranslations(isPt ? "pt-BR" : "en");
  const [open, setOpen] = useState(false);
  const hintText = isPt
    ? exercise.hint_pt || exercise.hint_en
    : exercise.hint_en || exercise.hint_pt;

  if (!hintText) return null;

  return (
    <div className="flex flex-col items-start gap-2">
      <button
        type="button"
        data-lesson-aux="true"
        onClick={() => {
          sfx.tap();
          setOpen((v) => !v);
        }}
        aria-expanded={open}
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-bold transition-colors cursor-pointer ${
          open
            ? "bg-[var(--mango-soft)] border-[var(--mango)]/50 text-[var(--mango-ink)]"
            : "bg-[var(--surface-subtle)] border-[var(--border)] text-[var(--ink-muted)] hover:border-[var(--mango)] hover:text-[var(--mango-ink)]"
        }`}
      >
        <LightbulbIcon
          size={14}
          filled={open}
          className="text-[var(--mango)] shrink-0"
        />
        <span>{t.lesson.hintBtn}</span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0, y: -4 }}
            animate={{ opacity: 1, height: "auto", y: 0 }}
            exit={{ opacity: 0, height: 0, y: -4 }}
            transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
            className="overflow-hidden w-full"
          >
            <div className="px-3.5 py-2.5 rounded-xl bg-[var(--mango-soft)] border border-[var(--mango)]/35 text-xs font-semibold text-[var(--mango-ink)] flex items-start gap-2">
              <LightbulbIcon
                size={15}
                filled
                className="text-[var(--mango)] shrink-0 mt-0.5"
              />
              <span>{hintText}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const AudioBar: React.FC<{
  text?: string | null;
  lang: string;
  voiceId?: number;
  compact?: boolean;
  isPt?: boolean;
}> = ({ text, lang, voiceId, compact, isPt }) => {
  const storeIsPt = useAppStore((s) => s.boot?.profile.ui_lang !== "en");
  const effectiveIsPt = isPt ?? storeIsPt;
  const [playing, setPlaying] = useState<"normal" | "slow" | null>(null);
  const seqRef = useRef(0);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  if (!text) return null;

  const play = async (slow: boolean) => {
    const seq = ++seqRef.current;
    setPlaying(slow ? "slow" : "normal");
    try {
      await speakText(text, lang, { slow, voiceId });
    } finally {
      if (mountedRef.current && seqRef.current === seq) {
        setPlaying(null);
      }
    }
  };

  return (
    <div className="inline-flex items-center gap-2 shrink-0">
      <button
        type="button"
        data-lesson-aux="true"
        onClick={() => play(false)}
        className={`btn-tactile btn-accent inline-flex items-center justify-center rounded-xl ${
          compact ? "px-3 py-2" : "px-4 py-2.5"
        }`}
        aria-label={effectiveIsPt ? "Ouvir áudio" : "Play audio"}
        title={effectiveIsPt ? "Velocidade normal (R)" : "Normal (R)"}
      >
        <VolumeIcon
          size={compact ? 17 : 21}
          filled
          animated={playing === "normal"}
        />
      </button>

      <button
        type="button"
        data-lesson-aux="true"
        onClick={() => play(true)}
        className={`btn-secondary inline-flex items-center justify-center rounded-xl ${
          compact ? "px-2.5 py-2" : "px-3 py-2.5"
        } ${
          playing === "slow"
            ? "bg-[var(--teal-soft)] border-[var(--teal)] text-[var(--teal-ink)]"
            : "text-[var(--teal-ink)]"
        }`}
        aria-label={effectiveIsPt ? "Ouvir áudio devagar" : "Play slow audio"}
        title={effectiveIsPt ? "Devagar (0.72x)" : "Slow (0.72x)"}
      >
        <TurtleIcon
          size={compact ? 17 : 20}
          filled={playing === "slow"}
          animated={playing === "slow"}
        />
      </button>

      {playing === "slow" && (
        <motion.span
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--teal-soft)] text-[var(--teal-ink)] text-xs font-bold"
        >
          0.72x
        </motion.span>
      )}
      {playing === "normal" && (
        <SoundWaveBars
          active
          bars={compact ? 4 : 5}
          height={compact ? 14 : 18}
          className="text-[var(--cobalt)]"
        />
      )}
    </div>
  );
};

export const MultipleChoiceView: React.FC<ExerciseProps> = ({
  exercise,
  ttsLang,
  isPt,
  locked,
  selectedAnswer,
  feedbackStatus,
  glossary,
  onAnswerChange,
}) => {
  const activeCourse = useAppStore((s) => s.boot?.active_course);
  const resolvedGlossary = useMemo(
    () => glossary ?? buildCourseGlossary(activeCourse),
    [glossary, activeCourse]
  );
  const [selected, setSelected] = useState<string>(selectedAnswer ?? "");

  useEffect(() => {
    setSelected(selectedAnswer ?? "");
  }, [selectedAnswer]);

  const isTargetSource = isTargetLanguageSourceText(exercise);
  const hintLang = ttsLang || resolvedGlossary.lang;
  const showSourceHints = useMemo(
    () =>
      Boolean(exercise.source_text) &&
      isTargetSource &&
      hasClickableHintTokens(
        exercise.source_text,
        hintLang,
        resolvedGlossary,
        exercise.accepted_answers
      ),
    [
      exercise.source_text,
      exercise.accepted_answers,
      isTargetSource,
      hintLang,
      resolvedGlossary,
    ]
  );

  const isMeaningPrompt = /(?:o que significa|what does .* mean)/i.test(
    `${exercise.prompt_pt || ""} ${exercise.prompt_en || ""}`
  );
  const canSpeakOption =
    exercise.kind === "multiple_choice" &&
    !isPortugueseTargetExercise(exercise) &&
    !isMeaningPrompt;
  const showAudio =
    Boolean(exercise.audio_text) &&
    (locked || !doesAudioSpoilAnswer(exercise));

  const pick = (text: string) => {
    if (locked) return;
    sfx.tap();
    setSelected(text);
    onAnswerChange(text, true);
    if (canSpeakOption && (ttsLang === "pt" || !/[ãõ]/i.test(text))) {
      speakText(text, ttsLang);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      {(showAudio || exercise.source_text) && (
        <div className="flex items-center gap-4 card-subtle p-4">
          {showAudio && (
            <AudioBar
              text={exercise.audio_text}
              lang={ttsLang}
              voiceId={exercise.speaker_voice_id ?? undefined}
              isPt={isPt}
            />
          )}
          {exercise.source_text && (
            <div className="flex flex-col gap-1.5 min-w-0 flex-1">
              <span className="text-lg font-bold text-[var(--ink)] leading-snug">
                {isTargetSource ? (
                  <InteractiveText
                    text={exercise.source_text}
                    lang={hintLang}
                    glossary={resolvedGlossary}
                    isPt={isPt}
                    blockedAnswers={exercise.accepted_answers}
                    voiceId={exercise.speaker_voice_id}
                  />
                ) : (
                  exercise.source_text
                )}
              </span>
              {showSourceHints && <WordHintCue isPt={isPt} />}
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {exercise.options.map((opt, i) => {
          const isSelected = selected === opt.text;
          const isAccepted = isChoiceAccepted(exercise, opt.text);
          const showRight =
            Boolean(feedbackStatus) &&
            ((feedbackStatus !== "wrong" && isSelected) ||
              (feedbackStatus === "wrong" && isAccepted));
          const showWrong =
            feedbackStatus === "wrong" && isSelected && !isAccepted;
          const dimRest = Boolean(feedbackStatus) && !showRight && !showWrong;

          return (
            <motion.button
              key={`${i}_${opt.text}`}
              type="button"
              disabled={locked}
              data-lesson-choice="true"
                    onClick={() => pick(opt.text)}
              whileHover={!locked ? { y: -1 } : undefined}
              whileTap={!locked ? { scale: 0.99 } : undefined}
              animate={
                showWrong
                  ? { x: [0, -7, 7, -5, 5, 0] }
                  : showRight
                  ? { scale: [1, 1.02, 1] }
                  : { x: 0, scale: 1 }
              }
              transition={showWrong ? { duration: 0.36 } : SPRING_SNAPPY}
              style={
                showRight
                  ? ({ "--tile-lip": "var(--success)" } as React.CSSProperties)
                  : showWrong
                  ? ({ "--tile-lip": "var(--coral)" } as React.CSSProperties)
                  : isSelected
                  ? ({ "--tile-lip": "var(--teal)" } as React.CSSProperties)
                  : undefined
              }
              className={`tile-tactile p-4 text-left flex items-center gap-3 ${
                showRight
                  ? "border-[var(--success)] bg-[var(--success-soft)] text-[var(--success-ink)]"
                  : showWrong
                  ? "border-[var(--coral)] bg-[var(--coral-soft)] text-[var(--coral-ink)]"
                  : isSelected
                  ? "border-[var(--teal)] bg-[var(--teal-soft)] text-[var(--ink)]"
                  : dimRest
                  ? "opacity-50"
                  : ""
              }`}
            >
              <span
                className={`w-7 h-7 rounded-lg border-2 flex items-center justify-center text-xs font-bold tabular-nums shrink-0 ${
                  showRight
                    ? "border-[var(--success)] bg-[var(--success)] text-white"
                    : showWrong
                    ? "border-[var(--coral)] bg-[var(--coral)] text-white"
                    : isSelected
                    ? "border-[var(--teal)] bg-[var(--teal)] text-white"
                    : "bg-[var(--surface)] border-[var(--border-strong)] text-[var(--ink-secondary)] shadow-[0_1.5px_0_var(--border-strong)]"
                }`}
              >
                {i + 1}
              </span>

              {opt.icon && (
                <span
                  className={`icon-plinth w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    showRight
                      ? "bg-[var(--surface)]/85 border-[var(--success)]/35"
                      : showWrong
                      ? "bg-[var(--surface)]/85 border-[var(--coral)]/35"
                      : isSelected
                      ? "bg-[var(--surface)]/90 border-[var(--teal)]/35"
                      : ""
                  }`.trim()}
                >
                  <EmblemIcon name={opt.icon} size={24} />
                </span>
              )}

              <div className="flex flex-col flex-1 min-w-0">
                <span className="font-bold text-base leading-snug">
                  {opt.text}
                </span>
                {opt.subtext && (
                  <span className="text-xs text-[var(--ink-muted)] font-medium">
                    {opt.subtext}
                  </span>
                )}
              </div>

              {showRight && (
                <CheckCircleIcon
                  size={20}
                  filled
                  className="text-[var(--success)] shrink-0"
                />
              )}
              {showWrong && (
                <XCircleIcon
                  size={20}
                  filled
                  className="text-[var(--coral)] shrink-0"
                />
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};

export const WordBankView: React.FC<ExerciseProps> = ({
  exercise,
  ttsLang,
  isPt,
  locked,
  mascotAccessory,
  feedbackStatus,
  glossary,
  onAnswerChange,
}) => {
  const activeCourse = useAppStore((s) => s.boot?.active_course);
  const resolvedGlossary = useMemo(
    () => glossary ?? buildCourseGlossary(activeCourse),
    [glossary, activeCourse]
  );
  const storeAccessory = useAppStore((s) => s.boot?.profile.mascot_accessory);
  const accessory = mascotAccessory ?? storeAccessory;
  const bankItems = useMemo(
    () =>
      exercise.word_bank.map((word, idx) => ({
        id: `${exercise.id}_${idx}_${word}`,
        word,
      })),
    [exercise.id, exercise.word_bank]
  );
  const [pickedIds, setPickedIds] = useState<string[]>([]);

  const isTargetSource = isTargetLanguageSourceText(exercise);
  const hintLang = ttsLang || resolvedGlossary.lang;
  const showSourceHints = useMemo(
    () =>
      Boolean(exercise.source_text) &&
      isTargetSource &&
      hasClickableHintTokens(
        exercise.source_text,
        hintLang,
        resolvedGlossary,
        exercise.accepted_answers
      ),
    [
      exercise.source_text,
      exercise.accepted_answers,
      isTargetSource,
      hintLang,
      resolvedGlossary,
    ]
  );

  const isTargetBank = ttsLang === "pt" || !isPortugueseTargetExercise(exercise);
  const showAudio =
    Boolean(exercise.audio_text) &&
    (locked || isPortugueseTargetExercise(exercise));

  const togglePick = (id: string, word: string, fromChosen: boolean) => {
    if (locked) return;
    sfx.tap();
    const next = fromChosen
      ? pickedIds.filter((x) => x !== id)
      : [...pickedIds, id];
    setPickedIds(next);
    const joined = next
      .map((pid) => bankItems.find((b) => b.id === pid)?.word ?? "")
      .join(" ");
    onAnswerChange(joined, next.length > 0);
    if (!fromChosen && isTargetBank && (ttsLang === "pt" || !/[ãõ]/i.test(word))) {
      speakText(word, ttsLang);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-4">
        <PicoMascot mood="happy" accessory={accessory} size="sm" />
        <div className="card-surface relative px-4 py-3.5 rounded-2xl flex items-center gap-3.5 flex-1 min-w-0">
          <SpeechTail align="center" />
          {showAudio && (
            <AudioBar
              text={exercise.audio_text}
              lang={ttsLang}
              voiceId={exercise.speaker_voice_id ?? undefined}
              isPt={isPt}
              compact
            />
          )}
          <div className="flex flex-col gap-1 min-w-0 flex-1">
            {exercise.source_text && (
              <p className="font-bold text-lg text-[var(--ink)] leading-snug">
                {isTargetSource ? (
                  <InteractiveText
                    text={exercise.source_text}
                    lang={hintLang}
                    glossary={resolvedGlossary}
                    isPt={isPt}
                    blockedAnswers={exercise.accepted_answers}
                    voiceId={exercise.speaker_voice_id}
                  />
                ) : (
                  exercise.source_text
                )}
              </p>
            )}
            {exercise.phonetic && (
              <p className="text-xs font-medium text-[var(--ink-muted)]">
                {exercise.phonetic}
              </p>
            )}
            {showSourceHints && <WordHintCue isPt={isPt} className="mt-0.5" />}
          </div>
        </div>
      </div>

      <LayoutGroup id={`wb_${exercise.id}`}>
        {/* Answer Tray */}
        <motion.div
          layout
          className={`min-h-[84px] p-3.5 rounded-2xl border-2 flex flex-wrap gap-2 items-center transition-colors ${
            feedbackStatus === "correct" || feedbackStatus === "almost"
              ? "border-[var(--success)] bg-[var(--success-soft)]"
              : feedbackStatus === "wrong"
              ? "border-[var(--coral)] bg-[var(--coral-soft)]"
              : "border-dashed border-[var(--border-strong)] bg-[var(--surface-subtle)]"
          }`}
        >
          {pickedIds.length === 0 && (
            <span className="text-sm font-medium text-[var(--ink-muted)]">
              {isPt ? "Toque nas palavras abaixo..." : "Tap words below..."}
            </span>
          )}
          {pickedIds.map((pid) => {
            const item = bankItems.find((b) => b.id === pid);
            if (!item) return null;
            return (
              <motion.button
                key={pid}
                layout
                layoutId={`wb_tile_${pid}`}
                type="button"
                disabled={locked}
                onClick={() => togglePick(pid, item.word, true)}
                whileTap={!locked ? { scale: 0.95 } : undefined}
                transition={SPRING_BOUNCY}
                className="tile-tactile px-3.5 py-2 font-bold text-sm bg-[var(--surface)]"
              >
                {item.word}
              </motion.button>
            );
          })}
        </motion.div>

        {/* Word Bank */}
        <div className="flex flex-wrap justify-center gap-2.5">
          {bankItems.map((item) => {
            const used = pickedIds.includes(item.id);
            return (
              <div key={item.id} className="relative inline-flex">
                <span
                  aria-hidden="true"
                  className="px-4 py-2.5 border-2 border-transparent font-bold text-sm invisible select-none pointer-events-none"
                >
                  {item.word}
                </span>
                <span
                  aria-hidden="true"
                  className={`absolute inset-0 rounded-[0.875rem] border-2 border-dashed transition-opacity ${
                    used
                      ? "border-[var(--border-strong)] bg-[var(--surface-subtle)] opacity-100"
                      : "opacity-0 pointer-events-none"
                  }`}
                />
                {!used && (
                  <motion.button
                    layout
                    layoutId={`wb_tile_${item.id}`}
                    type="button"
                    disabled={locked}
                    onClick={() => togglePick(item.id, item.word, false)}
                    whileHover={!locked ? { y: -1 } : undefined}
                    whileTap={!locked ? { scale: 0.95 } : undefined}
                    transition={SPRING_BOUNCY}
                    className="tile-tactile absolute inset-0 px-4 py-2.5 font-bold text-sm flex items-center justify-center whitespace-nowrap"
                  >
                    {item.word}
                  </motion.button>
                )}
              </div>
            );
          })}
        </div>
      </LayoutGroup>

      <HintToggle exercise={exercise} isPt={isPt} />
    </div>
  );
};

export const TypeAnswerView: React.FC<ExerciseProps> = ({
  exercise,
  ttsLang,
  isPt,
  locked,
  feedbackStatus,
  glossary,
  onAnswerChange,
  onSubmit,
}) => {
  const activeCourse = useAppStore((s) => s.boot?.active_course);
  const resolvedGlossary = useMemo(
    () => glossary ?? buildCourseGlossary(activeCourse),
    [glossary, activeCourse]
  );
  const t = getTranslations(isPt ? "pt-BR" : "en");
  const [val, setVal] = useState("");
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  const isTargetSource =
    exercise.kind !== "listen_type" && isTargetLanguageSourceText(exercise);
  const hintLang = ttsLang || resolvedGlossary.lang;
  const showSourceHints = useMemo(
    () =>
      Boolean(exercise.source_text) &&
      isTargetSource &&
      hasClickableHintTokens(
        exercise.source_text,
        hintLang,
        resolvedGlossary,
        exercise.accepted_answers
      ),
    [
      exercise.source_text,
      exercise.accepted_answers,
      isTargetSource,
      hintLang,
      resolvedGlossary,
    ]
  );

  useEffect(() => {
    const id = window.setTimeout(() => {
      if (!locked) {
        if (!inputRef.current?.closest("[inert]")) inputRef.current?.focus();
      }
    }, 180);
    return () => window.clearTimeout(id);
  }, [exercise.id, locked]);

  const updateVal = (next: string) => {
    setVal(next);
    onAnswerChange(next, next.trim().length > 0);
  };

  const insertChar = (ch: string) => {
    if (locked) return;
    sfx.tap();
    const el = inputRef.current;
    if (el) {
      const start = el.selectionStart ?? val.length;
      const end = el.selectionEnd ?? start;
      const next = val.slice(0, start) + ch + val.slice(end);
      updateVal(next);
      const nextPos = start + ch.length;
      window.requestAnimationFrame(() => {
        el.focus();
        el.setSelectionRange(nextPos, nextPos);
      });
    } else {
      updateVal(val + ch);
    }
  };

  const showPromptAudio =
    Boolean(exercise.audio_text) &&
    (locked || !doesAudioSpoilAnswer(exercise));

  return (
    <div className="flex flex-col gap-4">
      {exercise.kind === "listen_type" ? (
        <div className="card-subtle p-6 flex flex-col items-center gap-3">
          <AudioBar
            text={exercise.audio_text}
            lang={ttsLang}
            voiceId={exercise.speaker_voice_id ?? undefined}
            isPt={isPt}
          />
          <span className="text-xs font-semibold text-[var(--ink-muted)]">
            {isPt
              ? "Toque para ouvir e digite abaixo"
              : "Tap to listen and type below"}
          </span>
        </div>
      ) : (
        <div className="card-subtle p-4 flex items-center gap-3.5">
          {showPromptAudio && (
            <AudioBar
              text={exercise.audio_text}
              lang={ttsLang}
              voiceId={exercise.speaker_voice_id ?? undefined}
              isPt={isPt}
              compact
            />
          )}
          {exercise.source_text && (
            <div className="flex flex-col gap-1.5 min-w-0 flex-1">
              <span className="font-bold text-lg text-[var(--ink)] leading-snug">
                {isTargetSource ? (
                  <InteractiveText
                    text={exercise.source_text}
                    lang={hintLang}
                    glossary={resolvedGlossary}
                    isPt={isPt}
                    blockedAnswers={exercise.accepted_answers}
                    voiceId={exercise.speaker_voice_id}
                  />
                ) : (
                  exercise.source_text
                )}
              </span>
              {showSourceHints && <WordHintCue isPt={isPt} />}
            </div>
          )}
        </div>
      )}

      <div className="flex flex-col gap-2">
        <textarea
          ref={inputRef}
          rows={3}
          disabled={locked}
          value={val}
          onChange={(e) => updateVal(e.target.value)}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing || e.keyCode === 229) return;
            if (
              e.key === "Enter" &&
              !e.shiftKey &&
              !e.metaKey &&
              !e.ctrlKey &&
              !e.altKey
            ) {
              e.preventDefault();
              e.stopPropagation();
              if (!e.repeat && !locked && val.trim().length > 0) {
                onSubmit?.();
              }
            }
          }}
          placeholder={t.lesson.typePlaceholder}
          className={`w-full p-4 rounded-xl border-2 font-semibold text-base focus:outline-none resize-none transition-colors ${
            feedbackStatus === "correct"
              ? "border-[var(--success)] bg-[var(--success-soft)]"
              : feedbackStatus === "almost"
              ? "border-[var(--mango)] bg-[var(--mango-soft)]"
              : feedbackStatus === "wrong"
              ? "border-[var(--coral)] bg-[var(--coral-soft)]"
              : "border-[var(--border)] bg-[var(--surface)] focus:border-[var(--teal)]"
          }`}
        />

        <div className="flex flex-wrap items-center justify-between gap-2">
          <HintToggle exercise={exercise} isPt={isPt} />
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-muted)] ml-auto">
            <KeyboardIcon size={14} className="text-[var(--teal)]" />
            <span>
              {isPt ? "Enter para verificar" : "Press Enter to check"}
            </span>
          </span>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {ACCENT_CHARS.map((ch) => (
          <button
            key={ch}
            type="button"
            data-lesson-aux="true"
            disabled={locked}
            onClick={() => insertChar(ch)}
            className="tile-tactile px-2.5 py-1 text-xs font-bold"
          >
            {ch}
          </button>
        ))}
      </div>
    </div>
  );
};

export const FillBlankOrDialogueView: React.FC<ExerciseProps> = ({
  exercise,
  ttsLang,
  isPt,
  locked,
  mascotAccessory,
  selectedAnswer,
  feedbackStatus,
  glossary,
  onAnswerChange,
}) => {
  const activeCourse = useAppStore((s) => s.boot?.active_course);
  const resolvedGlossary = useMemo(
    () => glossary ?? buildCourseGlossary(activeCourse),
    [glossary, activeCourse]
  );
  const storeAccessory = useAppStore((s) => s.boot?.profile.mascot_accessory);
  const accessory = mascotAccessory ?? storeAccessory;
  const [selected, setSelected] = useState(selectedAnswer ?? "");
  const isDialogue = exercise.kind === "dialogue_complete";
  const hintLang = ttsLang || resolvedGlossary.lang;

  const fillBlankParts = useMemo(
    () => (exercise.source_text || "").split(/___+/),
    [exercise.source_text]
  );
  const showDialogueHints = useMemo(
    () =>
      isDialogue &&
      Boolean(exercise.source_text) &&
      hasClickableHintTokens(
        exercise.source_text,
        hintLang,
        resolvedGlossary,
        exercise.accepted_answers
      ),
    [
      isDialogue,
      exercise.source_text,
      exercise.accepted_answers,
      hintLang,
      resolvedGlossary,
    ]
  );
  const hasAnyClickable = useMemo(
    () =>
      !isDialogue &&
      fillBlankParts.some((part) =>
        hasClickableHintTokens(
          part,
          hintLang,
          resolvedGlossary,
          exercise.accepted_answers
        )
      ),
    [
      isDialogue,
      fillBlankParts,
      hintLang,
      resolvedGlossary,
      exercise.accepted_answers,
    ]
  );

  const showAudio =
    Boolean(exercise.audio_text) &&
    (locked || !doesAudioSpoilAnswer(exercise));

  useEffect(() => {
    setSelected(selectedAnswer ?? "");
  }, [selectedAnswer]);

  const pick = (text: string) => {
    if (locked) return;
    sfx.tap();
    setSelected(text);
    onAnswerChange(text, true);
    speakText(text, ttsLang);
  };

  return (
    <div className="flex flex-col gap-5">
      {isDialogue ? (
        <div className="flex flex-col gap-3">
          <div className="flex items-start gap-3.5">
            <PicoMascot mood="happy" accessory={accessory} size="xs" />
            <div className="card-surface relative p-4 rounded-2xl flex items-center gap-3.5 flex-1 min-w-0">
              <SpeechTail align="top" />
              {showAudio && (
                <AudioBar
                  text={exercise.audio_text}
                  lang={ttsLang}
                  voiceId={exercise.speaker_voice_id ?? undefined}
                  isPt={isPt}
                  compact
                />
              )}
              <div className="min-w-0 flex-1">
                <span className="text-xs font-bold text-[var(--cobalt-ink)] block">
                  {exercise.speaker_name || (isPt ? "Locutor" : "Speaker")}
                </span>
                {exercise.source_text && (
                  <p className="font-bold text-base text-[var(--ink)] mt-0.5 leading-snug">
                    <InteractiveText
                      text={exercise.source_text}
                      lang={hintLang}
                      glossary={resolvedGlossary}
                      isPt={isPt}
                      blockedAnswers={exercise.accepted_answers}
                      voiceId={exercise.speaker_voice_id}
                    />
                  </p>
                )}
                {showDialogueHints && (
                  <WordHintCue isPt={isPt} className="mt-1.5" />
                )}
              </div>
            </div>
          </div>

          <div
            className={`ml-8 card-subtle p-4 rounded-2xl rounded-br-sm border-dashed transition-colors ${
              feedbackStatus === "correct" || feedbackStatus === "almost"
                ? "border-[var(--success)] bg-[var(--success-soft)]"
                : feedbackStatus === "wrong"
                ? "border-[var(--coral)] bg-[var(--coral-soft)]"
                : ""
            }`}
          >
            <span className="text-xs font-bold text-[var(--teal-ink)] block mb-1">
              {exercise.reply_prefix || (isPt ? "Você:" : "You:")}
            </span>
            <p className="font-bold text-base text-[var(--ink)]">
              {selected || "_____________"}
            </p>
          </div>
        </div>
      ) : (
        <div className="card-subtle p-5 flex items-center gap-3.5">
          {showAudio && (
            <AudioBar
              text={exercise.audio_text}
              lang={ttsLang}
              voiceId={exercise.speaker_voice_id ?? undefined}
              isPt={isPt}
              compact
            />
          )}
          <div className="flex flex-col gap-2 min-w-0 flex-1">
            <p className="font-bold text-lg leading-relaxed text-[var(--ink)]">
              {fillBlankParts.map((part, idx, arr) => (
                <React.Fragment key={idx}>
                  {part && (
                    <InteractiveText
                      text={part}
                      lang={hintLang}
                      glossary={resolvedGlossary}
                      isPt={isPt}
                      blockedAnswers={exercise.accepted_answers}
                      voiceId={exercise.speaker_voice_id}
                    />
                  )}
                  {idx < arr.length - 1 && (
                    <span
                      className={`inline-block min-w-[84px] mx-1.5 px-3 py-0.5 rounded-xl border-2 text-center transition-colors ${
                        feedbackStatus === "correct" ||
                        feedbackStatus === "almost"
                          ? "bg-[var(--success-soft)] border-[var(--success)] text-[var(--success-ink)]"
                          : feedbackStatus === "wrong"
                          ? "bg-[var(--coral-soft)] border-[var(--coral)] text-[var(--coral-ink)]"
                          : "bg-[var(--teal-soft)] border-[var(--teal)] text-[var(--teal-ink)]"
                      }`}
                    >
                      {selected || "___"}
                    </span>
                  )}
                </React.Fragment>
              ))}
            </p>
            {hasAnyClickable && <WordHintCue isPt={isPt} />}
          </div>
        </div>
      )}

      <div className="flex flex-col gap-2.5">
        {exercise.options.map((opt, i) => {
          const isSelected = selected === opt.text;
          const isAccepted = isChoiceAccepted(exercise, opt.text);
          const showRight =
            Boolean(feedbackStatus) &&
            ((feedbackStatus !== "wrong" && isSelected) ||
              (feedbackStatus === "wrong" && isAccepted));
          const showWrong =
            feedbackStatus === "wrong" && isSelected && !isAccepted;
          const dimRest = Boolean(feedbackStatus) && !showRight && !showWrong;

          return (
            <motion.button
              key={`${i}_${opt.text}`}
              type="button"
              disabled={locked}
              data-lesson-choice="true"
                    onClick={() => pick(opt.text)}
              whileHover={!locked ? { y: -1 } : undefined}
              whileTap={!locked ? { scale: 0.99 } : undefined}
              animate={
                showWrong
                  ? { x: [0, -7, 7, -5, 5, 0] }
                  : showRight
                  ? { scale: [1, 1.015, 1] }
                  : { x: 0, scale: 1 }
              }
              transition={showWrong ? { duration: 0.36 } : SPRING_SNAPPY}
              style={
                showRight
                  ? ({ "--tile-lip": "var(--success)" } as React.CSSProperties)
                  : showWrong
                  ? ({ "--tile-lip": "var(--coral)" } as React.CSSProperties)
                  : isSelected
                  ? ({ "--tile-lip": "var(--teal)" } as React.CSSProperties)
                  : undefined
              }
              className={`tile-tactile p-3.5 text-left font-bold flex items-center gap-3 ${
                showRight
                  ? "border-[var(--success)] bg-[var(--success-soft)] text-[var(--success-ink)]"
                  : showWrong
                  ? "border-[var(--coral)] bg-[var(--coral-soft)] text-[var(--coral-ink)]"
                  : isSelected
                  ? "border-[var(--teal)] bg-[var(--teal-soft)] text-[var(--ink)]"
                  : dimRest
                  ? "opacity-50"
                  : ""
              }`}
            >
              <span
                className={`w-7 h-7 rounded-lg border-2 flex items-center justify-center text-xs font-bold tabular-nums shrink-0 ${
                  showRight
                    ? "border-[var(--success)] bg-[var(--success)] text-white"
                    : showWrong
                    ? "border-[var(--coral)] bg-[var(--coral)] text-white"
                    : isSelected
                    ? "border-[var(--teal)] bg-[var(--teal)] text-white"
                    : "bg-[var(--surface)] border-[var(--border-strong)] text-[var(--ink-secondary)] shadow-[0_1.5px_0_var(--border-strong)]"
                }`}
              >
                {i + 1}
              </span>
              <span className="flex-1">{opt.text}</span>
              {opt.subtext && (
                <span className="text-xs text-[var(--ink-muted)] font-medium">
                  {opt.subtext}
                </span>
              )}
              {showRight && (
                <CheckCircleIcon
                  size={20}
                  filled
                  className="text-[var(--success)] shrink-0"
                />
              )}
              {showWrong && (
                <XCircleIcon
                  size={20}
                  filled
                  className="text-[var(--coral)] shrink-0"
                />
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};

export const MatchPairsView: React.FC<ExerciseProps> = ({
  exercise,
  ttsLang,
  isPt,
  locked,
  onInstantResult,
}) => {
  const leftItems = useMemo(
    () =>
      deterministicShuffle(
        exercise.pairs.map((p, i) => ({ idx: i, text: p.left })),
        `${exercise.id}:left`
      ),
    [exercise.id, exercise.pairs]
  );
  const rightItems = useMemo(() => {
    const shuffled = deterministicShuffle(
      exercise.pairs.map((p, i) => ({ idx: i, text: p.right })),
      `${exercise.id}:right`
    );
    if (shuffled.length > 1) {
      for (let i = 0; i < shuffled.length; i++) {
        if (shuffled[i].idx === leftItems[i]?.idx) {
          const swapWith = (i + 1) % shuffled.length;
          const tmp = shuffled[i];
          shuffled[i] = shuffled[swapWith];
          shuffled[swapWith] = tmp;
        }
      }
    }
    return shuffled;
  }, [exercise.id, exercise.pairs, leftItems]);

  const [selLeft, setSelLeft] = useState<number | null>(null);
  const [selRight, setSelRight] = useState<number | null>(null);
  const [matched, setMatched] = useState<number[]>([]);
  const [errorPair, setErrorPair] = useState<[number, number] | null>(null);
  const wrongPairs = useRef<string[]>([]);
  const errorTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (errorTimerRef.current !== null) {
        window.clearTimeout(errorTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (exercise.pairs.length === 0 && !locked) {
      onInstantResult?.(true, "");
    }
  }, [exercise.pairs.length, locked, onInstantResult]);

  if (exercise.pairs.length === 0) {
    return (
      <div className="card-subtle p-6 text-center text-sm font-medium text-[var(--ink-muted)]">
        {isPt
          ? "Nenhum par disponível neste exercício."
          : "No pairs available in this exercise."}
      </div>
    );
  }

  const checkPair = (l: number | null, r: number | null) => {
    if (l === null || r === null) return;
    if (l === r) {
      const next = [...matched, l];
      setMatched(next);
      setSelLeft(null);
      setSelRight(null);
      sfx.correct(next.length);
      if (next.length === exercise.pairs.length) {
        const pairsSummary = exercise.pairs
          .map((p) => `${p.left} → ${p.right}`)
          .join(" · ");
        const passed = wrongPairs.current.length <= 1;
        onInstantResult?.(passed, passed ? pairsSummary : wrongPairs.current.join(" · "));
      }
    } else {
      sfx.wrong();
      if (wrongPairs.current.length < 16) {
        wrongPairs.current.push(`${exercise.pairs[l].left} → ${exercise.pairs[r].right}`);
      }
      setErrorPair([l, r]);
      if (errorTimerRef.current !== null) {
        window.clearTimeout(errorTimerRef.current);
      }
      errorTimerRef.current = window.setTimeout(() => {
        setErrorPair(null);
        setSelLeft(null);
        setSelRight(null);
        errorTimerRef.current = null;
      }, 450);
    }
  };

  return (
    <div className="grid grid-cols-2 gap-3.5">
      <div className="flex flex-col gap-2.5">
        {leftItems.map((item) => {
          const isMatched = matched.includes(item.idx);
          const isSelected = selLeft === item.idx;
          const isErr = errorPair?.[0] === item.idx;
          return (
            <motion.button
              key={`L_${item.idx}_${item.text}`}
              type="button"
              disabled={locked || isMatched || errorPair !== null}
              onClick={() => {
                sfx.tap();
                if (isSelected) {
                  setSelLeft(null);
                  return;
                }
                if (selRight === null || selRight === item.idx) {
                  const clean = item.text.replace(/\s*\(.*?\)/g, "").trim();
                  if (clean) {
                    speakText(clean, ttsLang);
                  }
                }
                setSelLeft(item.idx);
                checkPair(item.idx, selRight);
              }}
              whileTap={!locked && !isMatched ? { scale: 0.97 } : undefined}
              animate={
                isErr
                  ? { x: [0, -8, 8, -5, 5, 0] }
                  : isMatched
                  ? { scale: [1, 1.05, 1] }
                  : { x: 0, scale: 1 }
              }
              transition={isErr ? { duration: 0.36 } : SPRING_BOUNCY}
              style={
                isErr
                  ? ({ "--tile-lip": "var(--coral)" } as React.CSSProperties)
                  : isSelected
                  ? ({ "--tile-lip": "var(--teal)" } as React.CSSProperties)
                  : undefined
              }
              className={`tile-tactile p-3.5 font-bold text-sm sm:text-base flex items-center justify-between gap-2 text-left ${
                isMatched
                  ? "bg-[var(--success-soft)] border-[var(--success)]/50 text-[var(--success-ink)] opacity-60"
                  : isErr
                  ? "border-[var(--coral)] bg-[var(--coral-soft)] text-[var(--coral-ink)]"
                  : isSelected
                  ? "border-[var(--teal)] bg-[var(--teal-soft)] text-[var(--ink)]"
                  : ""
              }`}
            >
              <span>{item.text}</span>
              {isMatched && (
                <span className="w-5 h-5 rounded-full bg-[var(--success)] text-white flex items-center justify-center shrink-0">
                  <CheckIcon size={12} filled />
                </span>
              )}
            </motion.button>
          );
        })}
      </div>

      <div className="flex flex-col gap-2.5">
        {rightItems.map((item) => {
          const isMatched = matched.includes(item.idx);
          const isSelected = selRight === item.idx;
          const isErr = errorPair?.[1] === item.idx;
          return (
            <motion.button
              key={`R_${item.idx}_${item.text}`}
              type="button"
              disabled={locked || isMatched || errorPair !== null}
              onClick={() => {
                sfx.tap();
                if (isSelected) {
                  setSelRight(null);
                  return;
                }
                setSelRight(item.idx);
                checkPair(selLeft, item.idx);
              }}
              whileTap={!locked && !isMatched ? { scale: 0.97 } : undefined}
              animate={
                isErr
                  ? { x: [0, -8, 8, -5, 5, 0] }
                  : isMatched
                  ? { scale: [1, 1.05, 1] }
                  : { x: 0, scale: 1 }
              }
              transition={isErr ? { duration: 0.36 } : SPRING_BOUNCY}
              style={
                isErr
                  ? ({ "--tile-lip": "var(--coral)" } as React.CSSProperties)
                  : isSelected
                  ? ({ "--tile-lip": "var(--teal)" } as React.CSSProperties)
                  : undefined
              }
              className={`tile-tactile p-3.5 font-bold text-sm sm:text-base flex items-center justify-between gap-2 text-left ${
                isMatched
                  ? "bg-[var(--success-soft)] border-[var(--success)]/50 text-[var(--success-ink)] opacity-60"
                  : isErr
                  ? "border-[var(--coral)] bg-[var(--coral-soft)] text-[var(--coral-ink)]"
                  : isSelected
                  ? "border-[var(--teal)] bg-[var(--teal-soft)] text-[var(--ink)]"
                  : ""
              }`}
            >
              <span>{item.text}</span>
              {isMatched && (
                <span className="w-5 h-5 rounded-full bg-[var(--success)] text-white flex items-center justify-center shrink-0">
                  <CheckIcon size={12} filled />
                </span>
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};

export const SpeakRepeatView: React.FC<ExerciseProps> = ({
  exercise,
  ttsLang,
  asrLang,
  isPt,
  locked,
  glossary,
  onInstantResult,
  onSkip,
  skipOnlyIfUnavailable = false,
}) => {
  const activeCourse = useAppStore((s) => s.boot?.active_course);
  const hasAsr = useAppStore((s) => s.boot?.models.some((model) => model.kind === "asr" && model.installed));
  const resolvedGlossary = useMemo(
    () => glossary ?? buildCourseGlossary(activeCourse),
    [glossary, activeCourse]
  );
  const t = getTranslations(isPt ? "pt-BR" : "en");
  const recorderRef = useRef<MicRecorder | null>(null);
  const recStartRef = useRef<number>(0);
  const evaluatingRef = useRef(false);
  const mountedRef = useRef(true);
  const evalSeqRef = useRef(0);
  const [recording, setRecording] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [elapsedSecs, setElapsedSecs] = useState(0);
  const [levels, setLevels] = useState<number[]>(Array(16).fill(0.12));
  const [evalRes, setEvalRes] = useState<PronunciationEvalResponse | null>(null);
  const [speechError, setSpeechError] = useState<{ message: string; unavailable: boolean } | null>(null);
  const modelMissing = isTauri() && hasAsr === false;
  const modelMessage = isPt
    ? "Baixe um modelo Whisper na aba Voz ou pule este exercício de fala."
    : "Download a Whisper model in Voice or skip this speaking exercise.";
  const unavailable = modelMissing || Boolean(speechError?.unavailable);
  const speechMessage = modelMissing ? modelMessage : speechError?.message;

  const expectedPhrase = exercise.source_text || exercise.audio_text || "";
  const hintLang = ttsLang || resolvedGlossary.lang;
  // speak_repeat accepted_answers holds the ASR target transcript of expectedPhrase itself,
  // so omit blockedAnswers here to allow tapping words for meaning & word pronunciation.
  const showPhraseHints = useMemo(
    () =>
      Boolean(expectedPhrase) &&
      hasClickableHintTokens(expectedPhrase, hintLang, resolvedGlossary),
    [expectedPhrase, hintLang, resolvedGlossary]
  );

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      evalSeqRef.current += 1;
      if (recorderRef.current) {
        recorderRef.current.stop(true).catch(() => {});
        recorderRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    evalSeqRef.current += 1;
    if (recorderRef.current) {
      recorderRef.current.stop(true).catch(() => {});
      recorderRef.current = null;
    }
    setRecording(false);
    evaluatingRef.current = false;
    setEvaluating(false);
    setAttempts(0);
    setElapsedSecs(0);
    setEvalRes(null);
    setSpeechError(null);
  }, [exercise.id]);

  useEffect(() => {
    if (!recording) return;
    recStartRef.current = Date.now();
    setElapsedSecs(0);
    const id = window.setInterval(() => {
      setElapsedSecs(
        Math.max(0, Math.floor((Date.now() - recStartRef.current) / 1000))
      );
    }, 250);
    return () => window.clearInterval(id);
  }, [recording]);

  const handleSkip = () => {
    if (evaluating || locked || !onSkip || (skipOnlyIfUnavailable && !unavailable)) return;
    evalSeqRef.current += 1;
    if (recorderRef.current) {
      recorderRef.current.stop(true).catch(() => {});
      recorderRef.current = null;
    }
    setRecording(false);
    stopSpeaking();
    onSkip(unavailable);
  };

  const applyEvaluationResult = (res: PronunciationEvalResponse) => {
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);
    setEvalRes(res);
    if (res.feedback.passed) {
      onInstantResult?.(true, res.transcription.text);
    } else if (nextAttempts >= 2) {
      onInstantResult?.(false, res.transcription.text);
    } else {
      sfx.wrong();
    }
  };

  const startRec = async () => {
    if (locked || evaluatingRef.current || recorderRef.current || modelMissing) return;
    stopSpeaking();
    evalSeqRef.current += 1;
    setSpeechError(null);
    setEvalRes(null);
    setElapsedSecs(0);
    const rec = new MicRecorder();
    recorderRef.current = rec;
    try {
      sfx.micStart();
      setRecording(true);
      await rec.start((levels) => {
        if (mountedRef.current && recorderRef.current === rec) setLevels(levels);
      });
    } catch (error) {
      if (recorderRef.current !== rec) return;
      recorderRef.current = null;
      if (mountedRef.current) {
        setRecording(false);
        setSpeechError({ message: String(error), unavailable: true });
      }
    }
  };

  const stopRec = async () => {
    const rec = recorderRef.current;
    if (!rec) return;
    if (evaluatingRef.current) return;
    evaluatingRef.current = true;
    const seq = ++evalSeqRef.current;
    sfx.micStop();
    setRecording(false);
    setEvaluating(true);
    try {
      const { samples, sampleRate } = await rec.stop();
      if (!mountedRef.current || evalSeqRef.current !== seq) return;
      if (!isTauri()) {
        const previewWords = expectedPhrase
          .split(/\s+/)
          .filter(Boolean)
          .map((w) => ({
            expected: w,
            spoken: w,
            status: "exact" as const,
            similarity: 1,
          }));
        const previewRes: PronunciationEvalResponse = {
          feedback: {
            accuracy: 100,
            passed: true,
            transcribed: expectedPhrase,
            expected: expectedPhrase,
            wpm: 120,
            fluency_label: "natural",
            feedback_key: "excellent",
            words: previewWords,
          },
          transcription: {
            text: expectedPhrase,
            detected_lang: asrLang,
            inference_ms: 0,
            audio_duration_sec: Math.max(1, elapsedSecs),
            model_id: "browser-preview",
          },
        };
        applyEvaluationResult(previewRes);
        return;
      }
      const res = await api.evaluatePronunciation({
        pcmSamples: samples,
        sampleRate,
        expectedText: expectedPhrase,
        acceptedAnswers: exercise.accepted_answers,
        lang: asrLang,
      });
      if (!mountedRef.current || evalSeqRef.current !== seq) return;
      applyEvaluationResult(res);
    } catch (err) {
      if (!mountedRef.current || evalSeqRef.current !== seq) return;
      const msg = String(err);
      const modelUnavailable = msg.includes("MODEL_NOT_INSTALLED");
      setSpeechError({ message: modelUnavailable ? modelMessage : msg, unavailable: modelUnavailable });
    } finally {
      if (recorderRef.current === rec) recorderRef.current = null;
      if (mountedRef.current && evalSeqRef.current === seq) {
        evaluatingRef.current = false;
        setEvaluating(false);
      }
    }
  };

  return (
    <div className="flex flex-col gap-5 items-center">
      <div className="w-full card-surface p-5 flex items-center gap-4">
        <AudioBar
          text={exercise.audio_text || expectedPhrase}
          lang={ttsLang}
          voiceId={exercise.speaker_voice_id ?? undefined}
          isPt={isPt}
        />
        <div className="flex flex-col gap-1 min-w-0 flex-1">
          {expectedPhrase && (
            <p className="font-display font-bold text-xl text-[var(--ink)] leading-snug">
              <InteractiveText
                text={expectedPhrase}
                lang={hintLang}
                glossary={resolvedGlossary}
                isPt={isPt}
                voiceId={exercise.speaker_voice_id}
              />
            </p>
          )}
          {exercise.phonetic && (
            <p className="text-xs font-medium text-[var(--ink-muted)]">
              {exercise.phonetic}
            </p>
          )}
          {showPhraseHints && <WordHintCue isPt={isPt} className="mt-0.5" />}
        </div>
      </div>

      {/* Live Waveform Bars & Elapsed Timer */}
      <div className="w-full card-subtle p-6 flex flex-col items-center gap-4">
        <div className="flex items-center justify-between w-full max-w-xs">
          <span className="inline-flex items-center gap-2 text-xs font-bold text-[var(--ink-muted)]">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                recording
                  ? "bg-[var(--coral)]"
                  : evaluating
                  ? "bg-[var(--mango)]"
                  : "bg-[var(--border-strong)]"
              }`}
            />
            {recording
              ? isPt
                ? "Gravando"
                : "Recording"
              : evaluating
              ? isPt
                ? "Analisando"
                : "Analyzing"
              : isPt
              ? "Pronto"
              : "Ready"}
          </span>
          <span
            className={`px-2.5 py-0.5 rounded-full text-xs font-bold tabular-nums border ${
              recording
                ? "bg-[var(--coral-soft)] border-[var(--coral)]/40 text-[var(--coral-ink)]"
                : "bg-[var(--surface)] border-[var(--border)] text-[var(--ink-muted)]"
            }`}
          >
            {formatElapsed(elapsedSecs)}
          </span>
        </div>

        <div className="flex items-center justify-center gap-1.5 h-14">
          {levels.map((lv, i) => {
            const clamped = Math.max(0.12, Math.min(1, lv));
            return (
              <motion.div
                key={i}
                className={`w-2 rounded-full transition-colors ${
                  recording
                    ? "bg-[var(--teal)]"
                    : evaluating
                    ? "bg-[var(--mango)]"
                    : "bg-[var(--border-strong)]"
                }`}
                animate={{
                  height: recording
                    ? Math.max(8, Math.round(clamped * 54))
                    : evaluating
                    ? [10, 22, 10]
                    : 8,
                }}
                transition={
                  recording
                    ? { duration: 0.08, ease: "easeOut" }
                    : evaluating
                    ? {
                        duration: 0.9,
                        repeat: Infinity,
                        delay: i * 0.04,
                        ease: "easeInOut",
                      }
                    : SPRING_SMOOTH
                }
              />
            );
          })}
        </div>

        <div className="relative">
          {recording && (
            <span className="absolute inset-0 rounded-full bg-[var(--coral)] animate-pulse-ring pointer-events-none" />
          )}
          <button
            type="button"
            disabled={locked || evaluating || modelMissing}
            onClick={recording ? stopRec : startRec}
            aria-label={
              recording ? t.lesson.stopRecording : t.lesson.tapToSpeak
            }
            className={`btn-tactile relative z-10 w-20 h-20 rounded-full flex items-center justify-center ${
              recording ? "btn-danger" : "btn-primary"
            }`}
          >
            {recording ? (
              <SquareIcon size={24} filled />
            ) : (
              <MicIcon size={32} filled />
            )}
          </button>
        </div>

        <span className="text-sm font-semibold text-[var(--ink-muted)] text-center">
          {evaluating
            ? t.lesson.evaluating
            : recording
            ? t.lesson.recording
            : t.lesson.tapToSpeak}
        </span>
      </div>

      <AnimatePresence>
        {evalRes && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6 }}
            transition={SPRING_SMOOTH}
            className="w-full card-surface p-4 sm:p-5 flex flex-col sm:flex-row items-center sm:items-start gap-4"
          >
            <div className="icon-plinth p-2.5 rounded-2xl shrink-0">
              <RadialScoreGauge
                value={evalRes.feedback.accuracy}
                size={96}
                strokeWidth={8}
                sublabel={isPt ? "Fala" : "Score"}
                tone={
                  evalRes.feedback.passed
                    ? "teal"
                    : evalRes.feedback.accuracy >= 55
                    ? "mango"
                    : "coral"
                }
              />
            </div>

            <div className="flex-1 w-full flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-[var(--ink-muted)]">
                  {t.lesson.pronunciationScore}
                </span>
                <FlatBadge tone={evalRes.feedback.passed ? "success" : "gold"}>
                  {evalRes.feedback.wpm} WPM ·{" "}
                  {formatFluencyLabel(evalRes.feedback.fluency_label, isPt)}
                </FlatBadge>
              </div>

              <p className="text-sm font-medium text-[var(--ink-muted)]">
                {t.lesson.youSaid}:{" "}
                <span className="text-[var(--ink)] font-bold">
                  "{evalRes.transcription.text || "—"}"
                </span>
              </p>

              <div className="flex flex-wrap gap-2">
                {evalRes.feedback.words.map((w, idx) => (
                  <span
                    key={idx}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold border ${
                      w.status === "exact"
                        ? "bg-[var(--success-soft)] border-[var(--success)]/35 text-[var(--success-ink)]"
                        : w.status === "close"
                        ? "bg-[var(--mango-soft)] border-[var(--mango)]/35 text-[var(--mango-ink)]"
                        : w.status === "missed"
                        ? "bg-[var(--coral-soft)] border-dashed border-[var(--coral)]/45 text-[var(--coral-ink)] line-through"
                        : "bg-[var(--coral-soft)] border-[var(--coral)]/35 text-[var(--coral-ink)]"
                    }`}
                  >
                    {w.status === "exact" && (
                      <CheckIcon size={12} filled className="shrink-0" />
                    )}
                    <span>{w.expected || `+${w.spoken}`}</span>
                    {w.status === "close" &&
                      w.spoken &&
                      w.spoken.toLowerCase() !== w.expected.toLowerCase() && (
                        <span className="opacity-75 font-medium">
                          ({w.spoken})
                        </span>
                      )}
                  </span>
                ))}
              </div>

              {!evalRes.feedback.passed && !locked && (
                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    data-lesson-aux="true"
                    disabled={evaluating}
                    onClick={startRec}
                    className="btn-tactile btn-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold"
                  >
                    <RotateCcwIcon size={14} />
                    <span>{t.lesson.retryMic}</span>
                  </button>
                  <button
                    type="button"
                    data-lesson-aux="true"
                    disabled={evaluating}
                    onClick={() => {
                      sfx.tap();
                      onInstantResult?.(false, evalRes.transcription.text);
                    }}
                    className="btn-secondary inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold text-[var(--ink-muted)] hover:text-[var(--ink)]"
                  >
                    <span>
                      {isPt ? "Continuar assim mesmo" : "Continue anyway"}
                    </span>
                    <ChevronRightIcon size={14} />
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {speechMessage && (
        <div className="w-full p-3.5 rounded-xl bg-[var(--mango-soft)] border border-[var(--mango)]/35 text-xs font-semibold text-[var(--mango-ink)] flex items-center justify-between gap-3">
          <span>{speechMessage}</span>
          {onSkip && !locked && !evaluating && (!skipOnlyIfUnavailable || unavailable) && (
            <button
              type="button"
              data-lesson-aux="true"
              disabled={evaluating}
              onClick={handleSkip}
              className="btn-tactile btn-gold shrink-0 px-3 py-1.5 rounded-lg font-bold text-xs"
            >
              {t.lesson.skip}
            </button>
          )}
        </div>
      )}

      {!evalRes && !evaluating && !speechMessage && !skipOnlyIfUnavailable && onSkip && (
        <button
          type="button"
          data-lesson-aux="true"
          disabled={evaluating}
          onClick={handleSkip}
          className="text-xs font-bold text-[var(--ink-muted)] hover:text-[var(--ink)] underline cursor-pointer"
        >
          {t.lesson.cantSpeak}
        </button>
      )}
    </div>
  );
};
