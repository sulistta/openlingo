import {
  canSpeakDrillOption, canSpeakMistakeExpected, isExerciseSourceTargetLang, isPortugueseTargetMistake,
  normalizeLocalAnswer, parseExerciseJson, parseMistakeForDrill, type ParsedMistakeDrill,
} from "./practice/mistakeDrills";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { randomShuffle } from "../lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import { buildAdaptiveMixLesson } from "../lib/adaptiveMix";
import { speakText, stopSpeaking } from "../lib/audio";
import { sfx } from "../lib/sfx";
import { api } from "../lib/tauri";
import { getTranslations } from "../lib/i18n";
import type { FsrsCardView, Lesson, MistakeRow } from "../lib/types";
import { buildCourseGlossary, tokenizeForHints } from "../lib/wordGlossary";
import { useAppStore } from "../store/useAppStore";
import { InteractiveText, WordHintCue } from "../components/InteractiveText";
import { PicoMascot } from "../components/PicoMascot";
import { ACCENT_CHARS } from "../components/ExerciseViews";
import {
  FlatBadge,
  PageHeader,
  ProgressBar,
  SegmentedTabs,
  type SegmentedTabItem,
} from "../components/ui/Primitives";
import {
  AlertCircleIcon,
  ArrowLeftIcon,
  BookOpenIcon,
  BrainIcon,
  CheckCircleIcon,
  CheckIcon,
  ChevronRightIcon,
  EmblemIcon,
  FlagBadge,
  InfinityIcon,
  MicIcon,
  RotateCcwIcon,
  SearchIcon,
  TimerIcon,
  TurtleIcon,
  VolumeIcon,
  XCircleIcon,
  XIcon,
  ZapIcon,
} from "../components/icons";
import {
  AnimatedCounter,
  ConfettiBurst,
  RadialScoreGauge,
  SoundWaveBars,
} from "../components/MotionPrimitives";
import {
  EASE_OUT_EXPO,
  SPRING_BOUNCY,
  SPRING_SNAPPY,
  STAGGER_CONTAINER,
  STAGGER_ITEM,
  TAB_TRANSITION,
} from "../lib/motion";

type PracticeSubtab = "review" | "mistakes" | "madness" | "vocab";
type VocabFilter = "all" | "due" | "mastered";
type AdaptiveMixMode = "smart" | "listening" | "speaking" | "review";

interface MadnessTile {
  id: string;
  text: string;
}

interface MadnessPoolItem {
  id: string;
  word: string;
  translation: string;
}

interface DrillFeedback {
  correct: boolean;
  almost?: boolean;
  xpAwarded?: number;
  title: string;
  detail: string;
}

export const PracticePage: React.FC = () => {
  const { boot, activeLesson, activeStory, refresh, showToast, startLesson } = useAppStore();
  const [subtab, setSubtab] = useState<PracticeSubtab>("review");
  const overlayOpen = Boolean(activeLesson || activeStory);
  const fsrsSubmittingRef = useRef(false);
  const madnessClaimRef = useRef(false);
  const [dueCards, setDueCards] = useState<FsrsCardView[]>([]);
  const [allVocab, setAllVocab] = useState<FsrsCardView[]>([]);
  const [mistakes, setMistakes] = useState<MistakeRow[]>([]);

  // FSRS Review state
  const [cardIdx, setCardIdx] = useState(0);
  const [sessionTotal, setSessionTotal] = useState(0);
  const [reviewedInSession, setReviewedInSession] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [submittingFsrs, setSubmittingFsrs] = useState(false);
  const [fsrsComplete, setFsrsComplete] = useState(false);
  const [fsrsConfettiKey, setFsrsConfettiKey] = useState(0);

  // Audio playback & concurrency refs
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const speakSeqRef = useRef(0);
  const loadSeqRef = useRef(0);
  const drillSessionRef = useRef(0);
  const advancingRef = useRef(false);
  const mountedRef = useRef(true);

  // Mistake Drill Mode state
  const [drilling, setDrilling] = useState(false);
  const [drillQueue, setDrillQueue] = useState<ParsedMistakeDrill[]>([]);
  const [drillIdx, setDrillIdx] = useState(0);
  const [drillSelected, setDrillSelected] = useState("");
  const [drillPickedIds, setDrillPickedIds] = useState<string[]>([]);
  const [drillTyped, setDrillTyped] = useState("");
  const [drillFeedback, setDrillFeedback] = useState<DrillFeedback | null>(null);
  const [drillCombo, setDrillCombo] = useState(0);
  const [drillResolvedCount, setDrillResolvedCount] = useState(0);
  const [drillAttempted, setDrillAttempted] = useState(0);
  const [drillCorrectCount, setDrillCorrectCount] = useState(0);
  const [drillXpEarned, setDrillXpEarned] = useState(0);
  const [drillComplete, setDrillComplete] = useState(false);
  const [drillConfettiKey, setDrillConfettiKey] = useState(0);
  const [drillGrading, setDrillGrading] = useState(false);
  const [drillAdvancing, setDrillAdvancing] = useState(false);
  const [resolvingId, setResolvingId] = useState<number | null>(null);
  const drillStartRef = useRef(Date.now());
  const drillInputRef = useRef<HTMLTextAreaElement | null>(null);

  // Match Madness state
  const [madnessStarted, setMadnessStarted] = useState(false);
  const [madnessTime, setMadnessTime] = useState(90);
  const [madnessScore, setMadnessScore] = useState(0);
  const [madnessCombo, setMadnessCombo] = useState(0);
  const [madnessBestCombo, setMadnessBestCombo] = useState(0);
  const [madnessMatched, setMadnessMatched] = useState(0);
  const [madnessComboPopKey, setMadnessComboPopKey] = useState(0);
  const [madnessLastGain, setMadnessLastGain] = useState(0);
  const [madnessLeft, setMadnessLeft] = useState<MadnessTile[]>([]);
  const [madnessRight, setMadnessRight] = useState<MadnessTile[]>([]);
  const [madnessPool, setMadnessPool] = useState<MadnessPoolItem[]>([]);
  const [selL, setSelL] = useState<string | null>(null);
  const [selR, setSelR] = useState<string | null>(null);
  const [madnessErrorPair, setMadnessErrorPair] = useState<[string, string] | null>(null);
  const [madnessDone, setMadnessDone] = useState(false);
  const [madnessConfettiKey, setMadnessConfettiKey] = useState(0);
  const [madnessClaimed, setMadnessClaimed] = useState(false);
  const [madnessClaiming, setMadnessClaiming] = useState(false);
  const madnessErrTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Vocabulary Explorer state
  const [search, setSearch] = useState("");
  const [vocabFilter, setVocabFilter] = useState<VocabFilter>("all");

  const profile = boot?.profile;
  const course = boot?.active_course;
  const courseId = course?.id;
  const courseIdRef = useRef(courseId);
  courseIdRef.current = courseId;
  const t = getTranslations(profile?.ui_lang || "pt-BR");
  const isPt = profile?.ui_lang !== "en";
  const glossary = useMemo(
    () => buildCourseGlossary(boot?.active_course),
    [boot?.active_course]
  );

  const playPhrase = useCallback(
    async (key: string, text: string, lang: string, opts?: { slow?: boolean; voiceId?: number }) => {
      if (!text.trim()) return;
      const mySeq = ++speakSeqRef.current;
      setSpeakingId(key);
      try {
        await speakText(text, lang, opts);
      } finally {
        if (mountedRef.current && speakSeqRef.current === mySeq) {
          setSpeakingId(null);
        }
      }
    },
    []
  );

  const loadPracticeData = useCallback(async () => {
    if (!courseId) return;
    const seq = ++loadSeqRef.current;
    const [due, vocab, mList] = await Promise.all([
      api.getFsrsDueCards(courseId, 30),
      api.getAllVocab(courseId),
      api.getMistakes(courseId),
    ]);
    if (!mountedRef.current || loadSeqRef.current !== seq) return;
    setDueCards(due);
    setCardIdx(0);
    setFlipped(false);
    setAllVocab(vocab);
    setMistakes(mList);
    setSessionTotal((prev) => (prev === 0 ? due.length : prev));
  }, [courseId]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      stopSpeaking();
      if (madnessErrTimerRef.current) {
        clearTimeout(madnessErrTimerRef.current);
        madnessErrTimerRef.current = null;
      }
    };
  }, []);

  // Reset all practice states cleanly on course switch
  useEffect(() => {
    stopSpeaking();
    setSpeakingId(null);
    drillSessionRef.current += 1;
    advancingRef.current = false;
    if (madnessErrTimerRef.current) {
      clearTimeout(madnessErrTimerRef.current);
      madnessErrTimerRef.current = null;
    }

    setDueCards([]);
    setAllVocab([]);
    setMistakes([]);

    setCardIdx(0);
    setFlipped(false);
    setFsrsComplete(false);
    setReviewedInSession(0);
    setSessionTotal(0);

    setDrilling(false);
    setDrillQueue([]);
    setDrillIdx(0);
    setDrillSelected("");
    setDrillPickedIds([]);
    setDrillTyped("");
    setDrillFeedback(null);
    setDrillCombo(0);
    setDrillResolvedCount(0);
    setDrillAttempted(0);
    setDrillCorrectCount(0);
    setDrillXpEarned(0);
    setDrillComplete(false);
    setDrillGrading(false);
    setDrillAdvancing(false);

    setMadnessStarted(false);
    setMadnessDone(false);
    setMadnessTime(90);
    setMadnessClaimed(false);
    setMadnessClaiming(false);
    setMadnessErrorPair(null);
    setSelL(null);
    setSelR(null);

    loadPracticeData().catch(() => {});
  }, [courseId, loadPracticeData]);

  // Reload practice data immediately after finishing an overlaid lesson (e.g. Speech Drill)
  const prevActiveLessonRef = useRef(activeLesson);
  useEffect(() => {
    const wasInLesson = prevActiveLessonRef.current !== null;
    prevActiveLessonRef.current = activeLesson;
    if (wasInLesson && activeLesson === null) {
      loadPracticeData().catch(() => {});
    }
  }, [activeLesson, loadPracticeData]);

  // Match Madness countdown timer (pure state updater; ticks only while active on madness subtab)
  useEffect(() => {
    if (overlayOpen || subtab !== "madness" || !madnessStarted || madnessDone) return;
    const id = setInterval(() => {
      setMadnessTime((tLeft) => Math.max(0, tLeft - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [overlayOpen, subtab, madnessStarted, madnessDone]);

  // Match Madness completion side effects (StrictMode-safe dedicated effect)
  useEffect(() => {
    if (overlayOpen || !madnessStarted || madnessDone || madnessTime !== 0) return;
    setMadnessDone(true);
    if (madnessMatched > 0) {
      setMadnessConfettiKey((k) => k + 1);
    }
    sfx.complete();
  }, [overlayOpen, madnessStarted, madnessDone, madnessTime, madnessMatched]);

  const currentCard = dueCards[cardIdx] ?? null;
  const currentDrill = drilling && !drillComplete ? drillQueue[drillIdx] ?? null : null;

  const handleFsrsRate = useCallback(
    async (rating: number) => {
      if (!currentCard || fsrsSubmittingRef.current || overlayOpen) return;
      fsrsSubmittingRef.current = true;
      const ratingCourseId = courseIdRef.current;
      setSubmittingFsrs(true);
      sfx.tap();
      stopSpeaking();
      try {
        await api.submitFsrsReview(currentCard.card_id, rating);
        if (!mountedRef.current || courseIdRef.current !== ratingCourseId) return;
        setReviewedInSession((r) => r + 1);
        setFlipped(false);
        if (cardIdx + 1 >= dueCards.length) {
          await loadPracticeData();
          if (!mountedRef.current || courseIdRef.current !== ratingCourseId) return;
          setCardIdx(0);
          setFsrsComplete(true);
          setFsrsConfettiKey((k) => k + 1);
          sfx.complete();
          await refresh();
        } else {
          setCardIdx((i) => i + 1);
          await refresh();
        }
      } catch (e) {
        if (mountedRef.current) showToast(String(e));
      } finally {
        fsrsSubmittingRef.current = false;
        if (mountedRef.current) setSubmittingFsrs(false);
      }
    },
    [currentCard, overlayOpen, cardIdx, dueCards.length, loadPracticeData, refresh, showToast]
  );

  const handleFlipCard = useCallback(() => {
    if (!currentCard || !course) return;
    sfx.tap();
    if (
      document.activeElement instanceof HTMLElement &&
      document.activeElement.closest("[data-fsrs-card='true']")
    ) {
      document.activeElement.blur();
    }
    const next = !flipped;
    setFlipped(next);
    if (next && profile?.auto_play_audio) {
      playPhrase(`card_${currentCard.card_id}`, currentCard.word, course.tts_lang);
    }
  }, [currentCard, course, flipped, profile?.auto_play_audio, playPhrase]);

  // Keyboard shortcuts for FSRS 3D card (Space to flip, 1-4 to rate, R to replay)
  useEffect(() => {
    if (overlayOpen || subtab !== "review" || fsrsComplete || !currentCard) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const { activeLesson, activeStory } = useAppStore.getState();
      if (activeLesson || activeStory || e.defaultPrevented) return;
      if (e.repeat || e.isComposing || e.keyCode === 229) return;
      const targetEl = e.target as HTMLElement | null;
      const tag = targetEl?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      if (e.code === "Space" || e.key === " ") {
        if (
          tag === "BUTTON" &&
          (targetEl?.dataset.fsrsAction === "true" ||
            targetEl?.dataset.lessonAux === "true")
        ) {
          return;
        }
        e.preventDefault();
        handleFlipCard();
        return;
      }

      if (
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey &&
        (e.key === "r" || e.key === "R")
      ) {
        if (course) {
          e.preventDefault();
          playPhrase(
            flipped ? `card_back_${currentCard.card_id}` : `card_${currentCard.card_id}`,
            currentCard.word,
            course.tts_lang
          );
        }
        return;
      }

      if (flipped && !submittingFsrs && ["1", "2", "3", "4"].includes(e.key)) {
        e.preventDefault();
        handleFsrsRate(Number(e.key));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    overlayOpen,
    subtab,
    fsrsComplete,
    currentCard,
    flipped,
    submittingFsrs,
    handleFlipCard,
    handleFsrsRate,
    course,
    playPhrase,
  ]);

  // Current drill answer helpers
  const currentDrillAnswer = useMemo(() => {
    if (!currentDrill) return "";
    if (currentDrill.mode === "choice") return drillSelected;
    if (currentDrill.mode === "word_bank") {
      return drillPickedIds
        .map((pid) => currentDrill.wordBank.find((b) => b.id === pid)?.word ?? "")
        .filter(Boolean)
        .join(" ");
    }
    return drillTyped;
  }, [currentDrill, drillSelected, drillPickedIds, drillTyped]);

  const canSubmitDrill = Boolean(currentDrill && currentDrillAnswer.trim().length > 0 && !drillFeedback && !drillGrading);

  const submitDrillCheck = useCallback(async () => {
    if (!currentDrill || !canSubmitDrill) return;
    const myDrillSession = drillSessionRef.current;
    setDrillGrading(true);
    setDrillAttempted((a) => a + 1);

    let isCorrect: boolean;
    let isAlmost = false;
    let detail = currentDrill.explanation;

    try {
      if (currentDrill.mode === "choice") {
        isCorrect = currentDrill.acceptedAnswers.some(
          (a) => a.trim().toLowerCase() === currentDrillAnswer.trim().toLowerCase()
        );
        if (!isCorrect) {
          detail = currentDrill.acceptedAnswers[0] || currentDrill.mistake.expected_answer;
        }
      } else {
        try {
          const graded = await api.gradeTextAnswer(currentDrillAnswer, currentDrill.acceptedAnswers);
          isCorrect = graded.correct;
          isAlmost = graded.status === "accent_note" || graded.status === "typo_note";
          detail = (isPt ? graded.message_pt : graded.message_en) || detail;
        } catch {
          const normUser = normalizeLocalAnswer(currentDrillAnswer);
          isCorrect = currentDrill.acceptedAnswers.some(
            (a) => normalizeLocalAnswer(a) === normUser
          );
          if (!isCorrect) {
            detail = currentDrill.acceptedAnswers[0] || currentDrill.mistake.expected_answer;
          }
        }
      }

      if (!mountedRef.current || drillSessionRef.current !== myDrillSession) return;

      if (isCorrect) {
        const nextCombo = drillCombo + 1;
        setDrillCombo(nextCombo);
        setDrillCorrectCount((c) => c + 1);
        sfx.correct(nextCombo);

        let xpAwarded = 0;
        if (!currentDrill.mistake.resolved) {
          try {
            await api.resolveMistake(currentDrill.mistake.id);
            if (!mountedRef.current || drillSessionRef.current !== myDrillSession) return;
            xpAwarded = 5;
            setDrillResolvedCount((r) => r + 1);
            setDrillXpEarned((xp) => xp + 5);
            setDrillQueue((q) =>
              q.map((item) =>
                item.mistake.id === currentDrill.mistake.id
                  ? { ...item, mistake: { ...item.mistake, resolved: true } }
                  : item
              )
            );
          } catch (err) {
            if (mountedRef.current && drillSessionRef.current === myDrillSession) {
              showToast(
                isPt
                  ? `Não foi possível salvar a resolução do erro: ${String(err)}`
                  : `Could not resolve mistake: ${String(err)}`
              );
            }
          }
        }

        if (!mountedRef.current || drillSessionRef.current !== myDrillSession) return;
        setDrillFeedback({
          correct: true,
          almost: isAlmost,
          xpAwarded,
          title: isAlmost ? t.lesson.almostTitle : t.lesson.correctTitle,
          detail,
        });
      } else {
        setDrillCombo(0);
        sfx.wrong();
        if (!currentDrill.retried) {
          setDrillQueue((q) => [
            ...q,
            {
              ...currentDrill,
              uid: `${currentDrill.uid}_retry_${q.length}`,
              retried: true,
            },
          ]);
        }
        setDrillFeedback({
          correct: false,
          title: t.lesson.wrongTitle,
          detail: currentDrill.acceptedAnswers[0] || currentDrill.mistake.expected_answer || detail,
        });
      }
    } finally {
      if (mountedRef.current) setDrillGrading(false);
    }
  }, [currentDrill, canSubmitDrill, currentDrillAnswer, drillCombo, isPt, showToast, t.lesson]);

  const advanceDrill = useCallback(async () => {
    if (advancingRef.current) return;
    advancingRef.current = true;
    const myDrillSession = drillSessionRef.current;
    sfx.tap();
    stopSpeaking();

    try {
      if (drillIdx + 1 >= drillQueue.length) {
        setDrillAdvancing(true);
        const secs = Math.max(8, Math.round((Date.now() - drillStartRef.current) / 1000));
        const bonusXp = drillResolvedCount > 0 ? 10 : 0;
        if (bonusXp > 0) {
          try {
            await api.recordPracticeXp(bonusXp, 0, secs);
            if (mountedRef.current && drillSessionRef.current === myDrillSession) {
              setDrillXpEarned((xp) => xp + bonusXp);
            }
          } catch {
            // Graceful fallback if offline invoke unavailable
          }
        }
        if (!mountedRef.current || drillSessionRef.current !== myDrillSession) return;
        if (drillResolvedCount > 0) {
          sfx.complete();
          setDrillConfettiKey((k) => k + 1);
        }
        setDrillComplete(true);
        setDrillSelected("");
        setDrillPickedIds([]);
        setDrillTyped("");
        await loadPracticeData();
        await refresh();
      } else {
        setDrillFeedback(null);
        setDrillSelected("");
        setDrillPickedIds([]);
        setDrillTyped("");
        setDrillIdx((i) => i + 1);
      }
    } finally {
      advancingRef.current = false;
      if (mountedRef.current) setDrillAdvancing(false);
    }
  }, [drillIdx, drillQueue.length, drillResolvedCount, loadPracticeData, refresh]);

  // Keyboard shortcuts during inline Mistake Drill
  useEffect(() => {
    if (overlayOpen || subtab !== "mistakes" || !drilling || drillComplete || !currentDrill) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const { activeLesson, activeStory } = useAppStore.getState();
      if (activeLesson || activeStory || e.defaultPrevented) return;
      if (e.repeat || e.isComposing || e.keyCode === 229) return;
      const targetEl = e.target as HTMLElement | null;
      const tag = targetEl?.tagName;

      if (e.key === "Enter" && !e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey) {
        // Avoid hijacking Enter when focused on a non-primary button
        if (tag === "BUTTON" && targetEl?.dataset.drillPrimary !== "true") {
          return;
        }
        if (drillFeedback) {
          e.preventDefault();
          advanceDrill();
        } else if (canSubmitDrill) {
          e.preventDefault();
          submitDrillCheck();
        }
        return;
      }

      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      if (
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey &&
        (e.key === "r" || e.key === "R") &&
        currentDrill.audioText &&
        course
      ) {
        e.preventDefault();
        playPhrase(
          `drill_ref_${currentDrill.uid}`,
          currentDrill.audioText,
          course.tts_lang,
          { voiceId: currentDrill.voiceId }
        );
        return;
      }

      if (
        currentDrill.mode === "choice" &&
        !drillFeedback &&
        ["1", "2", "3", "4"].includes(e.key)
      ) {
        const opt = currentDrill.options[Number(e.key) - 1];
        if (opt && course) {
          e.preventDefault();
          sfx.tap();
          setDrillSelected(opt.text);
          if (canSpeakDrillOption(currentDrill, opt.text, course.tts_lang)) {
            playPhrase(`drill_opt_${opt.text}`, opt.text, course.tts_lang);
          }
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    overlayOpen,
    subtab,
    drilling,
    drillComplete,
    currentDrill,
    drillFeedback,
    canSubmitDrill,
    advanceDrill,
    submitDrillCheck,
    course,
    playPhrase,
  ]);

  // Auto-play audio for listening/dictation drill questions (gated on mistakes subtab)
  const currentDrillUid = currentDrill?.uid;
  const currentDrillAudio = currentDrill?.audioText;
  const currentDrillKind = currentDrill?.exercise?.kind;
  const currentDrillVoiceId = currentDrill?.voiceId;
  const courseTtsLang = course?.tts_lang;

  useEffect(() => {
    if (
      overlayOpen ||
      subtab !== "mistakes" ||
      !drilling ||
      drillComplete ||
      !currentDrillUid ||
      !currentDrillAudio ||
      !courseTtsLang ||
      !profile?.auto_play_audio
    ) {
      return;
    }
    if (
      currentDrillKind === "listen_select" ||
      currentDrillKind === "listen_type" ||
      currentDrillKind === "speak_repeat"
    ) {
      playPhrase(`drill_auto_${currentDrillUid}`, currentDrillAudio, courseTtsLang, {
        voiceId: currentDrillVoiceId,
      });
    }
    return () => {
      stopSpeaking();
    };
  }, [
    overlayOpen,
    subtab,
    drilling,
    drillComplete,
    currentDrillUid,
    currentDrillAudio,
    currentDrillKind,
    currentDrillVoiceId,
    courseTtsLang,
    profile?.auto_play_audio,
    playPhrase,
  ]);

  // Derived Vocab Explorer metrics (always called unconditionally before early return)
  const nowSec = useMemo(() => Math.floor(Date.now() / 1000), [allVocab]);
  const dueCardIdSet = useMemo(() => new Set(dueCards.map((c) => c.card_id)), [dueCards]);

  const vocabCounts = useMemo(() => {
    let dueCount = 0;
    let masteredCount = 0;
    for (const v of allVocab) {
      if (dueCardIdSet.has(v.card_id) || v.due_at <= nowSec) dueCount += 1;
      if (v.mastery >= 70) masteredCount += 1;
    }
    return { all: allVocab.length, due: dueCount, mastered: masteredCount };
  }, [allVocab, dueCardIdSet, nowSec]);

  const filteredVocab = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allVocab.filter((v) => {
      const isDue = dueCardIdSet.has(v.card_id) || v.due_at <= nowSec;
      const isMastered = v.mastery >= 70;
      if (vocabFilter === "due" && !isDue) return false;
      if (vocabFilter === "mastered" && !isMastered) return false;
      if (!q) return true;
      return (
        v.word.toLowerCase().includes(q) ||
        v.translation.toLowerCase().includes(q) ||
        v.phonetic.toLowerCase().includes(q) ||
        v.example_sentence.toLowerCase().includes(q)
      );
    });
  }, [allVocab, dueCardIdSet, nowSec, vocabFilter, search]);

  const speechExercises = useMemo(
    () =>
      (course?.units ?? [])
        .flatMap((u) => u.lessons)
        .flatMap((l) => l.exercises)
        .filter(
          (ex) =>
            ex.kind === "speak_repeat" ||
            ex.kind === "listen_select" ||
            ex.kind === "listen_type"
        )
        .slice(0, 6),
    [course?.units]
  );

  const currentCardHasExampleHints = useMemo(() => {
    if (!currentCard?.example_sentence || !course?.tts_lang) return false;
    return tokenizeForHints(
      currentCard.example_sentence,
      course.tts_lang,
      glossary
    ).some((tok) => tok.clickable);
  }, [currentCard?.example_sentence, course?.tts_lang, glossary]);

  const currentDrillHasTargetHints = useMemo(() => {
    if (!currentDrill?.sourceText || !course?.tts_lang) return false;
    const isTarget = isExerciseSourceTargetLang(
      currentDrill.exercise,
      currentDrill.promptText,
      currentDrill.acceptedAnswers[0] || currentDrill.mistake.expected_answer || "",
      course.tts_lang,
      course.from_lang
    );
    if (!isTarget) return false;
    const cleanText =
      currentDrill.exercise?.kind === "fill_blank"
        ? currentDrill.sourceText.replace(/___+/g, " ")
        : currentDrill.sourceText;
    return tokenizeForHints(cleanText, course.tts_lang, glossary, {
      blockedAnswers: currentDrill.acceptedAnswers,
    }).some((tok) => tok.clickable);
  }, [currentDrill, course?.tts_lang, course?.from_lang, glossary]);

  const vocabHasExampleHints = useMemo(() => {
    if (!course?.tts_lang) return false;
    return filteredVocab.some(
      (v) =>
        Boolean(v.example_sentence?.trim()) &&
        tokenizeForHints(v.example_sentence, course.tts_lang, glossary).some(
          (tok) => tok.clickable
        )
    );
  }, [filteredVocab, course?.tts_lang, glossary]);

  if (!boot || !profile || !course) return null;

  const handleLaunchAdaptiveMix = (mode: AdaptiveMixMode) => {
    sfx.tap();
    const mixLesson = buildAdaptiveMixLesson({
      course,
      mode,
      isPt,
      lessonProgress: boot.lesson_progress,
      mistakes,
      vocabCards: allVocab,
    });
    if (!mixLesson || mixLesson.exercises.length === 0) {
      showToast(
        isPt
          ? "Nenhum exercício disponível para este modo neste curso ainda."
          : "No exercises available for this mode in this course yet."
      );
      return;
    }
    startLesson(mixLesson, false);
  };

  const mixModes: {
    mode: AdaptiveMixMode;
    label: string;
    meta: string;
    icon: React.ReactNode;
    cardTone: string;
    iconTone: string;
  }[] = [
    {
      mode: "smart",
      label: t.practice.mixSmart,
      meta: isPt ? "Adaptativo" : "Adaptive",
      icon: <ZapIcon size={18} filled />,
      cardTone: "hover:border-[var(--teal)]",
      iconTone: "bg-[var(--teal-soft)] border-[var(--teal)]/25 text-[var(--teal-ink)]",
    },
    {
      mode: "listening",
      label: t.practice.mixListening,
      meta: course.tts_lang.toUpperCase(),
      icon: <VolumeIcon size={18} filled />,
      cardTone: "hover:border-[var(--cobalt)]",
      iconTone: "bg-[var(--cobalt-soft)] border-[var(--cobalt)]/25 text-[var(--cobalt-ink)]",
    },
    {
      mode: "speaking",
      label: t.practice.mixSpeaking,
      meta: "ASR",
      icon: <MicIcon size={18} filled />,
      cardTone: "hover:border-[var(--success)]",
      iconTone: "bg-[var(--success-soft)] border-[var(--success)]/25 text-[var(--success-ink)]",
    },
    {
      mode: "review",
      label: t.practice.mixReview,
      meta:
        mistakes.length > 0
          ? `${mistakes.length} ${isPt ? "erros" : "mistakes"}`
          : dueCards.length > 0
          ? `${dueCards.length} FSRS`
          : isPt
          ? "Geral"
          : "All units",
      icon: <RotateCcwIcon size={18} />,
      cardTone: "hover:border-[var(--mango)]",
      iconTone: "bg-[var(--mango-soft)] border-[var(--mango)]/25 text-[var(--mango-ink)]",
    },
  ];

  const handleLaunchSpeechDrill = () => {
    sfx.tap();
    if (speechExercises.length === 0) {
      showToast(isPt ? "Nenhum exercício de áudio neste curso." : "No audio exercises in this course.");
      return;
    }
    const drillLesson: Lesson = {
      id: `${course.id}_speech_drill`,
      title_pt: t.practice.speechLab,
      title_en: t.practice.speechLab,
      kind: "practice",
      icon: "mic_studio",
      xp_reward: 25,
      vocab_items: [],
      exercises: speechExercises,
    };
    startLesson(drillLesson, false);
  };

  const buildMadnessPool = (): MadnessPoolItem[] => {
    const words = new Set<string>();
    const translations = new Set<string>();
    const pool: MadnessPoolItem[] = [];
    const items = [...course.units.flatMap((unit) => unit.lessons.flatMap((lesson) => lesson.vocab_items)), ...allVocab];
    for (const item of items) {
      const key = item.word.trim().toLowerCase();
      const translation = normalizeLocalAnswer(item.translation);
      if (!key || !translation || words.has(key) || translations.has(translation)) continue;
      words.add(key);
      translations.add(translation);
      pool.push({ id: key, word: item.word, translation: item.translation });
    }
    return pool;
  };

  const startMadness = () => {
    if (madnessErrTimerRef.current) {
      clearTimeout(madnessErrTimerRef.current);
      madnessErrTimerRef.current = null;
    }
    const pool = buildMadnessPool();
    if (pool.length === 0) {
      showToast(
        isPt
          ? "Complete uma lição primeiro para desbloquear palavras no Sprint."
          : "Complete a lesson first to unlock words for Match Sprint."
      );
      return;
    }
    const initialChunk = randomShuffle(pool).slice(0, Math.min(5, pool.length));
    setMadnessPool(pool);
    setMadnessLeft(randomShuffle(initialChunk.map((v) => ({ id: v.id, text: v.word }))));
    setMadnessRight(randomShuffle(initialChunk.map((v) => ({ id: v.id, text: v.translation }))));
    setMadnessTime(90);
    setMadnessScore(0);
    setMadnessCombo(0);
    setMadnessBestCombo(0);
    setMadnessMatched(0);
    setMadnessComboPopKey(0);
    setMadnessLastGain(0);
    setMadnessDone(false);
    setMadnessClaimed(false);
    setMadnessClaiming(false);
    setMadnessErrorPair(null);
    setSelL(null);
    setSelR(null);
    setMadnessStarted(true);
  };

  const evaluateMadnessPick = (l: string | null, r: string | null) => {
    if (!l || !r || madnessDone) return;

    if (l === r) {
      const nextCombo = madnessCombo + 1;
      const gain = 10 + Math.min(24, nextCombo * 3);
      sfx.correct(nextCombo);
      setMadnessCombo(nextCombo);
      setMadnessBestCombo((best) => Math.max(best, nextCombo));
      setMadnessMatched((m) => m + 1);
      setMadnessScore((s) => s + gain);
      setMadnessLastGain(gain);
      if (nextCombo >= 2) {
        setMadnessComboPopKey((k) => k + 1);
      }

      const leftIdx = madnessLeft.findIndex((x) => x.id === l);
      const rightIdx = madnessRight.findIndex((x) => x.id === r);
      const remainingLeft = madnessLeft.filter((x) => x.id !== l);
      const remainingRight = madnessRight.filter((x) => x.id !== r);
      const visibleIds = new Set(remainingLeft.map((x) => x.id));
      const candidates = madnessPool.filter((p) => !visibleIds.has(p.id) && p.id !== l);

      if (candidates.length > 0 && leftIdx !== -1 && rightIdx !== -1) {
        const pick = candidates[Math.floor(Math.random() * candidates.length)];
        const nextLeft = [...madnessLeft];
        const nextRight = [...madnessRight];
        nextLeft[leftIdx] = { id: pick.id, text: pick.word };
        nextRight[rightIdx] = { id: pick.id, text: pick.translation };
        setMadnessLeft(nextLeft);
        setMadnessRight(nextRight);
      } else if (remainingLeft.length > 0) {
        setMadnessLeft(remainingLeft);
        setMadnessRight(remainingRight);
      } else {
        const wave = randomShuffle(madnessPool).slice(0, Math.min(5, madnessPool.length));
        setMadnessLeft(randomShuffle(wave.map((v) => ({ id: v.id, text: v.word }))));
        setMadnessRight(randomShuffle(wave.map((v) => ({ id: v.id, text: v.translation }))));
      }
    } else {
      sfx.wrong();
      setMadnessCombo(0);
      setMadnessErrorPair([l, r]);
      if (madnessErrTimerRef.current) clearTimeout(madnessErrTimerRef.current);
      madnessErrTimerRef.current = setTimeout(() => {
        if (mountedRef.current) setMadnessErrorPair(null);
      }, 420);
    }

    setSelL(null);
    setSelR(null);
  };

  const startMistakeDrill = () => {
    if (mistakes.length === 0) return;
    sfx.tap();
    stopSpeaking();
    drillSessionRef.current += 1;
    advancingRef.current = false;
    const queue = mistakes.map((m) => parseMistakeForDrill(m, isPt));
    setDrillQueue(queue);
    setDrillIdx(0);
    setDrillSelected("");
    setDrillPickedIds([]);
    setDrillTyped("");
    setDrillFeedback(null);
    setDrillCombo(0);
    setDrillResolvedCount(0);
    setDrillAttempted(0);
    setDrillCorrectCount(0);
    setDrillXpEarned(0);
    setDrillComplete(false);
    setDrillAdvancing(false);
    drillStartRef.current = Date.now();
    setDrilling(true);
  };

  const remainingFsrsCount = fsrsComplete ? 0 : Math.max(0, dueCards.length - cardIdx);

  const subtabs: SegmentedTabItem<PracticeSubtab>[] = [
    {
      id: "review",
      label: t.practice.tabReview,
      badge: remainingFsrsCount > 0 ? remainingFsrsCount : undefined,
      badgeTone: "brand",
      icon: (active) => (
        <BrainIcon size={17} filled={active} className={active ? "text-[var(--teal)]" : ""} />
      ),
    },
    {
      id: "mistakes",
      label: t.practice.tabMistakes,
      badge: mistakes.length > 0 ? mistakes.length : undefined,
      badgeTone: "danger",
      icon: (active) => (
        <AlertCircleIcon size={17} filled={active} className={active ? "text-[var(--coral)]" : ""} />
      ),
    },
    {
      id: "madness",
      label: t.practice.tabMatch,
      icon: (active) => (
        <ZapIcon size={17} filled={active} className={active ? "text-[var(--mango)]" : ""} />
      ),
    },
    {
      id: "vocab",
      label: t.practice.tabVocab,
      badge: allVocab.length > 0 ? allVocab.length : undefined,
      badgeTone: "accent",
      icon: (active) => (
        <BookOpenIcon size={17} filled={active} className={active ? "text-[var(--cobalt)]" : ""} />
      ),
    },
  ];

  const fsrsProgressPct =
    sessionTotal > 0 ? Math.min(100, Math.round((reviewedInSession / sessionTotal) * 100)) : 0;

  const drillSourceIsTarget = currentDrill
    ? isExerciseSourceTargetLang(
        currentDrill.exercise,
        currentDrill.promptText,
        currentDrill.acceptedAnswers[0] || currentDrill.mistake.expected_answer || "",
        course.tts_lang,
        course.from_lang
      )
    : false;

  return (
    <div className="flex flex-col gap-5">
      <ConfettiBurst triggerKey={fsrsConfettiKey} />
      <ConfettiBurst triggerKey={drillConfettiKey} />
      <ConfettiBurst triggerKey={madnessConfettiKey} />

      {/* Practice Hub Header */}
      <PageHeader
        title={t.practice.title}
        subtitle={t.practice.subtitle}
        leading={
          <div className="icon-plinth p-2 rounded-2xl flex items-center justify-center">
            <FlagBadge code={course.flag} size={26} />
          </div>
        }
        action={speechExercises.length > 0 &&
          <button
            type="button"
            onClick={handleLaunchSpeechDrill}
            className="btn-tactile btn-success self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold shrink-0"
          >
            <MicIcon size={16} filled />
            <span>{t.practice.speechLab}</span>
            <span className="px-2 py-0.5 rounded-md bg-black/20 text-[11px] font-bold">
              +25 XP
            </span>
          </button>
        }
      />

      {/* Daily Mix & Endless Practice Strip */}
      <section className="card-surface p-4 sm:p-5 flex flex-col gap-3.5">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-3 min-w-0">
            <div className="icon-plinth w-11 h-11 rounded-xl bg-[var(--teal-soft)] border-[var(--teal)]/30 text-[var(--teal)] flex items-center justify-center shrink-0">
              <InfinityIcon size={20} filled />
            </div>
            <div className="min-w-0">
              <h3 className="font-display text-base sm:text-lg font-bold leading-tight text-[var(--ink)]">
                {t.practice.mixTitle}
              </h3>
              <p className="text-xs font-medium text-[var(--ink-muted)] mt-0.5">
                {t.practice.mixSub}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {mixModes.map((item) => (
            <motion.button
              key={item.mode}
              type="button"
              whileHover={{ y: -2 }}
              whileTap={{ y: 2, scale: 0.985 }}
              transition={SPRING_SNAPPY}
              onClick={() => handleLaunchAdaptiveMix(item.mode)}
              className={`group tile-tactile p-3.5 flex items-center justify-between gap-3 text-left ${item.cardTone}`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className={`icon-plinth w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 transition-transform duration-150 group-hover:scale-105 ${item.iconTone}`}
                >
                  {item.icon}
                </span>
                <div className="min-w-0">
                  <span className="font-display font-bold text-sm text-[var(--ink)] block truncate">
                    {item.label}
                  </span>
                  <span className="text-xs font-semibold text-[var(--ink-muted)]">
                    {item.meta}
                  </span>
                </div>
              </div>
              <ChevronRightIcon
                size={16}
                className="text-[var(--ink-muted)] shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[var(--ink)]"
              />
            </motion.button>
          ))}
        </div>
      </section>

      {/* Gliding Subtab Navigation */}
      <SegmentedTabs<PracticeSubtab>
        items={subtabs}
        value={subtab}
        onChange={(nextTab) => {
          sfx.tap();
          stopSpeaking();
          setSpeakingId(null);
          setSubtab(nextTab);
        }}
        ariaLabel={t.practice.title}
        columnsClass="grid grid-cols-2 sm:grid-cols-4"
      />

      {/* Active Subtab Content */}
      <AnimatePresence mode="wait">
        {subtab === "review" && (
          <motion.div
            key="tab-review"
            variants={TAB_TRANSITION}
            initial="initial"
            animate="animate"
            exit="exit"
            className="flex flex-col gap-4"
          >
            {/* FSRS Queue Status Bar */}
            <div className="card-surface p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-2.5">
                  <div className="icon-plinth w-10 h-10 rounded-xl bg-[var(--teal-soft)] border-[var(--teal)]/25 text-[var(--teal)] flex items-center justify-center shrink-0">
                    <BrainIcon size={20} filled />
                  </div>
                  <div>
                    <h3 className="font-display text-base font-bold leading-tight">
                      {t.practice.fsrsTitle}
                    </h3>
                    <p className="text-xs font-medium text-[var(--ink-muted)]">
                      {fsrsComplete ? (
                        <>
                          {reviewedInSession}{" "}
                          {isPt ? "revisados nesta sessão" : "reviewed this session"}
                        </>
                      ) : (
                        <>
                          {t.practice.dueQueue}:{" "}
                          <span className="text-[var(--teal-ink)] font-bold tabular-nums">
                            {remainingFsrsCount}
                          </span>
                        </>
                      )}
                    </p>
                  </div>
                </div>

                {fsrsComplete ? (
                  <FlatBadge tone="success">
                    <CheckCircleIcon size={14} filled />
                    <span>{isPt ? "Concluído" : "Complete"}</span>
                  </FlatBadge>
                ) : currentCard ? (
                  <div className="flex items-center gap-2">
                    <FlatBadge tone="brand" className="tabular-nums">
                      {cardIdx + 1} / {dueCards.length}
                    </FlatBadge>
                    <FlatBadge tone="neutral" className="tabular-nums">
                      {t.practice.mastery}: {currentCard.mastery}%
                    </FlatBadge>
                  </div>
                ) : null}
              </div>

              {sessionTotal > 0 && (
                <ProgressBar
                  value={fsrsComplete ? 100 : fsrsProgressPct}
                  tone="brand"
                />
              )}
            </div>

            {fsrsComplete ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.96, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={SPRING_BOUNCY}
                className="card-surface p-8 flex flex-col items-center text-center gap-5"
              >
                <PicoMascot
                  mood="celebrate"
                  accessory={profile.mascot_accessory}
                  size="lg"
                />
                <div>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold text-[var(--teal-ink)]">
                    {isPt ? "Revisão FSRS Concluída!" : "FSRS Queue Complete!"}
                  </h3>
                  <p className="text-sm font-medium text-[var(--ink-muted)] mt-1">
                    {t.practice.fsrsEmpty}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 w-full max-w-sm">
                  <div className="card-subtle p-3.5 flex flex-col items-center">
                    <span className="text-xs font-bold text-[var(--ink-muted)]">
                      {isPt ? "Cartões" : "Cards"}
                    </span>
                    <AnimatedCounter
                      value={reviewedInSession}
                      className="font-display text-2xl font-bold text-[var(--teal-ink)] mt-0.5 tabular-nums"
                    />
                  </div>
                  <div className="card-subtle p-3.5 flex flex-col items-center">
                    <span className="text-xs font-bold text-[var(--ink-muted)]">
                      {t.lesson.xpEarned}
                    </span>
                    <span className="font-display text-2xl font-bold text-[var(--mango-ink)] mt-0.5 tabular-nums">
                      +<AnimatedCounter value={reviewedInSession * 5} /> XP
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      sfx.tap();
                      setFsrsComplete(false);
                      setReviewedInSession(0);
                      setSessionTotal(0);
                      setCardIdx(0);
                      loadPracticeData();
                    }}
                    className="btn-secondary inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm"
                  >
                    <RotateCcwIcon size={16} />
                    {isPt ? "Verificar Fila" : "Check Queue"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      sfx.tap();
                      setSubtab("madness");
                    }}
                    className="btn-tactile btn-gold inline-flex items-center gap-2 px-5 py-2.5 font-bold text-sm"
                  >
                    <ZapIcon size={16} filled />
                    {t.practice.madnessTitle}
                  </button>
                </div>
              </motion.div>
            ) : !currentCard ? (
              <div className="card-surface p-8 flex flex-col items-center text-center gap-4">
                <PicoMascot
                  mood="happy"
                  accessory={profile.mascot_accessory}
                  size="lg"
                />
                <p className="font-medium text-[var(--ink-muted)] max-w-md">
                  {t.practice.fsrsEmpty}
                </p>
                <div className="flex flex-wrap justify-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      sfx.tap();
                      setSubtab("vocab");
                    }}
                    className="btn-tactile btn-accent inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold"
                  >
                    <BookOpenIcon size={15} />
                    {t.practice.vocabVault} ({allVocab.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      sfx.tap();
                      setSubtab("madness");
                    }}
                    className="btn-tactile btn-gold inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold"
                  >
                    <ZapIcon size={15} filled />
                    {t.practice.startMadness}
                  </button>
                </div>
              </div>
            ) : (
              <div className="w-full flex flex-col items-center gap-3 overflow-x-hidden py-1">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentCard.card_id}
                    initial={{ opacity: 0, x: 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -24 }}
                    transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
                    className="w-full max-w-xl"
                  >
                    <div
                      data-fsrs-card="true"
                      className="w-full select-none"
                    >
                      <AnimatePresence mode="wait" initial={false}>
                        {!flipped ? (
                          <motion.div
                            key="front"
                            initial={{ opacity: 0.4, scaleX: 0.08 }}
                            animate={{ opacity: 1, scaleX: 1 }}
                            exit={{ opacity: 0.4, scaleX: 0.08 }}
                            transition={{ duration: 0.14, ease: EASE_OUT_EXPO }}
                            onClick={handleFlipCard}
                            className="w-full min-h-[410px] sm:min-h-[395px] card-surface p-6 sm:p-8 flex flex-col justify-between items-center text-center cursor-pointer"
                          >
                        <div className="w-full flex items-center justify-between gap-2">
                          <FlatBadge tone="neutral">
                            <FlagBadge code={course.flag} size={14} />
                            <span>
                              {currentCard.reps === 0
                                ? isPt
                                  ? "Novo"
                                  : "New"
                                : `${currentCard.reps} ${isPt ? "revisões" : "reps"}`}
                            </span>
                          </FlatBadge>

                          <div
                            className="flex items-center gap-2"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              type="button"
                              data-fsrs-action="true"
                              onClick={() =>
                                playPhrase(
                                  `card_${currentCard.card_id}`,
                                  currentCard.word,
                                  course.tts_lang
                                )
                              }
                              className="btn-tactile btn-accent inline-flex items-center gap-2 px-3.5 py-2 text-xs font-bold"
                              title={t.learn.tapToListen}
                            >
                              <VolumeIcon
                                size={16}
                                animated={speakingId === `card_${currentCard.card_id}`}
                              />
                              {speakingId === `card_${currentCard.card_id}` && (
                                <SoundWaveBars
                                  active
                                  bars={4}
                                  height={14}
                                  className="text-white"
                                />
                              )}
                            </button>
                            <button
                              type="button"
                              data-fsrs-action="true"
                              onClick={() =>
                                playPhrase(
                                  `card_slow_${currentCard.card_id}`,
                                  currentCard.word,
                                  course.tts_lang,
                                  { slow: true }
                                )
                              }
                              className="btn-secondary p-2 rounded-xl text-[var(--teal)]"
                              title="0.72x"
                            >
                              <TurtleIcon
                                size={17}
                                animated={speakingId === `card_slow_${currentCard.card_id}`}
                              />
                            </button>
                          </div>
                        </div>

                        <div className="flex flex-col items-center gap-2.5 px-2 my-6">
                          <h3 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[var(--ink)]">
                            {currentCard.word}
                          </h3>
                          {currentCard.phonetic && (
                            <p className="px-3 py-1 rounded-full bg-[var(--teal-soft)] border border-[var(--teal)]/20 text-sm sm:text-base font-semibold text-[var(--teal-ink)]">
                              {currentCard.phonetic}
                            </p>
                          )}
                        </div>

                        <div className="w-full flex flex-col items-center gap-2.5 pt-3 border-t border-[var(--border)]">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleFlipCard();
                            }}
                            className="btn-tactile btn-primary inline-flex items-center gap-2 px-5 py-2.5 font-display font-bold text-sm"
                          >
                            <RotateCcwIcon size={16} />
                            <span>{t.practice.showAnswer}</span>
                          </button>
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-muted)]">
                            <kbd className="kbd-cap">Space</kbd>
                            <span>{t.practice.flipHint}</span>
                          </span>
                        </div>
                          </motion.div>
                        ) : (
                          <motion.div
                            key="back"
                            initial={{ opacity: 0.4, scaleX: 0.08 }}
                            animate={{ opacity: 1, scaleX: 1 }}
                            exit={{ opacity: 0.4, scaleX: 0.08 }}
                            transition={{ duration: 0.14, ease: EASE_OUT_EXPO }}
                            onClick={handleFlipCard}
                            className="w-full min-h-[410px] sm:min-h-[395px] card-surface p-5 sm:p-7 flex flex-col justify-between items-center text-center cursor-pointer"
                          >
                        <div className="w-full flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="font-display font-bold text-sm sm:text-base truncate text-[var(--ink-muted)]">
                              {currentCard.word}
                            </span>
                            {currentCard.phonetic && (
                              <span className="text-xs font-semibold text-[var(--teal-ink)] hidden sm:inline">
                                {currentCard.phonetic}
                              </span>
                            )}
                          </div>
                          <div
                            className="flex items-center gap-2 shrink-0"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              type="button"
                              data-fsrs-action="true"
                              onClick={() =>
                                playPhrase(
                                  `card_back_${currentCard.card_id}`,
                                  currentCard.word,
                                  course.tts_lang
                                )
                              }
                              className="btn-tactile btn-accent inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold"
                              title={t.learn.tapToListen}
                            >
                              <VolumeIcon
                                size={15}
                                animated={speakingId === `card_back_${currentCard.card_id}`}
                              />
                              {speakingId === `card_back_${currentCard.card_id}` && (
                                <SoundWaveBars
                                  active
                                  bars={4}
                                  height={12}
                                  className="text-white"
                                />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleFlipCard();
                              }}
                              className="btn-secondary p-1.5 rounded-xl text-[var(--ink-muted)] hover:text-[var(--ink)]"
                              title={t.practice.flipHint}
                              aria-label={t.practice.flipHint}
                            >
                              <RotateCcwIcon size={15} />
                            </button>
                          </div>
                        </div>

                        <div className="w-full flex flex-col items-center gap-3 my-4">
                          <p className="font-display text-2xl sm:text-3xl font-bold text-[var(--teal-ink)]">
                            {currentCard.translation}
                          </p>

                          {currentCard.example_sentence && (
                            <div
                              onClick={(e) => e.stopPropagation()}
                              className="w-full card-subtle p-3.5 text-sm flex items-center justify-between gap-3 text-left"
                            >
                              <div className="min-w-0 flex-1">
                                <p className="font-bold text-[var(--ink)] leading-relaxed">
                                  <InteractiveText
                                    text={currentCard.example_sentence}
                                    lang={course.tts_lang}
                                    glossary={glossary}
                                    isPt={isPt}
                                  />
                                </p>
                                {currentCard.example_translation && (
                                  <p className="text-xs text-[var(--ink-muted)] font-medium mt-0.5">
                                    {currentCard.example_translation}
                                  </p>
                                )}
                                {currentCardHasExampleHints && (
                                  <div className="mt-1.5">
                                    <WordHintCue isPt={isPt} />
                                  </div>
                                )}
                              </div>
                              <button
                                type="button"
                                data-fsrs-action="true"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  playPhrase(
                                    `card_ex_${currentCard.card_id}`,
                                    currentCard.example_sentence,
                                    course.tts_lang
                                  );
                                }}
                                aria-label={t.learn.tapToListen}
                                title={t.learn.tapToListen}
                                className="btn-secondary p-2.5 rounded-xl text-[var(--cobalt)] shrink-0 inline-flex items-center gap-1.5"
                              >
                                <VolumeIcon
                                  size={15}
                                  animated={speakingId === `card_ex_${currentCard.card_id}`}
                                />
                                {speakingId === `card_ex_${currentCard.card_id}` && (
                                  <SoundWaveBars
                                    active
                                    bars={3}
                                    height={12}
                                    className="text-[var(--cobalt)]"
                                  />
                                )}
                              </button>
                            </div>
                          )}
                        </div>

                        <div
                          className="w-full flex flex-col gap-2 pt-3 border-t border-[var(--border)]"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            {[
                              {
                                r: 1,
                                keyHint: "1",
                                label: t.practice.again,
                                cls: "btn-danger",
                              },
                              {
                                r: 2,
                                keyHint: "2",
                                label: t.practice.hard,
                                cls: "btn-gold",
                              },
                              {
                                r: 3,
                                keyHint: "3",
                                label: t.practice.good,
                                cls: "btn-primary",
                              },
                              {
                                r: 4,
                                keyHint: "4",
                                label: t.practice.easy,
                                cls: "btn-accent",
                              },
                            ].map((btn, idx) => (
                              <button
                                key={btn.r}
                                type="button"
                                data-fsrs-action="true"
                                disabled={submittingFsrs}
                                onClick={() => handleFsrsRate(btn.r)}
                                className={`btn-tactile ${btn.cls} pt-3 pb-2.5 px-2 flex flex-col items-center relative`}
                              >
                                <kbd className="kbd-cap kbd-cap-xs absolute top-1.5 left-1.5 pointer-events-none">
                                  {btn.keyHint}
                                </kbd>
                                <span className="font-bold text-xs mt-0.5">{btn.label}</span>
                                <span className="text-[11px] opacity-90 font-semibold tabular-nums">
                                  {currentCard.interval_previews[idx]}
                                </span>
                              </button>
                            ))}
                          </div>
                          <div className="flex flex-wrap items-center justify-center gap-1.5 text-xs font-medium text-[var(--ink-muted)] pt-0.5">
                            <kbd className="kbd-cap">Space</kbd>
                            <span>{isPt ? "para virar" : "to flip"}</span>
                            <span className="opacity-40">·</span>
                            <kbd className="kbd-cap">1–4</kbd>
                            <span>{isPt ? "para avaliar" : "to rate"}</span>
                          </div>
                        </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            )}
          </motion.div>
        )}

        {subtab === "mistakes" && (
          <motion.div
            key="tab-mistakes"
            variants={TAB_TRANSITION}
            initial="initial"
            animate="animate"
            exit="exit"
            className="flex flex-col gap-4"
          >
            {drilling ? (
              drillComplete ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.96, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={SPRING_BOUNCY}
                  className="card-surface p-8 flex flex-col items-center text-center gap-5"
                >
                  <PicoMascot
                    mood={drillResolvedCount > 0 ? "celebrate" : "thinking"}
                    accessory={profile.mascot_accessory}
                    size="lg"
                  />
                  <div>
                    <h3
                      className={`font-display text-2xl sm:text-3xl font-bold ${
                        drillResolvedCount > 0
                          ? "text-[var(--success-ink)]"
                          : "text-[var(--ink)]"
                      }`}
                    >
                      {drillResolvedCount > 0
                        ? isPt
                          ? "Treino de Erros Concluído!"
                          : "Mistake Drill Complete!"
                        : isPt
                        ? "Treino Encerrado"
                        : "Drill Finished"}
                    </h3>
                    <p className="text-sm font-medium text-[var(--ink-muted)] mt-1">
                      {drillResolvedCount > 0
                        ? isPt
                          ? "Cada acerto resolveu o erro e fortaleceu sua memória."
                          : "Every correct answer resolved the mistake and boosted retention."
                        : isPt
                        ? "Nenhum erro foi resolvido desta vez. Revise as respostas e tente novamente!"
                        : "No mistakes were resolved this round. Review the answers and try again!"}
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-3 w-full max-w-md">
                    <div className="card-subtle p-3.5 flex flex-col items-center">
                      <span className="text-xs font-bold text-[var(--ink-muted)]">
                        {isPt ? "Resolvidos" : "Resolved"}
                      </span>
                      <AnimatedCounter
                        value={drillResolvedCount}
                        className="font-display text-2xl font-bold text-[var(--success-ink)] mt-0.5 tabular-nums"
                      />
                    </div>
                    <div className="card-subtle p-3.5 flex flex-col items-center">
                      <span className="text-xs font-bold text-[var(--ink-muted)]">
                        {t.lesson.accuracy}
                      </span>
                      <AnimatedCounter
                        value={Math.round((drillCorrectCount / Math.max(1, drillAttempted)) * 100)}
                        suffix="%"
                        className="font-display text-2xl font-bold text-[var(--teal-ink)] mt-0.5 tabular-nums"
                      />
                    </div>
                    <div className="card-subtle p-3.5 flex flex-col items-center">
                      <span className="text-xs font-bold text-[var(--ink-muted)]">
                        {t.lesson.xpEarned}
                      </span>
                      <span className="font-display text-2xl font-bold text-[var(--mango-ink)] mt-0.5 tabular-nums">
                        +<AnimatedCounter value={drillXpEarned} />
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap justify-center gap-3">
                    {drillResolvedCount === 0 && mistakes.length > 0 && (
                      <button
                        type="button"
                        onClick={startMistakeDrill}
                        className="btn-tactile btn-danger inline-flex items-center gap-2 px-6 py-3 font-display font-bold text-sm"
                      >
                        <RotateCcwIcon size={16} />
                        <span>{isPt ? "Tentar Novamente" : "Try Again"}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        sfx.tap();
                        setDrilling(false);
                        setDrillComplete(false);
                      }}
                      className="btn-tactile btn-primary px-6 py-3 font-display font-bold text-sm"
                    >
                      {isPt ? "Voltar ao Banco de Erros" : "Back to Mistake Bank"}
                    </button>
                  </div>
                </motion.div>
              ) : currentDrill ? (
                <div className="card-surface p-5 sm:p-6 flex flex-col gap-5">
                  {/* Drill Header */}
                  <div className="flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        sfx.tap();
                        stopSpeaking();
                        setDrilling(false);
                        loadPracticeData();
                        refresh();
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
                    >
                      <ArrowLeftIcon size={15} />
                      {isPt ? "Sair do treino" : "Exit drill"}
                    </button>

                    <div className="flex items-center gap-2">
                      {drillCombo >= 2 && (
                        <motion.span
                          key={drillCombo}
                          initial={{ scale: 0.8, y: 4 }}
                          animate={{ scale: 1, y: 0 }}
                          transition={SPRING_BOUNCY}
                          className="inline-flex"
                        >
                          <FlatBadge tone="gold" className="tabular-nums">
                            <ZapIcon size={12} filled />
                            {drillCombo}x
                          </FlatBadge>
                        </motion.span>
                      )}
                      <FlatBadge tone="danger" className="tabular-nums">
                        {drillIdx + 1} / {drillQueue.length}
                      </FlatBadge>
                    </div>
                  </div>

                  <ProgressBar
                    value={Math.round(((drillIdx + (drillFeedback ? 1 : 0)) / Math.max(1, drillQueue.length)) * 100)}
                    tone="danger"
                  />

                  {/* Prompt & Reference */}
                  <div className="overflow-x-hidden -mx-1 px-1">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={currentDrill.uid}
                        initial={{ opacity: 0, x: 22 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -22 }}
                        transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
                        className="flex flex-col gap-4"
                      >
                        <div>
                          <span className="text-xs font-bold text-[var(--coral-ink)]">
                            {currentDrill.retried
                              ? isPt
                                ? "Tentativa extra"
                                : "Retry round"
                              : t.practice.drillMistakes}
                          </span>
                          <h3 className="font-display text-xl sm:text-2xl font-bold mt-1">
                            {currentDrill.promptText}
                          </h3>
                        </div>

                        {currentDrill.exercise?.kind === "dialogue_complete" ? (
                          <div className="flex flex-col gap-3">
                            {(currentDrill.sourceText || currentDrill.audioText || currentDrill.speakerName) && (
                              <div className="card-subtle p-4 flex items-center justify-between gap-3 rounded-2xl rounded-tl-sm">
                                <div className="flex items-center gap-3 min-w-0">
                                  {currentDrill.audioText && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        playPhrase(
                                          `drill_ref_${currentDrill.uid}`,
                                          currentDrill.audioText!,
                                          course.tts_lang,
                                          { voiceId: currentDrill.voiceId }
                                        )
                                      }
                                      className="btn-tactile btn-accent inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold shrink-0"
                                      title={t.learn.tapToListen}
                                    >
                                      <VolumeIcon
                                        size={16}
                                        animated={speakingId === `drill_ref_${currentDrill.uid}`}
                                      />
                                      {speakingId === `drill_ref_${currentDrill.uid}` && (
                                        <SoundWaveBars
                                          active
                                          bars={3}
                                          height={12}
                                          className="text-white"
                                        />
                                      )}
                                    </button>
                                  )}
                                  <div className="min-w-0">
                                    {currentDrill.speakerName && (
                                      <span className="text-xs font-bold text-[var(--cobalt-ink)] block">
                                        {currentDrill.speakerName}
                                      </span>
                                    )}
                                    {currentDrill.sourceText && (
                                      <p className="font-bold text-base sm:text-lg text-[var(--ink)] leading-relaxed">
                                        {drillSourceIsTarget ? (
                                          <InteractiveText
                                            text={currentDrill.sourceText}
                                            lang={course.tts_lang}
                                            glossary={glossary}
                                            isPt={isPt}
                                            blockedAnswers={currentDrill.acceptedAnswers}
                                            voiceId={currentDrill.voiceId}
                                          />
                                        ) : (
                                          currentDrill.sourceText
                                        )}
                                      </p>
                                    )}
                                  </div>
                                </div>
                                {currentDrill.audioText && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      playPhrase(
                                        `drill_slow_${currentDrill.uid}`,
                                        currentDrill.audioText!,
                                        course.tts_lang,
                                        { slow: true, voiceId: currentDrill.voiceId }
                                      )
                                    }
                                    className="btn-secondary p-2 rounded-xl text-[var(--teal)] shrink-0"
                                    title="0.72x"
                                  >
                                    <TurtleIcon
                                      size={16}
                                      animated={speakingId === `drill_slow_${currentDrill.uid}`}
                                    />
                                  </button>
                                )}
                              </div>
                            )}
                            <div
                              className={`ml-5 card-subtle p-4 rounded-2xl rounded-br-sm border-dashed transition-colors ${
                                drillFeedback
                                  ? drillFeedback.correct
                                    ? "border-[var(--success)] bg-[var(--success-soft)]"
                                    : "border-[var(--coral)] bg-[var(--coral-soft)]"
                                  : ""
                              }`}
                            >
                              <span className="text-xs font-bold text-[var(--teal-ink)] block mb-1">
                                {currentDrill.replyPrefix || (isPt ? "Você:" : "You:")}
                              </span>
                              <p className="font-bold text-base text-[var(--ink)]">
                                {drillSelected || "_____________"}
                              </p>
                            </div>
                          </div>
                        ) : (currentDrill.sourceText || currentDrill.audioText) ? (
                          <div className="card-subtle p-4 flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                              {currentDrill.audioText && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    playPhrase(
                                      `drill_ref_${currentDrill.uid}`,
                                      currentDrill.audioText!,
                                      course.tts_lang,
                                      { voiceId: currentDrill.voiceId }
                                    )
                                  }
                                  className="btn-tactile btn-accent inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold shrink-0"
                                  title={t.learn.tapToListen}
                                >
                                  <VolumeIcon
                                    size={16}
                                    animated={speakingId === `drill_ref_${currentDrill.uid}`}
                                  />
                                  {speakingId === `drill_ref_${currentDrill.uid}` && (
                                    <SoundWaveBars
                                      active
                                      bars={3}
                                      height={12}
                                      className="text-white"
                                    />
                                  )}
                                </button>
                              )}
                              {currentDrill.sourceText ? (
                                currentDrill.exercise?.kind === "fill_blank" &&
                                currentDrill.sourceText.includes("___") ? (
                                  <p className="font-bold text-base sm:text-lg text-[var(--ink)] leading-relaxed">
                                    {currentDrill.sourceText.split("___").map((part, pIdx, arr) => (
                                      <React.Fragment key={pIdx}>
                                        {part &&
                                          (drillSourceIsTarget ? (
                                            <InteractiveText
                                              text={part}
                                              lang={course.tts_lang}
                                              glossary={glossary}
                                              isPt={isPt}
                                              blockedAnswers={currentDrill.acceptedAnswers}
                                              voiceId={currentDrill.voiceId}
                                            />
                                          ) : (
                                            part
                                          ))}
                                        {pIdx < arr.length - 1 && (
                                          <span
                                            className={`inline-block min-w-[76px] mx-1 px-2.5 py-0.5 rounded-xl border-2 text-center transition-colors ${
                                              drillFeedback
                                                ? drillFeedback.correct
                                                  ? "bg-[var(--success-soft)] border-[var(--success)] text-[var(--success-ink)]"
                                                  : "bg-[var(--coral-soft)] border-[var(--coral)] text-[var(--coral-ink)]"
                                                : "bg-[var(--teal-soft)] border-[var(--teal)] text-[var(--teal-ink)]"
                                            }`}
                                          >
                                            {drillSelected || "___"}
                                          </span>
                                        )}
                                      </React.Fragment>
                                    ))}
                                  </p>
                                ) : (
                                  <p className="font-bold text-base sm:text-lg text-[var(--ink)] leading-relaxed">
                                    {drillSourceIsTarget ? (
                                      <InteractiveText
                                        text={currentDrill.sourceText}
                                        lang={course.tts_lang}
                                        glossary={glossary}
                                        isPt={isPt}
                                        blockedAnswers={currentDrill.acceptedAnswers}
                                        voiceId={currentDrill.voiceId}
                                      />
                                    ) : (
                                      currentDrill.sourceText
                                    )}
                                  </p>
                                )
                              ) : (
                                <p className="text-xs sm:text-sm font-bold text-[var(--ink-muted)]">
                                  {currentDrill.isDictation
                                    ? isPt
                                      ? "Toque para ouvir e digite abaixo"
                                      : "Tap to listen and type below"
                                    : t.learn.tapToListen}
                                </p>
                              )}
                            </div>
                            {currentDrill.audioText && (
                              <button
                                type="button"
                                onClick={() =>
                                  playPhrase(
                                    `drill_slow_${currentDrill.uid}`,
                                    currentDrill.audioText!,
                                    course.tts_lang,
                                    { slow: true, voiceId: currentDrill.voiceId }
                                  )
                                }
                                className="btn-secondary p-2 rounded-xl text-[var(--teal)] shrink-0"
                                title="0.72x"
                              >
                                <TurtleIcon
                                  size={16}
                                  animated={speakingId === `drill_slow_${currentDrill.uid}`}
                                />
                              </button>
                            )}
                          </div>
                        ) : null}

                        {currentDrillHasTargetHints && (
                          <div className="px-1">
                            <WordHintCue isPt={isPt} />
                          </div>
                        )}

                        {/* Choice Mode */}
                        {currentDrill.mode === "choice" && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {currentDrill.options.map((opt, idx) => {
                              const active = drillSelected === opt.text;
                              return (
                                <button
                                  key={`${opt.text}_${idx}`}
                                  type="button"
                                  disabled={Boolean(drillFeedback)}
                                  onClick={() => {
                                    sfx.tap();
                                    setDrillSelected(opt.text);
                                    if (canSpeakDrillOption(currentDrill, opt.text, course.tts_lang)) {
                                      playPhrase(`drill_opt_${opt.text}`, opt.text, course.tts_lang);
                                    }
                                  }}
                                  style={
                                    active
                                      ? ({ "--tile-lip": "var(--teal-lip)" } as React.CSSProperties)
                                      : undefined
                                  }
                                  className={`tile-tactile p-3.5 text-left flex items-center gap-3 ${
                                    active ? "border-[var(--teal)] bg-[var(--teal-soft)]" : ""
                                  }`}
                                >
                                  <span
                                    className={`w-7 h-7 rounded-lg border-2 flex items-center justify-center text-xs font-bold shrink-0 ${
                                      active
                                        ? "border-[var(--teal)] bg-[var(--teal)] text-white"
                                        : "border-[var(--border)] text-[var(--ink-muted)]"
                                    }`}
                                  >
                                    {idx + 1}
                                  </span>
                                  {opt.icon && (
                                    <EmblemIcon name={opt.icon} size={24} className="shrink-0" />
                                  )}
                                  <div className="min-w-0">
                                    <span className="font-bold text-sm sm:text-base block">
                                      {opt.text}
                                    </span>
                                    {opt.subtext && (
                                      <span className="text-xs font-medium text-[var(--ink-muted)]">
                                        {opt.subtext}
                                      </span>
                                    )}
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        )}

                        {/* Word Bank Mode */}
                        {currentDrill.mode === "word_bank" && (
                          <div className="flex flex-col gap-4">
                            <div className="min-h-[72px] p-3.5 rounded-2xl border-2 border-dashed border-[var(--border-strong)] bg-[var(--surface-subtle)] flex flex-wrap gap-2 items-center">
                              {drillPickedIds.length === 0 && (
                                <span className="text-sm font-medium text-[var(--ink-muted)]">
                                  {t.lesson.tapWords}
                                </span>
                              )}
                              {drillPickedIds.map((pid) => {
                                const item = currentDrill.wordBank.find((b) => b.id === pid);
                                if (!item) return null;
                                return (
                                  <button
                                    key={pid}
                                    type="button"
                                    disabled={Boolean(drillFeedback)}
                                    onClick={() => {
                                      sfx.tap();
                                      setDrillPickedIds((prev) => prev.filter((x) => x !== pid));
                                    }}
                                    className="tile-tactile px-3.5 py-2 font-bold text-sm"
                                  >
                                    {item.word}
                                  </button>
                                );
                              })}
                            </div>
                            <div className="flex flex-wrap justify-center gap-2">
                              {currentDrill.wordBank.map((item) => {
                                const used = drillPickedIds.includes(item.id);
                                return (
                                  <button
                                    key={item.id}
                                    type="button"
                                    disabled={Boolean(drillFeedback) || used}
                                    onClick={() => {
                                      sfx.tap();
                                      setDrillPickedIds((prev) => [...prev, item.id]);
                                    }}
                                    className={`tile-tactile px-3.5 py-2 font-bold text-sm ${
                                      used ? "opacity-25 pointer-events-none" : ""
                                    }`}
                                  >
                                    {item.word}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {/* Type Answer Mode */}
                        {currentDrill.mode === "type" && (
                          <div className="flex flex-col gap-3">
                            <textarea
                              ref={drillInputRef}
                              rows={2}
                              disabled={Boolean(drillFeedback)}
                              value={drillTyped}
                              onChange={(e) => setDrillTyped(e.target.value)}
                              placeholder={t.lesson.typePlaceholder}
                              className="w-full p-3.5 rounded-2xl border-2 border-[var(--border)] bg-[var(--surface)] font-semibold text-base focus:outline-none focus:border-[var(--teal)] resize-none"
                            />
                            <div className="flex flex-wrap gap-1.5">
                              {ACCENT_CHARS.map((ch) => (
                                <button
                                  key={ch}
                                  type="button"
                                  disabled={Boolean(drillFeedback)}
                                  onClick={() => {
                                    sfx.tap();
                                    setDrillTyped((v) => v + ch);
                                    drillInputRef.current?.focus();
                                  }}
                                  className="tile-tactile px-2.5 py-1 text-xs font-bold"
                                >
                                  {ch}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </motion.div>
                    </AnimatePresence>
                  </div>

                  {/* Feedback or Check Footer */}
                  {drillFeedback ? (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={SPRING_SNAPPY}
                      className={`p-4 rounded-2xl border-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
                        drillFeedback.correct
                          ? drillFeedback.almost
                            ? "bg-[var(--mango-soft)] border-[var(--mango)]/50"
                            : "bg-[var(--success-soft)] border-[var(--success)]/50"
                          : "bg-[var(--coral-soft)] border-[var(--coral)]/50"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        {drillFeedback.correct ? (
                          <CheckCircleIcon
                            size={24}
                            filled
                            className={
                              drillFeedback.almost
                                ? "text-[var(--mango)] mt-0.5"
                                : "text-[var(--success)] mt-0.5"
                            }
                          />
                        ) : (
                          <XCircleIcon size={24} filled className="text-[var(--coral)] mt-0.5" />
                        )}
                        <div>
                          <p
                            className={`font-display font-bold text-base ${
                              drillFeedback.correct
                                ? drillFeedback.almost
                                  ? "text-[var(--mango-ink)]"
                                  : "text-[var(--success-ink)]"
                                : "text-[var(--coral-ink)]"
                            }`}
                          >
                            {drillFeedback.title}
                            {drillFeedback.xpAwarded ? ` (+${drillFeedback.xpAwarded} XP)` : ""}
                          </p>
                          {drillFeedback.detail && (
                            <p className="text-sm font-medium text-[var(--ink)] mt-0.5 leading-relaxed">
                              {!drillFeedback.correct &&
                              !isPortugueseTargetMistake(
                                currentDrill.exercise,
                                currentDrill.promptText,
                                drillFeedback.detail,
                                course.tts_lang
                              ) ? (
                                <InteractiveText
                                  text={drillFeedback.detail}
                                  lang={course.tts_lang}
                                  glossary={glossary}
                                  isPt={isPt}
                                  voiceId={currentDrill.voiceId}
                                />
                              ) : (
                                drillFeedback.detail
                              )}
                            </p>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        data-drill-primary="true"
                        disabled={drillAdvancing}
                        onClick={advanceDrill}
                        className={`btn-tactile w-full sm:w-auto px-6 py-2.5 font-display font-bold text-sm shrink-0 ${
                          drillFeedback.correct ? "btn-success" : "btn-danger"
                        }`}
                      >
                        {t.lesson.continue}
                      </button>
                    </motion.div>
                  ) : (
                    <div className="flex items-center justify-end gap-3 pt-2 border-t border-[var(--border)]">
                      <button
                        type="button"
                        data-drill-primary="true"
                        disabled={!canSubmitDrill}
                        onClick={submitDrillCheck}
                        className="btn-tactile btn-primary px-7 py-3 font-display font-bold text-sm"
                      >
                        {t.lesson.check}
                      </button>
                    </div>
                  )}
                </div>
              ) : null
            ) : (
              <>
                <div className="card-surface p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="icon-plinth w-10 h-10 rounded-xl bg-[var(--coral-soft)] border-[var(--coral)]/25 text-[var(--coral)] flex items-center justify-center shrink-0">
                      <AlertCircleIcon size={22} filled />
                    </div>
                    <div>
                      <h3 className="font-display text-lg font-bold">
                        {t.practice.mistakesTitle}
                      </h3>
                      <p className="text-xs font-medium text-[var(--ink-muted)]">
                        {mistakes.length}{" "}
                        {isPt ? "erros pendentes neste curso" : "unresolved mistakes in this course"}
                      </p>
                    </div>
                  </div>

                  {mistakes.length > 0 && (
                    <button
                      type="button"
                      onClick={startMistakeDrill}
                      className="btn-tactile btn-danger inline-flex items-center justify-center gap-2 px-5 py-2.5 font-display font-bold text-sm shrink-0"
                    >
                      <ZapIcon size={16} filled />
                      <span>{t.practice.drillMistakes}</span>
                    </button>
                  )}
                </div>

                {mistakes.length === 0 ? (
                  <div className="card-surface p-8 flex flex-col items-center text-center gap-3">
                    <PicoMascot
                      mood="happy"
                      accessory={profile.mascot_accessory}
                      size="lg"
                    />
                    <p className="font-medium text-[var(--ink-muted)] max-w-md">
                      {t.practice.mistakesEmpty}
                    </p>
                  </div>
                ) : (
                  <motion.div
                    variants={STAGGER_CONTAINER}
                    initial="initial"
                    animate="animate"
                    className="flex flex-col gap-3"
                  >
                    {mistakes.map((m) => {
                      const ex = parseExerciseJson(m.exercise_json);
                      const canSpeakExpected = canSpeakMistakeExpected(m, course.tts_lang);
                      const hasTargetSourcePrompt = Boolean(
                        ex?.source_text &&
                          !ex.source_text.includes("___") &&
                          isExerciseSourceTargetLang(
                            ex,
                            m.prompt || "",
                            m.expected_answer || "",
                            course.tts_lang,
                            course.from_lang
                          ) &&
                          normalizeLocalAnswer(ex.source_text) !==
                            normalizeLocalAnswer(m.expected_answer || "")
                      );

                      return (
                        <motion.div
                          key={m.id}
                          variants={STAGGER_ITEM}
                          layout
                          className="card-surface p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                          <div className="flex flex-col gap-2 min-w-0 flex-1">
                            <span className="text-xs font-bold text-[var(--coral-ink)]">
                              {m.prompt}
                            </span>
                            {hasTargetSourcePrompt && ex?.source_text && (
                              <p className="text-sm font-bold text-[var(--ink)] leading-relaxed">
                                <InteractiveText
                                  text={ex.source_text}
                                  lang={course.tts_lang}
                                  glossary={glossary}
                                  isPt={isPt}
                                  voiceId={ex.speaker_voice_id ?? undefined}
                                />
                              </p>
                            )}
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[var(--success-soft)] border border-[var(--success)]/35 text-[var(--success-ink)] text-sm font-bold">
                                <CheckIcon size={14} filled className="shrink-0" />
                                {canSpeakExpected ? (
                                  <InteractiveText
                                    text={m.expected_answer}
                                    lang={course.tts_lang}
                                    glossary={glossary}
                                    isPt={isPt}
                                    voiceId={ex?.speaker_voice_id ?? undefined}
                                  />
                                ) : (
                                  <span>{m.expected_answer}</span>
                                )}
                              </span>
                              {canSpeakExpected && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    playPhrase(
                                      `mistake_${m.id}`,
                                      m.expected_answer,
                                      course.tts_lang,
                                      { voiceId: ex?.speaker_voice_id ?? undefined }
                                    )
                                  }
                                  className="btn-secondary p-1.5 rounded-lg text-[var(--cobalt-ink)] inline-flex items-center gap-1"
                                  title={t.learn.tapToListen}
                                >
                                  <VolumeIcon
                                    size={14}
                                    animated={speakingId === `mistake_${m.id}`}
                                  />
                                </button>
                              )}
                            </div>
                            <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-muted)]">
                              <XCircleIcon size={14} className="text-[var(--coral)] shrink-0" />
                              <span>
                                {isPt ? "Você respondeu:" : "Your answer:"}{" "}
                                <span className="font-bold text-[var(--ink)]">{m.user_answer || "-"}</span>
                              </span>
                            </p>
                          </div>

                          <button
                            type="button"
                            disabled={resolvingId === m.id}
                            onClick={async () => {
                              setResolvingId(m.id);
                              try {
                                await api.resolveMistake(m.id);
                                sfx.correct(1);
                                await loadPracticeData();
                                await refresh();
                                if (mountedRef.current) {
                                  showToast(isPt ? "Erro dominado (+5 XP)" : "Mistake resolved (+5 XP)");
                                }
                              } catch (err) {
                                if (mountedRef.current) {
                                  showToast(
                                    isPt
                                      ? `Não foi possível marcar como dominado: ${String(err)}`
                                      : `Could not resolve mistake: ${String(err)}`
                                  );
                                }
                              } finally {
                                if (mountedRef.current) setResolvingId(null);
                              }
                            }}
                            className="btn-tactile btn-success shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-bold"
                          >
                            <CheckCircleIcon size={15} filled />
                            <span>{isPt ? "Dominado (+5 XP)" : "Mastered (+5 XP)"}</span>
                          </button>
                        </motion.div>
                      );
                    })}
                  </motion.div>
                )}
              </>
            )}
          </motion.div>
        )}

        {subtab === "madness" && (
          <motion.div
            key="tab-madness"
            variants={TAB_TRANSITION}
            initial="initial"
            animate="animate"
            exit="exit"
            className="flex flex-col gap-4"
          >
            {!madnessStarted ? (
              <div className="card-surface p-8 flex flex-col items-center text-center gap-5">
                <PicoMascot
                  mood="happy"
                  accessory={profile.mascot_accessory}
                  size="lg"
                />
                <div className="max-w-md flex flex-col items-center">
                  <FlatBadge tone="gold" className="mb-2">
                    <TimerIcon size={14} />
                    <span>90s Arcade Sprint</span>
                  </FlatBadge>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold">
                    {t.practice.madnessTitle}
                  </h3>
                  <p className="text-sm font-medium text-[var(--ink-muted)] mt-1.5">
                    {t.practice.madnessDesc}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    sfx.tap();
                    startMadness();
                  }}
                  className="btn-tactile btn-gold inline-flex items-center gap-2 px-8 py-3.5 font-display font-bold text-base"
                >
                  <ZapIcon size={18} filled />
                  <span>{t.practice.startMadness}</span>
                </button>
              </div>
            ) : madnessDone ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.96, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={SPRING_BOUNCY}
                className="card-surface p-8 flex flex-col items-center text-center gap-5"
              >
                <PicoMascot
                  mood={madnessMatched > 0 ? "celebrate" : "thinking"}
                  accessory={profile.mascot_accessory}
                  size="lg"
                />
                <div>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold">
                    {isPt ? "Sprint Concluído!" : "Sprint Complete!"}
                  </h3>
                  <p className="text-sm font-medium text-[var(--ink-muted)] mt-1">
                    {madnessMatched > 0
                      ? isPt
                        ? "Excelente velocidade de memória!"
                        : "Lightning-fast recall across your deck!"
                      : isPt
                      ? "Tente combinar alguns pares!"
                      : "Match a few pairs to earn XP!"}
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-3 w-full max-w-md">
                  <div className="card-subtle p-3.5 flex flex-col items-center">
                    <span className="text-xs font-bold text-[var(--ink-muted)]">
                      {isPt ? "Pontos" : "Score"}
                    </span>
                    <AnimatedCounter
                      value={madnessScore}
                      className="font-display text-2xl font-bold text-[var(--mango-ink)] mt-0.5 tabular-nums"
                    />
                  </div>
                  <div className="card-subtle p-3.5 flex flex-col items-center">
                    <span className="text-xs font-bold text-[var(--ink-muted)]">
                      {isPt ? "Pares" : "Pairs"}
                    </span>
                    <AnimatedCounter
                      value={madnessMatched}
                      className="font-display text-2xl font-bold text-[var(--teal-ink)] mt-0.5 tabular-nums"
                    />
                  </div>
                  <div className="card-subtle p-3.5 flex flex-col items-center">
                    <span className="text-xs font-bold text-[var(--ink-muted)]">
                      {isPt ? "Melhor Combo" : "Best Combo"}
                    </span>
                    <span className="font-display text-2xl font-bold text-[var(--cobalt-ink)] mt-0.5 tabular-nums">
                      <AnimatedCounter value={madnessBestCombo} suffix="x" />
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-3">
                  {madnessMatched > 0 ? (
                    <button
                      type="button"
                      disabled={madnessClaimed || madnessClaiming}
                      onClick={async () => {
                        if (madnessClaimed || madnessClaimRef.current || madnessClaiming || madnessMatched <= 0) return;
                        const earnedXp = Math.max(10, Math.round(madnessScore / 4));
                        madnessClaimRef.current = true;
                        setMadnessClaiming(true);
                        try {
                          await api.recordPracticeXp(earnedXp, 2, 90);
                          await refresh();
                          if (!mountedRef.current) return;
                          setMadnessClaimed(true);
                          sfx.chest();
                          showToast(`+${earnedXp} XP!`);
                        } catch (err) {
                          if (mountedRef.current) {
                            showToast(
                              isPt
                                ? `Não foi possível resgatar o XP: ${String(err)}`
                                : `Could not claim XP: ${String(err)}`
                            );
                          }
                        } finally {
                          madnessClaimRef.current = false;
                          if (mountedRef.current) setMadnessClaiming(false);
                        }
                      }}
                      className="btn-tactile btn-primary px-6 py-3 font-display font-bold text-sm"
                    >
                      {madnessClaimed
                        ? isPt
                          ? "XP Resgatado"
                          : "XP Claimed"
                        : `${isPt ? "Resgatar" : "Claim"} +${Math.max(10, Math.round(madnessScore / 4))} XP`}
                    </button>
                  ) : (
                    <span className="px-4 py-2.5 rounded-xl bg-[var(--surface-subtle)] border-2 border-[var(--border)] text-xs font-bold text-[var(--ink-muted)]">
                      {isPt ? "Tente combinar alguns pares!" : "Match a few pairs to earn XP!"}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      sfx.tap();
                      startMadness();
                    }}
                    className="btn-tactile btn-gold inline-flex items-center gap-2 px-6 py-3 font-display font-bold text-sm"
                  >
                    <RotateCcwIcon size={16} />
                    <span>{t.practice.startMadness}</span>
                  </button>
                </div>
              </motion.div>
            ) : (
              <div className="flex flex-col gap-4">
                {/* Match Madness Live HUD */}
                <div
                  className={`card-surface p-4 flex items-center justify-between gap-4 flex-wrap transition-colors ${
                    madnessTime <= 15 ? "border-[var(--coral)]/60" : ""
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <RadialScoreGauge
                      value={madnessTime}
                      max={90}
                      size={82}
                      strokeWidth={8}
                      label={`${madnessTime}s`}
                      sublabel={isPt ? "Tempo" : "Time"}
                      tone={madnessTime <= 15 ? "coral" : madnessTime <= 35 ? "mango" : "teal"}
                      animateFromZero={false}
                    />
                    <div className="flex items-center gap-3">
                      <span className="icon-plinth w-10 h-10 rounded-xl bg-[var(--mango-soft)] border-[var(--mango)]/30 text-[var(--mango-ink)] flex items-center justify-center shrink-0">
                        <ZapIcon size={18} filled />
                      </span>
                      <div>
                        <span className="font-display text-2xl font-bold text-[var(--ink)] tabular-nums block leading-tight">
                          <AnimatedCounter value={madnessScore} duration={0.25} /> pts
                        </span>
                        <p className="text-xs font-medium text-[var(--ink-muted)] mt-0.5 tabular-nums">
                          {madnessMatched} {isPt ? "pares combinados" : "pairs matched"}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <AnimatePresence mode="popLayout">
                      {madnessCombo >= 2 && (
                        <motion.div
                          key={`combo_${madnessComboPopKey}`}
                          initial={{ opacity: 0, scale: 0.72, y: 8 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.85, y: -6 }}
                          transition={SPRING_BOUNCY}
                          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--mango-soft)] border-2 border-[var(--mango)]/50 text-[var(--mango-ink)] shadow-sm font-display font-bold text-sm tabular-nums"
                        >
                          <ZapIcon size={15} filled />
                          <span>{madnessCombo}x Combo</span>
                          <span className="px-1.5 py-0.5 rounded-full bg-[var(--surface)] border border-[var(--mango)]/35 text-[11px] font-bold leading-none">
                            +{madnessLastGain}
                          </span>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <button
                      type="button"
                      onClick={() => {
                        sfx.tap();
                        startMadness();
                      }}
                      className="btn-secondary p-2.5 rounded-xl text-[var(--ink-muted)] hover:text-[var(--ink)]"
                      title={isPt ? "Reiniciar" : "Restart"}
                    >
                      <RotateCcwIcon size={16} />
                    </button>
                  </div>
                </div>

                {/* Match Columns */}
                <div className="grid grid-cols-2 gap-3.5">
                  <div className="flex flex-col gap-2.5">
                    {madnessLeft.map((item) => {
                      const isSel = selL === item.id;
                      const isErr = madnessErrorPair?.[0] === item.id;
                      return (
                        <motion.button
                          key={item.id}
                          initial={{ opacity: 0, scale: 0.92 }}
                          animate={
                            isErr
                              ? { opacity: 1, scale: 1, x: [0, -6, 6, -4, 4, 0] }
                              : { opacity: 1, scale: isSel ? 1.01 : 1, x: 0 }
                          }
                          transition={isErr ? { duration: 0.35 } : SPRING_SNAPPY}
                          type="button"
                          onClick={() => {
                            sfx.tap();
                            playPhrase(`mad_${item.id}`, item.text, course.tts_lang);
                            if (selL === item.id) {
                              setSelL(null);
                              return;
                            }
                            if (selR) {
                              evaluateMadnessPick(item.id, selR);
                            } else {
                              setSelL(item.id);
                            }
                          }}
                          style={
                            isErr
                              ? ({ "--tile-lip": "var(--coral-lip)" } as React.CSSProperties)
                              : isSel
                              ? ({ "--tile-lip": "var(--teal-lip)" } as React.CSSProperties)
                              : undefined
                          }
                          className={`tile-tactile p-3.5 sm:p-4 font-bold text-sm sm:text-base text-center ${
                            isErr
                              ? "border-[var(--coral)] bg-[var(--coral-soft)] text-[var(--coral-ink)]"
                              : isSel
                              ? "border-[var(--teal)] bg-[var(--teal-soft)] text-[var(--teal-ink)]"
                              : ""
                          }`}
                        >
                          {item.text}
                        </motion.button>
                      );
                    })}
                  </div>

                  <div className="flex flex-col gap-2.5">
                    {madnessRight.map((item) => {
                      const isSel = selR === item.id;
                      const isErr = madnessErrorPair?.[1] === item.id;
                      return (
                        <motion.button
                          key={item.id}
                          initial={{ opacity: 0, scale: 0.92 }}
                          animate={
                            isErr
                              ? { opacity: 1, scale: 1, x: [0, -6, 6, -4, 4, 0] }
                              : { opacity: 1, scale: isSel ? 1.01 : 1, x: 0 }
                          }
                          transition={isErr ? { duration: 0.35 } : SPRING_SNAPPY}
                          type="button"
                          onClick={() => {
                            sfx.tap();
                            if (selR === item.id) {
                              setSelR(null);
                              return;
                            }
                            if (selL) {
                              evaluateMadnessPick(selL, item.id);
                            } else {
                              setSelR(item.id);
                            }
                          }}
                          style={
                            isErr
                              ? ({ "--tile-lip": "var(--coral-lip)" } as React.CSSProperties)
                              : isSel
                              ? ({ "--tile-lip": "var(--teal-lip)" } as React.CSSProperties)
                              : undefined
                          }
                          className={`tile-tactile p-3.5 sm:p-4 font-bold text-sm sm:text-base text-center ${
                            isErr
                              ? "border-[var(--coral)] bg-[var(--coral-soft)] text-[var(--coral-ink)]"
                              : isSel
                              ? "border-[var(--teal)] bg-[var(--teal-soft)] text-[var(--teal-ink)]"
                              : ""
                          }`}
                        >
                          {item.text}
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        )}

        {subtab === "vocab" && (
          <motion.div
            key="tab-vocab"
            variants={TAB_TRANSITION}
            initial="initial"
            animate="animate"
            exit="exit"
            className="flex flex-col gap-4"
          >
            {/* Search & Filter Toolbar */}
            <div className="card-surface p-4 flex flex-col gap-3">
              <div className="relative">
                <SearchIcon
                  size={17}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--ink-muted)] pointer-events-none"
                />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={t.practice.searchVocab}
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl border-2 border-[var(--border)] bg-[var(--surface-subtle)] font-semibold text-sm focus:outline-none focus:border-[var(--teal)] transition-colors"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
                  >
                    <XIcon size={15} />
                  </button>
                )}
              </div>

              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { id: "all", label: t.practice.vocabFilterAll, count: vocabCounts.all },
                      { id: "due", label: t.practice.vocabFilterDue, count: vocabCounts.due },
                      {
                        id: "mastered",
                        label: t.practice.vocabFilterMastered,
                        count: vocabCounts.mastered,
                      },
                    ] as const
                  ).map((pill) => {
                    const active = vocabFilter === pill.id;
                    return (
                      <button
                        key={pill.id}
                        type="button"
                        onClick={() => {
                          sfx.tap();
                          setVocabFilter(pill.id);
                        }}
                        className={`relative px-3.5 py-1.5 rounded-xl text-xs font-bold border-2 transition-colors cursor-pointer ${
                          active
                            ? "bg-[var(--teal)] border-[var(--teal-lip)] text-white"
                            : "bg-[var(--surface-subtle)] border-[var(--border)] text-[var(--ink-muted)] hover:text-[var(--ink)]"
                        }`}
                      >
                        {pill.label} ({pill.count})
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-3 flex-wrap justify-end">
                  {vocabHasExampleHints && <WordHintCue isPt={isPt} />}
                  <span className="text-xs font-semibold text-[var(--ink-muted)] tabular-nums">
                    {filteredVocab.length} {isPt ? "itens" : "items"}
                  </span>
                </div>
              </div>
            </div>

            {filteredVocab.length === 0 ? (
              <div className="card-surface p-8 flex flex-col items-center text-center gap-3">
                <PicoMascot
                  mood="thinking"
                  accessory={profile.mascot_accessory}
                  size="md"
                />
                <p className="font-medium text-sm text-[var(--ink-muted)]">
                  {allVocab.length === 0
                    ? isPt
                      ? "Conclua lições para construir seu cofre de vocabulário FSRS."
                      : "Complete lessons to populate your FSRS vocabulary vault."
                    : isPt
                    ? "Nenhuma palavra encontrada para este filtro."
                    : "No words match your current filter."}
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-2.5">
                {filteredVocab.map((v) => {
                  const isSpeaking = speakingId === `vocab_${v.card_id}`;
                  const isSpeakingExample = speakingId === `vocab_ex_${v.card_id}`;
                  const isDue = dueCardIdSet.has(v.card_id) || v.due_at <= nowSec;
                  const barTone =
                    v.mastery >= 70
                      ? "success"
                      : v.mastery >= 35
                      ? "brand"
                      : "gold";
                  const masteryTextClass =
                    v.mastery >= 70
                      ? "text-[var(--success-ink)]"
                      : v.mastery >= 35
                      ? "text-[var(--teal-ink)]"
                      : "text-[var(--mango-ink)]";

                  return (
                    <div
                      key={v.card_id}
                      className="card-surface p-3.5 sm:p-4 flex flex-col gap-2.5 hover:border-[var(--teal)]/60 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          <button
                            type="button"
                            onClick={() =>
                              playPhrase(`vocab_${v.card_id}`, v.word, course.tts_lang)
                            }
                            className={`btn-tactile shrink-0 inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold ${
                              isSpeaking
                                ? "btn-accent"
                                : "bg-[var(--cobalt-soft)] border-[var(--cobalt)]/30 text-[var(--cobalt-ink)]"
                            }`}
                            style={
                              !isSpeaking
                                ? ({ "--btn-lip": "var(--border-strong)" } as React.CSSProperties)
                                : undefined
                            }
                            title={t.learn.tapToListen}
                          >
                            <VolumeIcon size={16} animated={isSpeaking} />
                            {isSpeaking && (
                              <SoundWaveBars
                                active
                                bars={3}
                                height={13}
                                className="text-white"
                              />
                            )}
                          </button>

                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <p className="font-bold text-base text-[var(--ink)] truncate">
                                {v.word}
                              </p>
                              {isDue ? (
                                <FlatBadge tone="gold">
                                  {t.practice.vocabFilterDue}
                                </FlatBadge>
                              ) : v.mastery >= 70 ? (
                                <FlatBadge tone="success">
                                  <CheckIcon size={11} filled />
                                  <span>{isPt ? "Dominada" : "Mastered"}</span>
                                </FlatBadge>
                              ) : null}
                            </div>
                            <p className="text-xs font-medium text-[var(--ink-muted)] truncate">
                              {v.translation}
                              {v.phonetic ? ` · ${v.phonetic}` : ""}
                            </p>
                          </div>
                        </div>

                        <div className="w-28 sm:w-36 text-right shrink-0">
                          <div className="flex items-center justify-end gap-1.5 text-xs font-bold tabular-nums">
                            {v.reps > 0 && (
                              <span className="text-[var(--ink-muted)] font-medium">
                                {v.stability.toFixed(1)}d ·
                              </span>
                            )}
                            <span className={masteryTextClass}>{v.mastery}%</span>
                          </div>
                          <ProgressBar
                            value={v.mastery}
                            tone={barTone}
                            heightClass="h-2.5"
                            className="mt-1.5"
                          />
                        </div>
                      </div>

                      {v.example_sentence && (
                        <div className="pt-2.5 border-t border-[var(--border)] flex items-start justify-between gap-2.5">
                          <div className="min-w-0 flex-1">
                            <p className="text-xs sm:text-sm font-semibold text-[var(--ink)] leading-relaxed">
                              <InteractiveText
                                text={v.example_sentence}
                                lang={course.tts_lang}
                                glossary={glossary}
                                isPt={isPt}
                              />
                            </p>
                            {v.example_translation && (
                              <p className="text-xs font-medium text-[var(--ink-muted)] mt-0.5">
                                {v.example_translation}
                              </p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              playPhrase(
                                `vocab_ex_${v.card_id}`,
                                v.example_sentence,
                                course.tts_lang
                              )
                            }
                            aria-label={t.learn.tapToListen}
                            title={t.learn.tapToListen}
                            className="btn-secondary p-1.5 rounded-lg text-[var(--cobalt-ink)] shrink-0 inline-flex items-center gap-1"
                          >
                            <VolumeIcon size={14} animated={isSpeakingExample} />
                            {isSpeakingExample && (
                              <SoundWaveBars
                                active
                                bars={3}
                                height={11}
                                className="text-[var(--cobalt)]"
                              />
                            )}
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
