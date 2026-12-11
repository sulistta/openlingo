import React from "react";
import type { DailyQuestRow, MonthlyChallengeRow } from "../../lib/types";
import { CheckCircleIcon, EmblemIcon, GemIcon } from "../icons";
import { AnimatedCounter } from "../MotionPrimitives";
import { FlatBadge, ProgressBar } from "./Primitives";

function getQuestEmblem(metric: string, claimed: boolean): string {
  if (claimed) return "gift_open";
  switch (metric) {
    case "xp":
      return "double_xp";
    case "lessons":
      return "compass";
    case "speech_or_review":
      return "mic_studio";
    case "perfect_lessons":
      return "medal_gold";
    case "stories":
      return "book_guide";
    default:
      return "target_quest";
  }
}

function getQuestPlinthTone(
  metric: string,
  claimable: boolean,
  claimed: boolean
): string {
  if (claimable) return "border-[var(--mango)]/50 bg-[var(--mango-soft)]";
  if (claimed) return "border-[var(--success)]/40 bg-[var(--success-soft)]";
  switch (metric) {
    case "xp":
      return "border-[var(--mango)]/30 bg-[var(--mango-soft)]";
    case "lessons":
      return "border-[var(--teal)]/30 bg-[var(--teal-soft)]";
    case "speech_or_review":
    case "stories":
      return "border-[var(--cobalt)]/30 bg-[var(--cobalt-soft)]";
    case "perfect_lessons":
      return "border-[var(--gold)]/35 bg-[var(--gold-soft)]";
    default:
      return "";
  }
}

interface MonthlyChallengeLabels {
  monthlyChallenge: string;
  claimReward: string;
  claimed: string;
}

export interface MonthlyChallengeCardProps {
  mc: MonthlyChallengeRow;
  isPt: boolean;
  labels: MonthlyChallengeLabels;
  claiming: boolean;
  onClaim: () => void;
  compact?: boolean;
  showDescription?: boolean;
}

export const MonthlyChallengeCard: React.FC<MonthlyChallengeCardProps> = ({
  mc,
  isPt,
  labels,
  claiming,
  onClaim,
  compact = false,
  showDescription = false,
}) => {
  const mcPct = Math.min(
    100,
    Math.round((mc.progress / Math.max(1, mc.target)) * 100)
  );
  const mcDone = mc.progress >= mc.target;
  const plinthStateClass =
    mcDone && !mc.claimed
      ? "border-[var(--mango)]/50 bg-[var(--mango-soft)]"
      : mc.claimed
      ? "border-[var(--success)]/40 bg-[var(--success-soft)]"
      : "";

  if (compact) {
    return (
      <div
        className={`card-surface p-4 flex flex-col gap-2.5 ${
          mcDone && !mc.claimed ? "border-[var(--mango)]/60" : ""
        }`.trim()}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold text-[var(--mango-ink)]">
            {labels.monthlyChallenge}
          </span>
          <FlatBadge tone="gem">
            <span>+{mc.reward_gems}</span>
            <GemIcon size={12} filled />
          </FlatBadge>
        </div>

        <div className="flex items-center gap-3">
          <div
            className={`icon-plinth w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${plinthStateClass}`.trim()}
          >
            <EmblemIcon name="trophy" size={24} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-baseline justify-between gap-2 text-xs">
              <span className="font-bold text-[var(--ink)] leading-snug">
                {isPt ? mc.title_pt : mc.title_en}
              </span>
              <span className="text-[var(--ink-muted)] font-semibold tabular-nums shrink-0">
                {mc.progress}/{mc.target}
              </span>
            </div>
            <ProgressBar
              value={mcPct}
              tone={mcDone ? "gold" : "brand"}
              heightClass="h-2"
              className="mt-1.5"
            />
          </div>
        </div>

        {mcDone && !mc.claimed ? (
          <button
            type="button"
            disabled={claiming}
            onClick={onClaim}
            className="btn-tactile btn-gold w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl font-bold text-xs"
          >
            <span>{labels.claimReward}</span>
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-black/10 text-[11px] font-bold tabular-nums">
              <span>+{mc.reward_gems}</span>
              <GemIcon size={12} filled />
            </span>
          </button>
        ) : mc.claimed ? (
          <div className="inline-flex items-center justify-center gap-1.5 py-1.5 rounded-xl bg-[var(--success-soft)] border border-current/15 text-[var(--success-ink)] text-xs font-bold">
            <CheckCircleIcon size={14} filled />
            <span>{labels.claimed}</span>
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div
      className={`card-surface p-5 flex flex-col gap-4 ${
        mcDone && !mc.claimed ? "border-[var(--mango)]/60" : ""
      }`.trim()}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div
            className={`icon-plinth w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 ${plinthStateClass}`.trim()}
          >
            <EmblemIcon name="trophy" size={34} />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <FlatBadge tone="gold">{labels.monthlyChallenge}</FlatBadge>
              <FlatBadge tone="gem">
                <span>+{mc.reward_gems}</span>
                <GemIcon size={12} filled />
              </FlatBadge>
            </div>
            <h3 className="font-display text-xl font-bold leading-tight mt-1.5 text-[var(--ink)]">
              {isPt ? mc.title_pt : mc.title_en}
            </h3>
            {showDescription && (
              <p className="text-xs font-medium text-[var(--ink-muted)] mt-0.5">
                {isPt
                  ? "Resgate missões diárias, conclua histórias, desafios lendários ou saltos de unidade."
                  : "Claim daily quests, complete stories, legendary lessons, or unit jumps."}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0 self-start sm:self-center">
          {mcDone && !mc.claimed ? (
            <button
              type="button"
              disabled={claiming}
              onClick={onClaim}
              className="btn-tactile btn-gold inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm"
            >
              <span>{labels.claimReward}</span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-black/10 text-xs font-bold">
                <span>+{mc.reward_gems}</span>
                <GemIcon size={13} filled />
              </span>
            </button>
          ) : mc.claimed ? (
            <FlatBadge tone="success">
              <CheckCircleIcon size={15} filled />
              <span>{labels.claimed}</span>
            </FlatBadge>
          ) : (
            <div className="card-subtle px-3.5 py-2 text-right">
              <p className="text-xs font-bold text-[var(--ink-muted)] tabular-nums">
                {mcPct}%
              </p>
              <p className="font-display text-base font-bold text-[var(--mango-ink)] leading-none mt-0.5 tabular-nums">
                <AnimatedCounter value={mc.progress} /> / {mc.target}
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <ProgressBar
          value={mcPct}
          tone={mcDone ? "gold" : "brand"}
          heightClass="h-3"
          className="flex-1"
        />
        <span className="font-display text-sm font-bold text-[var(--ink)] tabular-nums shrink-0">
          <AnimatedCounter value={mc.progress} /> / {mc.target}
        </span>
      </div>
    </div>
  );
};

interface QuestLabels {
  claim: string;
  claimed: string;
}

export interface QuestListProps {
  quests: DailyQuestRow[];
  isPt: boolean;
  labels: QuestLabels;
  claimingQuestId: string | null;
  onClaim: (dateIso: string, questId: string) => void;
  compact?: boolean;
  stackedCards?: boolean;
}

export const QuestList: React.FC<QuestListProps> = ({
  quests,
  isPt,
  labels,
  claimingQuestId,
  onClaim,
  compact = false,
  stackedCards = false,
}) => {
  return (
    <div className={compact ? "flex flex-col gap-3" : "flex flex-col gap-2.5"}>
      {quests.map((q) => {
        const pct = Math.min(
          100,
          Math.round((q.progress / Math.max(1, q.target)) * 100)
        );
        const done = q.progress >= q.target;
        const claimable = done && !q.claimed;
        const emblemPlinthTone = getQuestPlinthTone(q.metric, claimable, q.claimed);

        if (compact) {
          return (
            <div
              key={q.quest_id}
              className={`flex flex-col gap-2 ${
                claimable
                  ? "p-2.5 -mx-2 rounded-xl bg-[var(--mango-soft)]/45 border border-[var(--mango)]/40"
                  : ""
              }`.trim()}
            >
              <div className="flex items-center gap-2.5">
                <div
                  className={`icon-plinth w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${emblemPlinthTone}`.trim()}
                >
                  <EmblemIcon
                    name={getQuestEmblem(q.metric, q.claimed)}
                    size={24}
                  />
                </div>
                <div className="flex-1 min-w-0 flex flex-col gap-1.5">
                  <div className="flex items-start justify-between gap-2 text-xs leading-snug">
                    <span className="min-w-0 font-semibold text-[var(--ink)]">
                      {isPt ? q.title_pt : q.title_en}
                    </span>
                    <span className="text-[var(--ink-muted)] font-semibold tabular-nums shrink-0">
                      {q.progress}/{q.target}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <ProgressBar
                      value={pct}
                      tone={done ? "gold" : "brand"}
                      heightClass="h-2"
                      className="flex-1"
                    />
                    {q.claimed ? (
                      <span
                        title={labels.claimed}
                        aria-label={labels.claimed}
                        className="inline-flex items-center justify-center text-[var(--success)] shrink-0"
                      >
                        <CheckCircleIcon size={16} filled />
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[var(--gem)] shrink-0 tabular-nums">
                        <span>{q.reward_gems}</span>
                        <GemIcon size={12} filled />
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {claimable && (
                <button
                  type="button"
                  disabled={claimingQuestId !== null}
                  onClick={() => onClaim(q.date_iso, q.quest_id)}
                  className="btn-tactile btn-gold w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl font-bold text-xs"
                >
                  <span>{labels.claim}</span>
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-black/10 text-[11px] font-bold tabular-nums">
                    <span>+{q.reward_gems}</span>
                    <GemIcon size={12} filled />
                  </span>
                </button>
              )}
            </div>
          );
        }

        if (stackedCards) {
          return (
            <div
              key={q.quest_id}
              className={`card-subtle p-3.5 flex flex-col gap-2.5 ${
                claimable
                  ? "border-[var(--mango)]/60 bg-[var(--surface)]"
                  : q.claimed
                  ? "border-[var(--success)]/35"
                  : ""
              }`.trim()}
            >
              <div className="flex items-start gap-2.5">
                <div
                  className={`icon-plinth w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${emblemPlinthTone}`.trim()}
                >
                  <EmblemIcon
                    name={getQuestEmblem(q.metric, q.claimed)}
                    size={24}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 text-xs">
                    <span className="leading-snug font-bold text-[var(--ink)]">
                      {isPt ? q.title_pt : q.title_en}
                    </span>
                    <span className="text-[var(--ink-muted)] font-semibold tabular-nums shrink-0">
                      {q.progress}/{q.target}
                    </span>
                  </div>
                  <ProgressBar
                    value={pct}
                    tone={done ? "gold" : "brand"}
                    heightClass="h-2"
                    className="mt-1.5"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-0.5">
                <span className="inline-flex items-center gap-1 text-xs font-bold text-[var(--gem)] tabular-nums">
                  <GemIcon size={13} filled />
                  <span>+{q.reward_gems}</span>
                </span>

                {claimable ? (
                  <button
                    type="button"
                    disabled={claimingQuestId === q.quest_id}
                    onClick={() => onClaim(q.date_iso, q.quest_id)}
                    className="btn-tactile btn-gold inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold text-xs"
                  >
                    <span>{labels.claim}</span>
                    <GemIcon size={12} filled />
                  </button>
                ) : q.claimed ? (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[var(--success-ink)]">
                    <CheckCircleIcon size={14} filled />
                    <span>{labels.claimed}</span>
                  </span>
                ) : (
                  <span className="text-xs font-semibold text-[var(--ink-muted)] tabular-nums">
                    {pct}%
                  </span>
                )}
              </div>
            </div>
          );
        }

        return (
          <div
            key={q.quest_id}
            className={`card-subtle p-3.5 sm:p-4 flex items-center justify-between gap-3 sm:gap-4 ${
              claimable
                ? "border-[var(--mango)]/60 bg-[var(--surface)]"
                : q.claimed
                ? "border-[var(--success)]/35"
                : ""
            }`.trim()}
          >
            <div
              className={`icon-plinth w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${emblemPlinthTone}`.trim()}
            >
              <EmblemIcon
                name={getQuestEmblem(q.metric, q.claimed)}
                size={26}
              />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2 text-sm mb-1.5">
                <span className="leading-snug font-bold text-[var(--ink)]">
                  {isPt ? q.title_pt : q.title_en}
                </span>
                <span className="text-[var(--ink-muted)] font-semibold tabular-nums shrink-0">
                  {q.progress}/{q.target}
                </span>
              </div>
              <ProgressBar
                value={pct}
                tone={done ? "gold" : "brand"}
                heightClass="h-2.5"
              />
            </div>

            {claimable ? (
              <button
                type="button"
                disabled={claimingQuestId === q.quest_id}
                onClick={() => onClaim(q.date_iso, q.quest_id)}
                className="btn-tactile btn-gold inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-bold text-xs shrink-0"
              >
                <span>{labels.claim}</span>
                <span>+{q.reward_gems}</span>
                <GemIcon size={13} filled />
              </button>
            ) : q.claimed ? (
              <FlatBadge tone="success" className="shrink-0">
                <CheckCircleIcon size={14} filled />
                <span>{labels.claimed}</span>
              </FlatBadge>
            ) : (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs font-bold text-[var(--ink-secondary)] shrink-0 tabular-nums">
                <span>{q.reward_gems}</span>
                <GemIcon size={14} filled className="text-[var(--gem)]" />
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
};
