import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { buildAdaptiveMixLesson, buildUnitJumpExam } from "../lib/adaptiveMix";
import { speakText, stopSpeaking } from "../lib/audio";
import { sfx } from "../lib/sfx";
import { api } from "../lib/tauri";
import { getTranslations } from "../lib/i18n";
import type { Lesson, Unit } from "../lib/types";
import { useAppStore } from "../store/useAppStore";
import { PicoMascot } from "../components/PicoMascot";
import {
  AnimatedCounter,
  ConfettiBurst,
  ModalShell,
  SoundWaveBars,
} from "../components/MotionPrimitives";
import {
  FlatBadge,
  ProgressBar,
  SegmentedTabs,
} from "../components/ui/Primitives";
import {
  BookOpenIcon,
  CheckCircleIcon,
  CheckIcon,
  ChevronRightIcon,
  CompassIcon,
  CrownIcon,
  DumbbellIcon,
  EmblemIcon,
  FlagBadge,
  HeartIcon,
  InfinityIcon,
  LightbulbIcon,
  LockIcon,
  PlayIcon,
  ShoppingBagIcon,
  StarIcon,
  VolumeIcon,
  XIcon,
  ZapIcon,
} from "../components/icons";

const PATH_OFFSETS = [0, 44, 68, 36, -34, -64, -30] as const;
const NODE_SLOT_HEIGHT = 180;
const NODE_BTN_SIZE = 80;
const PATH_TOP_PAD = 58;
const SVG_WIDTH = 360;
const SVG_CENTER_X = SVG_WIDTH / 2;

interface FlatThemePair {
  bg: string;
  lip: string;
  soft: string;
}

const FLAT_UNIT_THEMES: Record<string, FlatThemePair> = {
  teal: { bg: "#0D9488", lip: "#0A5E57", soft: "rgba(13, 148, 136, 0.12)" },
  emerald: { bg: "#16A34A", lip: "#15803D", soft: "rgba(22, 163, 74, 0.12)" },
  cobalt: { bg: "#2563EB", lip: "#1D4ED8", soft: "rgba(37, 99, 235, 0.12)" },
  plum: { bg: "#7C3AED", lip: "#5B21B6", soft: "rgba(124, 58, 237, 0.12)" },
  coral: { bg: "#E11D48", lip: "#BE123C", soft: "rgba(225, 29, 72, 0.12)" },
  amber: { bg: "#D97706", lip: "#B45309", soft: "rgba(217, 119, 6, 0.12)" },
};

function resolveFlatUnitTheme(rawHex?: string | null): FlatThemePair {
  const hex = (rawHex || "").trim().toUpperCase();
  if (hex === "#059669" || hex === "#16A34A") return FLAT_UNIT_THEMES.emerald;
  if (hex === "#2563EB" || hex === "#0284C7" || hex === "#4F46E5") {
    return FLAT_UNIT_THEMES.cobalt;
  }
  if (hex === "#7C3AED" || hex === "#9333EA") return FLAT_UNIT_THEMES.plum;
  if (hex === "#E11D48") return FLAT_UNIT_THEMES.coral;
  if (hex === "#D97706" || hex === "#EA580C") return FLAT_UNIT_THEMES.amber;
  return FLAT_UNIT_THEMES.teal;
}

function buildBezierCurveArgs(
  x0: number,
  y0: number,
  x1: number,
  y1: number
): string {
  const cpOffset = (y1 - y0) * 0.52;
  return `C ${x0} ${y0 + cpOffset}, ${x1} ${y1 - cpOffset}, ${x1} ${y1}`;
}

function buildBezierSegment(
  x0: number,
  y0: number,
  x1: number,
  y1: number
): string {
  return `M ${x0} ${y0} ${buildBezierCurveArgs(x0, y0, x1, y1)}`;
}

type TrailNode =
  | {
      kind: "lesson";
      key: string;
      lesson: Lesson;
      completed: boolean;
      legendary: boolean;
      unlocked: boolean;
      isCurrent: boolean;
      completedCount: number;
      bestAccuracy: number;
      done: boolean;
      reached: boolean;
      offsetX: number;
      cx: number;
      cy: number;
    }
  | {
      kind: "story";
      key: string;
      story: NonNullable<Unit["story"]>;
      done: boolean;
      reached: boolean;
      offsetX: number;
      cx: number;
      cy: number;
    }
  | {
      kind: "chest";
      key: string;
      chestId: string;
      claimed: boolean;
      ready: boolean;
      done: boolean;
      reached: boolean;
      offsetX: number;
      cx: number;
      cy: number;
    };

interface SectionGroup {
  id: number;
  cefr: string;
  title: string;
  subtitle: string;
  units: Unit[];
  completedCount: number;
  totalCount: number;
  hasCurrentActive: boolean;
}

export const LearnPage: React.FC = () => {
  const {
    boot,
    startLesson,
    startStory,
    switchCourse,
    refresh,
    showToast,
    setTab,
  } = useAppStore();

  const [guideUnit, setGuideUnit] = useState<Unit | null>(null);
  const [selectedLesson, setSelectedLesson] = useState<{
    lesson: Lesson;
    completedCount: number;
    bestAccuracy: number;
    legendaryDone: boolean;
    theme: FlatThemePair;
  } | null>(null);
  const [jumpTargetUnit, setJumpTargetUnit] = useState<Unit | null>(null);
  const [sectionSelection, setSectionSelection] = useState<{
    courseId: string;
    sectionId: number;
  } | null>(null);
  const [shakeId, setShakeId] = useState<string | null>(null);
  const [confettiKey, setConfettiKey] = useState<string | number>(0);
  const [justClaimedChest, setJustClaimedChest] = useState<string | null>(null);
  const [claimingChestId, setClaimingChestId] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [switchingCourse, setSwitchingCourse] = useState(false);

  const shakeTimerRef = useRef<number | null>(null);
  const confettiTimerRef = useRef<number | null>(null);
  const chestPopTimerRef = useRef<number | null>(null);
  const speakSeqRef = useRef(0);
  const pendingChests = useRef(new Set<string>());
  const currentNodeRef = useRef<HTMLButtonElement>(null);
  const launchingMix = useRef(false);

  useEffect(() => {
    return () => {
      if (shakeTimerRef.current !== null)
        window.clearTimeout(shakeTimerRef.current);
      if (confettiTimerRef.current !== null)
        window.clearTimeout(confettiTimerRef.current);
      if (chestPopTimerRef.current !== null)
        window.clearTimeout(chestPopTimerRef.current);
      speakSeqRef.current += 1;
      stopSpeaking();
    };
  }, []);

  const triggerWobble = useCallback(
    (nodeKey: string, message: string) => {
      sfx.tap();
      setShakeId(null);
      window.requestAnimationFrame(() => {
        setShakeId(nodeKey);
      });
      if (shakeTimerRef.current !== null) {
        window.clearTimeout(shakeTimerRef.current);
      }
      shakeTimerRef.current = window.setTimeout(() => {
        setShakeId((cur) => (cur === nodeKey ? null : cur));
      }, 420);
      showToast(message);
    },
    [showToast]
  );

  const handleCloseGuidebook = useCallback(() => {
    speakSeqRef.current += 1;
    setSpeakingId(null);
    stopSpeaking();
    setGuideUnit(null);
  }, []);

  const activeCourse = boot?.active_course ?? null;
  const uiLang = boot?.profile.ui_lang ?? "pt-BR";
  const t = getTranslations(uiLang);
  const isPt = uiLang !== "en";

  const progressMap = useMemo(
    () => new Map((boot?.lesson_progress ?? []).map((p) => [p.lesson_id, p])),
    [boot?.lesson_progress]
  );
  const storyMap = useMemo(
    () => new Map((boot?.story_progress ?? []).map((s) => [s.story_id, s])),
    [boot?.story_progress]
  );

  const { allLessons, firstUncompletedId, unlockedIds } = useMemo(() => {
    const units = activeCourse?.units ?? [];
    const lessons = units.flatMap((u) => u.lessons);
    const firstUnc =
      lessons.find(
        (l) => (progressMap.get(l.id)?.completed_count ?? 0) === 0
      )?.id ?? null;
    const unlocked = new Set<string>();
    for (const l of lessons) {
      if (
        (progressMap.get(l.id)?.completed_count ?? 0) > 0 ||
        l.id === firstUnc
      ) {
        unlocked.add(l.id);
      }
    }
    return {
      allLessons: lessons,
      firstUncompletedId: firstUnc,
      unlockedIds: unlocked,
    };
  }, [activeCourse, progressMap]);

  const { sections, currentActiveSectionId, courseUnitIndexMap } =
    useMemo(() => {
      const units = activeCourse?.units ?? [];
      const unitIdxMap = new Map<string, number>();
      const map = new Map<number, SectionGroup>();

      units.forEach((u, idx) => {
        unitIdxMap.set(u.id, idx);
        const secId = u.section ?? 1;
        const rawTitle = (
          (isPt ? u.section_title_pt : u.section_title_en) || ""
        ).trim();
        const fallbackTitle = `${t.learn.sectionBadge} ${secId}`;
        const title = rawTitle || fallbackTitle;
        const colonIdx = title.indexOf(":");
        const subtitle =
          colonIdx >= 0 ? title.slice(colonIdx + 1).trim() : "";
        const cefr = (u.cefr || "").trim();

        let group = map.get(secId);
        if (!group) {
          group = {
            id: secId,
            cefr,
            title,
            subtitle,
            units: [],
            completedCount: 0,
            totalCount: 0,
            hasCurrentActive: false,
          };
          map.set(secId, group);
        } else {
          if (!group.cefr && cefr) group.cefr = cefr;
          if (group.title === fallbackTitle && rawTitle) {
            group.title = rawTitle;
            group.subtitle = subtitle;
          }
        }

        group.units.push(u);
        const unitCompleted = u.lessons.filter(
          (l) => (progressMap.get(l.id)?.completed_count ?? 0) > 0
        ).length;
        group.completedCount += unitCompleted;
        group.totalCount += u.lessons.length;
        if (
          firstUncompletedId &&
          u.lessons.some((l) => l.id === firstUncompletedId)
        ) {
          group.hasCurrentActive = true;
        }
      });

      const list = Array.from(map.values()).sort((a, b) => a.id - b.id);
      const activeSec = list.find((s) => s.hasCurrentActive)?.id ?? null;

      return {
        sections: list,
        currentActiveSectionId: activeSec,
        courseUnitIndexMap: unitIdxMap,
      };
    }, [
      activeCourse,
      isPt,
      progressMap,
      firstUncompletedId,
      t.learn.sectionBadge,
    ]);

  if (!boot) return null;

  const { profile, active_course, courses, claimed_chests } = boot;

  const activeSectionId =
    sectionSelection?.courseId === active_course.id &&
    sections.some((s) => s.id === sectionSelection.sectionId)
      ? sectionSelection.sectionId
      : currentActiveSectionId ?? sections[0]?.id ?? 1;

  const activeSection =
    sections.find((s) => s.id === activeSectionId) ?? sections[0] ?? null;
  const visibleUnits =
    sections.length > 1
      ? activeSection?.units ?? active_course.units
      : active_course.units;

  const isCourseComplete = allLessons.length > 0 && firstUncompletedId === null;

  const isLessonCompleted = (lessonId: string): boolean =>
    (progressMap.get(lessonId)?.completed_count ?? 0) > 0;

  const hasNoHearts = !profile.zen_mode && profile.hearts <= 0;

  const handleLaunchLesson = (lesson: Lesson, isLegendary: boolean) => {
    if (hasNoHearts) {
      sfx.wrong();
      showToast(t.learn.noHeartsTitle);
      return;
    }
    sfx.tap();
    setSelectedLesson(null);
    setJumpTargetUnit(null);
    startLesson(lesson, isLegendary);
  };

  const handleLaunchFluencyLoop = async () => {
    if (hasNoHearts) {
      sfx.wrong();
      showToast(t.learn.noHeartsTitle);
      return;
    }
    if (launchingMix.current) return;
    launchingMix.current = true;
    try {
      const [mistakes, vocabCards] = await Promise.all([
        api.getMistakes(active_course.id),
        api.getAllVocab(active_course.id),
      ]);
      const state = useAppStore.getState();
      if (state.activeTab !== "learn" || state.boot?.active_course.id !== active_course.id || state.activeLesson) return;
      const mixLesson = buildAdaptiveMixLesson({
        course: active_course,
        mode: "smart",
        isPt,
        lessonProgress: boot.lesson_progress,
        mistakes,
        vocabCards,
      });
      if (!mixLesson || mixLesson.exercises.length === 0) {
        sfx.wrong();
        showToast(
          isPt
            ? "Nenhum exercício disponível neste curso ainda."
            : "No exercises available in this course yet."
        );
        return;
      }
      sfx.tap();
      startLesson(mixLesson, false);
    } catch (error) {
      showToast(String(error), "warn");
    } finally {
      launchingMix.current = false;
    }
  };

  const handleSwitchCourse = async (courseId: string) => {
    if (courseId === active_course.id || switchingCourse) return;
    setSwitchingCourse(true);
    speakSeqRef.current += 1;
    setSpeakingId(null);
    stopSpeaking();
    setGuideUnit(null);
    setSelectedLesson(null);
    setJumpTargetUnit(null);
    setSectionSelection(null);
    try {
      await switchCourse(courseId);
    } catch (e) {
      showToast(
        isPt
          ? `Não foi possível trocar de curso: ${String(e)}`
          : `Failed to switch course: ${String(e)}`
      );
    } finally {
      setSwitchingCourse(false);
    }
  };

  const renderNoHeartsNotice = (onNavigate: () => void) => (
    <div className="p-3.5 rounded-xl bg-[var(--coral-soft)] border border-[var(--coral)]/30 flex flex-col gap-2.5">
      <div className="flex items-start gap-2.5">
        <HeartIcon
          size={18}
          filled
          className="text-[var(--coral)] shrink-0 mt-0.5"
        />
        <div className="min-w-0">
          <p className="text-sm font-bold text-[var(--coral-ink)] leading-snug">
            {t.learn.noHeartsTitle}
          </p>
          <p className="text-xs font-medium text-[var(--ink-secondary)] mt-0.5 leading-relaxed">
            {t.learn.noHeartsDesc}
          </p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => {
            sfx.tap();
            onNavigate();
            setTab("practice");
          }}
          className="btn-tactile btn-primary py-2 px-3 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5"
        >
          <DumbbellIcon size={14} filled />
          <span>{t.nav.practice}</span>
        </button>
        <button
          type="button"
          onClick={() => {
            sfx.tap();
            onNavigate();
            setTab("shop");
          }}
          className="btn-tactile btn-accent py-2 px-3 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5"
        >
          <ShoppingBagIcon size={14} filled />
          <span>{t.nav.shop}</span>
        </button>
      </div>
    </div>
  );

  const handleOpenChest = async (chestId: string) => {
    if (pendingChests.current.has(chestId)) return;
    pendingChests.current.add(chestId);
    setClaimingChestId(chestId);
    try {
      const [gems] = await api.claimChest(active_course.id, chestId);
      sfx.chest();
      setConfettiKey(`${chestId}-${Date.now()}`);
      setJustClaimedChest(chestId);

      if (confettiTimerRef.current !== null) {
        window.clearTimeout(confettiTimerRef.current);
      }
      confettiTimerRef.current = window.setTimeout(() => {
        setConfettiKey(0);
      }, 1700);

      if (chestPopTimerRef.current !== null) {
        window.clearTimeout(chestPopTimerRef.current);
      }
      chestPopTimerRef.current = window.setTimeout(() => {
        setJustClaimedChest((cur) => (cur === chestId ? null : cur));
      }, 950);

      showToast(`+${gems} ${t.hud.gems}!`, "success");
      await refresh();
    } catch (e) {
      showToast(String(e), "warn");
    } finally {
      pendingChests.current.delete(chestId);
      setClaimingChestId((cur) => (cur === chestId ? null : cur));
    }
  };

  const handlePlayPhrase = async (phraseKey: string, text: string) => {
    const seq = ++speakSeqRef.current;
    setSpeakingId(phraseKey);
    try {
      await speakText(text, active_course.tts_lang);
    } finally {
      if (speakSeqRef.current === seq) {
        setSpeakingId(null);
      }
    }
  };

  const sectionItems = sections.map((sec) => {
    const secComplete =
      sec.totalCount > 0 && sec.completedCount === sec.totalCount;
    return {
      id: String(sec.id),
      label: `${t.learn.sectionBadge} ${sec.id}${sec.cefr ? ` · ${sec.cefr}` : ""}`,
      sublabel: sec.subtitle || undefined,
      badge: `${sec.completedCount}/${sec.totalCount}`,
      badgeTone: secComplete ? ("success" as const) : ("neutral" as const),
      indicator: sec.hasCurrentActive,
    };
  });

  return (
    <div className="flex flex-col gap-6 pb-6">
      <ConfettiBurst triggerKey={confettiKey} />

      {/* Course Selector Strip */}
      <div
        className={
          courses.length <= 4
            ? "flex flex-wrap sm:flex-nowrap items-center gap-2 pt-0.5 px-0.5"
            : "flex items-center gap-2.5 overflow-x-auto pb-2 pt-0.5 px-0.5"
        }
      >
        {courses.map((c) => {
          const active = c.id === active_course.id;
          const courseTheme = resolveFlatUnitTheme(c.accent_color);
          const compactStrip = courses.length <= 4;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                sfx.tap();
                if (!active) void handleSwitchCourse(c.id);
              }}
              disabled={switchingCourse && !active}
              style={
                active
                  ? ({
                      backgroundColor: courseTheme.bg,
                      borderColor: courseTheme.lip,
                      color: "#ffffff",
                      "--btn-lip": courseTheme.lip,
                    } as React.CSSProperties)
                  : ({
                      "--tile-lip": "var(--border-strong)",
                    } as React.CSSProperties)
              }
              className={`inline-flex items-center rounded-2xl text-sm font-bold ${
                compactStrip
                  ? "flex-1 basis-[calc(50%-0.25rem)] sm:basis-auto justify-center gap-2 px-3 py-2"
                  : "gap-2.5 px-4 py-2 shrink-0"
              } ${
                active
                  ? "btn-tactile border-2"
                  : "tile-tactile text-[var(--ink)] hover:bg-[var(--surface-subtle)]/60"
              }`}
            >
              <FlagBadge code={c.flag} size={compactStrip ? 20 : 24} />
              <span className="whitespace-nowrap">
                {isPt ? c.title_pt : c.title_en}
              </span>
              {c.cefr_range && (
                <span
                  className={`text-[11px] font-bold px-1.5 py-0.5 rounded-md whitespace-nowrap shrink-0 ${
                    active
                      ? "bg-black/20 border border-white/15 text-white"
                      : "bg-[var(--surface-subtle)] border border-[var(--border)] text-[var(--ink-secondary)]"
                  }`}
                >
                  {c.cefr_range}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* CEFR Section Selector Strip */}
      {sections.length > 1 && (
        <div
          key={active_course.id}
          className="flex flex-col gap-2.5"
        >
          <SegmentedTabs
            items={sectionItems}
            value={String(activeSectionId)}
            onChange={(val) => {
              sfx.tap();
              setSectionSelection({
                courseId: active_course.id,
                sectionId: Number(val),
              });
            }}
            ariaLabel={t.learn.sectionBadge}
            columnsClass={
              sections.length === 4 || sections.length === 2
                ? "grid grid-cols-2 w-full"
                : sections.length === 3
                ? "grid grid-cols-1 sm:grid-cols-3 w-full"
                : undefined
            }
          />

          {currentActiveSectionId !== null &&
            activeSectionId !== currentActiveSectionId && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    sfx.tap();
                    setSectionSelection({
                      courseId: active_course.id,
                      sectionId: currentActiveSectionId,
                    });
                    requestAnimationFrame(() => currentNodeRef.current?.scrollIntoView({ block: "center", behavior: "smooth" }));
                  }}
                  className="btn-tactile btn-primary shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold"
                >
                  <CompassIcon size={15} filled />
                  <span>{t.learn.backToCurrent}</span>
                </button>
              </div>
            )}
        </div>
      )}

      {/* Empty-Course Graceful Fallback */}
      {active_course.units.length === 0 && (
        <div className="card-surface p-8 flex flex-col items-center text-center gap-3.5">
          <PicoMascot
            mood="thinking"
            accessory={profile.mascot_accessory}
            size="md"
          />
          <h2 className="font-display text-2xl font-bold text-[var(--ink)]">
            {isPt
              ? "Este curso ainda não possui unidades"
              : "This course has no units yet"}
          </h2>
          <p className="text-sm font-medium text-[var(--ink-muted)] max-w-md leading-relaxed">
            {isPt
              ? "Selecione outro idioma acima ou importe um pacote de curso personalizado no seu Perfil."
              : "Pick another language above or import a custom course pack from your Profile."}
          </p>
        </div>
      )}

      {/* Units & Winding S-Curve Learning Trail */}
      {visibleUnits.map((unit) => {
        const courseUnitIdx = courseUnitIndexMap.get(unit.id) ?? 0;
        const isUnitLocked =
          courseUnitIdx > 0 &&
          unit.lessons.length > 0 &&
          !unlockedIds.has(unit.lessons[0].id);
        const unitTheme = resolveFlatUnitTheme(
          unit.theme_color || active_course.accent_color
        );
        const chestClaimed = unit.chest_id
          ? claimed_chests.includes(unit.chest_id)
          : false;
        const completedLessons = unit.lessons.filter((l) =>
          isLessonCompleted(l.id)
        ).length;
        const totalLessons = unit.lessons.length;
        const unitPct =
          totalLessons > 0
            ? Math.round((completedLessons / totalLessons) * 100)
            : 0;
        const unitAllLessonsDone =
          totalLessons > 0 && completedLessons === totalLessons;
        const storyDone = unit.story
          ? (storyMap.get(unit.story.id)?.completed_count ?? 0) > 0
          : false;

        // Build deterministic ordered trail nodes for this unit
        const trailNodes: TrailNode[] = [];
        let nodeIdx = 0;

        for (const lesson of unit.lessons) {
          const prog = progressMap.get(lesson.id);
          const completed = Boolean(prog && prog.completed_count > 0);
          const legendary = Boolean(prog?.legendary_done);
          const unlocked = unlockedIds.has(lesson.id);
          const isCurrent = lesson.id === firstUncompletedId;
          const offsetX = PATH_OFFSETS[nodeIdx % PATH_OFFSETS.length];
          const cx = SVG_CENTER_X + offsetX;
          const cy =
            PATH_TOP_PAD + nodeIdx * NODE_SLOT_HEIGHT + NODE_BTN_SIZE / 2;

          trailNodes.push({
            kind: "lesson",
            key: lesson.id,
            lesson,
            completed,
            legendary,
            unlocked,
            isCurrent,
            completedCount: prog?.completed_count ?? 0,
            bestAccuracy: prog?.best_accuracy ?? 0,
            done: completed,
            reached: unlocked,
            offsetX,
            cx,
            cy,
          });
          nodeIdx += 1;
        }

        if (unit.story) {
          const offsetX = PATH_OFFSETS[nodeIdx % PATH_OFFSETS.length];
          const cx = SVG_CENTER_X + offsetX;
          const cy =
            PATH_TOP_PAD + nodeIdx * NODE_SLOT_HEIGHT + NODE_BTN_SIZE / 2;

          trailNodes.push({
            kind: "story",
            key: `story-${unit.story.id}`,
            story: unit.story,
            done: storyDone,
            reached: unitAllLessonsDone || storyDone,
            offsetX,
            cx,
            cy,
          });
          nodeIdx += 1;
        }

        if (unit.chest_id) {
          const offsetX = PATH_OFFSETS[nodeIdx % PATH_OFFSETS.length];
          const cx = SVG_CENTER_X + offsetX;
          const cy =
            PATH_TOP_PAD + nodeIdx * NODE_SLOT_HEIGHT + NODE_BTN_SIZE / 2;

          trailNodes.push({
            kind: "chest",
            key: `chest-${unit.chest_id}`,
            chestId: unit.chest_id,
            claimed: chestClaimed,
            ready: !chestClaimed && unitAllLessonsDone,
            done: chestClaimed,
            reached: unitAllLessonsDone || chestClaimed,
            offsetX,
            cx,
            cy,
          });
        }

        const svgHeight =
          PATH_TOP_PAD + trailNodes.length * NODE_SLOT_HEIGHT + 12;

        return (
          <section key={unit.id} className="flex flex-col gap-4">
            {/* Flat Tactile Unit Header Banner */}
            <div
              className="relative overflow-hidden rounded-2xl p-5 sm:p-6 text-white flex flex-col gap-4 border-b-[4px] shadow-[inset_0_1.5px_0_rgba(255,255,255,0.24)]"
              style={{
                backgroundColor: unitTheme.bg,
                borderColor: unitTheme.lip,
              }}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none select-none absolute right-5 bottom-[46px] z-0 font-display text-[64px] sm:text-[72px] font-extrabold leading-none tracking-tighter text-white/[0.08]"
              >
                {String(unit.number).padStart(2, "0")}
              </span>

              <div className="relative z-10 flex items-start justify-between gap-4 flex-wrap sm:flex-nowrap">
                <div>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-black/20 border border-white/15 text-xs font-bold text-white">
                    <span>
                      {t.learn.unit} {unit.number}
                      {unit.cefr ? ` · ${unit.cefr}` : ""}
                    </span>
                    {unitAllLessonsDone && <CheckIcon size={12} filled />}
                  </span>
                  <h2 className="font-display text-2xl font-bold leading-tight mt-2">
                    {isPt ? unit.title_pt : unit.title_en}
                  </h2>
                  <p className="text-sm font-medium text-white/90 mt-1">
                    {isPt ? unit.subtitle_pt : unit.subtitle_en}
                  </p>
                </div>

                <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap shrink-0">
                  {isUnitLocked && (
                    <button
                      type="button"
                      onClick={() => {
                        sfx.tap();
                        setJumpTargetUnit(unit);
                      }}
                      className="btn-tactile btn-gold shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-bold text-sm"
                    >
                      <ZapIcon size={15} filled />
                      <span>{t.learn.jumpUnitBtn}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      sfx.tap();
                      setGuideUnit(unit);
                    }}
                    className="shrink-0 inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-black/20 hover:bg-black/30 active:translate-y-[1px] border border-white/25 border-b-2 border-b-black/35 shadow-[inset_0_1px_0_rgba(255,255,255,0.16)] font-bold text-sm text-white transition-all cursor-pointer"
                  >
                    <BookOpenIcon size={16} filled />
                    <span>{t.learn.guidebook}</span>
                  </button>
                </div>
              </div>

              {/* Unit Live Progress Bar */}
              <div className="relative z-10 flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-xs font-bold text-white/95">
                  <span>{t.learn.unitProgress}</span>
                  <span className="inline-flex items-center gap-1.5 tabular-nums">
                    {unitAllLessonsDone && (
                      <CrownIcon size={14} filled className="text-[var(--gold-soft)]" />
                    )}
                    <span>
                      {completedLessons} / {totalLessons}
                    </span>
                  </span>
                </div>
                <ProgressBar
                  value={unitPct}
                  tone="white"
                  heightClass="h-3"
                  trackClassName="bg-black/25 border border-white/15 shadow-[inset_0_2px_3px_rgba(0,0,0,0.24)]"
                  className="[&>div]:shadow-[inset_0_2px_0_rgba(255,255,255,0.65),inset_0_-1.5px_0_rgba(0,0,0,0.14)]"
                />
              </div>
            </div>

            {/* Winding S-Path Container */}
            <div
              className="relative w-full flex flex-col items-center overflow-x-clip"
              style={{ paddingTop: PATH_TOP_PAD, paddingBottom: 12 }}
            >
              {/* Clean Flat SVG S-Path */}
              {trailNodes.length > 1 && (
                <svg
                  height={svgHeight}
                  viewBox={`0 0 ${SVG_WIDTH} ${svgHeight}`}
                  preserveAspectRatio="xMidYMin slice"
                  fill="none"
                  aria-hidden="true"
                  style={{ height: svgHeight }}
                  className="pointer-events-none absolute top-0 inset-x-0 mx-auto w-full max-w-[360px] z-0"
                >
                  {trailNodes.slice(0, -1).map((fromNode, segIdx) => {
                    const toNode = trailNodes[segIdx + 1];
                    const d = buildBezierSegment(
                      fromNode.cx,
                      fromNode.cy,
                      toNode.cx,
                      toNode.cy
                    );
                    const isLit =
                      (fromNode.done && toNode.reached) || toNode.done;

                    if (!isLit) {
                      return (
                        <path
                          key={`seg-${fromNode.key}-${toNode.key}`}
                          d={d}
                          stroke="var(--border-strong)"
                          strokeOpacity={0.65}
                          strokeWidth={5}
                          strokeDasharray="8 10"
                          strokeLinecap="round"
                        />
                      );
                    }

                    return (
                      <g key={`seg-${fromNode.key}-${toNode.key}`}>
                        <path
                          d={d}
                          stroke={unitTheme.lip}
                          strokeOpacity={0.28}
                          strokeWidth={11}
                          strokeLinecap="round"
                        />
                        <path
                          d={d}
                          stroke={unitTheme.bg}
                          strokeWidth={6.5}
                          strokeLinecap="round"
                        />
                      </g>
                    );
                  })}
                </svg>
              )}

              {/* Trail Node Slots */}
              {trailNodes.map((node) => {
                const isShaking = shakeId === node.key;

                if (node.kind === "lesson") {
                  const {
                    lesson,
                    completed,
                    legendary,
                    unlocked,
                    isCurrent,
                    completedCount,
                    bestAccuracy,
                    offsetX,
                  } = node;

                  return (
                    <div
                      key={node.key}
                      className="relative z-10 w-full flex flex-col items-center"
                      style={{ height: NODE_SLOT_HEIGHT }}
                    >
                      <div
                        className="relative flex flex-col items-center"
                        style={{ left: offsetX }}
                      >
                        <div className="relative w-20 h-20 flex items-center justify-center">
                          {/* Crisp Static START Callout above Active Node */}
                          {isCurrent && (
                            <div className="pointer-events-none absolute -top-[56px] inset-x-0 flex justify-center z-20">
                              <div className="relative flex flex-col items-center">
                                <span
                                  className="relative z-10 px-3.5 py-1 rounded-xl border-2 border-[var(--surface)] shadow-md font-display font-bold text-xs tracking-wide uppercase whitespace-nowrap text-white"
                                  style={{ backgroundColor: unitTheme.bg }}
                                >
                                  {t.learn.start}
                                </span>
                                <span
                                  aria-hidden="true"
                                  className="relative z-10 w-2.5 h-2.5 rotate-45 -mt-[6px] border-r-2 border-b-2 border-[var(--surface)]"
                                  style={{ backgroundColor: unitTheme.bg }}
                                />
                              </div>
                            </div>
                          )}

                          {/* Concentric SVG Focus Ring centered cleanly around button + 3D lip */}
                          {isCurrent && (
                            <svg
                              aria-hidden="true"
                              viewBox="0 0 108 108"
                              fill="none"
                              className="pointer-events-none absolute top-[calc(50%-51px)] left-[calc(50%-54px)] w-[108px] h-[108px] z-0"
                            >
                              <circle
                                cx={54}
                                cy={54}
                                r={50}
                                stroke="var(--border-strong)"
                                strokeOpacity={0.38}
                                strokeWidth={3.5}
                              />
                              <circle
                                cx={54}
                                cy={54}
                                r={50}
                                stroke={unitTheme.bg}
                                strokeWidth={3.5}
                                strokeLinecap="round"
                                strokeDasharray="220 95"
                                transform="rotate(-90 54 54)"
                              />
                            </svg>
                          )}

                          <div
                            className={`relative z-10 transition-transform duration-150 ${
                              isShaking ? "animate-shake" : ""
                            } ${unlocked ? "hover:scale-[1.04]" : ""}`.trim()}
                          >
                            <button
                              type="button"
                              aria-label={isPt ? lesson.title_pt : lesson.title_en}
                              ref={isCurrent ? currentNodeRef : undefined}
                              aria-current={isCurrent ? "step" : undefined}
                              aria-disabled={!unlocked}
                              onClick={() => {
                                if (!unlocked) {
                                  triggerWobble(node.key, t.learn.lockedMsg);
                                  return;
                                }
                                sfx.tap();
                                setSelectedLesson({
                                  lesson,
                                  completedCount,
                                  bestAccuracy,
                                  legendaryDone: legendary,
                                  theme: unitTheme,
                                });
                              }}
                              style={
                                legendary
                                  ? ({
                                      backgroundColor: "var(--mango)",
                                      borderColor: "var(--mango-lip)",
                                      "--node-lip": "var(--mango-lip)",
                                    } as React.CSSProperties)
                                  : unlocked
                                  ? ({
                                      backgroundColor: unitTheme.bg,
                                      borderColor: unitTheme.lip,
                                      "--node-lip": unitTheme.lip,
                                    } as React.CSSProperties)
                                  : ({
                                      "--node-lip": "var(--border-strong)",
                                    } as React.CSSProperties)
                              }
                              className={`node-tactile relative w-20 h-20 rounded-full flex items-center justify-center ${
                                legendary
                                  ? "text-[var(--on-gold)]"
                                  : unlocked
                                  ? "text-white"
                                  : "bg-[var(--surface-subtle)] border-[var(--border)] text-[var(--ink-muted)]"
                              }`}
                            >
                              {!unlocked ? (
                                <LockIcon size={24} />
                              ) : (
                                <EmblemIcon
                                  name={lesson.icon}
                                  size={38}
                                  className="relative z-10"
                                />
                              )}

                              {legendary && (
                                <span className="absolute -top-1.5 -right-1.5 w-7 h-7 rounded-full bg-[var(--gold)] border-2 border-[var(--surface)] text-[var(--on-gold)] flex items-center justify-center z-20 shadow-sm">
                                  <CrownIcon size={14} filled />
                                </span>
                              )}

                              {completed && (
                                <span className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-[var(--success)] border-2 border-[var(--surface)] text-white flex items-center justify-center z-20 shadow-sm">
                                  <CheckIcon size={14} filled />
                                </span>
                              )}
                            </button>
                          </div>

                          {/* Cheering Pico Mascot next to active node */}
                          {isCurrent && (
                            <div
                              className={`hidden sm:block absolute top-[calc(50%-48px)] z-10 pointer-events-none ${
                                offsetX > 20
                                  ? "right-full mr-9"
                                  : "left-full ml-9"
                              }`}
                            >
                              <PicoMascot
                                mood="happy"
                                accessory={profile.mascot_accessory}
                                size="md"
                              />
                            </div>
                          )}
                        </div>

                        <span
                          className={`px-2.5 py-0.5 rounded-full bg-[var(--bg)] text-xs font-bold text-center max-w-[172px] leading-tight line-clamp-2 ${
                            isCurrent
                              ? "mt-6 text-[var(--ink)]"
                              : "mt-3 text-[var(--ink-secondary)]"
                          }`}
                        >
                          {isPt ? lesson.title_pt : lesson.title_en}
                        </span>
                      </div>
                    </div>
                  );
                }

                if (node.kind === "story") {
                  const { story, done, offsetX } = node;
                  return (
                    <div
                      key={node.key}
                      className="relative z-10 w-full flex flex-col items-center"
                      style={{ height: NODE_SLOT_HEIGHT }}
                    >
                      <div
                        className="relative flex flex-col items-center"
                        style={{ left: offsetX }}
                      >
                        <div className="relative w-20 h-20 flex items-center justify-center transition-transform duration-150 hover:scale-[1.04]">
                          <button
                            type="button"
                            aria-label={isPt ? story.title_pt : story.title_en}
                            onClick={() => {
                              sfx.tap();
                              startStory(story);
                            }}
                            style={
                              {
                                backgroundColor: "var(--cobalt)",
                                borderColor: "var(--cobalt-lip)",
                                "--node-lip": "var(--cobalt-lip)",
                              } as React.CSSProperties
                            }
                            className="node-tactile relative w-20 h-20 rounded-full flex items-center justify-center text-white"
                          >
                            <EmblemIcon
                              name={story.icon || "book"}
                              size={36}
                              className="relative z-10"
                            />

                            <span className="absolute -top-1 -left-1 w-7 h-7 rounded-full bg-[var(--cobalt)] border-2 border-[var(--surface)] text-white flex items-center justify-center z-20 shadow-sm">
                              <BookOpenIcon size={13} filled />
                            </span>

                            {done && (
                              <span className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-[var(--success)] border-2 border-[var(--surface)] text-white flex items-center justify-center z-20 shadow-sm">
                                <CheckIcon size={14} filled />
                              </span>
                            )}
                          </button>
                        </div>

                        <span className="mt-3 px-2.5 py-0.5 rounded-full bg-[var(--bg)] text-xs font-bold text-[var(--cobalt-ink)] text-center max-w-[172px] leading-tight line-clamp-2">
                          {isPt ? story.title_pt : story.title_en}
                        </span>
                      </div>
                    </div>
                  );
                }

                // Treasure Chest Node
                const { chestId, claimed, ready, offsetX } = node;
                const isJustClaimed = justClaimedChest === chestId;

                return (
                  <div
                    key={node.key}
                    className="relative z-10 w-full flex flex-col items-center"
                    style={{ height: NODE_SLOT_HEIGHT }}
                  >
                    <div
                      className="relative flex flex-col items-center"
                      style={{ left: offsetX }}
                    >
                      <div className="relative w-20 h-20 flex items-center justify-center">
                        {ready && (
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute -inset-2.5 rounded-[24px] border-[3px] border-[var(--mango)]/55"
                          />
                        )}

                        <div
                          className={`relative z-10 transition-transform duration-150 ${
                            isShaking
                              ? "animate-shake"
                              : isJustClaimed
                              ? "animate-pop"
                              : ""
                          } ${ready ? "hover:scale-[1.05]" : ""}`.trim()}
                        >
                          <button
                            type="button"
                            aria-label={claimed ? (isPt ? "Baú resgatado" : "Chest claimed") : (isPt ? "Baú da unidade" : "Unit chest")}
                            disabled={claimed || claimingChestId === chestId}
                            aria-disabled={!claimed && !ready}
                            onClick={() => {
                              if (claimed) return;
                              if (!ready) {
                                triggerWobble(
                                  node.key,
                                  isPt
                                    ? "Conclua todas as lições da unidade para abrir o baú."
                                    : "Finish all unit lessons to unlock this chest."
                                );
                                return;
                              }
                              handleOpenChest(chestId);
                            }}
                            style={
                              ready
                                ? ({
                                    backgroundColor: "var(--mango)",
                                    borderColor: "var(--mango-lip)",
                                    "--node-lip": "var(--mango-lip)",
                                  } as React.CSSProperties)
                                : ({
                                    "--node-lip": "var(--border-strong)",
                                  } as React.CSSProperties)
                            }
                            className={`node-tactile relative w-20 h-20 rounded-2xl flex items-center justify-center ${
                              ready
                                ? "text-[var(--on-gold)]"
                                : "bg-[var(--surface-subtle)] border-[var(--border)] opacity-85"
                            }`}
                          >
                            {claimed ? (
                              <EmblemIcon name="gift_open" size={34} />
                            ) : ready ? (
                              <EmblemIcon
                                name="gift_closed"
                                size={38}
                                className="relative z-10"
                              />
                            ) : (
                              <>
                                <EmblemIcon
                                  name="gift_closed"
                                  size={32}
                                  className="opacity-55"
                                />
                                <span className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-[var(--surface)] border-2 border-[var(--border)] text-[var(--ink-muted)] flex items-center justify-center z-20 shadow-sm">
                                  <LockIcon size={12} />
                                </span>
                              </>
                            )}

                            {ready && (
                              <span className="absolute -top-1.5 -right-1.5 w-7 h-7 rounded-full bg-[var(--surface)] border-2 border-[var(--mango)] text-[var(--mango)] flex items-center justify-center z-20 shadow-sm">
                                <StarIcon size={13} filled />
                              </span>
                            )}
                          </button>
                        </div>
                      </div>

                      <span
                        className={`px-2.5 py-0.5 rounded-full bg-[var(--bg)] text-xs font-bold text-center max-w-[172px] leading-tight ${
                          ready
                            ? "mt-4 text-[var(--mango-ink)]"
                            : "mt-3 text-[var(--ink-muted)]"
                        }`}
                      >
                        {claimed
                          ? t.learn.chestClaimed
                          : ready
                          ? t.learn.openChest
                          : isPt
                          ? "Complete a unidade"
                          : "Finish unit to unlock"}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}

      {/* Endless Fluency Loop Footer Card */}
      {active_course.units.length > 0 && (
        <section className="card-surface border-b-[3px] border-b-[var(--border-strong)] p-5 sm:p-6 flex flex-col gap-4">
          {isCourseComplete && (
            <FlatBadge tone="gold" className="self-start">
              <CrownIcon size={14} filled />
              <span>{t.learn.courseCompleteBanner}</span>
            </FlatBadge>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start sm:items-center gap-4">
              <div className="icon-plinth w-16 h-16 rounded-2xl bg-[var(--teal-soft)] border border-[var(--teal)]/30 flex items-center justify-center shrink-0">
                <EmblemIcon
                  name="brain_fsrs"
                  size={40}
                  className="drop-shadow-[0_2px_2px_rgba(0,0,0,0.16)]"
                />
              </div>
              <div className="min-w-0">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[var(--teal-soft)] text-xs font-bold text-[var(--teal-ink)]">
                  <InfinityIcon size={14} filled />
                  <span>
                    {active_course.cefr_range || t.learn.sectionBadge}
                  </span>
                </div>
                <h3 className="font-display text-xl sm:text-2xl font-bold text-[var(--ink)] leading-tight mt-0.5">
                  {t.learn.fluencyLoopTitle}
                </h3>
                <p className="text-sm font-medium text-[var(--ink-muted)] mt-1 leading-relaxed max-w-xl">
                  {t.learn.fluencyLoopDesc}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLaunchFluencyLoop}
              className="btn-tactile btn-primary shrink-0 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-display font-bold text-sm sm:text-base"
            >
              <PlayIcon size={16} filled />
              <span>{t.learn.fluencyLoopBtn}</span>
              <ChevronRightIcon size={16} />
            </button>
          </div>
        </section>
      )}

      {/* Unit Jump Placement Exam Confirmation Modal */}
      <ModalShell
        open={Boolean(jumpTargetUnit)}
        onClose={() => setJumpTargetUnit(null)}
        maxWidth="max-w-sm"
      >
        {jumpTargetUnit && (
          <div className="flex flex-col gap-5">
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-[var(--border)]">
              <div className="flex items-center gap-3.5">
                <div className="icon-plinth w-14 h-14 rounded-2xl bg-[var(--mango-soft)] border border-[var(--mango)]/35 flex items-center justify-center shrink-0">
                  <EmblemIcon
                    name="trophy"
                    size={36}
                    className="drop-shadow-[0_2px_2px_rgba(0,0,0,0.16)]"
                  />
                </div>
                <div>
                  <FlatBadge tone="gold">
                    <ZapIcon size={11} filled />
                    <span>
                      {t.learn.unit} {jumpTargetUnit.number}
                      {jumpTargetUnit.cefr ? ` · ${jumpTargetUnit.cefr}` : ""}
                    </span>
                  </FlatBadge>
                  <h3 className="font-display text-xl font-bold leading-tight mt-1.5">
                    {isPt ? jumpTargetUnit.title_pt : jumpTargetUnit.title_en}
                  </h3>
                </div>
              </div>

              <button
                type="button"
                aria-label={isPt ? "Fechar" : "Close"}
                onClick={() => setJumpTargetUnit(null)}
                className="btn-secondary p-1.5 rounded-lg"
              >
                <XIcon size={18} />
              </button>
            </div>

            <div className="card-subtle p-4 border-l-4 border-l-[var(--mango)] text-sm font-medium text-[var(--ink-secondary)] leading-relaxed">
              {t.learn.jumpUnitDesc}
            </div>

            {hasNoHearts && renderNoHeartsNotice(() => setJumpTargetUnit(null))}

            <button
              type="button"
              disabled={hasNoHearts}
              onClick={() => {
                if (hasNoHearts) {
                  sfx.wrong();
                  showToast(t.learn.noHeartsTitle);
                  return;
                }
                const examLesson = buildUnitJumpExam(
                  active_course,
                  jumpTargetUnit.number,
                  isPt
                );
                if (!examLesson || examLesson.exercises.length === 0) {
                  sfx.wrong();
                  showToast(
                    isPt
                      ? "Não há exercícios suficientes para o teste de avanço."
                      : "Not enough exercises available for this placement test."
                  );
                  return;
                }
                handleLaunchLesson(examLesson, false);
              }}
              className="btn-tactile btn-gold w-full py-3.5 px-5 rounded-xl font-display font-bold text-base inline-flex items-center justify-center gap-2"
            >
              <ZapIcon size={18} filled />
              <span>{t.learn.jumpUnitBtn}</span>
              <ChevronRightIcon size={18} />
            </button>
          </div>
        )}
      </ModalShell>

      {/* Lesson Launch Modal */}
      <ModalShell
        open={Boolean(selectedLesson)}
        onClose={() => setSelectedLesson(null)}
        maxWidth="max-w-sm"
      >
        {selectedLesson && (
          <div className="flex flex-col gap-5">
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-[var(--border)]">
              <div className="flex items-center gap-3.5">
                <div
                  className="icon-plinth w-16 h-16 rounded-2xl flex items-center justify-center border shrink-0"
                  style={{
                    backgroundColor: selectedLesson.legendaryDone
                      ? "var(--mango-soft)"
                      : selectedLesson.theme.soft,
                    borderColor: selectedLesson.legendaryDone
                      ? "var(--mango)"
                      : selectedLesson.theme.bg,
                  }}
                >
                  <EmblemIcon
                    name={selectedLesson.lesson.icon}
                    size={40}
                    className="drop-shadow-[0_2px_2px_rgba(0,0,0,0.18)]"
                  />
                </div>

                <div>
                  {selectedLesson.legendaryDone ? (
                    <FlatBadge tone="gold">
                      <CrownIcon size={12} filled />
                      <span>{t.learn.legendary}</span>
                    </FlatBadge>
                  ) : selectedLesson.completedCount > 0 ? (
                    <FlatBadge tone="success">
                      <CheckIcon size={12} filled />
                      <span>
                        {selectedLesson.completedCount}x{" "}
                        {isPt ? "concluída" : "done"}
                      </span>
                    </FlatBadge>
                  ) : (
                    <FlatBadge tone="brand">
                      <StarIcon size={12} filled />
                      <span>{isPt ? "Pronta" : "Ready"}</span>
                    </FlatBadge>
                  )}

                  <h3 className="font-display text-2xl font-bold leading-tight mt-1.5">
                    {isPt
                      ? selectedLesson.lesson.title_pt
                      : selectedLesson.lesson.title_en}
                  </h3>
                </div>
              </div>

              <button
                type="button"
                aria-label={isPt ? "Fechar" : "Close"}
                onClick={() => setSelectedLesson(null)}
                className="btn-secondary p-1.5 rounded-lg"
              >
                <XIcon size={18} />
              </button>
            </div>

            {/* Lesson Stats */}
            <div className="grid grid-cols-3 gap-2.5">
              <div className="card-subtle px-3 py-3 border-b-2 border-b-[var(--border-strong)]/60 flex flex-col items-center text-center gap-0.5">
                <span className="font-display text-lg font-bold text-[var(--ink)] tabular-nums">
                  <AnimatedCounter
                    value={selectedLesson.lesson.exercises.length}
                    duration={0.35}
                  />
                </span>
                <span className="text-xs font-semibold text-[var(--ink-muted)]">
                  {isPt ? "Desafios" : "Exercises"}
                </span>
              </div>

              <div className="card-subtle px-3 py-3 border-b-2 border-b-[var(--border-strong)]/60 flex flex-col items-center text-center gap-0.5">
                <span className="inline-flex items-center gap-1 font-display text-lg font-bold text-[var(--mango-ink)] tabular-nums">
                  <ZapIcon size={15} filled />
                  <span>
                    +
                    <AnimatedCounter
                      value={selectedLesson.lesson.xp_reward}
                      duration={0.4}
                    />
                  </span>
                </span>
                <span className="text-xs font-semibold text-[var(--ink-muted)]">
                  XP
                </span>
              </div>

              <div className="card-subtle px-3 py-3 border-b-2 border-b-[var(--border-strong)]/60 flex flex-col items-center text-center gap-0.5">
                <span
                  className={`inline-flex items-center gap-1 font-display text-lg font-bold tabular-nums ${
                    selectedLesson.bestAccuracy > 0
                      ? "text-[var(--success-ink)]"
                      : "text-[var(--ink-muted)]"
                  }`}
                >
                  <CheckCircleIcon
                    size={15}
                    filled={selectedLesson.bestAccuracy > 0}
                  />
                  <span>
                    {selectedLesson.bestAccuracy > 0
                      ? `${selectedLesson.bestAccuracy}%`
                      : "--"}
                  </span>
                </span>
                <span className="text-xs font-semibold text-[var(--ink-muted)] leading-tight">
                  {isPt ? "Precisão" : "Accuracy"}
                </span>
              </div>
            </div>

            {selectedLesson.legendaryDone && (
              <div className="px-3.5 py-2.5 rounded-xl bg-[var(--mango-soft)] border border-[var(--mango)]/35 border-b-2 border-b-[var(--mango)]/50 text-[var(--mango-ink)] flex items-center justify-center gap-2 text-xs font-bold">
                <CrownIcon size={16} filled />
                <span>
                  {isPt
                    ? "Desafio Lendário Concluído"
                    : "Legendary Challenge Completed"}
                </span>
              </div>
            )}

            {hasNoHearts && renderNoHeartsNotice(() => setSelectedLesson(null))}

            {/* Action Buttons */}
            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                disabled={hasNoHearts}
                onClick={() => handleLaunchLesson(selectedLesson.lesson, false)}
                style={
                  hasNoHearts
                    ? undefined
                    : ({
                        backgroundColor: selectedLesson.theme.bg,
                        color: "#ffffff",
                        "--btn-lip": selectedLesson.theme.lip,
                      } as React.CSSProperties)
                }
                className="btn-tactile w-full py-3.5 px-5 rounded-xl font-display font-bold text-base inline-flex items-center justify-center gap-2.5"
              >
                <PlayIcon size={17} filled />
                <span>
                  {selectedLesson.completedCount > 0
                    ? `${t.learn.practiceAgain} (+${selectedLesson.lesson.xp_reward} XP)`
                    : `${t.learn.start} (+${selectedLesson.lesson.xp_reward} XP)`}
                </span>
                <ChevronRightIcon size={17} />
              </button>

              {selectedLesson.completedCount > 0 &&
                !selectedLesson.legendaryDone && (
                  <button
                    type="button"
                    disabled={hasNoHearts}
                    onClick={() =>
                      handleLaunchLesson(selectedLesson.lesson, true)
                    }
                    className="btn-tactile btn-gold w-full py-3 px-4 rounded-xl font-display font-bold text-sm inline-flex items-center justify-center gap-2"
                  >
                    <CrownIcon size={16} filled />
                    <span>
                      {t.learn.makeLegendary} (+
                      {selectedLesson.lesson.xp_reward + 20} XP)
                    </span>
                  </button>
                )}
            </div>
          </div>
        )}
      </ModalShell>

      {/* Unit Guidebook Modal */}
      <ModalShell
        open={Boolean(guideUnit)}
        onClose={handleCloseGuidebook}
        maxWidth="max-w-xl"
      >
        {guideUnit && (
          <div className="flex flex-col gap-5">
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-[var(--border)]">
              <div className="flex items-center gap-3.5">
                <div className="icon-plinth w-14 h-14 rounded-2xl bg-[var(--cobalt-soft)] border border-[var(--cobalt)]/30 flex items-center justify-center shrink-0">
                  <EmblemIcon
                    name="book_guide"
                    size={36}
                    className="drop-shadow-[0_2px_2px_rgba(0,0,0,0.16)]"
                  />
                </div>
                <div>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[var(--teal-soft)] text-xs font-bold text-[var(--teal-ink)]">
                    {t.learn.guidebook} · {t.learn.unit} {guideUnit.number}
                  </span>
                  <h3 className="font-display text-2xl font-bold leading-tight mt-1">
                    {isPt ? guideUnit.title_pt : guideUnit.title_en}
                  </h3>
                </div>
              </div>

              <button
                type="button"
                aria-label={isPt ? "Fechar" : "Close"}
                onClick={handleCloseGuidebook}
                className="btn-secondary p-2 rounded-xl"
              >
                <XIcon size={18} />
              </button>
            </div>

            <div className="card-subtle p-4">
              <p className="text-sm font-medium leading-relaxed text-[var(--ink)]">
                {isPt
                  ? guideUnit.guidebook.overview_pt
                  : guideUnit.guidebook.overview_en}
              </p>
            </div>

            {/* Grammar & Usage Tips */}
            {guideUnit.guidebook.tips.length > 0 && (
              <div className="flex flex-col gap-2.5">
                <h4 className="font-display font-bold text-base inline-flex items-center gap-2 text-[var(--ink)]">
                  <LightbulbIcon
                    size={18}
                    filled
                    className="text-[var(--mango)]"
                  />
                  <span>
                    {isPt
                      ? "Dicas de Gramática & Uso"
                      : "Grammar & Usage Tips"}
                  </span>
                </h4>

                <div className="flex flex-col gap-2.5">
                  {guideUnit.guidebook.tips.map((tip, i) => (
                    <div
                      key={i}
                      className="card-subtle p-4 border-l-4 border-l-[var(--mango)] flex items-start gap-3"
                    >
                      <span className="w-8 h-8 rounded-lg bg-[var(--mango-soft)] border border-[var(--mango)]/30 flex items-center justify-center shrink-0 mt-0.5">
                        <LightbulbIcon
                          size={16}
                          filled
                          className="text-[var(--mango)]"
                        />
                      </span>
                      <div>
                        <h5 className="font-display font-bold text-base leading-snug">
                          {isPt ? tip.title_pt : tip.title_en}
                        </h5>
                        <p className="text-sm font-medium text-[var(--ink-secondary)] leading-relaxed mt-1">
                          {isPt ? tip.body_pt : tip.body_en}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Key Phrases */}
            {guideUnit.guidebook.key_phrases.length > 0 && (
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-display font-bold text-base">
                    {isPt ? "Frases-Chave" : "Key Phrases"}
                  </h4>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-muted)]">
                    <VolumeIcon size={14} />
                    <span>{t.learn.tapToListen}</span>
                  </span>
                </div>

                <div className="flex flex-col gap-2.5">
                  {guideUnit.guidebook.key_phrases.map((kp, i) => {
                    const phraseKey = `${guideUnit.id}-${i}`;
                    const isSpeaking = speakingId === phraseKey;

                    return (
                      <button
                        key={phraseKey}
                        type="button"
                        onClick={() => handlePlayPhrase(phraseKey, kp.target)}
                        style={
                          isSpeaking
                            ? ({
                                "--tile-lip": "var(--teal)",
                              } as React.CSSProperties)
                            : ({
                                "--tile-lip": "var(--border-strong)",
                              } as React.CSSProperties)
                        }
                        className={`tile-tactile w-full p-4 flex items-center justify-between text-left gap-3.5 ${
                          isSpeaking
                            ? "border-[var(--teal)] bg-[var(--teal-soft)]"
                            : "hover:bg-[var(--surface-subtle)]/50"
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="font-display font-bold text-base sm:text-[17px] text-[var(--ink)] leading-snug">
                            {kp.target}
                          </p>
                          <p className="text-xs font-bold text-[var(--teal-ink)] mt-0.5">
                            {kp.phonetic}
                          </p>
                          <p className="text-xs sm:text-sm font-medium text-[var(--ink-secondary)] mt-1">
                            {isPt ? kp.translation_pt : kp.translation_en}
                          </p>
                        </div>

                        <span
                          className={`shrink-0 inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-b-2 transition-colors ${
                            isSpeaking
                              ? "bg-[var(--teal)] border-[var(--teal-lip)] text-white"
                              : "bg-[var(--surface-subtle)] border-[var(--border)] border-b-[var(--border-strong)] text-[var(--cobalt)]"
                          }`}
                        >
                          {isSpeaking && (
                            <SoundWaveBars
                              active
                              bars={4}
                              height={15}
                              className="text-white"
                            />
                          )}
                          <VolumeIcon
                            size={17}
                            filled={isSpeaking}
                            animated={isSpeaking}
                          />
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </ModalShell>
    </div>
  );
};
