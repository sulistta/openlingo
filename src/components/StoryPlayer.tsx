import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CharacterAvatar,
  CheckCircleIcon,
  CheckIcon,
  ChevronRightIcon,
  EmblemIcon,
  EyeIcon,
  EyeOffIcon,
  GemIcon,
  HelpCircleIcon,
  TurtleIcon,
  VolumeIcon,
  XCircleIcon,
  XIcon,
  ZapIcon,
} from "./icons";
import { InteractiveText, WordHintCue } from "./InteractiveText";
import { AnimatedCounter, ConfettiBurst, SoundWaveBars } from "./MotionPrimitives";
import { PicoMascot } from "./PicoMascot";
import { FlatBadge, ProgressBar } from "./ui/Primitives";
import { speakText, stopSpeaking } from "../lib/audio";
import { getTranslations } from "../lib/i18n";
import { MODAL_PANEL, SPRING_BOUNCY, SPRING_SMOOTH } from "../lib/motion";
import { sfx } from "../lib/sfx";
import { api } from "../lib/tauri";
import type { CompleteLessonResult, Story, StoryLine } from "../lib/types";
import { deterministicShuffle } from "../lib/utils";
import { buildCourseGlossary } from "../lib/wordGlossary";
import { useAppStore } from "../store/useAppStore";

interface StoryPlayerProps {
  story: Story;
  onClose: () => void;
}

interface LineAudioControlsProps {
  speakingMode: "normal" | "slow" | null;
  tone: "indigo" | "teal";
  playLabel: string;
  slowLabel: string;
  onPlay: () => void;
  onPlaySlow: () => void;
}

const LineAudioControls: React.FC<LineAudioControlsProps> = ({
  speakingMode,
  tone,
  playLabel,
  slowLabel,
  onPlay,
  onPlaySlow,
}) => {
  const isNormalSpeaking = speakingMode === "normal";
  const isSlowSpeaking = speakingMode === "slow";
  const isAnySpeaking = speakingMode !== null;

  const activePlayTone =
    tone === "teal"
      ? "bg-[var(--teal)] text-white border-[var(--teal-lip)] shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_2px_0_var(--teal-lip)] active:shadow-[0_1px_0_var(--teal-lip)]"
      : "bg-[var(--cobalt)] text-white border-[var(--cobalt-lip)] shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_2px_0_var(--cobalt-lip)] active:shadow-[0_1px_0_var(--cobalt-lip)]";

  const idlePlayTone =
    tone === "teal"
      ? "bg-[var(--teal-soft)] text-[var(--teal-ink)] border-[var(--teal)]/35 shadow-[inset_0_1px_0_rgba(255,255,255,0.55),0_2px_0_var(--border)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_2px_0_var(--border)] hover:border-[var(--teal)] active:shadow-[0_1px_0_var(--border)]"
      : "bg-[var(--cobalt-soft)] text-[var(--cobalt-ink)] border-[var(--cobalt)]/35 shadow-[inset_0_1px_0_rgba(255,255,255,0.55),0_2px_0_var(--border)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_2px_0_var(--border)] hover:border-[var(--cobalt)] active:shadow-[0_1px_0_var(--border)]";

  return (
    <div className="flex items-center gap-1.5 shrink-0">
      <button
        type="button"
        onClick={onPlay}
        title={playLabel}
        aria-label={playLabel}
        className={`w-9 h-9 rounded-xl border-[1.5px] inline-flex items-center justify-center transition-all cursor-pointer active:translate-y-[1px] ${
          isNormalSpeaking ? activePlayTone : idlePlayTone
        }`}
      >
        <VolumeIcon
          size={16}
          filled={isNormalSpeaking}
          animated={isNormalSpeaking}
        />
      </button>
      <button
        type="button"
        onClick={onPlaySlow}
        title={slowLabel}
        aria-label={slowLabel}
        className={
          isSlowSpeaking
            ? "w-9 h-9 rounded-xl border-[1.5px] inline-flex items-center justify-center transition-all cursor-pointer active:translate-y-[1px] bg-[var(--teal)] text-white border-[var(--teal-lip)] shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_2px_0_var(--teal-lip)] active:shadow-[0_1px_0_var(--teal-lip)]"
            : "btn-secondary w-9 h-9 rounded-xl inline-flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--teal-ink)] hover:!border-[var(--teal)]/45"
        }
      >
        <TurtleIcon
          size={16}
          filled={isSlowSpeaking}
          animated={isSlowSpeaking}
        />
      </button>
      {isAnySpeaking && (
        <div className="pl-1 flex items-center">
          <SoundWaveBars
            active
            bars={4}
            height={14}
            className={
              tone === "teal" || isSlowSpeaking
                ? "text-[var(--teal)]"
                : "text-[var(--cobalt)]"
            }
          />
        </div>
      )}
    </div>
  );
};

interface LineTranslationProps {
  translation: string;
  globallyVisible: boolean;
  individuallyRevealed: boolean;
  isPt: boolean;
  revealLabel: string;
  onToggleReveal: () => void;
}

const LineTranslation: React.FC<LineTranslationProps> = ({
  translation,
  globallyVisible,
  individuallyRevealed,
  isPt,
  revealLabel,
  onToggleReveal,
}) => {
  if (globallyVisible) {
    return (
      <p className="text-xs font-medium text-[var(--ink-muted)] mt-2 pt-2 border-t border-[var(--border)]/60 leading-relaxed">
        {translation}
      </p>
    );
  }

  return (
    <div className="mt-2 flex flex-col items-start">
      <button
        type="button"
        data-enter-ignore="true"
        onClick={onToggleReveal}
        aria-expanded={individuallyRevealed}
        aria-label={
          individuallyRevealed
            ? isPt
              ? "Ocultar tradução"
              : "Hide translation"
            : revealLabel
        }
        title={
          individuallyRevealed
            ? isPt
              ? "Ocultar tradução"
              : "Hide translation"
            : revealLabel
        }
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
          individuallyRevealed
            ? "bg-[var(--teal-soft)] text-[var(--teal-ink)] border border-[var(--teal)]/25"
            : "text-[var(--ink-muted)] hover:text-[var(--teal-ink)] hover:bg-[var(--teal-soft)]/70 border border-transparent hover:border-[var(--teal)]/20"
        }`}
      >
        {individuallyRevealed ? (
          <>
            <EyeOffIcon size={12} />
            <span>{isPt ? "Ocultar" : "Hide"}</span>
          </>
        ) : (
          <>
            <EyeIcon size={12} />
            <span>{isPt ? "Traduzir frase" : "Translate sentence"}</span>
          </>
        )}
      </button>

      <AnimatePresence initial={false}>
        {individuallyRevealed && (
          <motion.p
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            className="overflow-hidden text-xs font-medium text-[var(--ink-secondary)] mt-1.5 pl-2.5 border-l-2 border-[var(--teal)]/45 leading-relaxed"
          >
            {translation}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
};

interface StoryMatchCardProps {
  storyId: string;
  line: StoryLine;
  lineIdx: number;
  ttsLang: string;
  promptLabel: string;
  pendingHint: string;
  completedHint: string;
  isComplete: boolean;
  onComplete: () => void;
  onAudioInterrupt: () => void;
}

const StoryMatchCard: React.FC<StoryMatchCardProps> = ({
  storyId,
  line,
  lineIdx,
  ttsLang,
  promptLabel,
  pendingHint,
  completedHint,
  isComplete,
  onComplete,
  onAudioInterrupt,
}) => {
  const leftItems = useMemo(
    () => line.pairs.map((p, idx) => ({ idx, text: p.left })),
    [line.pairs]
  );

  const rightItems = useMemo(
    () =>
      deterministicShuffle(
        line.pairs.map((p, idx) => ({ idx, text: p.right })),
        `${storyId}:${line.id}:${lineIdx}`,
        true
      ),
    [storyId, line.id, lineIdx, line.pairs]
  );

  const [selectedLeft, setSelectedLeft] = useState<number | null>(null);
  const [selectedRight, setSelectedRight] = useState<number | null>(null);
  const [matched, setMatched] = useState<number[]>([]);
  const [errorPair, setErrorPair] = useState<[number, number] | null>(null);
  const errTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (errTimerRef.current !== null) {
        window.clearTimeout(errTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (line.pairs.length === 0 && !isComplete) {
      onComplete();
    }
  }, [line.pairs.length, isComplete, onComplete]);

  const validatePair = (leftIdx: number | null, rightIdx: number | null) => {
    if (leftIdx === null || rightIdx === null) return;
    if (leftIdx === rightIdx) {
      const next = matched.includes(leftIdx) ? matched : [...matched, leftIdx];
      setMatched(next);
      setSelectedLeft(null);
      setSelectedRight(null);
      sfx.correct(next.length);
      if (next.length >= line.pairs.length) {
        onComplete();
      }
    } else {
      sfx.wrong();
      setErrorPair([leftIdx, rightIdx]);
      if (errTimerRef.current !== null) {
        window.clearTimeout(errTimerRef.current);
      }
      errTimerRef.current = window.setTimeout(() => {
        setErrorPair(null);
        setSelectedLeft(null);
        setSelectedRight(null);
        errTimerRef.current = null;
      }, 460);
    }
  };

  const handleLeftClick = (idx: number) => {
    if (matched.includes(idx) || errorPair) return;
    sfx.tap();
    if (selectedLeft === idx) {
      setSelectedLeft(null);
      return;
    }
    if (selectedRight === null || selectedRight === idx) {
      onAudioInterrupt();
      const word = line.pairs[idx]?.left?.replace(/\s*\(.*?\)/g, "").trim();
      if (word) {
        void speakText(word, ttsLang);
      }
    }
    setSelectedLeft(idx);
    if (selectedRight !== null) {
      validatePair(idx, selectedRight);
    }
  };

  const handleRightClick = (idx: number) => {
    if (matched.includes(idx) || errorPair) return;
    sfx.tap();
    if (selectedRight === idx) {
      setSelectedRight(null);
      return;
    }
    setSelectedRight(idx);
    if (selectedLeft !== null) {
      validatePair(selectedLeft, idx);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={SPRING_SMOOTH}
      className={`card-surface p-4 sm:p-5 flex flex-col gap-3.5 ${
        isComplete
          ? "border-[var(--success)]/60"
          : "border-[var(--cobalt)]/45"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="font-display font-bold text-base text-[var(--ink)]">
          {promptLabel}
        </p>
        <span
          className={`px-2.5 py-0.5 rounded-full text-xs font-bold tabular-nums ${
            isComplete
              ? "bg-[var(--success-soft)] text-[var(--success-ink)]"
              : "bg-[var(--surface-subtle)] text-[var(--ink-muted)]"
          }`}
        >
          {matched.length}/{line.pairs.length}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {(
          [
            {
              key: "left",
              items: leftItems,
              selectedIdx: selectedLeft,
              errorIdx: errorPair?.[0] ?? null,
              selectedTone:
                "border-[var(--teal)] bg-[var(--teal-soft)] text-[var(--teal-ink)]",
              selectedLip: "var(--teal)",
              onPick: handleLeftClick,
            },
            {
              key: "right",
              items: rightItems,
              selectedIdx: selectedRight,
              errorIdx: errorPair?.[1] ?? null,
              selectedTone:
                "border-[var(--cobalt)] bg-[var(--cobalt-soft)] text-[var(--cobalt-ink)]",
              selectedLip: "var(--cobalt)",
              onPick: handleRightClick,
            },
          ] as const
        ).map((col) => (
          <div key={col.key} className="flex flex-col gap-2">
            {col.items.map((item) => {
              const isMatched = matched.includes(item.idx);
              const isSelected = col.selectedIdx === item.idx;
              const isError = col.errorIdx === item.idx;

              return (
                <motion.button
                  key={`${line.id}-${col.key}-${item.idx}`}
                  type="button"
                  disabled={isMatched}
                  onClick={() => col.onPick(item.idx)}
                  animate={isError ? { x: [0, -7, 7, -5, 5, 0] } : { x: 0 }}
                  transition={{ duration: 0.36 }}
                  style={
                    isError
                      ? ({ "--tile-lip": "var(--coral)" } as React.CSSProperties)
                      : isSelected
                      ? ({ "--tile-lip": col.selectedLip } as React.CSSProperties)
                      : undefined
                  }
                  className={`tile-tactile p-3 text-left text-sm font-bold flex items-center justify-between gap-2 ${
                    isMatched
                      ? "border-[var(--success)]/50 bg-[var(--success-soft)] text-[var(--success-ink)] cursor-default opacity-65"
                      : isError
                      ? "border-[var(--coral)] bg-[var(--coral-soft)] text-[var(--coral-ink)]"
                      : isSelected
                      ? col.selectedTone
                      : ""
                  }`}
                >
                  <span className="break-words">{item.text}</span>
                  {isMatched && (
                    <CheckIcon
                      size={16}
                      filled
                      className="text-[var(--success)] shrink-0"
                    />
                  )}
                </motion.button>
              );
            })}
          </div>
        ))}
      </div>

      {isComplete ? (
        <div className="px-3 py-2 rounded-xl bg-[var(--success-soft)] border border-[var(--success)]/35 text-xs font-bold text-[var(--success-ink)] flex items-center gap-2">
          <CheckCircleIcon size={16} filled className="shrink-0" />
          <span>{completedHint}</span>
        </div>
      ) : (
        <p className="text-xs font-medium text-[var(--ink-muted)]">
          {pendingHint}
        </p>
      )}
    </motion.div>
  );
};

function isQuestionMalformed(line?: StoryLine): boolean {
  if (!line || line.kind !== "question") return false;
  const opts = line.options ?? [];
  const correctIdx = line.correct_index ?? -1;
  return opts.length === 0 || correctIdx < 0 || correctIdx >= opts.length;
}

export const StoryPlayer: React.FC<StoryPlayerProps> = ({ story, onClose }) => {
  const { boot, refresh, showToast } = useAppStore();
  const [visibleCount, setVisibleCount] = useState(1);
  const advancedFrom = useRef(0);
  const submittingRef = useRef(false);
  const completedRef = useRef(false);
  const [attemptId] = useState(() =>
    Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
      byte.toString(16).padStart(2, "0")
    ).join("")
  );
  const [answered, setAnswered] = useState<Record<string, boolean>>({});
  const [wrongChoices, setWrongChoices] = useState<Record<string, number[]>>(
    {}
  );
  const [matchedDone, setMatchedDone] = useState<Record<string, boolean>>({});
  const [shakeKey, setShakeKey] = useState<string | null>(null);
  const [showTranslations, setShowTranslations] = useState(false);
  const [revealedLines, setRevealedLines] = useState<Record<string, boolean>>(
    {}
  );
  const [speakingState, setSpeakingState] = useState<{
    idx: number;
    slow: boolean;
  } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [completeResult, setCompleteResult] =
    useState<CompleteLessonResult | null>(null);

  const storyScrollRef = useRef<HTMLDivElement | null>(null);
  const playTokenRef = useRef(0);
  const shakeTimerRef = useRef<number | null>(null);

  const profile = boot?.profile;
  const course = boot?.active_course;
  const glossary = useMemo(() => buildCourseGlossary(course), [course]);
  const courseId = course?.id ?? "";
  const ttsLang = course?.tts_lang ?? "";
  const autoPlayAudio = Boolean(profile?.auto_play_audio);
  const t = getTranslations(profile?.ui_lang || "pt-BR");
  const isPt = profile?.ui_lang !== "en";

  const currentLine = story.lines[visibleCount - 1];

  const stopAndClearSpeaking = useCallback(() => {
    playTokenRef.current += 1;
    stopSpeaking();
    setSpeakingState(null);
  }, []);

  const playLineAudio = useCallback(
    async (
      lineIdx: number,
      text: string,
      voiceId?: number | null,
      slow = false
    ) => {
      if (!ttsLang || !text.trim()) return;
      const token = ++playTokenRef.current;
      setSpeakingState({ idx: lineIdx, slow });
      try {
        await speakText(text, ttsLang, {
          voiceId: voiceId ?? undefined,
          slow,
        });
      } finally {
        if (playTokenRef.current === token) {
          setSpeakingState(null);
        }
      }
    },
    [ttsLang]
  );

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const scroller = storyScrollRef.current;
    scroller?.scrollTo({ top: scroller.scrollHeight, behavior: prefersReduced ? "instant" : "smooth" });
  }, [visibleCount]);

  useEffect(() => {
    if (done || !currentLine || !ttsLang || !autoPlayAudio) {
      return () => {
        playTokenRef.current += 1;
        stopSpeaking();
        setSpeakingState(null);
      };
    }
    if (
      (currentLine.kind === "narration" || currentLine.kind === "dialogue") &&
      currentLine.text
    ) {
      void playLineAudio(
        visibleCount - 1,
        currentLine.text,
        currentLine.voice_id,
        false
      );
    }
    return () => {
      playTokenRef.current += 1;
      stopSpeaking();
      setSpeakingState(null);
    };
  }, [
    story.id,
    visibleCount,
    done,
    ttsLang,
    autoPlayAudio,
    currentLine,
    playLineAudio,
  ]);

  useEffect(() => {
    return () => {
      playTokenRef.current += 1;
      stopSpeaking();
      if (shakeTimerRef.current !== null) {
        window.clearTimeout(shakeTimerRef.current);
      }
    };
  }, []);

  const hasUnfinishedPrompt = story.lines.slice(0, visibleCount).some((line) =>
    (line.kind === "question" && !isQuestionMalformed(line) && !answered[line.id]) ||
    (line.kind === "match" && line.pairs.length > 0 && !matchedDone[line.id])
  );
  const currentNeedsMatch = currentLine?.kind === "match" && currentLine.pairs.length > 0 && !matchedDone[currentLine.id];
  const isAdvanceBlocked = hasUnfinishedPrompt || submitting;

  const handleClose = useCallback(() => {
    stopAndClearSpeaking();
    onClose();
  }, [stopAndClearSpeaking, onClose]);

  const handleNext = useCallback(async () => {
    if (isAdvanceBlocked || submittingRef.current || completedRef.current ||
        advancedFrom.current === visibleCount || !courseId || story.lines.length === 0) return;
    sfx.tap();
    if (visibleCount < story.lines.length) {
      advancedFrom.current = visibleCount;
      setVisibleCount(Math.min(visibleCount + 1, story.lines.length));
    } else {
      submittingRef.current = true;
      stopAndClearSpeaking();
      setSubmitting(true);
      try {
        const res = await api.completeStory(
          courseId,
          story.id,
          attemptId
        );
        completedRef.current = true;
        setCompleteResult(res);
        sfx.complete();
        setDone(true);
        await refresh();
      } catch (e) {
        showToast(
          isPt
            ? `Não foi possível concluir a história: ${String(e)}`
            : `Failed to finish story: ${String(e)}`
        );
      } finally {
        submittingRef.current = false;
        setSubmitting(false);
      }
    }
  }, [
    isAdvanceBlocked,
    courseId,
    visibleCount,
    story.lines.length,
    story.id,
    attemptId,
    stopAndClearSpeaking,
    refresh,
    showToast,
    isPt,
  ]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.isComposing || e.keyCode === 229) return;
      if (
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        e.repeat ||
        e.defaultPrevented
      ) {
        return;
      }
      if (e.key === "Escape") {
        e.preventDefault();
        handleClose();
        return;
      }
      if (
        e.key !== "Enter" ||
        e.shiftKey ||
        done ||
        isAdvanceBlocked ||
        story.lines.length === 0
      ) {
        return;
      }
      const target = e.target as HTMLElement | null;
      if (
        target?.closest(
          "button, a, [role='button'], [data-enter-ignore='true']"
        )
      ) {
        return;
      }
      e.preventDefault();
      void handleNext();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [done, isAdvanceBlocked, story.lines.length, handleNext, handleClose]);

  const markMatchComplete = useCallback((lineId: string) => {
    setMatchedDone((prev) =>
      prev[lineId] ? prev : { ...prev, [lineId]: true }
    );
  }, []);

  const toggleLineReveal = useCallback((lineId: string) => {
    sfx.tap();
    setRevealedLines((prev) => ({
      ...prev,
      [lineId]: !prev[lineId],
    }));
  }, []);

  if (!profile || !course) return null;

  if (story.lines.length === 0) {
    return (
      <div className="fixed inset-0 z-50 bg-[var(--bg)] flex flex-col items-center justify-center p-6">
        <div className="card-surface max-w-sm w-full p-7 flex flex-col items-center text-center gap-4">
          <PicoMascot
            mood="thinking"
            accessory={profile.mascot_accessory}
            size="md"
          />
          <h2 className="font-display text-2xl font-bold">
            {isPt ? "História sem falas" : "Story has no lines"}
          </h2>
          <p className="text-sm font-medium text-[var(--ink-muted)] leading-relaxed">
            {isPt
              ? "Esta história ainda não possui conteúdo disponível. Volte para escolher outra."
              : "This story has no content yet. Go back to pick another one."}
          </p>
          <button
            type="button"
            onClick={() => {
              sfx.tap();
              handleClose();
            }}
            className="btn-tactile btn-primary w-full py-3.5 rounded-xl font-display font-bold text-base"
          >
            {t.lesson.backToPath}
          </button>
        </div>
      </div>
    );
  }

  const progressPct = Math.round(
    (visibleCount / Math.max(1, story.lines.length)) * 100
  );

  if (done) {
    const xpAwarded = completeResult?.xp_awarded ?? story.xp_reward;
    const gemsEarned = completeResult?.gems_awarded ?? 15;
    return (
      <div className="fixed inset-0 z-50 bg-[var(--bg)] flex flex-col items-center justify-center p-6 overflow-y-auto">
        <ConfettiBurst triggerKey={story.id} count={32} />
        <motion.div
          variants={MODAL_PANEL}
          initial="initial"
          animate="animate"
          className="card-surface max-w-md w-full p-7 flex flex-col items-center text-center gap-5"
        >
          <PicoMascot
            mood="celebrate"
            accessory={profile.mascot_accessory}
            size="lg"
          />

          <div className="flex flex-col items-center gap-2 max-w-full">
            <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-2xl bg-[var(--surface-subtle)] border border-[var(--border)] max-w-full">
              <span className="w-7 h-7 rounded-lg icon-plinth flex items-center justify-center shrink-0">
                <EmblemIcon name={story.icon || "book"} size={18} />
              </span>
              <span className="text-xs font-bold text-[var(--ink-secondary)] truncate">
                {isPt ? story.title_pt : story.title_en}
              </span>
            </div>
            <h2 className="font-display text-3xl font-bold text-[var(--cobalt-ink)]">
              {isPt ? "História Concluída!" : "Story Complete!"}
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-3 w-full">
            <div className="card-subtle p-4 border-[var(--mango)]/40 flex flex-col items-center gap-1.5">
              <div className="w-9 h-9 rounded-xl icon-plinth bg-[var(--mango-soft)] border-[var(--mango)]/30 flex items-center justify-center text-[var(--mango)]">
                <ZapIcon size={18} filled />
              </div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--mango-ink)]">
                XP
              </span>
              <p className="font-display text-2xl font-bold text-[var(--ink)] tabular-nums leading-none">
                +<AnimatedCounter value={xpAwarded} />
              </p>
              {completeResult?.double_xp_applied && (
                <FlatBadge tone="gold" className="mt-0.5">
                  2x XP
                </FlatBadge>
              )}
            </div>

            <div className="card-subtle p-4 border-[var(--gem)]/40 flex flex-col items-center gap-1.5">
              <div className="w-9 h-9 rounded-xl icon-plinth bg-[var(--gem-soft)] border-[var(--gem)]/30 flex items-center justify-center text-[var(--gem)]">
                <GemIcon size={18} filled />
              </div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--gem-ink)]">
                {t.hud.gems}
              </span>
              <p className="font-display text-2xl font-bold text-[var(--ink)] tabular-nums leading-none">
                +<AnimatedCounter value={gemsEarned} />
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              sfx.tap();
              handleClose();
            }}
            className="btn-tactile btn-primary w-full px-10 py-3.5 rounded-xl font-display font-bold text-base"
          >
            {t.lesson.backToPath}
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-[var(--bg)] flex flex-col">
      <header className="w-full border-b border-[var(--border)] bg-[var(--surface)]">
        <div className="max-w-2xl w-full mx-auto px-4 py-3.5 flex items-center gap-3">
          <button
            type="button"
            data-enter-ignore="true"
            onClick={handleClose}
            aria-label={isPt ? "Fechar história" : "Close story"}
            className="btn-secondary w-9 h-9 rounded-xl inline-flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink)] shrink-0"
          >
            <XIcon size={18} />
          </button>

          <div className="w-10 h-10 rounded-xl icon-plinth flex items-center justify-center shrink-0">
            <EmblemIcon name={story.icon || "book"} size={24} />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2 min-w-0">
              <h2 className="font-display font-bold text-base sm:text-lg truncate text-[var(--ink)]">
                {isPt ? story.title_pt : story.title_en}
              </h2>
              <span className="text-[11px] font-bold text-[var(--ink-muted)] tabular-nums shrink-0">
                {visibleCount}/{story.lines.length}
              </span>
            </div>
            <ProgressBar
              value={progressPct}
              tone="accent"
              heightClass="h-2.5"
              className="mt-1.5"
            />
          </div>

          <button
            type="button"
            data-enter-ignore="true"
            onClick={() => {
              sfx.tap();
              const next = !showTranslations;
              setShowTranslations(next);
              if (!next) {
                setRevealedLines({});
              }
            }}
            aria-pressed={showTranslations}
            title={
              showTranslations
                ? t.stories.hideTranslations
                : t.stories.showTranslations
            }
            className={`btn-secondary h-9 inline-flex items-center gap-1.5 px-3 rounded-xl text-xs font-bold shrink-0 ${
              showTranslations
                ? "border-[var(--cobalt)]/50 bg-[var(--cobalt-soft)] text-[var(--cobalt-ink)]"
                : "text-[var(--ink-secondary)] hover:text-[var(--ink)]"
            }`}
          >
            {showTranslations ? (
              <EyeOffIcon size={16} />
            ) : (
              <EyeIcon size={16} />
            )}
            <span className="hidden sm:inline">
              {showTranslations
                ? t.stories.hideTranslations
                : t.stories.showTranslations}
            </span>
          </button>
        </div>
      </header>

      <div ref={storyScrollRef} className="flex-1 overflow-y-auto overscroll-contain px-4 py-6">
        <div className="max-w-2xl mx-auto flex flex-col gap-4">
          {story.lines.length > 0 && (
            <WordHintCue isPt={isPt} className="self-center" />
          )}
          {story.lines.slice(0, visibleCount).map((line, idx) => {
            const isSpeaking = speakingState?.idx === idx;
            const speakingMode: "normal" | "slow" | null = isSpeaking
              ? speakingState.slow
                ? "slow"
                : "normal"
              : null;
            const translation = isPt
              ? line.translation_pt
              : line.translation_en;

            if (line.kind === "narration") {
              return (
                <motion.div
                  key={line.id}
                  initial={{ opacity: 0, y: 12, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={SPRING_SMOOTH}
                  className={`card-subtle p-4 flex flex-col sm:flex-row sm:items-start gap-3 transition-colors ${
                    isSpeaking
                      ? "border-[var(--teal)] ring-2 ring-[var(--teal)]/20"
                      : ""
                  }`}
                >
                  {line.text && (
                    <LineAudioControls
                      speakingMode={speakingMode}
                      tone="indigo"
                      playLabel={isPt ? "Ouvir narração" : "Play narration"}
                      slowLabel={isPt ? "Ouvir devagar" : "Play slowly"}
                      onPlay={() =>
                        void playLineAudio(idx, line.text!, line.voice_id, false)
                      }
                      onPlaySlow={() =>
                        void playLineAudio(idx, line.text!, line.voice_id, true)
                      }
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    {line.text && (
                      <p className="font-semibold text-base italic leading-relaxed text-[var(--ink)]">
                        <InteractiveText
                          text={line.text}
                          lang={ttsLang}
                          glossary={glossary}
                          isPt={isPt}
                          voiceId={line.voice_id}
                          onSpeakStart={stopAndClearSpeaking}
                        />
                      </p>
                    )}
                    {translation && (
                      <LineTranslation
                        translation={translation}
                        globallyVisible={showTranslations}
                        individuallyRevealed={Boolean(revealedLines[line.id])}
                        isPt={isPt}
                        revealLabel={t.stories.revealTranslation}
                        onToggleReveal={() => toggleLineReveal(line.id)}
                      />
                    )}
                  </div>
                </motion.div>
              );
            }

            if (line.kind === "dialogue") {
              return (
                <motion.div
                  key={line.id}
                  initial={{ opacity: 0, y: 12, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={SPRING_BOUNCY}
                  className="flex items-start gap-3"
                >
                  <CharacterAvatar
                    id={line.speaker_avatar}
                    size={44}
                    ring
                    speaking={isSpeaking}
                    alt={line.speaker || undefined}
                    className="mt-1"
                  />
                  <div
                    className={`card-surface rounded-tl-sm p-4 flex-1 min-w-0 transition-colors ${
                      isSpeaking
                        ? "border-[var(--teal)] ring-2 ring-[var(--teal)]/20"
                        : ""
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                      <span className="text-xs font-bold text-[var(--teal-ink)]">
                        {line.speaker}
                      </span>
                      {line.text && (
                        <LineAudioControls
                          speakingMode={speakingMode}
                          tone="teal"
                          playLabel={isPt ? "Ouvir fala" : "Play dialogue"}
                          slowLabel={isPt ? "Ouvir devagar" : "Play slowly"}
                          onPlay={() =>
                            void playLineAudio(
                              idx,
                              line.text!,
                              line.voice_id,
                              false
                            )
                          }
                          onPlaySlow={() =>
                            void playLineAudio(
                              idx,
                              line.text!,
                              line.voice_id,
                              true
                            )
                          }
                        />
                      )}
                    </div>

                    {line.text && (
                      <p className="font-bold text-base leading-relaxed text-[var(--ink)]">
                        <InteractiveText
                          text={line.text}
                          lang={ttsLang}
                          glossary={glossary}
                          isPt={isPt}
                          voiceId={line.voice_id}
                          onSpeakStart={stopAndClearSpeaking}
                        />
                      </p>
                    )}
                    {translation && (
                      <LineTranslation
                        translation={translation}
                        globallyVisible={showTranslations}
                        individuallyRevealed={Boolean(revealedLines[line.id])}
                        isPt={isPt}
                        revealLabel={t.stories.revealTranslation}
                        onToggleReveal={() => toggleLineReveal(line.id)}
                      />
                    )}
                  </div>
                </motion.div>
              );
            }

            if (line.kind === "question") {
              const malformed = isQuestionMalformed(line);
              const isAnswered = Boolean(answered[line.id]);
              const wrongForLine = wrongChoices[line.id] || [];

              if (malformed) {
                return (
                  <motion.div
                    key={line.id}
                    initial={{ opacity: 0, y: 12, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={SPRING_SMOOTH}
                    className="card-subtle p-4 text-xs font-medium text-[var(--ink-muted)]"
                  >
                    {isPt
                      ? "Pergunta indisponível — continue a história."
                      : "Question unavailable — continue the story."}
                  </motion.div>
                );
              }

              return (
                <motion.div
                  key={line.id}
                  initial={{ opacity: 0, y: 12, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={SPRING_SMOOTH}
                  className="card-surface p-4 sm:p-5 border-[var(--cobalt)]/45 flex flex-col gap-2.5"
                >
                  <div className="flex items-start gap-2.5 mb-0.5">
                    <span className="w-7 h-7 rounded-full bg-[var(--cobalt-soft)] text-[var(--cobalt-ink)] flex items-center justify-center shrink-0 mt-0.5">
                      <HelpCircleIcon size={17} filled />
                    </span>
                    <p className="font-display font-bold text-base leading-snug pt-0.5">
                      {isPt ? line.question_pt : line.question_en}
                    </p>
                  </div>

                  {deterministicShuffle(
                    line.options.map((_, i) => i),
                    `${story.id}:${line.id}:options`
                  ).map((optIdx) => {
                    const opt = line.options[optIdx];
                    const isRight = optIdx === line.correct_index;
                    const isWrongTried = wrongForLine.includes(optIdx);
                    const optKey = `${line.id}_${optIdx}`;
                    const isShaking = shakeKey === optKey;

                    return (
                      <motion.button
                        key={optKey}
                        type="button"
                        disabled={isAnswered || isWrongTried}
                        animate={
                          isShaking ? { x: [0, -7, 7, -5, 5, 0] } : { x: 0 }
                        }
                        transition={{ duration: 0.36 }}
                        style={
                          isAnswered && isRight
                            ? ({
                                "--tile-lip": "var(--success)",
                              } as React.CSSProperties)
                            : isWrongTried
                            ? ({
                                "--tile-lip": "var(--coral)",
                              } as React.CSSProperties)
                            : undefined
                        }
                        onClick={() => {
                          if (isRight) {
                            sfx.correct(1);
                            setAnswered((prev) => ({
                              ...prev,
                              [line.id]: true,
                            }));
                          } else {
                            sfx.wrong();
                            setWrongChoices((prev) => ({
                              ...prev,
                              [line.id]: [...(prev[line.id] || []), optIdx],
                            }));
                            setShakeKey(optKey);
                            if (shakeTimerRef.current !== null) {
                              window.clearTimeout(shakeTimerRef.current);
                            }
                            shakeTimerRef.current = window.setTimeout(() => {
                              setShakeKey((cur) =>
                                cur === optKey ? null : cur
                              );
                              shakeTimerRef.current = null;
                            }, 400);
                          }
                        }}
                        className={`tile-tactile p-3 text-left text-sm font-bold flex items-center justify-between gap-2 ${
                          isAnswered && isRight
                            ? "border-[var(--success)] bg-[var(--success-soft)] text-[var(--success-ink)]"
                            : isWrongTried
                            ? "border-[var(--coral)] bg-[var(--coral-soft)] text-[var(--coral-ink)] line-through opacity-80"
                            : isAnswered
                            ? "opacity-45"
                            : ""
                        }`}
                      >
                        <span>{opt}</span>
                        {isAnswered && isRight && (
                          <CheckCircleIcon
                            size={18}
                            filled
                            className="text-[var(--success)] shrink-0"
                          />
                        )}
                        {isWrongTried && (
                          <XCircleIcon
                            size={18}
                            filled
                            className="text-[var(--coral)] shrink-0"
                          />
                        )}
                      </motion.button>
                    );
                  })}

                  {isAnswered ? (
                    <div className="mt-1 px-3 py-2 rounded-xl bg-[var(--success-soft)] border border-[var(--success)]/35 text-xs font-bold text-[var(--success-ink)] flex items-center gap-2">
                      <CheckCircleIcon size={16} filled className="shrink-0" />
                      <span>
                        {isPt
                          ? "Correto! Pode continuar."
                          : "Correct! Ready to continue."}
                      </span>
                    </div>
                  ) : wrongForLine.length > 0 ? (
                    <div className="mt-1 px-3 py-2 rounded-xl bg-[var(--coral-soft)] border border-[var(--coral)]/35 text-xs font-bold text-[var(--coral-ink)] flex items-center gap-2">
                      <XCircleIcon size={16} filled className="shrink-0" />
                      <span>
                        {isPt
                          ? "Ops, tente outra opção!"
                          : "Not quite — try another option!"}
                      </span>
                    </div>
                  ) : null}
                </motion.div>
              );
            }

            if (line.kind === "match") {
              return (
                <StoryMatchCard
                  key={line.id}
                  storyId={story.id}
                  line={line}
                  lineIdx={idx}
                  ttsLang={course.tts_lang}
                  promptLabel={t.stories.matchPrompt}
                  pendingHint={t.stories.completeMatchFirst}
                  completedHint={
                    isPt
                      ? "Todos os pares combinados!"
                      : "All pairs matched!"
                  }
                  isComplete={Boolean(matchedDone[line.id])}
                  onComplete={() => markMatchComplete(line.id)}
                  onAudioInterrupt={() => {
                    playTokenRef.current += 1;
                    setSpeakingState(null);
                  }}
                />
              );
            }

            return null;
          })}
        </div>
      </div>

      <footer className="border-t border-[var(--border)] bg-[var(--surface)] px-4 py-4">
        <div className="max-w-2xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="text-xs font-semibold text-[var(--ink-muted)] tabular-nums">
            {currentNeedsMatch ? (
              <span className="text-[var(--cobalt-ink)] font-bold">
                {t.stories.completeMatchFirst}
              </span>
            ) : (
              <span>
                {visibleCount} / {story.lines.length}
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={isAdvanceBlocked}
            onClick={() => void handleNext()}
            className="btn-tactile btn-accent w-full sm:w-auto inline-flex items-center justify-center gap-2 px-10 py-3 rounded-xl font-display font-bold"
          >
            <span>
              {visibleCount < story.lines.length
                ? t.stories.nextLine
                : t.stories.finishStory}
            </span>
            <ChevronRightIcon size={18} filled />
          </button>
        </div>
      </footer>
    </div>
  );
};
