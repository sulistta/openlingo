import { MiniGame } from "./MiniGame";
import { games, lessonGame } from "../lib/games";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { speakText, stopSpeaking } from "../lib/audio";
import { getTranslations } from "../lib/i18n";
import {
  EXERCISE_SLIDE,
  SPRING_BOUNCY,
  STAGGER_CONTAINER,
  STAGGER_ITEM,
} from "../lib/motion";
import { sfx } from "../lib/sfx";
import { getUnitJumpUnlockIds } from "../lib/adaptiveMix";
import { api, isTauri } from "../lib/tauri";
import type { CompleteLessonResult, Exercise, Lesson } from "../lib/types";
import { buildCourseGlossary } from "../lib/wordGlossary";
import { randomShuffle } from "../lib/utils";
import { useAppStore } from "../store/useAppStore";
import {
  doesAudioSpoilAnswer,
  FillBlankOrDialogueView,
  isPortugueseTargetExercise,
  MatchPairsView,
  MultipleChoiceView,
  SpeakRepeatView,
  TypeAnswerView,
  WordBankView,
} from "./ExerciseViews";
import {
  AnimatedCounter,
  ConfettiBurst,
  ModalShell,
} from "./MotionPrimitives";
import { PicoMascot } from "./PicoMascot";
import { FlatBadge, ProgressBar } from "./ui/Primitives";
import {
  AlertCircleIcon,
  BrainIcon,
  CheckCircleIcon,
  ClockIcon,
  CrownIcon,
  FlameIcon,
  GemIcon,
  HeartIcon,
  InfinityIcon,
  RotateCcwIcon,
  VolumeOffIcon,
  XCircleIcon,
  XIcon,
  ZapIcon,
} from "./icons";

interface LessonRunnerProps {
  lesson: Lesson;
  isLegendary: boolean;
  onClose: () => void;
}

interface FeedbackState {
  status: "correct" | "almost" | "wrong";
  title: string;
  detail: string;
  expectedAnswer?: string;
  userAnswer?: string;
}

function formatLessonDuration(secs: number): string {
  if (secs < 60) return `${secs}s`;
  const mins = Math.floor(secs / 60);
  const rem = secs % 60;
  return `${mins}:${String(rem).padStart(2, "0")}`;
}

/**
 * Course JSON lists the correct choice first; shuffle the options of choice
 * exercises once per appearance so the answer position is unpredictable.
 * Answers are checked by text, so reordering is safe.
 */
function withShuffledChoices(ex: Exercise): Exercise {
  return {
    ...ex,
    options: ex.options?.length > 1 ? randomShuffle(ex.options) : ex.options,
    word_bank: ex.word_bank?.length > 1 ? randomShuffle(ex.word_bank, ex.word_bank.length > 2) : ex.word_bank,
  };
}

export const LessonRunner: React.FC<LessonRunnerProps> = ({
  lesson,
  isLegendary,
  onClose,
}) => {
  const { boot, refresh, setTab, showToast } = useAppStore();
  const [queue, setQueue] = useState<Exercise[]>(() =>
    lesson.exercises.map(withShuffledChoices)
  );
  const [index, setIndex] = useState(0);
  const [slideDirection, setSlideDirection] = useState(1);
  const [answer, setAnswer] = useState("");
  const [ready, setReady] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [combo, setCombo] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [attemptCount, setAttemptCount] = useState(0);
  const [skippedCount, setSkippedCount] = useState(0);
  const unavailableCount = useRef(0);
  const advanceLock = useRef<number | null>(null);
  const [speechDone, setSpeechDone] = useState(0);
  const [mistakes, setMistakes] = useState<
    {
      exercise_id: string;
      prompt: string;
      expected_answer: string;
      user_answer: string;
      exercise_json: string;
    }[]
  >([]);
  const [quitOpen, setQuitOpen] = useState(false);
  const isTutor = /^ai_\d+$/.test(lesson.id);
  const placement = isTutor && lesson.kind === "placement";
  const [outOfHearts, setOutOfHearts] = useState(() =>
    Boolean(!placement && boot?.profile && !boot.profile.zen_mode && boot.profile.hearts <= 0)
  );
  const [refillingHearts, setRefillingHearts] = useState(false);
  const [completeData, setCompleteData] =
    useState<CompleteLessonResult | null>(null);
  const [elapsedSecs, setElapsedSecs] = useState(0);
  const [heartShaking, setHeartShaking] = useState(false);
  const [heartDeltaKey, setHeartDeltaKey] = useState<number | null>(null);

  const startTimeRef = useRef(Date.now());
  const submittingRef = useRef(false);
  const feedbackRef = useRef<FeedbackState | null>(null);
  feedbackRef.current = feedback;
  const heartSeqRef = useRef(0);
  const heartShakeTimerRef = useRef<number | null>(null);
  const heartDeltaTimerRef = useRef<number | null>(null);

  const profile = boot?.profile;
  const course = boot?.active_course;
  const glossary = useMemo(() => buildCourseGlossary(course), [course]);
  const t = getTranslations(profile?.ui_lang || "pt-BR");
  const isPt = profile?.ui_lang !== "en";
  const task = queue[index];
  const game = task?.kind === "match_pairs" ? lessonGame(task.id, task.pairs, task.game) : null;
  const current = game ? { ...task, prompt_pt: games[game.kind].pt, prompt_en: games[game.kind].en,
    explanation_pt: "", explanation_en: "" } : task;
  const isRetry = Boolean(current && current.id.includes("_retry_"));
  const isComplete = Boolean(completeData);
  const isUnitJump = lesson.id.startsWith("unit_jump_");

  useEffect(() => {
    return () => {
      if (heartShakeTimerRef.current !== null) {
        window.clearTimeout(heartShakeTimerRef.current);
      }
      if (heartDeltaTimerRef.current !== null) {
        window.clearTimeout(heartDeltaTimerRef.current);
      }
    };
  }, []);

  // Prewarm audio on lesson launch
  useEffect(() => {
    if (!course || !isTauri()) return;
    const phrases = lesson.exercises
      .map((e) => e.audio_text)
      .filter((x): x is string => Boolean(x));
    if (phrases.length > 0) {
      api.prewarmLessonAudio(phrases, course.tts_lang).catch(() => {});
    }
    return () => stopSpeaking();
  }, [lesson.id, course?.tts_lang]);

  // Always stop speech on exercise change, lesson completion, or unmount
  useEffect(() => {
    if (isComplete) {
      stopSpeaking();
    }
    return () => stopSpeaking();
  }, [current?.id, isComplete]);

  // Auto-play audio for listen/speak/non-spoiling prompt exercises outside AnimatePresence
  useEffect(() => {
    if (
      !current ||
      !course ||
      !profile?.auto_play_audio ||
      isComplete ||
      outOfHearts ||
      feedbackRef.current
    ) {
      return;
    }
    const ttsLang = course.tts_lang;
    let textToSpeak: string | null = null;
    if (current.kind === "listen_select" || current.kind === "listen_type") {
      textToSpeak = current.audio_text || null;
    } else if (current.kind === "speak_repeat") {
      textToSpeak = current.audio_text || current.source_text || null;
    } else if (current.kind === "word_bank_translate") {
      if (isPortugueseTargetExercise(current) && current.audio_text) {
        textToSpeak = current.audio_text;
      }
    } else if (
      current.kind === "multiple_choice" ||
      current.kind === "fill_blank" ||
      current.kind === "dialogue_complete"
    ) {
      if (current.audio_text && !doesAudioSpoilAnswer(current)) {
        textToSpeak = current.audio_text;
      }
    }

    if (textToSpeak) {
      speakText(textToSpeak, ttsLang, {
        voiceId: current.speaker_voice_id ?? undefined,
      });
    }
    return () => stopSpeaking();
  }, [
    current?.id,
    course?.tts_lang,
    profile?.auto_play_audio,
    isComplete,
    outOfHearts,
  ]);

  const triggerHeartLoss = () => {
    heartSeqRef.current += 1;
    const key = heartSeqRef.current;
    setHeartShaking(true);
    setHeartDeltaKey(key);

    if (heartShakeTimerRef.current !== null) {
      window.clearTimeout(heartShakeTimerRef.current);
    }
    heartShakeTimerRef.current = window.setTimeout(() => {
      setHeartShaking(false);
      heartShakeTimerRef.current = null;
    }, 460);

    if (heartDeltaTimerRef.current !== null) {
      window.clearTimeout(heartDeltaTimerRef.current);
    }
    heartDeltaTimerRef.current = window.setTimeout(() => {
      setHeartDeltaKey((prev) => (prev === key ? null : prev));
      heartDeltaTimerRef.current = null;
    }, 950);
  };

  const handleCheck = async () => {
    if (
      !current ||
      feedback ||
      !ready ||
      submittingRef.current ||
      !profile ||
      outOfHearts
    ) {
      return;
    }
    submittingRef.current = true;
    try {
      let isCorrect = false;
      let isAlmost = false;
      const explanation =
        (isPt ? current.explanation_pt : current.explanation_en) || "";
      let detail = explanation;
      let expected = current.accepted_answers[0] || "";
      const baseExerciseId = current.id.replace(/_retry_\d+$/, "");

      if (
        current.kind === "multiple_choice" ||
        current.kind === "listen_select" ||
        current.kind === "fill_blank" ||
        current.kind === "dialogue_complete"
      ) {
        isCorrect = current.accepted_answers.some(
          (a) => a.trim().toLowerCase() === answer.trim().toLowerCase()
        );
      } else {
        const graded = await api.gradeTextAnswer(
          answer,
          current.accepted_answers
        );
        isCorrect = graded.correct;
        isAlmost =
          graded.status === "accent_note" || graded.status === "typo_note";
        if (isAlmost) {
          detail = (isPt ? graded.message_pt : graded.message_en) || explanation;
          expected = graded.matched_answer || expected;
        }
      }

      setAttemptCount((a) => a + 1);

      if (isCorrect) {
        const nextCombo = combo + 1;
        setCombo(nextCombo);
        setCorrectCount((c) => c + 1);
        sfx.correct(nextCombo);
        setFeedback({
          status: isAlmost ? "almost" : "correct",
          title: isAlmost ? t.lesson.almostTitle : t.lesson.correctTitle,
          detail,
          expectedAnswer: isAlmost ? expected : undefined,
        });
      } else {
        setCombo(0);
        sfx.wrong();
        const canonicalExercise =
          baseExerciseId === current.id
            ? current
            : { ...current, id: baseExerciseId };
        setMistakes((prev) => [
          ...prev,
          {
            exercise_id: baseExerciseId,
            prompt: isPt ? current.prompt_pt : current.prompt_en,
            expected_answer: expected,
            user_answer: answer,
            exercise_json: JSON.stringify(canonicalExercise),
          },
        ]);
        if (!placement && !current.id.includes("_retry_")) {
          setQueue((q) => [
            ...q,
            withShuffledChoices({
              ...current,
              id: `${current.id}_retry_${q.length}`,
            }),
          ]);
        }

        setFeedback({
          status: "wrong",
          title: t.lesson.wrongTitle,
          detail: explanation,
          expectedAnswer: expected,
          userAnswer: answer.trim(),
        });
        if (!placement && !profile.zen_mode) {
          triggerHeartLoss();
          try {
            const updatedProfile = await api.consumeHeart();
            await refresh();
            if (updatedProfile.hearts <= 0) {
              setOutOfHearts(true);
            }
          } catch (e) {
            showToast(String(e));
          }
        }
      }
    } catch (e) {
      showToast(
        isPt
          ? `Não foi possível verificar sua resposta: ${String(e)}`
          : `Could not check your answer: ${String(e)}`
      );
    } finally {
      submittingRef.current = false;
    }
  };

  const handleInstantResult = async (correct: boolean, summary: string) => {
    if (
      !current ||
      feedback ||
      submittingRef.current ||
      !profile ||
      outOfHearts
    ) {
      return;
    }
    submittingRef.current = true;
    try {
      setAttemptCount((a) => a + 1);
      if (current.kind === "speak_repeat") {
        setSpeechDone((s) => s + 1);
      }

      const baseExerciseId = current.id.replace(/_retry_\d+$/, "");
      const expected =
        current.kind === "match_pairs"
          ? current.pairs?.map((p) => `${p.left} → ${p.right}`).join(" · ") || ""
          : current.accepted_answers[0] || current.source_text || "";
      const explanation =
        (isPt ? current.explanation_pt : current.explanation_en) || "";

      if (correct) {
        const nextCombo = combo + 1;
        setCombo(nextCombo);
        setCorrectCount((c) => c + 1);
        sfx.correct(nextCombo);
        setFeedback({
          status: "correct",
          title: t.lesson.correctTitle,
          detail: explanation,
        });
      } else {
        setCombo(0);
        sfx.wrong();
        const canonicalExercise =
          baseExerciseId === current.id
            ? current
            : { ...current, id: baseExerciseId };
        if (current.kind === "match_pairs" && !current.id.includes("_retry_")) {
          setQueue((queue) => [...queue, { ...current, id: `${current.id}_retry_${queue.length}` }]);
        }
        setMistakes((prev) => [
          ...prev,
          {
            exercise_id: baseExerciseId,
            prompt: isPt ? current.prompt_pt : current.prompt_en,
            expected_answer: expected,
            user_answer: summary,
            exercise_json: JSON.stringify(canonicalExercise),
          },
        ]);
        setFeedback({
          status: "wrong",
          title: t.lesson.wrongTitle,
          detail: explanation,
          expectedAnswer: expected,
          userAnswer: summary.trim() || undefined,
        });
        if (!profile.zen_mode) {
          triggerHeartLoss();
          try {
            const updatedProfile = await api.consumeHeart();
            await refresh();
            if (updatedProfile.hearts <= 0) {
              setOutOfHearts(true);
            }
          } catch (e) {
            showToast(String(e));
          }
        }
      }
    } finally {
      submittingRef.current = false;
    }
  };

  const finishLesson = async (finalSkippedCount: number) => {
    if (submittingRef.current || !course) return;
    if (attemptCount === 0) {
      stopSpeaking();
      showToast(isPt ? "Nenhum exercício respondido. O progresso foi mantido." : "No exercises answered. Your progress was kept.");
      onClose();
      return;
    }
    submittingRef.current = true;
    try {
      const dur = Math.max(
        10,
        Math.round((Date.now() - startTimeRef.current) / 1000)
      );
      const acc = Math.round(
        (correctCount / Math.max(1, attemptCount + finalSkippedCount - unavailableCount.current)) * 100
      );
      let result: CompleteLessonResult;
      if (isUnitJump) {
        const parsedUnit = Number(lesson.id.split("_").pop() || "2");
        const targetUnitNumber =
          Number.isFinite(parsedUnit) && parsedUnit > 0 ? parsedUnit : 2;
        const { lessonIds, vocab } = getUnitJumpUnlockIds(
          course,
          targetUnitNumber
        );
        result = await api.unlockUnitJump({
          course_id: course.id,
          lesson_ids_to_unlock: lessonIds,
          base_xp: lesson.xp_reward,
          accuracy: acc,
          duration_secs: dur,
          vocab: vocab.map((v) => ({
            card_id: `${course.id}:${v.word.toLowerCase()}`,
            word: v.word,
            translation: v.translation,
            phonetic: v.phonetic,
            example_sentence: v.example_sentence,
            example_translation: v.example_translation,
          })),
          mistakes,
        });
      } else {
        const vocab = lesson.vocab_items.map((v) => ({
          card_id: `${course.id}:${v.word.toLowerCase()}`,
          word: v.word,
          translation: v.translation,
          phonetic: v.phonetic,
          example_sentence: v.example_sentence,
          example_translation: v.example_translation,
        }));
        result = await api.completeLesson({
          course_id: course.id,
          lesson_id: lesson.id,
          base_xp: lesson.xp_reward,
          accuracy: acc,
          duration_secs: dur,
          is_legendary: isLegendary,
          written_alternatives: queue.flatMap((item, i) =>
            item.kind === "multiple_choice" && ["listen_type", "listen_select", "speak_repeat"].includes(lesson.exercises[i]?.kind) ? [i] : []),
          speech_exercises_done: speechDone,
          vocab,
          mistakes,
        });
      }
      stopSpeaking();
      setElapsedSecs(dur);
      setSkippedCount(finalSkippedCount);
      setFeedback(null);
      setAnswer("");
      setReady(false);
      if ((isLegendary || isUnitJump) && acc < 80) sfx.wrong();
      else sfx.complete();
      setCompleteData(result);
      await refresh();
      return true;
    } catch (e) {
      showToast(
        isPt
          ? `Erro ao salvar lição: ${String(e)}`
          : `Failed to save lesson: ${String(e)}`
      );
    } finally {
      submittingRef.current = false;
    }
  };

  const advance = async () => {
    if (submittingRef.current || advanceLock.current === index || !course) return;
    sfx.tap();
    if (index + 1 >= queue.length) {
      await finishLesson(skippedCount);
    } else {
      advanceLock.current = index;
      stopSpeaking();
      setFeedback(null);
      setAnswer("");
      setReady(false);
      setSlideDirection(1);
      setIndex((i) => i + 1);
    }
  };

  const skipCurrent = (speechUnavailable = false) => {
    if ((isLegendary && !speechUnavailable) || submittingRef.current || outOfHearts || advanceLock.current === index) return;
    if (isTutor && current) {
      // Keep the generated question answerable without recording or playback.
      stopSpeaking();
      setAnswer("");
      setReady(false);
      setQueue(items => items.map((item, i) => i !== index ? item : {
        ...item, kind: "multiple_choice", audio_text: null, source_text: null,
        prompt_pt: item.hint_pt!, prompt_en: item.hint_en!,
      }));
      return;
    }
    if (speechUnavailable) unavailableCount.current += 1;
    stopSpeaking();
    sfx.tap();
    if (index + 1 >= queue.length) {
      void finishLesson(skippedCount + 1).then((saved) => {
        if (!saved && speechUnavailable) unavailableCount.current -= 1;
      });
    } else {
      advanceLock.current = index;
      setSkippedCount((s) => s + 1);
      setFeedback(null);
      setAnswer("");
      setReady(false);
      setSlideDirection(1);
      setIndex((i) => i + 1);
    }
  };

  // Global keyboard shortcuts: 1-4 options, R replay audio, Enter Check/Continue
  const keyHandlerRef = useRef<(e: KeyboardEvent) => void>(() => {});
  keyHandlerRef.current = (e: KeyboardEvent) => {
    if (e.isComposing || e.keyCode === 229) return;
    if (e.metaKey || e.ctrlKey || e.altKey || e.repeat || e.defaultPrevented) {
      return;
    }
    if (quitOpen || outOfHearts || completeData || !current || !course) return;
    if (e.key === "Escape") {
      e.preventDefault();
      setQuitOpen(true);
      return;
    }

    const target = e.target as HTMLElement | null;
    const tag = target?.tagName?.toLowerCase();
    const isTypingTarget =
      tag === "input" ||
      tag === "textarea" ||
      tag === "select" ||
      Boolean(target?.isContentEditable);

    if (!isTypingTarget && !feedback && e.key >= "1" && e.key <= "4") {
      const isChoiceKind =
        current.kind === "multiple_choice" ||
        current.kind === "listen_select" ||
        current.kind === "fill_blank" ||
        current.kind === "dialogue_complete";
      if (isChoiceKind && current.options.length > 0) {
        const optIdx = Number(e.key) - 1;
        const opt = current.options[optIdx];
        if (opt) {
          e.preventDefault();
          sfx.tap();
          setAnswer(opt.text);
          setReady(true);
          const isMeaningPrompt = /(?:o que significa|what does .* mean)/i.test(
            `${current.prompt_pt || ""} ${current.prompt_en || ""}`
          );
          if (
            current.kind === "fill_blank" ||
            current.kind === "dialogue_complete"
          ) {
            speakText(opt.text, course.tts_lang);
          } else if (
            current.kind === "multiple_choice" &&
            !isPortugueseTargetExercise(current) &&
            !isMeaningPrompt &&
            (course.tts_lang === "pt" || !/[ãõ]/i.test(opt.text))
          ) {
            speakText(opt.text, course.tts_lang);
          }
        }
        return;
      }
    }

    if (!isTypingTarget && (e.key === "r" || e.key === "R")) {
      const canReplayAudio =
        Boolean(current.audio_text) &&
        (Boolean(feedback) || !doesAudioSpoilAnswer(current));
      const replayText = canReplayAudio
        ? current.audio_text
        : current.kind === "speak_repeat"
        ? current.source_text
        : null;
      if (replayText) {
        e.preventDefault();
        speakText(replayText, course.tts_lang, {
          voiceId: current.speaker_voice_id ?? undefined,
        });
      }
      return;
    }

    if (e.key === "Enter" && !e.shiftKey) {
      if (
        !target?.closest("[data-lesson-choice]") &&
        target?.closest("button, a, [role='button'], [data-lesson-aux], [data-enter-ignore]")
      ) {
        return;
      }
      if (feedback) {
        e.preventDefault();
        void advance();
      } else if (
        ready &&
        current.kind !== "match_pairs" &&
        current.kind !== "speak_repeat"
      ) {
        e.preventDefault();
        void handleCheck();
      }
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => keyHandlerRef.current(e);
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  if (!profile || !course) return null;

  if (queue.length === 0) {
    return (
      <div className="fixed inset-0 z-50 bg-[var(--bg)] flex flex-col items-center justify-center p-6">
        <div className="card-surface max-w-sm w-full p-7 flex flex-col items-center text-center gap-4">
          <PicoMascot
            mood="thinking"
            accessory={profile.mascot_accessory}
            size="md"
          />
          <h2 className="font-display text-2xl font-bold">
            {isPt ? "Lição sem exercícios" : "Lesson has no exercises"}
          </h2>
          <p className="text-sm font-medium text-[var(--ink-muted)] leading-relaxed">
            {isPt
              ? "Esta lição ainda não possui desafios disponíveis. Volte à trilha para escolher outra."
              : "This lesson has no exercises yet. Return to the path to pick another lesson."}
          </p>
          <button
            type="button"
            onClick={() => {
              sfx.tap();
              stopSpeaking();
              onClose();
            }}
            className="btn-tactile btn-primary w-full py-3.5 rounded-xl font-display font-bold text-base"
          >
            {t.lesson.backToPath}
          </button>
        </div>
      </div>
    );
  }

  const progressPct = completeData
    ? 100
    : Math.round((index / Math.max(1, queue.length)) * 100);

  // Completion Celebration View
  if (completeData) {
    const acc = Math.round(
      (correctCount / Math.max(1, attemptCount + skippedCount - unavailableCount.current)) * 100
    );
    const jumpPassed = isUnitJump && acc >= 80;
    const jumpFailed = isUnitJump && acc < 80;
    const legendaryFailed = isLegendary && acc < 80;
    const failed = jumpFailed || legendaryFailed;
    return (
      <div className="fixed inset-0 z-50 bg-[var(--bg)] flex flex-col items-center justify-center p-6 overflow-y-auto">
        {!failed && (
          <ConfettiBurst
            triggerKey={`${lesson.id}_${completeData.xp_awarded}`}
          />
        )}

        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={SPRING_BOUNCY}
          className="max-w-md w-full flex flex-col items-center text-center gap-6"
        >
          <PicoMascot
            mood={failed ? "thinking" : "celebrate"}
            accessory={profile.mascot_accessory}
            size="xl"
          />

          <div className="flex flex-col items-center gap-1.5">
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[var(--mango)]">
              {legendaryFailed ? (isPt ? "Desafio lendário não concluído" : "Legendary challenge failed") : t.lesson.completeTitle}
            </h1>
            <p className="text-[var(--ink-muted)] font-semibold inline-flex flex-wrap items-center justify-center gap-2">
              <span>{isPt ? lesson.title_pt : lesson.title_en}</span>
              {isLegendary && !legendaryFailed && (
                <FlatBadge tone="gold">
                  <CrownIcon size={13} filled />
                  <span>{t.learn.legendary}</span>
                </FlatBadge>
              )}
            </p>
          </div>

          {isUnitJump && (
            <div
              className={`w-full rounded-xl border px-4 py-3 flex items-center gap-3 text-left font-bold text-sm ${
                jumpPassed
                  ? "bg-[var(--success-soft)] border-[var(--success)]/35 text-[var(--success-ink)]"
                  : "bg-[var(--mango-soft)] border-[var(--mango)]/35 text-[var(--mango-ink)]"
              }`}
            >
              {jumpPassed ? (
                <CheckCircleIcon
                  size={20}
                  filled
                  className="text-[var(--success)] shrink-0"
                />
              ) : (
                <AlertCircleIcon
                  size={20}
                  filled
                  className="text-[var(--mango)] shrink-0"
                />
              )}
              <span>
                {jumpPassed
                  ? isPt
                    ? "Nivelamento aprovado! Unidades anteriores desbloqueadas."
                    : "Placement passed! Earlier units unlocked."
                  : isPt
                  ? "Quase lá! Alcance 80% para desbloquear o salto."
                  : "Almost there! Score 80%+ to unlock the jump."}
              </span>
            </div>
          )}

          <motion.div
            variants={STAGGER_CONTAINER}
            initial="initial"
            animate="animate"
            className="grid grid-cols-3 gap-3 w-full"
          >
            <motion.div
              variants={STAGGER_ITEM}
              className="card-surface p-3.5 border-[var(--mango)]/50 flex flex-col items-center gap-1.5"
            >
              <div className="icon-plinth w-10 h-10 rounded-xl bg-[var(--mango-soft)] border-[var(--mango)]/35 text-[var(--mango)] flex items-center justify-center">
                <ZapIcon size={20} filled />
              </div>
              <span className="text-xs font-bold text-[var(--mango-ink)]">
                {t.lesson.xpEarned}
              </span>
              <p className="font-display text-2xl font-bold inline-flex items-center gap-0.5 tabular-nums">
                <span>+</span>
                <AnimatedCounter
                  value={completeData.xp_awarded}
                  duration={0.75}
                />
              </p>
              {completeData.double_xp_applied && (
                <FlatBadge tone="gold">2x XP</FlatBadge>
              )}
            </motion.div>

            <motion.div
              variants={STAGGER_ITEM}
              className="card-surface p-3.5 border-[var(--success)]/50 flex flex-col items-center gap-1.5"
            >
              <div className="icon-plinth w-10 h-10 rounded-xl bg-[var(--success-soft)] border-[var(--success)]/35 text-[var(--success)] flex items-center justify-center">
                <CheckCircleIcon size={20} filled />
              </div>
              <span className="text-xs font-bold text-[var(--success-ink)]">
                {t.lesson.accuracy}
              </span>
              <p className="font-display text-2xl font-bold tabular-nums">
                <AnimatedCounter value={acc} suffix="%" duration={0.75} />
              </p>
            </motion.div>

            <motion.div
              variants={STAGGER_ITEM}
              className="card-surface p-3.5 border-[var(--gem)]/50 flex flex-col items-center gap-1.5"
            >
              <div className="icon-plinth w-10 h-10 rounded-xl bg-[var(--gem-soft)] border-[var(--gem)]/35 text-[var(--gem)] flex items-center justify-center">
                <GemIcon size={20} filled />
              </div>
              <span className="text-xs font-bold text-[var(--gem-ink)]">
                {t.hud.gems}
              </span>
              <p className="font-display text-2xl font-bold inline-flex items-center gap-0.5 tabular-nums">
                <span>+</span>
                <AnimatedCounter
                  value={completeData.gems_awarded}
                  duration={0.75}
                />
              </p>
            </motion.div>
          </motion.div>

          <div className="w-full card-subtle p-3.5 flex flex-wrap items-center justify-between gap-2 text-sm font-bold">
            <span className="inline-flex items-center gap-2 text-[var(--cobalt-ink)]">
              <span className="icon-plinth w-7 h-7 rounded-lg bg-[var(--cobalt-soft)] border-[var(--cobalt)]/30 text-[var(--cobalt)] flex items-center justify-center shrink-0">
                <ClockIcon size={14} filled />
              </span>
              <span className="tabular-nums">
                {formatLessonDuration(elapsedSecs)}
              </span>
            </span>
            <span className="inline-flex items-center gap-2 text-[var(--mango-ink)]">
              <span className="icon-plinth w-7 h-7 rounded-lg bg-[var(--mango-soft)] border-[var(--mango)]/30 text-[var(--mango)] flex items-center justify-center shrink-0">
                <FlameIcon size={14} filled />
              </span>
              <span>
                {completeData.streak_days} {t.hud.days}
              </span>
            </span>
            <span className="inline-flex items-center gap-2 text-[var(--teal-ink)]">
              <span className="icon-plinth w-7 h-7 rounded-lg bg-[var(--teal-soft)] border-[var(--teal)]/30 text-[var(--teal)] flex items-center justify-center shrink-0">
                <BrainIcon size={14} filled />
              </span>
              <span>+{completeData.vocab_enrolled} FSRS</span>
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              sfx.tap();
              onClose();
            }}
            className="btn-tactile btn-primary w-full py-3.5 rounded-xl font-display font-bold text-lg"
          >
            {t.lesson.backToPath}
          </button>
        </motion.div>
      </div>
    );
  }

  const promptText = current
    ? isPt
      ? current.prompt_pt
      : current.prompt_en
    : "";

  return (
    <div className="fixed inset-0 z-50 bg-[var(--bg)] flex flex-col">
      {/* Top Progress Header */}
      <header className="max-w-3xl w-full mx-auto px-4 pt-5 pb-3 flex items-center gap-4">
        <button
          type="button"
          data-lesson-aux="true"
          onClick={() => {
            sfx.tap();
            setQuitOpen(true);
          }}
          className="btn-secondary p-2 rounded-xl text-[var(--ink-muted)] hover:text-[var(--ink)]"
          aria-label={isPt ? "Fechar lição" : "Close lesson"}
        >
          <XIcon size={20} />
        </button>

        <ProgressBar
          value={progressPct}
          tone={isLegendary ? "gold" : "brand"}
          heightClass="h-3.5"
          className="flex-1"
        />

        <AnimatePresence>
          {combo >= 2 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.7 }}
              transition={SPRING_BOUNCY}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl border border-[var(--mango)]/45 border-b-2 border-b-[var(--mango)]/65 bg-[var(--mango-soft)] text-[var(--mango-ink)] font-bold text-xs tabular-nums shrink-0"
            >
              <ZapIcon size={13} filled />
              <motion.span
                key={combo}
                initial={{ scale: 1.3, y: -2 }}
                animate={{ scale: 1, y: 0 }}
                transition={SPRING_BOUNCY}
                className="tabular-nums"
              >
                {combo}x
              </motion.span>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.div
          animate={
            heartShaking
              ? { x: [0, -7, 7, -5, 5, 0], scale: [1, 1.12, 0.94, 1] }
              : { x: 0, scale: 1 }
          }
          transition={{ duration: 0.42, ease: "easeInOut" }}
          title={(placement || profile.zen_mode) ? t.hud.zenMode : t.hud.hearts}
          aria-label={
            placement || profile.zen_mode
              ? t.hud.zenMode
              : `${profile.hearts} ${t.hud.hearts}`
          }
          className={`relative flex items-center gap-1.5 px-2.5 py-1 rounded-xl border border-b-2 font-bold text-xs sm:text-sm tabular-nums shrink-0 ${
            placement || profile.zen_mode
              ? "text-[var(--teal)] border-[var(--teal)]/40 border-b-[var(--teal)]/60 bg-[var(--teal-soft)]/60"
              : "border-[var(--border)] border-b-[var(--border-strong)] bg-[var(--surface)] text-[var(--coral)]"
          }`}
        >
          {placement || profile.zen_mode ? (
            <InfinityIcon size={20} filled className="text-[var(--teal)]" />
          ) : (
            <>
              <HeartIcon
                size={18}
                filled={profile.hearts > 0}
                className="text-[var(--coral)]"
              />
              <span>{profile.hearts}</span>
            </>
          )}

          <AnimatePresence>
            {heartDeltaKey !== null && (
              <motion.span
                key={heartDeltaKey}
                initial={{ opacity: 0, y: 4, scale: 0.7 }}
                animate={{
                  opacity: [0, 1, 1, 0],
                  y: [4, -10, -16, -22],
                  scale: [0.7, 1.12, 1, 0.9],
                }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.85, ease: "easeOut" }}
                className="pointer-events-none absolute -top-1 -right-2 px-1.5 py-0.5 rounded-full bg-[var(--coral)] text-white text-xs font-bold shadow-sm"
              >
                -1
              </motion.span>
            )}
          </AnimatePresence>
        </motion.div>
      </header>

      {/* Main Exercise Area */}
      <div className="flex-1 overflow-y-auto px-4 py-4">
        <AnimatePresence mode="wait" custom={slideDirection}>
          {current && (
            <motion.div
              key={current.id}
              custom={slideDirection}
              variants={EXERCISE_SLIDE}
              initial="initial"
              animate="animate"
              exit="exit"
              className="max-w-2xl mx-auto flex flex-col gap-5"
            >
              {isRetry && (
                <FlatBadge tone="gold" className="self-start">
                  <RotateCcwIcon size={13} filled />
                  <span>{t.lesson.retryLabel}</span>
                </FlatBadge>
              )}

              <h2 className="font-display text-2xl sm:text-3xl font-bold leading-snug text-[var(--ink)]">
                {promptText}
              </h2>

              {current.kind === "multiple_choice" ||
              current.kind === "listen_select" ? (
                <MultipleChoiceView
                  exercise={current}
                  ttsLang={course.tts_lang}
                  asrLang={course.asr_lang}
                  isPt={isPt}
                  locked={Boolean(feedback)}
                  selectedAnswer={answer}
                  feedbackStatus={feedback?.status ?? null}
                  glossary={glossary}
                  onAnswerChange={(ans, rdy) => {
                    setAnswer(ans);
                    setReady(rdy);
                  }}
                />
              ) : current.kind === "word_bank_translate" ? (
                <WordBankView
                  exercise={current}
                  ttsLang={course.tts_lang}
                  asrLang={course.asr_lang}
                  isPt={isPt}
                  locked={Boolean(feedback)}
                  mascotAccessory={profile.mascot_accessory}
                  feedbackStatus={feedback?.status ?? null}
                  glossary={glossary}
                  onAnswerChange={(ans, rdy) => {
                    setAnswer(ans);
                    setReady(rdy);
                  }}
                />
              ) : current.kind === "type_translate" ||
                current.kind === "listen_type" ? (
                <TypeAnswerView
                  exercise={current}
                  ttsLang={course.tts_lang}
                  asrLang={course.asr_lang}
                  isPt={isPt}
                  locked={Boolean(feedback)}
                  feedbackStatus={feedback?.status ?? null}
                  glossary={glossary}
                  onAnswerChange={(ans, rdy) => {
                    setAnswer(ans);
                    setReady(rdy);
                  }}
                  onSubmit={handleCheck}
                />
              ) : current.kind === "fill_blank" ||
                current.kind === "dialogue_complete" ? (
                <FillBlankOrDialogueView
                  exercise={current}
                  ttsLang={course.tts_lang}
                  asrLang={course.asr_lang}
                  isPt={isPt}
                  locked={Boolean(feedback)}
                  mascotAccessory={profile.mascot_accessory}
                  selectedAnswer={answer}
                  feedbackStatus={feedback?.status ?? null}
                  glossary={glossary}
                  onAnswerChange={(ans, rdy) => {
                    setAnswer(ans);
                    setReady(rdy);
                  }}
                />
              ) : current.kind === "match_pairs" ? (
                game ? <MiniGame key={current.id} session={game} pt={isPt}
                  locked={Boolean(feedback)} onResult={handleInstantResult} /> :
                <MatchPairsView
                  exercise={current}
                  ttsLang={course.tts_lang}
                  asrLang={course.asr_lang}
                  isPt={isPt}
                  locked={Boolean(feedback)}
                  onAnswerChange={() => {}}
                  onInstantResult={handleInstantResult}
                />
              ) : (
                <SpeakRepeatView
                  exercise={current}
                  ttsLang={course.tts_lang}
                  asrLang={course.asr_lang}
                  isPt={isPt}
                  locked={Boolean(feedback)}
                  glossary={glossary}
                  onAnswerChange={() => {}}
                  onInstantResult={handleInstantResult}
                  onSkip={skipCurrent}
                  skipOnlyIfUnavailable={isLegendary || isTutor}
                />
              )}

              {!isLegendary &&
                (current.kind === "listen_select" ||
                  current.kind === "listen_type") &&
                !feedback && (
                  <button
                    type="button"
                    data-lesson-aux="true"
                    onClick={() => skipCurrent()}
                    className="self-center inline-flex items-center gap-1.5 text-xs font-bold text-[var(--ink-muted)] hover:text-[var(--ink)] underline cursor-pointer mt-2"
                  >
                    <VolumeOffIcon size={14} />
                    <span>{t.lesson.cantListen}</span>
                  </button>
                )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Sticky Bottom Action / Feedback Footer */}
      <footer
        className={`border-t-2 transition-colors px-4 py-4 ${
          feedback?.status === "correct"
            ? "bg-[var(--success-soft)] border-[var(--success)]/40"
            : feedback?.status === "almost"
            ? "bg-[var(--mango-soft)] border-[var(--mango)]/40"
            : feedback?.status === "wrong"
            ? "bg-[var(--coral-soft)] border-[var(--coral)]/40"
            : "bg-[var(--surface)] border-[var(--border)]"
        }`}
      >
        <AnimatePresence mode="wait">
          {feedback ? (
            <motion.div
              key={`fb_${feedback.status}_${index}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={SPRING_BOUNCY}
              className="max-w-2xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3"
            >
              <div className="flex items-start gap-3 w-full sm:w-auto">
                <div
                  className={`icon-plinth w-11 h-11 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                    feedback.status === "wrong"
                      ? "bg-[var(--surface)] border-[var(--coral)]/35 text-[var(--coral)]"
                      : feedback.status === "almost"
                      ? "bg-[var(--surface)] border-[var(--mango)]/35 text-[var(--mango)]"
                      : "bg-[var(--surface)] border-[var(--success)]/35 text-[var(--success)]"
                  }`}
                >
                  {feedback.status === "wrong" ? (
                    <XCircleIcon size={24} filled />
                  ) : (
                    <CheckCircleIcon size={24} filled />
                  )}
                </div>
                <div className="flex flex-col gap-1 min-w-0">
                  <p className="font-display font-bold text-lg text-[var(--ink)]">
                    {feedback.title}
                  </p>

                  {feedback.expectedAnswer && (
                    <div className="flex flex-wrap items-center gap-2 text-sm font-bold">
                      {feedback.status === "wrong" &&
                        feedback.userAnswer &&
                        feedback.userAnswer.toLowerCase() !==
                          feedback.expectedAnswer.toLowerCase() && (
                          <span className="px-2 py-0.5 rounded-lg bg-[var(--coral)]/15 text-[var(--coral-ink)] line-through">
                            {feedback.userAnswer}
                          </span>
                        )}
                      <span
                        className={`px-2.5 py-0.5 rounded-lg ${
                          feedback.status === "wrong"
                            ? "bg-[var(--success)]/15 text-[var(--success-ink)]"
                            : "bg-[var(--mango)]/20 text-[var(--mango-ink)]"
                        }`}
                      >
                        {feedback.expectedAnswer}
                      </span>
                    </div>
                  )}

                  {feedback.detail &&
                    feedback.detail !== feedback.expectedAnswer && (
                      <p className="text-sm font-medium text-[var(--ink-secondary)]">
                        {feedback.detail}
                      </p>
                    )}
                </div>
              </div>

              <button
                type="button"
                data-lesson-action="continue"
                onClick={advance}
                className={`btn-tactile w-full sm:w-auto px-9 py-3 rounded-xl font-display font-bold text-base shrink-0 ${
                  feedback.status === "wrong"
                    ? "btn-danger"
                    : feedback.status === "almost"
                    ? "btn-gold"
                    : "btn-primary"
                }`}
              >
                {t.lesson.continue}
              </button>
            </motion.div>
          ) : (
            <motion.div
              key={`act_${index}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.14 }}
              className="max-w-2xl mx-auto flex items-center justify-between gap-2.5 sm:gap-3"
            >
              <div className="flex items-center gap-3 shrink-0">
                {!isLegendary && !isTutor && (
                  <button
                    type="button"
                    data-lesson-aux="true"
                    onClick={() => skipCurrent()}
                    className="btn-secondary px-4 sm:px-6 py-3 rounded-xl font-bold text-xs sm:text-sm text-[var(--ink-muted)]"
                  >
                    {t.lesson.skip}
                  </button>
                )}
                <span className="hidden md:inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-muted)]">
                  <kbd className="kbd-cap">Enter</kbd>
                  <span>{isPt ? "para verificar" : "to check"}</span>
                  <span aria-hidden="true" className="opacity-45">·</span>
                  <kbd className="kbd-cap">1–4</kbd>
                  <span>{isPt ? "para opções" : "for options"}</span>
                </span>
              </div>

              {current?.kind !== "match_pairs" &&
              current?.kind !== "speak_repeat" ? (
                <button
                  type="button"
                  data-lesson-action="check"
                  disabled={!ready}
                  onClick={handleCheck}
                  className="btn-tactile btn-primary flex-1 sm:flex-none px-6 sm:px-9 py-3 rounded-xl font-display font-bold text-base"
                >
                  {t.lesson.check}
                </button>
              ) : (
                <span className="text-xs font-bold text-[var(--ink-muted)] ml-auto">
                  {current?.kind === "match_pairs"
                    ? game ? "" : isPt
                      ? "Combine todos os pares"
                      : "Match all pairs"
                    : isPt
                    ? "Fale no microfone para verificar"
                    : "Speak into the mic to check"}
                </span>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </footer>

      {/* Quit Confirmation Modal */}
      <ModalShell
        open={quitOpen}
        onClose={() => setQuitOpen(false)}
        maxWidth="max-w-sm"
      >
        <div className="flex flex-col items-center text-center gap-4">
          <PicoMascot
            mood="thinking"
            accessory={profile.mascot_accessory}
            size="md"
          />
          <h3 className="font-display text-xl font-bold">
            {t.lesson.quitTitle}
          </h3>
          <p className="text-sm font-medium text-[var(--ink-muted)] leading-relaxed">
            {t.lesson.quitDesc}
          </p>
          <div className="flex flex-col gap-2.5 w-full mt-2">
            <button
              type="button"
              onClick={() => {
                sfx.tap();
                setQuitOpen(false);
              }}
              className="btn-tactile btn-primary w-full py-3 rounded-xl font-bold"
            >
              {t.lesson.stay}
            </button>
            <button
              type="button"
              onClick={() => {
                sfx.tap();
                stopSpeaking();
                onClose();
              }}
              className="w-full py-2.5 rounded-xl text-[var(--coral)] font-bold text-sm hover:bg-[var(--coral-soft)] transition-colors cursor-pointer"
            >
              {t.lesson.leave}
            </button>
          </div>
        </div>
      </ModalShell>

      {/* Out of Hearts Modal */}
      <ModalShell
        open={outOfHearts}
        onClose={() => {
          stopSpeaking();
          onClose();
        }}
        maxWidth="max-w-sm"
      >
        <div className="flex flex-col items-center text-center gap-4">
          <PicoMascot
            mood="sleepy"
            accessory={profile.mascot_accessory}
            size="md"
          />
          <h3 className="font-display text-xl font-bold">
            {t.learn.noHeartsTitle}
          </h3>
          <p className="text-sm font-medium text-[var(--ink-muted)] leading-relaxed">
            {t.learn.noHeartsDesc}
          </p>
          <div className="flex flex-col gap-2.5 w-full">
            <button
              type="button"
              disabled={refillingHearts}
              onClick={async () => {
                if (refillingHearts) return;
                setRefillingHearts(true);
                sfx.tap();
                try {
                  await api.refillHeartsPractice();
                  await refresh();
                  setOutOfHearts(false);
                } catch (e) {
                  showToast(
                    isPt
                      ? `Não foi possível recarregar corações: ${String(e)}`
                      : `Could not refill hearts: ${String(e)}`
                  );
                } finally {
                  setRefillingHearts(false);
                }
              }}
              className="btn-tactile btn-primary w-full py-3 rounded-xl font-bold"
            >
              {t.learn.refillPractice}
            </button>
            <button
              type="button"
              disabled={refillingHearts}
              onClick={async () => {
                if (refillingHearts) return;
                setRefillingHearts(true);
                sfx.tap();
                try {
                  await api.updateProfileSettings({ zen_mode: true });
                  await refresh();
                  setOutOfHearts(false);
                } catch (e) {
                  showToast(
                    isPt
                      ? `Não foi possível ativar o Modo Zen: ${String(e)}`
                      : `Could not enable Zen Mode: ${String(e)}`
                  );
                } finally {
                  setRefillingHearts(false);
                }
              }}
              className="btn-tactile btn-accent w-full py-3 rounded-xl font-bold"
            >
              {t.learn.enableZen}
            </button>
            <button
              type="button"
              onClick={() => {
                sfx.tap();
                stopSpeaking();
                onClose();
                setTab("shop");
              }}
              className="w-full py-2 text-sm font-bold text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
            >
              {t.nav.shop}
            </button>
          </div>
        </div>
      </ModalShell>
    </div>
  );
};
