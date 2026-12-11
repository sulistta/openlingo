import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  AlertCircleIcon,
  ArrowUpCircleIcon,
  CharacterAvatar,
  CrownIcon,
  EmblemIcon,
  RotateCcwIcon,
  TrophyIcon,
  ZapIcon,
} from "../components/icons";
import { AnimatedCounter, ConfettiBurst } from "../components/MotionPrimitives";
import { FlatBadge, PageHeader } from "../components/ui/Primitives";
import { MonthlyChallengeCard, QuestList } from "../components/ui/GamificationWidgets";
import { getTranslations } from "../lib/i18n";
import {
  SPRING_BOUNCY,
  SPRING_SMOOTH,
  STAGGER_CONTAINER,
  STAGGER_ITEM,
} from "../lib/motion";
import { sfx } from "../lib/sfx";
import { api } from "../lib/tauri";
import type { LocalLeagueState } from "../lib/types";
import { useAppStore } from "../store/useAppStore";

const TIER_EMBLEMS = [
  "tier_bronze",
  "tier_sapphire",
  "tier_obsidian",
  "tier_legend",
] as const;

const TIER_PLINTH_TONES: Record<number, string> = {
  0: "bg-[var(--mango-soft)] border-[var(--mango)]/40",
  1: "bg-[var(--cobalt-soft)] border-[var(--cobalt)]/35",
  2: "bg-[var(--surface-subtle)] border-[var(--border-strong)]",
  3: "bg-[var(--gold-soft)] border-[var(--gold)]/45",
};

const MEDAL_BY_RANK: Record<number, "medal_gold" | "medal_silver" | "medal_bronze"> = {
  1: "medal_gold",
  2: "medal_silver",
  3: "medal_bronze",
};

export const LeaguePage: React.FC = () => {
  const { boot, refresh, showToast } = useAppStore();
  const [league, setLeague] = useState<LocalLeagueState | null>(null);
  const [leagueLoading, setLeagueLoading] = useState(true);
  const [leagueError, setLeagueError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);
  const claimingQuestRef = useRef(false);
  const [claimingQuestId, setClaimingQuestId] = useState<string | null>(null);
  const [claimingMonthly, setClaimingMonthly] = useState(false);
  const claimingMonthlyRef = useRef(false);
  const [confettiKey, setConfettiKey] = useState<string | number>(0);

  useEffect(() => {
    let cancelled = false;
    setLeagueLoading(true);
    setLeagueError(null);
    api
      .getLocalLeague()
      .then((data) => {
        if (!cancelled) {
          setLeague(data);
          setLeagueLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setLeagueError(String(err));
          setLeagueLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [boot?.profile.xp, boot?.profile.display_name, reloadTick]);

  if (!boot) return null;
  const { profile, daily_quests, monthly_challenge: mc } = boot;
  const t = getTranslations(profile.ui_lang);
  const isPt = profile.ui_lang !== "en";

  const handleClaimQuest = async (dateIso: string, questId: string) => {
    if (claimingQuestRef.current) return;
    claimingQuestRef.current = true;
    setClaimingQuestId(questId);
    try {
      const [gems] = await api.claimDailyQuest(dateIso, questId);
      sfx.chest();
      setConfettiKey(`league-quest-${questId}-${Date.now()}`);
      showToast(`+${gems} ${t.hud.gems}!`);
      await refresh();
    } catch (e) {
      showToast(String(e));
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
      setConfettiKey(`league-monthly-${mc.month_key}-${Date.now()}`);
      showToast(`+${gems} ${t.hud.gems}!`, "success");
      await refresh();
    } catch (e) {
      showToast(String(e), "warn");
    } finally {
      claimingMonthlyRef.current = false;
      setClaimingMonthly(false);
    }
  };

  const tierIndex = league?.tier_index ?? 0;
  const tierEmblem = league
    ? TIER_EMBLEMS[tierIndex] ?? "tier_bronze"
    : "tier_bronze";
  const tierPlinthTone =
    TIER_PLINTH_TONES[tierIndex] ?? TIER_PLINTH_TONES[0];
  const isTopTier = tierIndex >= 3;
  const topTierLabel = isPt ? "Elite da Liga · Top 3" : "Top Tier · Hold Top 3";

  const standings = league?.standings ?? [];
  const rank1 = standings.find((s) => s.rank === 1);
  const rank2 = standings.find((s) => s.rank === 2);
  const rank3 = standings.find((s) => s.rank === 3);
  const podiumEntries = [rank2, rank1, rank3].filter(
    (entry): entry is NonNullable<typeof entry> => Boolean(entry)
  );
  const userEntry = standings.find((s) => s.is_user);
  const demotionStartRank =
    standings.length >= 6 && (league?.tier_index ?? 0) > 0
      ? standings.length - 1
      : null;

  return (
    <div className="flex flex-col gap-6">
      <ConfettiBurst triggerKey={confettiKey} />

      <PageHeader
        title={t.league.title}
        subtitle={t.league.subtitle}
        leading={
          <div className="icon-plinth w-11 h-11 rounded-xl bg-[var(--gold-soft)] border-[var(--gold)]/40 flex items-center justify-center shrink-0">
            <TrophyIcon size={24} filled className="text-[var(--gold)]" />
          </div>
        }
      />

      {/* Monthly Challenge Banner Card */}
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
          showDescription
        />
      )}

      {/* Offline Weekly League */}
      {leagueError && league && (
        <div role="status" className="card-subtle p-3 flex items-center justify-between gap-3 text-sm">
          <span>{isPt ? "Falha ao atualizar a liga." : "Could not refresh the league."} {leagueError}</span>
          <button type="button" className="btn-secondary px-3 py-1" onClick={() => setReloadTick((tick) => tick + 1)}>
            {isPt ? "Tentar novamente" : "Try again"}
          </button>
        </div>
      )}

      {leagueLoading && !league ? (
        <div
          className="card-surface p-5 flex flex-col gap-5"
          aria-busy="true"
          aria-label={isPt ? "Carregando liga local" : "Loading local league"}
        >
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-3.5">
              <div className="w-14 h-14 rounded-2xl bg-[var(--surface-subtle)] border border-[var(--border)]" />
              <div className="flex flex-col gap-2">
                <div className="h-6 w-44 rounded-lg bg-[var(--surface-subtle)]" />
                <div className="h-3.5 w-32 rounded-md bg-[var(--surface-subtle)]" />
              </div>
            </div>
            <div className="h-12 w-32 rounded-2xl bg-[var(--surface-subtle)]" />
          </div>

          <div className="rounded-2xl border-2 border-[var(--border)] bg-[var(--surface-subtle)] p-5 grid grid-cols-3 items-end gap-3">
            <div className="h-28 rounded-2xl bg-[var(--surface)]" />
            <div className="h-36 rounded-2xl bg-[var(--surface)]" />
            <div className="h-24 rounded-2xl bg-[var(--surface)]" />
          </div>

          <div className="flex flex-col gap-2">
            {[0, 1, 2, 3, 4].map((row) => (
              <div
                key={row}
                className="h-14 rounded-2xl bg-[var(--surface-subtle)]"
              />
            ))}
          </div>
        </div>
      ) : leagueError && !league ? (
        <div className="card-surface p-6 flex flex-col items-center text-center gap-3">
          <div className="icon-plinth w-12 h-12 rounded-2xl bg-[var(--coral-soft)] border-[var(--coral)]/35 text-[var(--coral)] flex items-center justify-center">
            <AlertCircleIcon size={26} filled />
          </div>
          <div>
            <h3 className="font-display text-lg font-bold">
              {isPt
                ? "Não foi possível carregar a liga local"
                : "Could not load the local league"}
            </h3>
            <p className="text-xs font-medium text-[var(--ink-muted)] mt-1 max-w-md">
              {leagueError}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              sfx.tap();
              setReloadTick((n) => n + 1);
            }}
            className="btn-tactile btn-primary inline-flex items-center gap-2 px-4 py-2 font-bold text-xs"
          >
            <RotateCcwIcon size={15} />
            <span>{isPt ? "Tentar novamente" : "Try again"}</span>
          </button>
        </div>
      ) : league ? (
        <div className="card-surface p-5 flex flex-col gap-5">
          {/* Tier Header */}
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-3.5">
              <div
                className={`icon-plinth w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 ${tierPlinthTone}`}
              >
                <EmblemIcon
                  name={tierEmblem}
                  size={42}
                  className="drop-shadow-[0_2px_2px_rgba(0,0,0,0.16)]"
                />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-display text-2xl font-bold leading-tight">
                    {isPt ? league.tier_name_pt : league.tier_name_en}
                  </h3>
                  {userEntry && (
                    <FlatBadge tone="brand" className="tabular-nums">
                      #{userEntry.rank} {t.league.rankLabel}
                    </FlatBadge>
                  )}
                </div>
                <p
                  className={`text-xs font-bold inline-flex items-center gap-1.5 mt-1 ${
                    isTopTier ? "text-[var(--mango-ink)]" : "text-[var(--success-ink)]"
                  }`}
                >
                  {isTopTier ? (
                    <>
                      <CrownIcon size={15} filled />
                      <span>{topTierLabel}</span>
                    </>
                  ) : (
                    <>
                      <ArrowUpCircleIcon size={15} filled />
                      <span>{t.league.promotionZone}</span>
                    </>
                  )}
                </p>
              </div>
            </div>

            <div className="card-subtle px-3.5 py-2.5 flex items-center gap-3">
              <div className="icon-plinth w-9 h-9 rounded-xl bg-[var(--teal-soft)] border-[var(--teal)]/30 flex items-center justify-center shrink-0">
                <ZapIcon size={18} filled className="text-[var(--teal)]" />
              </div>
              <div className="text-right">
                <p className="text-xs font-bold text-[var(--ink-muted)]">
                  {t.league.weeklyXp}
                </p>
                <p className="font-display text-lg font-bold text-[var(--teal)] leading-none mt-0.5 tabular-nums">
                  <AnimatedCounter value={league.user_weekly_xp} suffix=" XP" />
                </p>
              </div>
            </div>
          </div>

          {/* Tactile Top-3 Podium */}
          {podiumEntries.length === 3 && (
            <div className="card-subtle rounded-2xl border border-[var(--border)] px-3 pt-7 pb-4 sm:px-5 sm:pb-5">
              <div className="grid grid-cols-3 items-end gap-2 sm:gap-4">
                {podiumEntries.map((entry) => {
                  const isFirst = entry.rank === 1;
                  const isSecond = entry.rank === 2;
                  const medalName = MEDAL_BY_RANK[entry.rank];
                  const pedestalHeight = isFirst
                    ? "min-h-[132px] pt-4 pb-3.5"
                    : isSecond
                    ? "min-h-[104px] pt-3.5 pb-3"
                    : "min-h-[88px] pt-3 pb-2.5";

                  const pedestalTone = isFirst
                    ? "bg-[var(--gold-soft)] border-[var(--gold)]/50 border-t-[var(--gold)]"
                    : isSecond
                    ? "bg-[var(--surface)] border-[var(--border-strong)] border-t-[var(--medal-silver)]"
                    : "bg-[var(--medal-bronze-soft)] border-[var(--medal-bronze)]/45 border-t-[var(--medal-bronze)]";

                  const avatarFrameClass = entry.is_user
                    ? "ring-2 ring-[var(--teal)] ring-offset-2 ring-offset-[var(--surface-subtle)] shadow-sm"
                    : isFirst
                    ? "ring-2 ring-[var(--gold)] ring-offset-2 ring-offset-[var(--surface-subtle)] shadow-sm"
                    : "shadow-sm";

                  return (
                    <motion.div
                      key={`podium-${entry.rank}-${entry.name}`}
                      initial={{ opacity: 0, y: 24, scale: 0.94 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={
                        isFirst
                          ? { ...SPRING_BOUNCY, delay: 0.08 }
                          : { ...SPRING_SMOOTH, delay: isSecond ? 0.02 : 0.14 }
                      }
                      className="flex flex-col items-center text-center min-w-0"
                    >
                      {isFirst && (
                        <div className="mb-1.5 text-[var(--gold)]">
                          <CrownIcon
                            size={24}
                            filled
                            className="drop-shadow-[0_2px_2px_rgba(161,98,7,0.22)]"
                          />
                        </div>
                      )}

                      <div className="relative mb-2.5">
                        <CharacterAvatar
                          id={entry.avatar}
                          size={isFirst ? 74 : isSecond ? 60 : 54}
                          ring={!entry.is_user && !isFirst}
                          className={avatarFrameClass}
                        />
                        <div className="absolute -bottom-2 -right-2 pointer-events-none">
                          <EmblemIcon
                            name={medalName}
                            size={isFirst ? 36 : 30}
                            className="drop-shadow-[0_2px_4px_rgba(15,23,42,0.28)]"
                          />
                        </div>
                      </div>

                      <div
                        className={`w-full rounded-2xl border-2 border-t-4 px-2.5 flex flex-col items-center justify-between gap-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_3px_0_rgba(15,23,42,0.06)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_3px_0_rgba(0,0,0,0.28)] ${pedestalHeight} ${pedestalTone} ${
                          entry.is_user
                            ? "ring-2 ring-[var(--teal)]/65"
                            : ""
                        }`}
                      >
                        <div className="w-full min-w-0">
                          <p className="font-bold text-xs sm:text-sm truncate text-[var(--ink)]">
                            {entry.name}
                          </p>
                          {entry.is_user && (
                            <span className="inline-block mt-1 px-2 py-0.5 rounded-md bg-[var(--teal)] text-white text-[11px] font-bold leading-none">
                              {isPt ? "Você" : "You"}
                            </span>
                          )}
                        </div>

                        <div className="px-2.5 py-1 rounded-xl bg-[var(--surface)] border border-[var(--border)] shadow-[inset_0_1px_0_rgba(255,255,255,0.5)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
                          <span className="font-display font-bold text-xs sm:text-sm text-[var(--ink)] tabular-nums">
                            <AnimatedCounter
                              value={entry.weekly_xp}
                              suffix=" XP"
                            />
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Promotion Banner above leaderboard (lower tiers only) */}
          {!isTopTier && (
            <div className="flex items-center justify-between px-3.5 py-2 rounded-2xl bg-[var(--success-soft)] border border-[var(--success)]/30 text-[var(--success-ink)] text-xs font-bold">
              <span className="inline-flex items-center gap-2">
                <ArrowUpCircleIcon size={16} filled />
                <span>{t.league.promotionZone}</span>
              </span>
              <span className="tabular-nums px-2 py-0.5 rounded-lg bg-[var(--surface)]/75 border border-[var(--success)]/25">
                #1 – #3
              </span>
            </div>
          )}

          {/* Full Standings Rows */}
          <motion.div
            variants={STAGGER_CONTAINER}
            initial="initial"
            animate="animate"
            className="flex flex-col gap-2"
          >
            {standings.map((s) => {
              const medalName = MEDAL_BY_RANK[s.rank];
              const isTop3 = s.rank <= 3;
              const isDemotionRow =
                demotionStartRank !== null && s.rank >= demotionStartRank;

              return (
                <React.Fragment key={`${s.rank}_${s.name}`}>
                  <motion.div
                    variants={STAGGER_ITEM}
                    className={`flex items-center justify-between gap-3 px-4 py-3 rounded-2xl border-2 transition-colors ${
                      s.is_user
                        ? "bg-[var(--teal-soft)] border-[var(--teal)] shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]"
                        : isTop3
                        ? "bg-[var(--surface)] border-[var(--border)] hover:border-[var(--border-strong)]"
                        : isDemotionRow
                        ? "bg-[var(--coral-soft)]/35 border-[var(--coral)]/20 hover:border-[var(--coral)]/40"
                        : "bg-[var(--surface-subtle)] border-transparent hover:border-[var(--border)]"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 flex items-center justify-center shrink-0">
                        {medalName ? (
                          <EmblemIcon
                            name={medalName}
                            size={30}
                            className="drop-shadow-[0_1px_2px_rgba(15,23,42,0.18)]"
                          />
                        ) : (
                          <span
                            className={`icon-plinth inline-flex items-center justify-center w-8 h-8 rounded-xl font-display font-bold text-xs tabular-nums ${
                              isDemotionRow
                                ? "bg-[var(--coral-soft)] border-[var(--coral)]/30 text-[var(--coral-ink)]"
                                : "bg-[var(--surface)] text-[var(--ink-secondary)]"
                            }`}
                          >
                            #{s.rank}
                          </span>
                        )}
                      </div>

                      <CharacterAvatar
                        id={s.avatar}
                        size={38}
                        ring={!s.is_user && isTop3}
                        className={
                          s.is_user
                            ? "ring-2 ring-[var(--teal)] ring-offset-1 ring-offset-[var(--teal-soft)]"
                            : ""
                        }
                      />

                      <div className="min-w-0 flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-sm truncate text-[var(--ink)]">
                          {s.name}
                        </span>
                        {s.is_user && (
                          <span className="px-2 py-0.5 rounded-md bg-[var(--teal)] text-white text-[11px] font-bold leading-none">
                            {isPt ? "Você" : "You"}
                          </span>
                        )}
                        {isTop3 && (
                          <FlatBadge
                            tone={isTopTier ? "gold" : "success"}
                            className="hidden sm:inline-flex"
                          >
                            {isTopTier ? (
                              <>
                                <CrownIcon size={12} filled />
                                <span>{isPt ? "Elite" : "Top 3"}</span>
                              </>
                            ) : (
                              <>
                                <ArrowUpCircleIcon size={12} filled />
                                <span>{t.league.topPromo}</span>
                              </>
                            )}
                          </FlatBadge>
                        )}
                      </div>
                    </div>

                    <div
                      className={`shrink-0 min-w-[92px] text-right px-2.5 py-1 rounded-xl bg-[var(--surface)] border ${
                        s.is_user
                          ? "border-[var(--teal)]/45"
                          : "border-[var(--border)]"
                      }`}
                    >
                      <span className="font-display font-bold text-sm text-[var(--ink)] tabular-nums">
                        <AnimatedCounter value={s.weekly_xp} suffix=" XP" />
                      </span>
                    </div>
                  </motion.div>

                  {/* Promotion / Safe Zone Divider after rank 3 */}
                  {s.rank === 3 && standings.length > 3 && (
                    <div
                      className={`my-1.5 flex items-center gap-3 px-3.5 py-2 rounded-xl border border-dashed ${
                        isTopTier
                          ? "bg-[var(--gold-soft)] border-[var(--gold)]/50"
                          : "bg-[var(--success-soft)] border-[var(--success)]/45"
                      }`}
                    >
                      {isTopTier ? (
                        <CrownIcon
                          size={16}
                          filled
                          className="text-[var(--gold)] shrink-0"
                        />
                      ) : (
                        <ArrowUpCircleIcon
                          size={16}
                          filled
                          className="text-[var(--success)] shrink-0"
                        />
                      )}
                      <span
                        className={`text-xs font-bold shrink-0 ${
                          isTopTier ? "text-[var(--mango-ink)]" : "text-[var(--success-ink)]"
                        }`}
                      >
                        {isTopTier ? topTierLabel : t.league.topPromo}
                      </span>
                      <div
                        className={`h-px flex-1 ${
                          isTopTier ? "bg-[var(--gold)]/35" : "bg-[var(--success)]/35"
                        }`}
                      />
                      <span className="px-2 py-0.5 rounded-lg bg-[var(--surface)]/80 border border-[var(--border)] text-[11px] font-bold text-[var(--ink-secondary)] shrink-0">
                        {t.league.stayZone}
                      </span>
                    </div>
                  )}

                  {/* Demotion Zone Divider when in higher leagues */}
                  {demotionStartRank !== null &&
                    s.rank === demotionStartRank - 1 && (
                      <div className="my-1.5 flex items-center gap-3 px-3.5 py-2 rounded-xl bg-[var(--coral-soft)] border border-dashed border-[var(--coral)]/45">
                        <ArrowUpCircleIcon
                          size={16}
                          filled
                          className="text-[var(--coral)] rotate-180 shrink-0"
                        />
                        <span className="text-xs font-bold text-[var(--coral-ink)] shrink-0">
                          {isPt ? "Zona de rebaixamento" : "Demotion zone"}
                        </span>
                        <div className="h-px flex-1 bg-[var(--coral)]/30" />
                        <span className="px-2 py-0.5 rounded-lg bg-[var(--surface)]/80 border border-[var(--coral)]/25 text-[11px] font-bold text-[var(--coral-ink)] tabular-nums shrink-0">
                          #{demotionStartRank} – #{standings.length}
                        </span>
                      </div>
                    )}
                </React.Fragment>
              );
            })}
          </motion.div>
        </div>
      ) : null}

      {/* Daily Quests */}
      <div className="card-surface p-5 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="icon-plinth w-10 h-10 rounded-xl bg-[var(--mango-soft)] border-[var(--mango)]/35 flex items-center justify-center shrink-0">
              <EmblemIcon
                name="target_quest"
                size={24}
                className="drop-shadow-[0_1px_2px_rgba(0,0,0,0.14)]"
              />
            </div>
            <h3 className="font-display text-xl font-bold">
              {t.hud.dailyQuests}
            </h3>
          </div>
          <FlatBadge tone="neutral" className="tabular-nums">
            {daily_quests.filter((q) => q.claimed).length}/{daily_quests.length}{" "}
            {t.hud.claimed.toLowerCase()}
          </FlatBadge>
        </div>

        <QuestList
          quests={daily_quests}
          isPt={isPt}
          labels={{ claim: t.hud.claim, claimed: t.hud.claimed }}
          claimingQuestId={claimingQuestId}
          onClaim={handleClaimQuest}
        />
      </div>
    </div>
  );
};
