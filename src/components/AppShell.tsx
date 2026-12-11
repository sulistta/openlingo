import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { api } from "../lib/tauri";
import { stopSpeaking } from "../lib/audio";
import { sfx } from "../lib/sfx";
import { type NavTab, getTranslations } from "../lib/i18n";
import { SPRING_SMOOTH, SPRING_SNAPPY } from "../lib/motion";
import { useAppStore } from "../store/useAppStore";
import { PicoMascot } from "./PicoMascot";
import { AnimatedCounter } from "./MotionPrimitives";
import { ProgressBar } from "./ui/Primitives";
import { MonthlyChallengeCard, QuestList } from "./ui/GamificationWidgets";
import {
  BookOpenIcon,
  CheckCircleIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  CompassIcon,
  DumbbellIcon,
  FlagBadge,
  FlameIcon,
  GemIcon,
  HeartIcon,
  InfinityIcon,
  MicIcon,
  MoreHorizontalIcon,
  SettingsIcon,
  ShoppingBagIcon,
  TrophyIcon,
  UserIcon,
  VolumeIcon,
  XIcon,
  ZapIcon,
} from "./icons";

interface AppShellProps {
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const { boot, activeTab, setTab, switchCourse, refresh, showToast } =
    useAppStore();
  const [courseMenuOpen, setCourseMenuOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const claimingQuestRef = useRef(false);
  const [claimingQuestId, setClaimingQuestId] = useState<string | null>(null);
  const [claimingMonthly, setClaimingMonthly] = useState(false);
  const claimingMonthlyRef = useRef(false);
  const mainRef = useRef<HTMLElement>(null);
  const [nowSec, setNowSec] = useState(() => Math.floor(Date.now() / 1000));

  const doubleXpUntil = boot?.profile.double_xp_until ?? 0;
  const t = getTranslations(boot?.profile.ui_lang ?? "pt-BR");

  useEffect(() => {
    const current = Math.floor(Date.now() / 1000);
    setNowSec(current);
    if (doubleXpUntil <= current) return;
    const intervalId = window.setInterval(() => {
      const now = Math.floor(Date.now() / 1000);
      setNowSec(now);
      if (now >= doubleXpUntil) window.clearInterval(intervalId);
    }, 30_000);
    return () => window.clearInterval(intervalId);
  }, [doubleXpUntil]);

  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 });
  }, [activeTab, boot?.active_course.id]);

  useEffect(() => {
    if (!courseMenuOpen && !moreOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (moreOpen) setMoreOpen(false);
        if (courseMenuOpen) setCourseMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [courseMenuOpen, moreOpen]);

  if (!boot) return null;
  const {
    profile,
    active_course: activeCourse,
    courses,
    daily_quests,
    monthly_challenge: mc,
    models,
  } = boot;
  const isPt = profile.ui_lang !== "en";

  const hasNeuralTts = models.some((m) => m.kind === "tts" && m.installed);
  const hasDoubleXp = profile.double_xp_until > nowSec;
  const goalPct = Math.min(
    100,
    Math.round((profile.today_xp / Math.max(1, profile.daily_goal_xp)) * 100)
  );

  const navItems: {
    id: NavTab;
    label: string;
    renderIcon: (active: boolean) => React.ReactNode;
    badge?: number;
  }[] = [
    {
      id: "learn",
      label: t.nav.learn,
      renderIcon: (active) => <CompassIcon size={20} filled={active} />,
    },
    {
      id: "stories",
      label: t.nav.stories,
      renderIcon: (active) => <BookOpenIcon size={20} filled={active} />,
    },
    {
      id: "practice",
      label: t.nav.practice,
      renderIcon: (active) => <DumbbellIcon size={20} filled={active} />,
      badge: boot.due_fsrs_count > 0 ? boot.due_fsrs_count : undefined,
    },
    {
      id: "speech",
      label: t.nav.speech,
      renderIcon: (active) => <MicIcon size={20} filled={active} />,
    },
    {
      id: "league",
      label: t.nav.league,
      renderIcon: (active) => <TrophyIcon size={20} filled={active} />,
    },
    {
      id: "shop",
      label: t.nav.shop,
      renderIcon: (active) => <ShoppingBagIcon size={20} filled={active} />,
    },
    {
      id: "profile",
      label: t.nav.profile,
      renderIcon: (active) => <UserIcon size={20} filled={active} />,
    },
    {
      id: "settings",
      label: t.nav.settings,
      renderIcon: (active) => <SettingsIcon size={20} filled={active} />,
    },
  ];

  const isOverflowTabActive = navItems
    .slice(4)
    .some((item) => item.id === activeTab);

  const handleClaimQuest = async (dateIso: string, questId: string) => {
    if (claimingQuestRef.current) return;
    claimingQuestRef.current = true;
    setClaimingQuestId(questId);
    try {
      const [gems] = await api.claimDailyQuest(dateIso, questId);
      sfx.chest();
      showToast(`+${gems} ${t.hud.gems}!`, "success");
      await refresh();
    } catch (e) {
      showToast(String(e), "warn");
    } finally {
      claimingQuestRef.current = false;
      setClaimingQuestId(null);
    }
  };

  const handleClaimMonthly = async () => {
    if (!mc || claimingMonthlyRef.current || claimingMonthly) return;
    claimingMonthlyRef.current = true;
    setClaimingMonthly(true);
    try {
      const [gems] = await api.claimMonthlyChallenge(mc.month_key);
      sfx.chest();
      showToast(`+${gems} ${t.hud.gems}!`, "success");
      await refresh();
    } catch (e) {
      showToast(String(e), "warn");
    } finally {
      claimingMonthlyRef.current = false;
      setClaimingMonthly(false);
    }
  };

  const renderHudStats = (layout: "inline" | "grid" = "inline") => {
    const isCompact = layout === "inline";
    const iconSize = isCompact ? 16 : 18;
    const pillClass = isCompact
      ? "flex items-center justify-center gap-1 px-2 py-1 rounded-xl border border-[var(--border)] border-b-2 border-b-[var(--border-strong)] bg-[var(--surface)] font-bold text-xs tabular-nums"
      : "flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-[var(--border)] border-b-2 border-b-[var(--border-strong)] bg-[var(--surface)] font-bold text-xs tabular-nums min-w-0";

    return (
      <div className={isCompact ? "flex items-center gap-1.5" : "grid grid-cols-3 gap-2"}>
        <div title={t.hud.streak} className={`${pillClass} text-[var(--mango)]`}>
          <FlameIcon size={iconSize} filled={profile.streak_days > 0} />
          <AnimatedCounter value={profile.streak_days} />
        </div>
        <div title={t.hud.gems} className={`${pillClass} text-[var(--gem)]`}>
          <GemIcon size={iconSize} filled />
          <AnimatedCounter value={profile.gems} />
        </div>
        <div
          title={profile.zen_mode ? t.hud.zenMode : t.hud.hearts}
          className={`${pillClass} ${
            profile.zen_mode
              ? "text-[var(--teal)] border-[var(--teal)]/40 border-b-[var(--teal)]/60 bg-[var(--teal-soft)]/50"
              : "text-[var(--coral)]"
          }`}
        >
          {profile.zen_mode ? (
            <InfinityIcon size={iconSize + 1} filled />
          ) : (
            <>
              <HeartIcon size={iconSize} filled={profile.hearts > 0} />
              <AnimatedCounter value={profile.hearts} />
            </>
          )}
        </div>
      </div>
    );
  };

  const renderCourseList = (onPicked?: () => void) =>
    courses.map((c) => {
      const isCurrent = c.id === activeCourse.id;
      return (
        <button
          key={c.id}
          type="button"
          role="menuitemradio"
          aria-checked={isCurrent}
          onClick={async () => {
            sfx.tap();
            stopSpeaking();
            setCourseMenuOpen(false);
            onPicked?.();
            try {
              await switchCourse(c.id);
            } catch (e) {
              showToast(String(e), "warn");
            }
          }}
          className={`flex items-center justify-between px-3 py-2 rounded-xl text-sm font-bold transition-colors cursor-pointer ${
            isCurrent
              ? "border border-[var(--teal)]/35 bg-[var(--teal-soft)] text-[var(--teal-ink)]"
              : "border border-transparent hover:bg-[var(--surface-subtle)]"
          }`}
        >
          <span className="flex items-center gap-2.5 min-w-0">
            <FlagBadge code={c.flag} size={22} />
            <span className="truncate">{isPt ? c.title_pt : c.title_en}</span>
          </span>
          <span className="flex items-center gap-1.5 shrink-0">
            <span className="text-xs font-semibold text-[var(--ink-muted)]">
              {c.cefr_range}
            </span>
            {isCurrent && (
              <CheckCircleIcon
                size={16}
                filled
                className="text-[var(--teal)]"
              />
            )}
          </span>
        </button>
      );
    });

  return (
    <div className="h-screen overflow-hidden flex flex-col md:flex-row bg-[var(--bg)] text-[var(--ink)]">
      {/* Desktop & Tablet Left Sidebar */}
      <aside className="hidden md:flex md:w-60 lg:w-64 shrink-0 flex-col border-r-[1.5px] border-[var(--border)] bg-[var(--surface)] px-3.5 py-5 h-full isolate">
        <div className="flex items-center gap-2.5 px-2 mb-6">
          <PicoMascot
            mood="happy"
            accessory={profile.mascot_accessory}
            size="xs"
          />
          <div className="min-w-0">
            <h1 className="font-display text-xl font-bold tracking-tight text-[var(--ink)] leading-none">
              {t.appName}
            </h1>
            <p className="text-[11px] font-semibold text-[var(--ink-muted)] truncate mt-0.5">
              {t.tagline}
            </p>
          </div>
        </div>

        <nav
          aria-label={isPt ? "Navegação principal" : "Primary navigation"}
          className="flex-1 flex flex-col gap-1 overflow-y-auto"
        >
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? "page" : undefined}
                onClick={() => {
                  sfx.tap();
                  setTab(item.id);
                }}
                className={`relative flex items-center justify-between px-3.5 py-2.5 rounded-xl font-bold text-sm transition-colors cursor-pointer overflow-hidden border ${
                  active
                    ? "bg-[var(--teal-soft)] border-[var(--teal)]/35 text-[var(--teal-ink)] shadow-[inset_0_1px_0_rgba(255,255,255,0.55)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
                    : "border-transparent text-[var(--ink-muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)]"
                }`}
              >
                {active && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[var(--teal)]"
                  />
                )}
                <span className="flex items-center gap-3">
                  {item.renderIcon(active)}
                  <span>{item.label}</span>
                </span>
                {item.badge !== undefined && (
                  <span className="px-2 py-0.5 text-xs rounded-full bg-[var(--mango-soft)] border border-current/15 text-[var(--mango-ink)] font-bold tabular-nums">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={() => {
            sfx.tap();
            setTab("speech");
          }}
          className="btn-secondary mt-4 flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl overflow-hidden text-xs font-bold text-[var(--ink-secondary)]"
        >
          <span className="flex items-center gap-2 min-w-0">
            <span
              aria-hidden="true"
              className={`w-2 h-2 rounded-full shrink-0 ${
                hasNeuralTts ? "bg-[var(--success)]" : "bg-[var(--mango)]"
              }`}
            />
            <span className="truncate">
              {hasNeuralTts ? t.hud.voiceNeural : t.hud.voiceFallback}
            </span>
          </span>
          <ChevronRightIcon size={14} className="shrink-0 text-[var(--ink-muted)]" />
        </button>
      </aside>

      {/* Center Column (Mobile & Tablet Top HUD + Main Content) */}
      <div className="flex-1 min-w-0 min-h-0 flex flex-col overflow-hidden isolate">
        <header className="lg:hidden shrink-0 z-30 flex items-center justify-between gap-2 px-3 sm:px-5 py-2.5 bg-[var(--surface)] border-b-[1.5px] border-[var(--border)] shadow-[0_1px_4px_rgba(15,23,42,0.05)] dark:shadow-[0_1px_8px_rgba(0,0,0,0.28)]">
          <button
            type="button"
            onClick={() => {
              sfx.tap();
              setCourseMenuOpen((v) => !v);
            }}
            aria-expanded={courseMenuOpen}
            aria-haspopup="menu"
            aria-label={t.learn.switchCourse}
            className="btn-secondary flex items-center gap-2 px-2.5 py-1 rounded-xl overflow-hidden font-bold text-sm min-w-0"
          >
            <FlagBadge code={activeCourse.flag} size={20} />
            <span className="truncate max-w-[110px] sm:max-w-[180px]">
              {isPt ? activeCourse.title_pt : activeCourse.title_en}
            </span>
            <ChevronDownIcon
              size={14}
              className={`text-[var(--ink-muted)] shrink-0 transition-transform ${
                courseMenuOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <AnimatePresence>
              {hasDoubleXp && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.92 }}
                  transition={SPRING_SNAPPY}
                  title={t.hud.doubleXpActive}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-xl bg-[var(--mango-soft)] border border-current/15 text-[var(--mango-ink)] font-bold text-xs"
                >
                  <ZapIcon size={13} filled />
                  <span className="hidden sm:inline">{t.hud.doubleXpActive}</span>
                  <span className="sm:hidden">2x XP</span>
                </motion.div>
              )}
            </AnimatePresence>
            {renderHudStats("inline")}
          </div>
        </header>

        <main
          ref={mainRef}
          className="flex-1 min-w-0 min-h-0 pb-24 md:pb-10 px-4 sm:px-6 lg:px-8 py-6 overflow-x-hidden overflow-y-auto"
        >
          <div className="max-w-3xl mx-auto">{children}</div>
        </main>
      </div>

      {/* Desktop Right HUD Rail */}
      <aside className="hidden lg:flex lg:w-[320px] shrink-0 flex-col gap-3.5 border-l-[1.5px] border-[var(--border)] bg-[var(--bg)] px-4 py-5 h-full overflow-y-auto isolate">
        {/* Top Metrics Stack: Row 1 Full Course Switcher + Row 2 Equal 3-Col Stat Strip */}
        <div className="flex flex-col gap-2">
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                sfx.tap();
                setCourseMenuOpen((v) => !v);
              }}
              aria-expanded={courseMenuOpen}
              aria-haspopup="menu"
              aria-label={t.learn.switchCourse}
              className="btn-secondary w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl overflow-hidden font-bold text-sm"
            >
              <span className="flex items-center gap-2 min-w-0">
                <FlagBadge code={activeCourse.flag} size={22} />
                <span className="truncate text-[var(--ink)]">
                  {isPt ? activeCourse.title_pt : activeCourse.title_en}
                </span>
              </span>
              <span className="flex items-center gap-1.5 shrink-0">
                {activeCourse.cefr_range && (
                  <span className="px-1.5 py-0.5 rounded-md bg-[var(--surface-subtle)] border border-[var(--border)] text-[11px] font-bold text-[var(--ink-secondary)]">
                    {activeCourse.cefr_range}
                  </span>
                )}
                <ChevronDownIcon
                  size={14}
                  className={`text-[var(--ink-muted)] transition-transform ${
                    courseMenuOpen ? "rotate-180" : ""
                  }`}
                />
              </span>
            </button>

            {courseMenuOpen && (
              <div
                className="fixed inset-0 z-30"
                onClick={() => setCourseMenuOpen(false)}
                aria-hidden="true"
              />
            )}

            <AnimatePresence>
              {courseMenuOpen && (
                <motion.div
                  role="menu"
                  aria-label={t.learn.switchCourse}
                  initial={{ opacity: 0, y: -6, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.97 }}
                  transition={SPRING_SNAPPY}
                  className="absolute left-0 right-0 mt-2 z-40 card-surface shadow-lg p-1.5 flex flex-col gap-0.5"
                >
                  {renderCourseList()}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {renderHudStats("grid")}
        </div>

        <AnimatePresence>
          {hasDoubleXp && (
            <motion.div
              initial={{ opacity: 0, y: -6, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.96 }}
              transition={SPRING_SNAPPY}
              className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[var(--mango-soft)] border border-current/15 text-[var(--mango-ink)] font-bold text-xs"
            >
              <ZapIcon size={16} filled />
              <span>{t.hud.doubleXpActive}!</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Daily XP Goal Card */}
        <div className="card-surface p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="font-display font-bold text-sm text-[var(--ink)]">
              {t.hud.dailyGoal}
            </span>
            <span className="text-xs font-bold text-[var(--teal-ink)] tabular-nums">
              <AnimatedCounter value={profile.today_xp} /> /{" "}
              {profile.daily_goal_xp} XP
            </span>
          </div>
          <ProgressBar value={goalPct} tone="brand" heightClass="h-2.5" />
        </div>

        {/* Monthly Challenge & Daily Quests Summary Cards (omitted on League view where expanded versions already live) */}
        {activeTab !== "league" && (
          <>
            {mc && (
              <MonthlyChallengeCard
                mc={mc}
                isPt={isPt}
                labels={{
                  monthlyChallenge: t.hud.monthlyChallenge,
                  claimReward: t.hud.claimReward,
                  claimed: t.hud.claimed,
                }}
                claiming={claimingMonthly}
                onClaim={handleClaimMonthly}
                compact
              />
            )}

            <div className="card-surface p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="font-display font-bold text-sm text-[var(--ink)]">
                  {t.hud.dailyQuests}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    sfx.tap();
                    setTab("league");
                  }}
                  className="inline-flex items-center gap-0.5 text-xs font-bold text-[var(--teal-ink)] hover:underline cursor-pointer"
                >
                  <span>{t.hud.viewAll}</span>
                  <ChevronRightIcon size={14} />
                </button>
              </div>

              <QuestList
                quests={daily_quests}
                isPt={isPt}
                labels={{ claim: t.hud.claim, claimed: t.hud.claimed }}
                claimingQuestId={claimingQuestId}
                onClaim={handleClaimQuest}
                compact
              />
            </div>
          </>
        )}

        {/* Compact Pico Learner Card */}
        <div className="card-surface p-3.5 flex items-center gap-3">
          <PicoMascot
            mood={hasNeuralTts ? "headphones" : "happy"}
            accessory={profile.mascot_accessory}
            size="sm"
          />
          <div className="min-w-0">
            <p className="font-display font-bold text-sm text-[var(--ink)] truncate">
              {profile.display_name}
            </p>
            <p className="text-xs font-semibold text-[var(--ink-muted)] mt-0.5 tabular-nums">
              <AnimatedCounter value={profile.xp} /> XP ·{" "}
              {profile.streak_days} {t.hud.days}
            </p>
          </div>
        </div>
      </aside>

      {/* Mobile & Tablet Course Switcher Dropdown */}
      <AnimatePresence>
        {courseMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={() => setCourseMenuOpen(false)}
            className="lg:hidden fixed inset-0 z-40 bg-black/35"
          >
            <motion.div
              role="menu"
              aria-label={t.learn.switchCourse}
              initial={{ opacity: 0, y: -10, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.97 }}
              transition={SPRING_SNAPPY}
              onClick={(e) => e.stopPropagation()}
              className="fixed top-14 left-3 right-3 sm:right-auto sm:w-72 md:left-[16rem] z-50 card-surface shadow-xl p-1.5 flex flex-col gap-0.5"
            >
              {renderCourseList()}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label={isPt ? "Navegação principal" : "Primary navigation"}
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[var(--surface)] border-t border-[var(--border)] flex items-center justify-around gap-0.5 py-1.5 px-1"
      >
        {navItems.slice(0, 4).map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-current={active ? "page" : undefined}
              onClick={() => {
                sfx.tap();
                setTab(item.id);
              }}
              className={`relative flex-1 min-w-0 flex flex-col items-center justify-center px-1 py-1.5 rounded-xl text-[11px] font-bold cursor-pointer transition-colors ${
                active ? "text-[var(--teal-ink)]" : "text-[var(--ink-muted)]"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="mobile-nav-pill"
                  transition={SPRING_SNAPPY}
                  className="absolute inset-0 rounded-xl bg-[var(--teal-soft)]"
                />
              )}
              <span className="relative z-10 flex flex-col items-center gap-0.5 max-w-full">
                <span className="relative inline-flex items-center justify-center">
                  {item.renderIcon(active)}
                  {item.badge !== undefined && (
                    <span
                      aria-label={String(item.badge)}
                      className="absolute -top-1.5 -right-3 min-w-[16px] h-4 px-1 rounded-full bg-[var(--mango)] text-[var(--on-gold)] text-[10px] font-bold leading-none flex items-center justify-center tabular-nums"
                    >
                      {item.badge > 99 ? "99+" : item.badge}
                    </span>
                  )}
                </span>
                <span className="truncate max-w-full leading-tight">
                  {item.label}
                </span>
              </span>
            </button>
          );
        })}

        <button
          type="button"
          aria-expanded={moreOpen}
          aria-haspopup="dialog"
          onClick={() => {
            sfx.tap();
            setMoreOpen(true);
          }}
          className={`relative flex-1 min-w-0 flex flex-col items-center justify-center px-1 py-1.5 rounded-xl text-[11px] font-bold cursor-pointer transition-colors ${
            isOverflowTabActive
              ? "text-[var(--teal-ink)]"
              : "text-[var(--ink-muted)]"
          }`}
        >
          {isOverflowTabActive && (
            <motion.span
              layoutId="mobile-nav-pill"
              transition={SPRING_SNAPPY}
              className="absolute inset-0 rounded-xl bg-[var(--teal-soft)]"
            />
          )}
          <span className="relative z-10 flex flex-col items-center gap-0.5 max-w-full">
            <MoreHorizontalIcon size={20} filled={isOverflowTabActive} />
            <span className="truncate max-w-full leading-tight">
              {isPt ? "Mais" : "More"}
            </span>
          </span>
        </button>
      </nav>

      {/* Mobile More Drawer */}
      <AnimatePresence>
        {moreOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={isPt ? "Mais opções" : "More options"}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setMoreOpen(false)}
            className="md:hidden fixed inset-0 z-50 bg-black/50 flex items-end"
          >
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={SPRING_SMOOTH}
              onClick={(e) => e.stopPropagation()}
              className="w-full bg-[var(--surface)] rounded-t-3xl p-5 border-t border-[var(--border)] shadow-xl"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2.5">
                  <PicoMascot
                    mood="happy"
                    accessory={profile.mascot_accessory}
                    size="xs"
                  />
                  <span className="font-display font-bold text-lg">
                    {t.appName}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    sfx.tap();
                    setMoreOpen(false);
                  }}
                  aria-label={isPt ? "Fechar menu" : "Close menu"}
                  className="btn-secondary p-2 rounded-xl"
                >
                  <XIcon size={18} />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {navItems.slice(4).map((item) => {
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-current={active ? "page" : undefined}
                      onClick={() => {
                        sfx.tap();
                        setTab(item.id);
                        setMoreOpen(false);
                      }}
                      className={`tile-tactile flex items-center gap-2.5 p-3 rounded-xl font-bold text-sm ${
                        active
                          ? "border-[var(--teal)] bg-[var(--teal-soft)] text-[var(--teal-ink)]"
                          : ""
                      }`}
                    >
                      {item.renderIcon(active)}
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => {
                  sfx.tap();
                  setTab("speech");
                  setMoreOpen(false);
                }}
                className="mt-3 w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)] text-xs font-bold text-[var(--ink-secondary)] cursor-pointer"
              >
                <span className="inline-flex items-center gap-2">
                  <VolumeIcon
                    size={16}
                    filled={hasNeuralTts}
                    className={
                      hasNeuralTts ? "text-[var(--success)]" : "text-[var(--mango)]"
                    }
                  />
                  <span>
                    {hasNeuralTts ? t.hud.voiceNeural : t.hud.voiceFallback}
                  </span>
                </span>
                <ChevronRightIcon size={14} className="text-[var(--ink-muted)]" />
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
