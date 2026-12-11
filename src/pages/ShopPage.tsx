import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  CheckCircleIcon,
  CheckIcon,
  CrownIcon,
  EmblemIcon,
  GemIcon,
  InfinityIcon,
  ShoppingBagIcon,
} from "../components/icons";
import { AnimatedCounter, ConfettiBurst } from "../components/MotionPrimitives";
import { PicoMascot } from "../components/PicoMascot";
import { FlatBadge, PageHeader } from "../components/ui/Primitives";
import { MonthlyChallengeCard, QuestList } from "../components/ui/GamificationWidgets";
import { getTranslations } from "../lib/i18n";
import { STAGGER_CONTAINER, STAGGER_ITEM } from "../lib/motion";
import { sfx } from "../lib/sfx";
import { api } from "../lib/tauri";
import { useAppStore } from "../store/useAppStore";

interface ShopCatalogItem {
  id: string;
  icon: string;
  titlePt: string;
  titleEn: string;
  descPt: string;
  descEn: string;
  cost: number;
  isAccessory: boolean;
  accKey: string;
}

export const ShopPage: React.FC = () => {
  const { boot, refresh, showToast } = useAppStore();
  const [hoveredAccessory, setHoveredAccessory] = useState<string | null>(null);
  const [pinnedAccessory, setPinnedAccessory] = useState<string | null>(null);
  const [busyItemId, setBusyItemId] = useState<string | null>(null);
  const purchaseRef = useRef(false);
  const claimingQuestRef = useRef(false);
  const [claimingQuestId, setClaimingQuestId] = useState<string | null>(null);
  const [claimingMonthly, setClaimingMonthly] = useState(false);
  const claimingMonthlyRef = useRef(false);
  const [nowSec, setNowSec] = useState(() => Math.floor(Date.now() / 1000));
  const [confettiKey, setConfettiKey] = useState<string | number>(0);

  const doubleXpUntil = boot?.profile.double_xp_until ?? 0;

  useEffect(() => {
    const syncNow = () => Math.floor(Date.now() / 1000);
    const current = syncNow();
    setNowSec(current);
    if (doubleXpUntil <= current) return;

    const timer = window.setInterval(() => {
      const next = syncNow();
      setNowSec(next);
      if (doubleXpUntil <= next) {
        window.clearInterval(timer);
      }
    }, 30_000);

    return () => window.clearInterval(timer);
  }, [doubleXpUntil]);

  if (!boot) return null;
  const { profile, owned_shop_items, daily_quests, monthly_challenge: mc } = boot;
  const t = getTranslations(profile.ui_lang);
  const isPt = profile.ui_lang !== "en";

  const ownedSet = new Set(owned_shop_items);
  const doubleXpActive = profile.double_xp_until > nowSec;
  const doubleXpMinsLeft = doubleXpActive
    ? Math.max(1, Math.ceil((profile.double_xp_until - nowSec) / 60))
    : 0;

  const powerups: ShopCatalogItem[] = [
    {
      id: "streak_freeze",
      icon: "streak_freeze",
      titlePt: "Congelamento de Ofensiva",
      titleEn: "Streak Freeze",
      descPt: `Protege sua ofensiva se você falhar 1 dia (${profile.streak_freezes}/3 equipados).`,
      descEn: `Protects your streak if you miss 1 day (${profile.streak_freezes}/3 stocked).`,
      cost: 120,
      isAccessory: false,
      accKey: "",
    },
    {
      id: "double_xp_15m",
      icon: "double_xp",
      titlePt: "Dobro de XP (15 min)",
      titleEn: "Double XP Boost (15 min)",
      descPt: doubleXpActive
        ? `Ativo agora! (${doubleXpMinsLeft} min restantes)`
        : "Dobra todo o XP ganho em lições e histórias pelos próximos 15 minutos!",
      descEn: doubleXpActive
        ? `Active right now! (${doubleXpMinsLeft} min remaining)`
        : "Doubles all XP earned in lessons and stories for the next 15 minutes!",
      cost: 100,
      isAccessory: false,
      accKey: "",
    },
    {
      id: "heart_refill",
      icon: "heart_refill",
      titlePt: "Recarga Total de Corações",
      titleEn: "Full Heart Refill",
      descPt: profile.zen_mode
        ? "Modo Zen ativo — corações ilimitados já estão habilitados."
        : `Restaura imediatamente para ${profile.max_hearts} corações (${profile.hearts}/${profile.max_hearts}).`,
      descEn: profile.zen_mode
        ? "Zen Mode is active — unlimited hearts are already enabled."
        : `Immediately refills your hearts back to ${profile.max_hearts} (${profile.hearts}/${profile.max_hearts}).`,
      cost: 80,
      isAccessory: false,
      accKey: "",
    },
  ];

  const accessories: ShopCatalogItem[] = [
    {
      id: "accessory_scarf",
      icon: "accessory_scarf",
      titlePt: "Cachecol Explorador do Pico",
      titleEn: "Pico's Explorer Scarf",
      descPt: "Visual clássico do Pico desbravador.",
      descEn: "Pico's classic explorer look.",
      cost: 0,
      isAccessory: true,
      accKey: "scarf",
    },
    {
      id: "accessory_headphones",
      icon: "accessory_headphones",
      titlePt: "Headphone de Estúdio do Pico",
      titleEn: "Pico's Studio Headphones",
      descPt: "Acessório exclusivo para entusiastas de voz neural.",
      descEn: "Signature badge for neural speech masters.",
      cost: 160,
      isAccessory: true,
      accKey: "headphones",
    },
    {
      id: "accessory_glasses",
      icon: "accessory_glasses",
      titlePt: "Óculos de Poliglota",
      titleEn: "Polyglot Glasses",
      descPt: "Para quem domina múltiplos idiomas e gramática.",
      descEn: "For grammar and multi-language scholars.",
      cost: 140,
      isAccessory: true,
      accKey: "glasses",
    },
    {
      id: "accessory_crown",
      icon: "accessory_crown",
      titlePt: "Coroa Lendária do Pico",
      titleEn: "Pico's Legendary Crown",
      descPt: "Realeza suprema da fluência local!",
      descEn: "Supreme royalty of offline fluency!",
      cost: 200,
      isAccessory: true,
      accKey: "crown",
    },
  ];

  const equippedAccessory = profile.mascot_accessory || null;
  const previewAccessory = hoveredAccessory ?? pinnedAccessory;
  const displayedAccessory = previewAccessory ?? equippedAccessory;
  const activeAccessoryItem = accessories.find(
    (a) =>
      a.id === displayedAccessory ||
      a.accKey === displayedAccessory?.replace(/^accessory_/, "")
  );

  const handleBuy = async (id: string) => {
    if (purchaseRef.current) return;
    purchaseRef.current = true;
    setBusyItemId(id);
    try {
      await api.buyShopItem(id);
      sfx.chest();
      setConfettiKey(`shop-buy-${id}-${Date.now()}`);
      setPinnedAccessory(null);
      await refresh();
      showToast(isPt ? "Item adquirido / equipado!" : "Item acquired / equipped!");
    } catch (e) {
      showToast(String(e));
    } finally {
      purchaseRef.current = false;
      setBusyItemId(null);
    }
  };

  const handleClaimQuest = async (dateIso: string, questId: string) => {
    if (claimingQuestRef.current) return;
    claimingQuestRef.current = true;
    setClaimingQuestId(questId);
    try {
      const [gems] = await api.claimDailyQuest(dateIso, questId);
      sfx.chest();
      setConfettiKey(`shop-quest-${questId}-${Date.now()}`);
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
      setConfettiKey(`shop-monthly-${mc.month_key}-${Date.now()}`);
      showToast(`+${gems} ${t.hud.gems}!`, "success");
      await refresh();
    } catch (e) {
      showToast(String(e), "warn");
    } finally {
      claimingMonthlyRef.current = false;
      setClaimingMonthly(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <ConfettiBurst triggerKey={confettiKey} />

      {/* Header + Gem Balance */}
      <PageHeader
        title={t.shop.title}
        subtitle={t.shop.subtitle}
        leading={
          <div className="icon-plinth w-11 h-11 rounded-xl bg-[var(--gem-soft)] border-[var(--gem)]/30 flex items-center justify-center shrink-0">
            <ShoppingBagIcon size={24} filled className="text-[var(--gem)]" />
          </div>
        }
        action={
          <div className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-[var(--gem-soft)] border border-[var(--gem)]/35 border-b-2 border-b-[var(--gem)]/55 shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] font-display font-bold text-lg text-[var(--gem-ink)] tabular-nums shrink-0">
            <span className="icon-plinth w-7 h-7 rounded-lg bg-[var(--surface)] border-[var(--gem)]/30 flex items-center justify-center shrink-0">
              <GemIcon size={17} filled className="text-[var(--gem)]" />
            </span>
            <AnimatedCounter value={profile.gems} />
            <span className="text-xs font-bold opacity-80">{t.hud.gems}</span>
          </div>
        }
      />

      {/* Concise Monthly Challenge Card (mobile & tablet; desktop right rail displays it on lg+) */}
      {mc && (
        <div className="lg:hidden">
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
        </div>
      )}

      {/* Power-Ups & Mobile/Tablet Daily Quests Section */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        {/* Power-Ups */}
        <section className="lg:col-span-5 flex flex-col gap-3">
          <div className="flex items-center justify-between px-1">
            <h3 className="font-display text-xl font-bold">
              {isPt ? "Poderes & Impulsos" : "Power-Ups & Boosts"}
            </h3>
            <span className="text-xs font-bold text-[var(--ink-muted)]">
              100% offline
            </span>
          </div>

          <motion.div
            variants={STAGGER_CONTAINER}
            initial="initial"
            animate="animate"
            className="flex flex-col gap-3"
          >
            {powerups.map((item) => {
              const canAfford = profile.gems >= item.cost;
              let blockedLabel: string | null = null;
              let isZenBlocked = false;

              if (item.id === "streak_freeze" && profile.streak_freezes >= 3) {
                blockedLabel = isPt ? "Máximo (3/3)" : "Maxed (3/3)";
              } else if (item.id === "heart_refill") {
                if (profile.zen_mode) {
                  blockedLabel = isPt ? "Modo Zen Ativo" : "Zen Mode Active";
                  isZenBlocked = true;
                } else if (profile.hearts >= profile.max_hearts) {
                  blockedLabel = isPt ? "Corações Cheios" : "Hearts Full";
                }
              }

              const isBlocked = blockedLabel !== null;
              const isBusy = busyItemId === item.id;
              const buyLabel =
                item.id === "double_xp_15m" && doubleXpActive
                  ? isPt
                    ? "+15 min (Estender)"
                    : "+15 min (Extend)"
                  : t.shop.buy;
              const plinthTone =
                item.id === "streak_freeze"
                  ? "bg-[var(--gem-soft)] border-[var(--gem)]/35"
                  : item.id === "double_xp_15m"
                  ? "bg-[var(--mango-soft)] border-[var(--mango)]/35"
                  : profile.zen_mode
                  ? "bg-[var(--teal-soft)] border-[var(--teal)]/35"
                  : "bg-[var(--coral-soft)] border-[var(--coral)]/35";

              return (
                <motion.div
                  key={item.id}
                  variants={STAGGER_ITEM}
                  className={`card-surface p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    isZenBlocked ? "border-[var(--teal)]/40" : ""
                  }`}
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div
                      className={`icon-plinth w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${plinthTone}`}
                    >
                      <EmblemIcon
                        name={item.icon || "target_quest"}
                        size={34}
                        className="drop-shadow-[0_2px_2px_rgba(0,0,0,0.14)]"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="font-display font-bold text-lg leading-tight">
                          {isPt ? item.titlePt : item.titleEn}
                        </h4>
                        {item.id === "double_xp_15m" && doubleXpActive && (
                          <FlatBadge tone="gold">{t.hud.doubleXpActive}</FlatBadge>
                        )}
                        {blockedLabel && (
                          <FlatBadge tone={isZenBlocked ? "brand" : "success"}>
                            {blockedLabel}
                          </FlatBadge>
                        )}
                      </div>
                      <p className="text-xs font-medium text-[var(--ink-muted)] mt-1">
                        {isPt ? item.descPt : item.descEn}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={isBusy || isBlocked || !canAfford}
                    onClick={() => handleBuy(item.id)}
                    className={`shrink-0 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm ${
                      isZenBlocked
                        ? "btn-secondary bg-[var(--teal-soft)] border-[var(--teal)]/45 text-[var(--teal-ink)]"
                        : isBlocked
                        ? "btn-secondary text-[var(--ink-secondary)] opacity-75"
                        : "btn-tactile btn-gem"
                    }`}
                  >
                    {isBlocked ? (
                      <>
                        {isZenBlocked ? (
                          <InfinityIcon size={15} filled className="text-[var(--teal)]" />
                        ) : (
                          <CheckCircleIcon size={15} filled className="text-[var(--success)]" />
                        )}
                        <span>{blockedLabel}</span>
                      </>
                    ) : (
                      <>
                        <span>{buyLabel}</span>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-black/15 text-xs font-bold tabular-nums">
                          <GemIcon size={13} filled />
                          <span>{item.cost}</span>
                        </span>
                      </>
                    )}
                  </button>
                </motion.div>
              );
            })}
          </motion.div>
        </section>

        {/* Daily Quests (mobile & tablet; desktop right rail already hosts today's quests) */}
        <section className="lg:hidden flex flex-col gap-3">
          <div className="flex items-center justify-between px-1">
            <h3 className="font-display text-xl font-bold">
              {t.hud.dailyQuests}
            </h3>
            <span className="text-xs font-bold text-[var(--ink-muted)] tabular-nums">
              {daily_quests.filter((q) => q.claimed).length}/
              {daily_quests.length}
            </span>
          </div>

          <div className="card-surface p-4 flex-1 flex flex-col gap-3 justify-between">
            <QuestList
              quests={daily_quests}
              isPt={isPt}
              labels={{ claim: t.hud.claim, claimed: t.hud.claimed }}
              claimingQuestId={claimingQuestId}
              onClaim={handleClaimQuest}
              stackedCards
            />

            <p className="text-xs font-medium text-[var(--ink-muted)] pt-2 border-t border-[var(--border)]">
              {isPt
                ? "Todas as gemas são ganhas 100% estudando — zero microtransações reais!"
                : "All gems are earned purely through study — zero real microtransactions!"}
            </p>
          </div>
        </section>
      </div>

      {/* Wardrobe & Accessories Section with Interactive Pico Preview Stage */}
      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between px-1 flex-wrap gap-2">
          <h3 className="font-display text-xl font-bold">
            {isPt ? "Guarda-Roupa do Pico" : "Pico's Wardrobe & Accessories"}
          </h3>
          <span className="text-xs font-medium text-[var(--ink-muted)]">
            {isPt
              ? "Passe o mouse ou toque em um item para experimentar no Pico"
              : "Hover or tap any accessory to preview it live on Pico"}
          </span>
        </div>

        {/* Interactive Pico Preview Stage Banner */}
        <div className="card-surface p-5 flex flex-col sm:flex-row items-center gap-5 sm:gap-6">
          <div className="card-subtle relative px-6 pt-5 pb-4 rounded-2xl border border-[var(--border)] flex flex-col items-center justify-center shrink-0 sm:w-56">
            <PicoMascot
              size="xl"
              mood="happy"
              accessory={previewAccessory ?? equippedAccessory}
              className="relative z-10"
            />
            <div
              aria-hidden="true"
              className="w-20 h-2.5 -mt-2 rounded-full bg-[var(--ink)]/12 dark:bg-black/35 blur-[3px]"
            />
          </div>

          <div className="flex-1 text-center sm:text-left min-w-0">
            <FlatBadge tone="brand">
              <CrownIcon size={13} filled />
              <span>
                {previewAccessory
                  ? t.profile.previewMascot
                  : isPt
                  ? "Estilo atual do Pico"
                  : "Pico's Current Look"}
              </span>
            </FlatBadge>

            <h4 className="font-display text-2xl font-bold mt-2">
              {activeAccessoryItem
                ? isPt
                  ? activeAccessoryItem.titlePt
                  : activeAccessoryItem.titleEn
                : isPt
                ? "Pico Explorador Clássico"
                : "Classic Explorer Pico"}
            </h4>

            <p className="text-sm font-medium text-[var(--ink-muted)] mt-1">
              {activeAccessoryItem
                ? isPt
                  ? activeAccessoryItem.descPt
                  : activeAccessoryItem.descEn
                : isPt
                ? "Escolha um acessório abaixo para visualizar no palco antes de equipar."
                : "Select an accessory below to preview on stage before buying or equipping."}
            </p>

            {pinnedAccessory && (
              <button
                type="button"
                onClick={() => {
                  sfx.tap();
                  setPinnedAccessory(null);
                }}
                className="btn-secondary mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-[var(--ink-muted)] hover:text-[var(--ink)]"
              >
                {isPt ? "Voltar ao visual equipado" : "Reset to equipped look"}
              </button>
            )}
          </div>
        </div>

        {/* Accessory Cards Grid */}
        <motion.div
          variants={STAGGER_CONTAINER}
          initial="initial"
          animate="animate"
          className="grid grid-cols-1 sm:grid-cols-2 gap-4"
        >
          {accessories.map((item) => {
            const owned = ownedSet.has(item.id);
            const equipped = profile.mascot_accessory === item.accKey;
            const isPreviewing = previewAccessory === item.id;
            const canAfford = profile.gems >= item.cost;

            return (
              <motion.div
                key={item.id}
                variants={STAGGER_ITEM}
                className={`card-surface p-4 flex flex-col justify-between gap-4 transition-colors ${
                  isPreviewing
                    ? "border-[var(--teal)] bg-[var(--teal-soft)]/35"
                    : equipped
                    ? "border-[var(--success)]"
                    : "hover:border-[var(--teal)]/60"
                }`}
              >
                <button
                  type="button"
                  onMouseEnter={() => setHoveredAccessory(item.id)}
                  onMouseLeave={() =>
                    setHoveredAccessory((cur) => (cur === item.id ? null : cur))
                  }
                  onFocus={() => setHoveredAccessory(item.id)}
                  onBlur={() =>
                    setHoveredAccessory((cur) => (cur === item.id ? null : cur))
                  }
                  onClick={() => {
                    sfx.tap();
                    setPinnedAccessory((cur) =>
                      cur === item.id ? null : item.id
                    );
                  }}
                  aria-pressed={isPreviewing}
                  className="flex items-start gap-3.5 text-left cursor-pointer rounded-xl p-1.5 -m-1.5 transition-colors hover:bg-[var(--surface-subtle)]/70"
                >
                  <span
                    className={`icon-plinth w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                      isPreviewing
                        ? "bg-[var(--teal-soft)] border-[var(--teal)]/45"
                        : equipped
                        ? "bg-[var(--success-soft)] border-[var(--success)]/40"
                        : ""
                    }`}
                  >
                    <EmblemIcon
                      name={item.icon || "target_quest"}
                      size={34}
                      className="drop-shadow-[0_2px_2px_rgba(0,0,0,0.14)]"
                    />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <span className="font-display font-bold text-lg leading-tight">
                        {isPt ? item.titlePt : item.titleEn}
                      </span>
                      {isPreviewing && !equipped && (
                        <FlatBadge tone="brand" className="shrink-0">
                          {isPt ? "Prévia" : "Preview"}
                        </FlatBadge>
                      )}
                    </span>
                    <span className="block text-xs font-medium text-[var(--ink-muted)] mt-1">
                      {isPt ? item.descPt : item.descEn}
                    </span>
                  </span>
                </button>

                <button
                  type="button"
                  disabled={
                    equipped || busyItemId === item.id || (!owned && !canAfford)
                  }
                  onClick={() => handleBuy(item.id)}
                  className={`w-full py-2.5 rounded-xl font-bold text-sm inline-flex items-center justify-center gap-2 ${
                    equipped
                      ? "btn-secondary bg-[var(--success-soft)] border-[var(--success)]/50 text-[var(--success-ink)]"
                      : owned
                      ? "btn-tactile btn-accent"
                      : "btn-tactile btn-gem"
                  }`}
                >
                  {equipped ? (
                    <>
                      <CheckIcon size={16} filled />
                      <span>{t.shop.equipped}</span>
                    </>
                  ) : owned ? (
                    <span>{t.shop.equip}</span>
                  ) : (
                    <>
                      <span>{t.shop.buy}</span>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-black/15 text-xs font-bold tabular-nums">
                        <GemIcon size={13} filled />
                        <span>
                          {item.cost === 0
                            ? isPt
                              ? "Grátis"
                              : "Free"
                            : item.cost}
                        </span>
                      </span>
                    </>
                  )}
                </button>
              </motion.div>
            );
          })}
        </motion.div>
      </section>
    </div>
  );
};
