import { BackupRestoreButton } from "../components/BackupRestoreButton";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  AwardIcon,
  BrainIcon,
  CheckCircleIcon,
  CompassIcon,
  CrownIcon,
  DownloadIcon,
  EmblemIcon,
  FileJsonIcon,
  FlagBadge,
  FlameIcon,
  GemIcon,
  StarIcon,
  ZapIcon,
} from "../components/icons";
import { AnimatedCounter } from "../components/MotionPrimitives";
import { PicoMascot } from "../components/PicoMascot";
import { FlatBadge, ProgressBar } from "../components/ui/Primitives";
import {
  downloadCourseTemplateToFile,
  exportBackupToFile,
} from "../lib/backup";
import { getTranslations } from "../lib/i18n";
import {
  SPRING_SNAPPY,
  STAGGER_CONTAINER,
  STAGGER_ITEM,
} from "../lib/motion";
import { sfx } from "../lib/sfx";
import { api } from "../lib/tauri";
import type { FsrsCardView } from "../lib/types";
import { formatLocalIsoDate } from "../lib/utils";
import { useAppStore } from "../store/useAppStore";

const ACHIEVEMENT_META: Record<
  string,
  {
    emblem: string;
    thresholds: [number, number, number, number, number];
    pt: string;
    en: string;
  }
> = {
  xp_collector: {
    emblem: "double_xp",
    thresholds: [100, 500, 2000, 7500, 25000],
    pt: "Colecionador de XP",
    en: "XP Collector",
  },
  streak_keeper: {
    emblem: "trophy",
    thresholds: [3, 7, 14, 30, 100],
    pt: "Guardião da Ofensiva",
    en: "Streak Keeper",
  },
  lesson_explorer: {
    emblem: "compass",
    thresholds: [3, 15, 45, 90, 150],
    pt: "Explorador de Lições",
    en: "Lesson Explorer",
  },
  legendary_champion: {
    emblem: "tier_legend",
    thresholds: [1, 5, 15, 35, 75],
    pt: "Campeão Lendário",
    en: "Legendary Champion",
  },
  word_hoarder: {
    emblem: "brain_fsrs",
    thresholds: [15, 60, 150, 350, 700],
    pt: "Mestre do Vocabulário",
    en: "Vocabulary Master",
  },
  story_buff: {
    emblem: "book_guide",
    thresholds: [1, 4, 10, 20, 32],
    pt: "Leitor Dedicado",
    en: "Story Enthusiast",
  },
  sharpshooter: {
    emblem: "target_quest",
    thresholds: [1, 5, 15, 30, 60],
    pt: "Precisão Cirúrgica",
    en: "Perfectionist",
  },
  polyglot: {
    emblem: "wave",
    thresholds: [1, 2, 3, 4, 6],
    pt: "Alma Poliglota",
    en: "Polyglot Spirit",
  },
  fsrs_scholar: {
    emblem: "book",
    thresholds: [10, 50, 150, 400, 1000],
    pt: "Memória de Longo Prazo",
    en: "FSRS Scholar",
  },
  quest_hunter: {
    emblem: "gift_open",
    thresholds: [1, 5, 15, 35, 75],
    pt: "Caçador de Missões",
    en: "Quest Hunter",
  },
};

export const ProfilePage: React.FC = () => {
  const { boot, refresh, showToast } = useAppStore();
  const courseInputRef = useRef<HTMLInputElement | null>(null);
  const [vocabCards, setVocabCards] = useState<FsrsCardView[]>([]);
  const [hoveredDayIdx, setHoveredDayIdx] = useState<number | null>(null);
  const [pinnedDayIdx, setPinnedDayIdx] = useState<number | null>(null);

  const activeCourseId = boot?.active_course.id;

  useEffect(() => {
    if (!activeCourseId) return;
    let cancelled = false;
    api
      .getAllVocab(activeCourseId)
      .then((cards) => {
        if (!cancelled) setVocabCards(cards);
      })
      .catch(() => {
        if (!cancelled) setVocabCards([]);
      });
    return () => {
      cancelled = true;
    };
  }, [activeCourseId, boot?.lesson_progress.length, boot?.profile.xp]);

  const heatmap = boot?.activity_heatmap;
  const last84Days = useMemo(() => {
    const activityByDate = new Map(heatmap?.map((day) => [day.date_iso, day.xp_earned]));
    const today = new Date();
    return Array.from({ length: 84 }, (_, idx) => {
      const date = new Date(today);
      date.setDate(today.getDate() - (83 - idx));
      const iso = formatLocalIsoDate(date);
      return { idx, iso, xp: activityByDate.get(iso) ?? 0 };
    });
  }, [heatmap]);

  if (!boot) return null;
  const {
    profile,
    active_course,
    courses,
    achievements,
    story_progress,
    lesson_progress,
  } = boot;
  const t = getTranslations(profile.ui_lang);
  const isPt = profile.ui_lang !== "en";

  const achievementEntries = Object.entries(ACHIEVEMENT_META);
  const maxAchievementStars = achievementEntries.length * 5;
  const totalAchievementStars = achievementEntries.reduce((acc, [aid]) => {
    const tier = Math.min(
      5,
      Math.max(
        0,
        achievements.find((a) => a.achievement_id === aid)?.tier ?? 0
      )
    );
    return acc + tier;
  }, 0);

  const wordHoarderTotal =
    achievements.find((a) => a.achievement_id === "word_hoarder")?.progress ?? 0;
  const activeCourseWords = vocabCards.length;
  const globalWordsTotal = Math.max(wordHoarderTotal, activeCourseWords);
  const wordsMastered = vocabCards.filter((v) => v.mastery >= 70).length;
  const displayedDayIdx = hoveredDayIdx ?? pinnedDayIdx;

  const handleExportBackup = async () => {
    try {
      const saved = await exportBackupToFile();
      if (saved) {
        sfx.chest();
        showToast(isPt ? "Backup exportado!" : "Backup exported!");
      }
    } catch (e) {
      showToast(String(e));
    }
  };

  const handleDownloadTemplate = async () => {
    try {
      const saved = await downloadCourseTemplateToFile();
      if (saved) {
        sfx.chest();
        showToast(
          isPt
            ? "Modelo de curso JSON salvo!"
            : "Course JSON template saved!"
        );
      }
    } catch (e) {
      showToast(String(e));
    }
  };

  const dailyGoalPct = Math.min(
    100,
    Math.round((profile.today_xp / Math.max(1, profile.daily_goal_xp)) * 100)
  );

  return (
    <div className="flex flex-col gap-6">
      {/* Hero Profile Banner */}
      <div className="card-surface p-5 sm:p-6 flex flex-col sm:flex-row items-center gap-5 sm:gap-6">
        <div className="card-subtle relative px-5 pt-4 pb-3 rounded-2xl border border-[var(--border)] flex flex-col items-center justify-center shrink-0">
          <PicoMascot
            mood="happy"
            accessory={profile.mascot_accessory}
            size="lg"
            className="relative z-10"
          />
          <div
            aria-hidden="true"
            className="w-16 h-2 -mt-1.5 rounded-full bg-[var(--ink)]/12 dark:bg-black/35 blur-[3px]"
          />
        </div>

        <div className="flex-1 text-center sm:text-left min-w-0">
          <div className="flex items-center justify-center sm:justify-start gap-2.5 flex-wrap">
            <h2 className="font-display text-3xl font-bold truncate">
              {profile.display_name}
            </h2>
            <FlatBadge tone="neutral">
              <FlagBadge code={active_course.flag} size={20} />
              <span>
                {isPt ? active_course.title_pt : active_course.title_en}
              </span>
              {active_course.cefr_range && (
                <span className="text-[var(--ink-muted)]">
                  · {active_course.cefr_range}
                </span>
              )}
            </FlatBadge>
          </div>

          <p className="text-sm font-medium text-[var(--ink-muted)] mt-2">
            {lesson_progress.length}{" "}
            {isPt ? "lições concluídas" : "lessons completed"} ·{" "}
            {story_progress.length} {t.profile.storiesDone.toLowerCase()} ·{" "}
            {profile.today_xp}/{profile.daily_goal_xp}{" "}
            {t.settings.goalLabel.toLowerCase()}
          </p>

          <div className="mt-3 max-w-xs mx-auto sm:mx-0">
            <ProgressBar
              value={dailyGoalPct}
              tone={dailyGoalPct >= 100 ? "success" : "brand"}
              heightClass="h-2.5"
            />
          </div>
        </div>
      </div>

      {/* Animated KPI Grid */}
      <motion.div
        variants={STAGGER_CONTAINER}
        initial="initial"
        animate="animate"
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3"
      >
        <motion.div
          variants={STAGGER_ITEM}
          className="card-surface p-4 flex flex-col justify-between"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[var(--gold-ink)]">
              {t.profile.totalXp}
            </span>
            <div className="icon-plinth w-9 h-9 rounded-xl bg-[var(--gold-soft)] border-[var(--gold)]/40 flex items-center justify-center shrink-0">
              <ZapIcon size={18} filled className="text-[var(--gold)]" />
            </div>
          </div>
          <div className="mt-2">
            <p className="font-display text-2xl font-bold leading-none tabular-nums">
              <AnimatedCounter value={profile.xp} />
            </p>
            <p className="text-xs font-medium text-[var(--ink-muted)] mt-1 tabular-nums">
              {profile.today_xp} XP {isPt ? "hoje" : "today"}
            </p>
          </div>
        </motion.div>

        <motion.div
          variants={STAGGER_ITEM}
          className="card-surface p-4 flex flex-col justify-between"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[var(--mango-ink)]">
              {t.hud.streak}
            </span>
            <div className="icon-plinth w-9 h-9 rounded-xl bg-[var(--mango-soft)] border-[var(--mango)]/35 flex items-center justify-center shrink-0">
              <FlameIcon size={18} filled className="text-[var(--mango)]" />
            </div>
          </div>
          <div className="mt-2">
            <p className="font-display text-2xl font-bold leading-none tabular-nums">
              <AnimatedCounter value={profile.streak_days} />
            </p>
            <p className="text-xs font-medium text-[var(--ink-muted)] mt-1 tabular-nums">
              {t.profile.bestStreak}: {profile.best_streak}
            </p>
          </div>
        </motion.div>

        <motion.div
          variants={STAGGER_ITEM}
          className="card-surface p-4 flex flex-col justify-between"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[var(--gem)]">
              {t.hud.gems}
            </span>
            <div className="icon-plinth w-9 h-9 rounded-xl bg-[var(--gem-soft)] border-[var(--gem)]/35 flex items-center justify-center shrink-0">
              <GemIcon size={18} filled className="text-[var(--gem)]" />
            </div>
          </div>
          <div className="mt-2">
            <p className="font-display text-2xl font-bold leading-none tabular-nums">
              <AnimatedCounter value={profile.gems} />
            </p>
            <p className="text-xs font-medium text-[var(--ink-muted)] mt-1 tabular-nums">
              {profile.streak_freezes}/3 {isPt ? "congelamentos" : "freezes"}
            </p>
          </div>
        </motion.div>

        <motion.div
          variants={STAGGER_ITEM}
          className="card-surface p-4 flex flex-col justify-between"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[var(--success-ink)]">
              {t.profile.lessonsDone}
            </span>
            <div className="icon-plinth w-9 h-9 rounded-xl bg-[var(--success-soft)] border-[var(--success)]/35 flex items-center justify-center shrink-0">
              <CheckCircleIcon
                size={18}
                filled
                className="text-[var(--success)]"
              />
            </div>
          </div>
          <div className="mt-2">
            <p className="font-display text-2xl font-bold leading-none tabular-nums">
              <AnimatedCounter value={lesson_progress.length} />
            </p>
            <p className="text-xs font-medium text-[var(--ink-muted)] mt-1 tabular-nums">
              {story_progress.length} {t.profile.storiesDone.toLowerCase()}
            </p>
          </div>
        </motion.div>

        <motion.div
          variants={STAGGER_ITEM}
          className="card-surface p-4 col-span-2 sm:col-span-1 flex flex-col justify-between"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[var(--cobalt-ink)]">
              {isPt ? "Palavras Dominadas" : "Words Mastered"}
            </span>
            <div className="icon-plinth w-9 h-9 rounded-xl bg-[var(--cobalt-soft)] border-[var(--cobalt)]/35 flex items-center justify-center shrink-0">
              <BrainIcon size={18} filled className="text-[var(--cobalt)]" />
            </div>
          </div>
          <div className="mt-2">
            <p className="font-display text-2xl font-bold leading-none tabular-nums">
              <AnimatedCounter value={wordsMastered} />
            </p>
            <p
              className="text-xs font-medium text-[var(--ink-muted)] mt-1 truncate"
              title={
                globalWordsTotal > activeCourseWords
                  ? isPt
                    ? `${activeCourseWords} palavras neste curso · ${globalWordsTotal} em todos os cursos`
                    : `${activeCourseWords} words in this course · ${globalWordsTotal} across all courses`
                  : `${activeCourseWords} ${t.profile.wordsTotal.toLowerCase()}`
              }
            >
              {activeCourseWords} {isPt ? "neste curso" : "in course"}
              {globalWordsTotal > activeCourseWords && (
                <span className="opacity-75">
                  {" "}
                  · {globalWordsTotal} {isPt ? "global" : "all"}
                </span>
              )}
            </p>
          </div>
        </motion.div>
      </motion.div>

      {/* Course Overview Strip */}
      <div className="card-surface p-5 flex flex-col gap-3.5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-3">
            <div className="icon-plinth w-9 h-9 rounded-xl bg-[var(--teal-soft)] border-[var(--teal)]/30 flex items-center justify-center shrink-0">
              <CompassIcon size={20} filled className="text-[var(--teal)]" />
            </div>
            <h3 className="font-display text-lg font-bold">
              {t.profile.coursesProgress}
            </h3>
          </div>
          <FlatBadge tone="neutral" className="tabular-nums">
            {courses.length}{" "}
            {isPt
              ? courses.length === 1
                ? "curso"
                : "cursos"
              : courses.length === 1
              ? "course"
              : "courses"}
          </FlatBadge>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {courses.map((c) => {
            const isActive = c.id === active_course.id;
            const adaptive = c.id === "ai_en_from_pt";
            const activePct = isActive
              ? Math.min(
                  100,
                  Math.round(
                    (lesson_progress.length / Math.max(1, c.lesson_count)) * 100
                  )
                )
              : 0;

            return (
              <div
                key={c.id}
                className={`card-subtle p-3.5 flex flex-col gap-3 transition-colors ${
                  isActive
                    ? "border-[var(--teal)] bg-[var(--teal-soft)]/50"
                    : ""
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`icon-plinth w-10 h-10 rounded-xl bg-[var(--surface)] flex items-center justify-center shrink-0 ${
                        isActive ? "border-[var(--teal)]/40" : ""
                      }`}
                    >
                      <FlagBadge
                        code={c.flag}
                        size={26}
                        className="drop-shadow-[0_1px_1px_rgba(15,23,42,0.14)]"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-sm leading-tight truncate">
                        {isPt ? c.title_pt : c.title_en}
                      </p>
                      <p className="text-xs font-medium text-[var(--ink-muted)] mt-0.5">
                        {adaptive ? (isPt ? "Trilha adaptativa" : "Adaptive path") : <>
                        {c.unit_count}{" "}
                        {isPt
                          ? c.unit_count === 1
                            ? "unidade"
                            : "unidades"
                          : c.unit_count === 1
                          ? "unit"
                          : "units"}{" "}
                        · {c.lesson_count}{" "}
                        {isPt
                          ? c.lesson_count === 1
                            ? "lição"
                            : "lições"
                          : c.lesson_count === 1
                          ? "lesson"
                          : "lessons"}
                        </>}
                      </p>
                    </div>
                  </div>

                  {c.cefr_range && (
                    <span className="px-2 py-0.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-[11px] font-bold text-[var(--ink-muted)] shrink-0">
                      {c.cefr_range}
                    </span>
                  )}
                </div>

                {isActive && (
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between text-xs font-bold text-[var(--teal-ink)]">
                      <span className="inline-flex items-center gap-1">
                        <CheckCircleIcon size={12} filled />
                        <span>{isPt ? "Curso ativo" : "Active course"}</span>
                      </span>
                      <span className="tabular-nums">
                        {adaptive ? (boot.tutor.completed ? boot.tutor.level : "A1 – C1")
                          : `${lesson_progress.length}/${c.lesson_count} · ${activePct}%`}
                      </span>
                    </div>
                    {!adaptive && <ProgressBar
                      value={activePct}
                      tone="brand"
                      heightClass="h-2.5"
                    />}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Interactive 84-Day Activity Heatmap (12x7 Grid with Floating Tooltip) */}
      <div className="card-surface p-5 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-3">
            <div className="icon-plinth w-9 h-9 rounded-xl bg-[var(--mango-soft)] border-[var(--mango)]/30 flex items-center justify-center shrink-0">
              <FlameIcon size={18} filled className="text-[var(--mango)]" />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold">
                {t.profile.heatmap}
              </h3>
              <p className="text-xs font-medium text-[var(--ink-muted)] mt-0.5">
                {t.profile.heatmapHint}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-muted)]">
            <span>{isPt ? "Menos" : "Less"}</span>
            <span className="w-3.5 h-3.5 rounded bg-[var(--surface-subtle)] border border-[var(--border)]" />
            <span className="w-3.5 h-3.5 rounded bg-[var(--teal-soft)] border border-[var(--teal)]/35" />
            <span className="w-3.5 h-3.5 rounded bg-[var(--teal)]/65 border border-[var(--teal)]" />
            <span className="w-3.5 h-3.5 rounded bg-[var(--teal)] border border-[var(--teal-lip)]" />
            <span>{isPt ? "Mais" : "More"}</span>
          </div>
        </div>

        <div className="flex justify-center">
          <div className="card-subtle p-3.5 sm:p-4 rounded-2xl w-full max-w-xl">
            <div className="grid grid-cols-12 gap-1.5 sm:gap-2">
              {last84Days.map((day) => {
                const col = day.idx % 12;
                const isTopRow = day.idx < 12;
                const isPinned = pinnedDayIdx === day.idx;
                const isSelected = displayedDayIdx === day.idx;

                const cls =
                  day.xp >= 50
                    ? "bg-[var(--teal)] border-[var(--teal-lip)] border-b-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.22)]"
                    : day.xp >= 20
                    ? "bg-[var(--teal)]/65 border-[var(--teal)] border-b-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]"
                    : day.xp > 0
                    ? "bg-[var(--teal-soft)] border-[var(--teal)]/45 border-b-2"
                    : "bg-[var(--surface)] border-[var(--border)]";

                const horizontalAlign =
                  col <= 1
                    ? "left-0"
                    : col >= 10
                    ? "right-0"
                    : "left-1/2 -translate-x-1/2";

                return (
                  <div key={day.iso} className="relative">
                    <button
                      type="button"
                      aria-label={`${day.iso}: ${day.xp} ${t.profile.xpEarned}`}
                      aria-pressed={isPinned}
                      onMouseEnter={() => setHoveredDayIdx(day.idx)}
                      onMouseLeave={() =>
                        setHoveredDayIdx((cur) => (cur === day.idx ? null : cur))
                      }
                      onFocus={() => setHoveredDayIdx(day.idx)}
                      onBlur={() =>
                        setHoveredDayIdx((cur) => (cur === day.idx ? null : cur))
                      }
                      onClick={() => {
                        if (pinnedDayIdx === day.idx) {
                          setPinnedDayIdx(null);
                          setHoveredDayIdx((cur) =>
                            cur === day.idx ? null : cur
                          );
                        } else {
                          setPinnedDayIdx(day.idx);
                        }
                      }}
                      className={`w-full aspect-square rounded-md border transition-transform cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--teal)] ${cls} ${
                        isSelected
                          ? "scale-110 outline-2 outline-offset-1 outline-[var(--ink)]"
                          : "hover:scale-105"
                      }`}
                    />

                      {isSelected && (
                        <motion.div
                          initial={{ opacity: 0, y: isTopRow ? -4 : 4, scale: 0.92 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          transition={SPRING_SNAPPY}
                          role="tooltip"
                          className={`pointer-events-none absolute z-30 whitespace-nowrap px-3 py-1.5 rounded-xl bg-[var(--ink)] text-[var(--bg)] text-xs font-bold shadow-lg border border-[var(--border-strong)] ${horizontalAlign} ${
                            isTopRow ? "top-full mt-2" : "bottom-full mb-2"
                          }`}
                        >
                          <div className="text-[11px] font-medium opacity-75">
                            {day.iso}
                          </div>
                          <div className="font-bold tabular-nums">
                            {day.xp} {t.profile.xpEarned}
                          </div>
                        </motion.div>
                      )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Achievements Grid (10 Achievements x 5 Tiers) */}
      <div className="card-surface p-5 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="icon-plinth w-9 h-9 rounded-xl bg-[var(--gold-soft)] border-[var(--gold)]/35 flex items-center justify-center shrink-0">
              <AwardIcon size={20} filled className="text-[var(--gold)]" />
            </div>
            <h3 className="font-display text-lg font-bold">
              {t.profile.achievements}
            </h3>
          </div>
          <FlatBadge tone="gold" className="tabular-nums">
            <StarIcon size={14} filled className="text-[var(--gold)]" />
            <span>
              {totalAchievementStars} / {maxAchievementStars}
            </span>
          </FlatBadge>
        </div>

        <motion.div
          variants={STAGGER_CONTAINER}
          initial="initial"
          animate="animate"
          className="grid grid-cols-1 sm:grid-cols-2 gap-3"
        >
          {achievementEntries.map(([aid, meta]) => {
            const row = achievements.find((a) => a.achievement_id === aid);
            const tier = Math.min(5, Math.max(0, row?.tier ?? 0));
            const progress = row?.progress ?? 0;
            const isMastered = tier >= 5;
            const nextTarget = isMastered
              ? meta.thresholds[meta.thresholds.length - 1]
              : meta.thresholds[tier];
            const pct = isMastered
              ? 100
              : Math.min(
                  100,
                  Math.round((progress / Math.max(1, nextTarget)) * 100)
                );

            return (
              <motion.div
                key={aid}
                variants={STAGGER_ITEM}
                className={`card-subtle p-3.5 flex flex-col gap-2.5 ${
                  isMastered
                    ? "border-[var(--gold)]/65 bg-[var(--gold-soft)]/45"
                    : tier > 0
                    ? "border-[var(--mango)]/40"
                    : ""
                }`}
              >
                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`icon-plinth w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                        isMastered
                          ? "bg-[var(--gold-soft)] border-[var(--gold)]/50"
                          : tier > 0
                          ? "bg-[var(--mango-soft)] border-[var(--mango)]/40"
                          : "opacity-65 grayscale-[35%]"
                      }`}
                    >
                      <EmblemIcon
                        name={meta.emblem}
                        size={32}
                        className="drop-shadow-[0_1px_2px_rgba(0,0,0,0.16)]"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <p className="font-bold text-sm leading-snug">
                          {isPt ? meta.pt : meta.en}
                        </p>
                        {isMastered && (
                          <FlatBadge tone="gold" className="shrink-0">
                            <CrownIcon size={11} filled />
                            <span>{isPt ? "Dominado" : "Mastered"}</span>
                          </FlatBadge>
                        )}
                      </div>
                      <p className="text-xs font-medium text-[var(--ink-muted)] mt-0.5 tabular-nums">
                        {t.profile.tierProgress}: {tier}/5
                      </p>
                    </div>
                  </div>

                  <div
                    className="flex items-center gap-0.5 shrink-0 pt-0.5"
                    aria-label={`${tier}/5`}
                  >
                    {[0, 1, 2, 3, 4].map((i) => (
                      <StarIcon
                        key={i}
                        size={15}
                        filled={i < tier}
                        className={
                          i < tier
                            ? "text-[var(--gold)]"
                            : "text-[var(--ink-muted)]/35"
                        }
                      />
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <div className="flex items-center justify-between text-xs font-semibold text-[var(--ink-muted)]">
                    <span>
                      {isMastered
                        ? isPt
                          ? "Nível máximo concluído"
                          : "Max tier reached"
                        : isPt
                        ? "Próximo nível"
                        : "Next tier"}
                    </span>
                    <span className="text-[var(--ink)] tabular-nums font-bold">
                      {progress} / {nextTarget}
                    </span>
                  </div>
                  <ProgressBar
                    value={pct}
                    tone={isMastered ? "gold" : "brand"}
                    heightClass="h-2.5"
                  />
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </div>

      {/* Custom Courses & Local Backup */}
      <div className="card-surface p-5 flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <div className="icon-plinth w-9 h-9 rounded-xl bg-[var(--cobalt-soft)] border-[var(--cobalt)]/30 flex items-center justify-center shrink-0">
            <FileJsonIcon size={18} filled className="text-[var(--cobalt)]" />
          </div>
          <h3 className="font-display text-lg font-bold">
            {t.profile.customCourseTitle}
          </h3>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => courseInputRef.current?.click()}
            className="btn-tactile btn-accent inline-flex items-center gap-2 px-4 py-2.5 font-bold text-xs"
          >
            <FileJsonIcon size={16} filled />
            <span>{t.profile.importCourse}</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadTemplate}
            className="btn-secondary inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs"
          >
            <DownloadIcon size={16} />
            <span>{t.profile.downloadTemplate}</span>
          </button>
          <button
            type="button"
            onClick={handleExportBackup}
            className="btn-tactile btn-primary inline-flex items-center gap-2 px-4 py-2.5 font-bold text-xs"
          >
            <DownloadIcon size={16} />
            <span>{t.profile.exportBackup}</span>
          </button>
          <BackupRestoreButton isPt={isPt} />
        </div>

        <input
          ref={courseInputRef}
          type="file"
          accept=".json"
          className="hidden"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (!file) return;
            try {
              const text = await file.text();
              const summary = await api.importCustomCourse(text);
              sfx.chest();
              await refresh();
              showToast(
                isPt
                  ? `Curso importado: ${summary.title_pt}`
                  : `Course imported: ${summary.title_en}`
              );
            } catch (err) {
              showToast(String(err));
            }
          }}
        />
      </div>
    </div>
  );
};
