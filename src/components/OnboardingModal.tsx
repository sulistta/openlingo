import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { sfx } from "../lib/sfx";
import { getTranslations, type UiLang } from "../lib/i18n";
import { EXERCISE_SLIDE } from "../lib/motion";
import { useAppStore } from "../store/useAppStore";
import { PicoMascot } from "./PicoMascot";
import { ModalShell } from "./MotionPrimitives";
import {
  ArrowLeftIcon,
  CheckCircleIcon,
  ChevronRightIcon,
  EmblemIcon,
  FlagBadge,
  FlameIcon,
} from "./icons";

const ONBOARDING_STORAGE_KEY = "openlingo_onboarded_v1";

const DAILY_GOALS = [
  { xp: 20, labelPt: "Tranquilo", labelEn: "Casual" },
  { xp: 50, labelPt: "Regular", labelEn: "Regular" },
  { xp: 100, labelPt: "Dedicado", labelEn: "Serious" },
  { xp: 150, labelPt: "Intenso", labelEn: "Intense" },
] as const;

export const OnboardingModal: React.FC = () => {
  const { boot, switchCourse, updateSettings, showToast } = useAppStore();

  const [dismissed, setDismissed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(ONBOARDING_STORAGE_KEY) === "1";
    } catch {
      return false;
    }
  });
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [direction, setDirection] = useState<number>(1);
  const [selectedLang, setSelectedLang] = useState<UiLang>(() =>
    boot?.profile.ui_lang === "en" ? "en" : "pt-BR"
  );
  const [selectedCourseId, setSelectedCourseId] = useState<string>(
    () => boot?.tutor.configured ? "ai_en_from_pt" : boot?.active_course.id ?? boot?.courses[0]?.id ?? ""
  );
  const [selectedGoal, setSelectedGoal] = useState<number>(() => {
    const cur = boot?.profile.daily_goal_xp;
    return cur && [20, 50, 100, 150].includes(cur) ? cur : 50;
  });
  const [submitting, setSubmitting] = useState(false);

  const open = Boolean(boot && boot.profile.xp === 0 && !dismissed);
  const t = getTranslations(selectedLang);
  const isPt = selectedLang !== "en";

  const persistOnboarded = () => {
    try {
      localStorage.setItem(ONBOARDING_STORAGE_KEY, "1");
    } catch {
      // Ignore storage failures in restricted contexts
    }
    setDismissed(true);
  };

  const handleSkip = () => {
    if (submitting) return;
    sfx.tap();
    persistOnboarded();
  };

  const goStep = (next: 1 | 2 | 3) => {
    sfx.tap();
    setDirection(next > step ? 1 : -1);
    setStep(next);
  };

  const handleFinish = async () => {
    if (!boot || submitting) return;
    setSubmitting(true);
    try {
      if (selectedCourseId && selectedCourseId !== boot.active_course.id) {
        if (!(await switchCourse(selectedCourseId))) return;
      }
      if (!(await updateSettings({
        ui_lang: selectedLang,
        daily_goal_xp: selectedGoal,
      }))) return;
      sfx.complete();
      persistOnboarded();
    } catch (e) {
      showToast(String(e), "warn");
    } finally {
      setSubmitting(false);
    }
  };

  if (!boot) return null;

  return (
    <ModalShell
      open={open}
      onClose={handleSkip}
      maxWidth="max-w-lg"
      ariaLabel={t.onboarding.welcomeTitle}
    >
      <div className="flex flex-col gap-5">
        {/* Top Progress & Skip Header */}
        <div className="flex items-center justify-between gap-3">
          <div
            role="progressbar"
            aria-valuemin={1}
            aria-valuemax={3}
            aria-valuenow={step}
            aria-label={isPt ? `Etapa ${step} de 3` : `Step ${step} of 3`}
            className="flex items-center gap-2 flex-1"
          >
            {[1, 2, 3].map((idx) => {
              const active = idx <= step;
              return (
                <span
                  key={idx}
                  className={`relative h-2.5 flex-1 rounded-full overflow-hidden border shadow-[inset_0_1px_2px_rgba(0,0,0,0.08)] transition-colors duration-300 ${
                    active
                      ? "bg-[var(--teal)] border-[var(--teal-lip)]/45"
                      : "bg-[var(--surface-subtle)] border-[var(--border)]"
                  }`}
                >
                  {active && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-1.5 top-[2px] h-[30%] min-h-[2px] rounded-full bg-white/35"
                    />
                  )}
                </span>
              );
            })}
          </div>
          <button
            type="button"
            disabled={submitting}
            onClick={handleSkip}
            className="text-xs font-bold text-[var(--ink-muted)] hover:text-[var(--ink)] disabled:opacity-50 disabled:cursor-not-allowed px-2.5 py-1 rounded-lg hover:bg-[var(--surface-subtle)] transition-colors cursor-pointer"
          >
            {t.onboarding.skipBtn}
          </button>
        </div>

        {/* Stepped Animated Content */}
        <div className="overflow-hidden">
          <AnimatePresence mode="wait" custom={direction}>
            {step === 1 && (
              <motion.div
                key="step-1"
                custom={direction}
                variants={EXERCISE_SLIDE}
                initial="initial"
                animate="animate"
                exit="exit"
                className="flex flex-col items-center text-center gap-5 py-1"
              >
                <div className="w-full flex items-center justify-center py-5 px-6 rounded-2xl card-subtle">
                  <PicoMascot
                    mood="happy"
                    accessory={boot.profile.mascot_accessory}
                    size="lg"
                  />
                </div>
                <div className="space-y-1.5">
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--ink)]">
                    {t.onboarding.welcomeTitle}
                  </h2>
                  <p className="text-sm font-medium text-[var(--ink-muted)] max-w-md mx-auto leading-relaxed">
                    {t.onboarding.welcomeSub}
                  </p>
                </div>

                <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
                  {(
                    [
                      {
                        code: "pt-BR" as const,
                        flag: "pt-BR",
                        title: "Português",
                        sub: "Interface em Português",
                      },
                      {
                        code: "en" as const,
                        flag: "en",
                        title: "English",
                        sub: "English Interface",
                      },
                    ] as const
                  ).map((lang) => {
                    const selected = selectedLang === lang.code;
                    return (
                      <button
                        key={lang.code}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => {
                          sfx.tap();
                          setSelectedLang(lang.code);
                        }}
                        style={
                          selected
                            ? ({ "--tile-lip": "var(--teal)" } as React.CSSProperties)
                            : undefined
                        }
                        className={`tile-tactile flex items-center justify-between gap-3 p-3.5 text-left ${
                          selected
                            ? "border-[var(--teal)] bg-[var(--teal-soft)]"
                            : ""
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`icon-plinth w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                              selected
                                ? "border-[var(--teal)]/40 bg-[var(--surface)]"
                                : ""
                            }`.trim()}
                          >
                            <FlagBadge code={lang.flag} size={26} />
                          </span>
                          <div className="min-w-0">
                            <div className="font-bold text-sm text-[var(--ink)]">
                              {lang.title}
                            </div>
                            <div className="text-xs font-medium text-[var(--ink-muted)] truncate">
                              {lang.sub}
                            </div>
                          </div>
                        </div>
                        {selected && (
                          <CheckCircleIcon
                            size={18}
                            filled
                            className="text-[var(--teal)] shrink-0"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step-2"
                custom={direction}
                variants={EXERCISE_SLIDE}
                initial="initial"
                animate="animate"
                exit="exit"
                className="flex flex-col gap-4 py-1"
              >
                <div className="text-center space-y-1">
                  <h2 className="font-display text-2xl font-bold text-[var(--ink)]">
                    {t.onboarding.pickCourse}
                  </h2>
                  <p className="text-xs font-semibold text-[var(--ink-muted)]">
                    {boot.courses.length}{" "}
                    {isPt ? "cursos disponíveis" : "courses ready"}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[46vh] overflow-y-auto pr-0.5 pb-1">
                  {boot.courses.map((c) => {
                    const selected = selectedCourseId === c.id;
                    const unitWord = isPt
                      ? c.unit_count === 1
                        ? "unidade"
                        : "unidades"
                      : c.unit_count === 1
                      ? "unit"
                      : "units";

                    return (
                      <button
                        key={c.id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => {
                          sfx.tap();
                          setSelectedCourseId(c.id);
                        }}
                        style={
                          selected
                            ? ({ "--tile-lip": "var(--teal)" } as React.CSSProperties)
                            : undefined
                        }
                        className={`tile-tactile flex flex-col gap-2.5 p-3.5 text-left ${
                          selected
                            ? "border-[var(--teal)] bg-[var(--teal-soft)]"
                            : ""
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span
                            className={`icon-plinth w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                              selected
                                ? "border-[var(--teal)]/40 bg-[var(--surface)]"
                                : ""
                            }`.trim()}
                          >
                            <FlagBadge code={c.flag} size={28} />
                          </span>
                          <div className="flex items-center gap-1.5">
                            <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-[var(--surface-subtle)] border border-[var(--border)] text-[var(--ink-muted)]">
                              {c.cefr_range}
                            </span>
                            {selected && (
                              <CheckCircleIcon
                                size={18}
                                filled
                                className="text-[var(--teal)]"
                              />
                            )}
                          </div>
                        </div>

                        <div className="min-w-0">
                          <div className="font-display font-bold text-base text-[var(--ink)] leading-tight">
                            {isPt ? c.title_pt : c.title_en}
                          </div>
                          <p className="text-xs font-medium text-[var(--ink-muted)] mt-1 line-clamp-2 leading-relaxed">
                            {isPt ? c.description_pt : c.description_en}
                          </p>
                        </div>

                        <div className="text-xs font-bold text-[var(--teal-ink)] mt-auto">
                          {c.id === "ai_en_from_pt" ? (isPt ? "Adaptativo" : "Adaptive") : `${c.unit_count} ${unitWord}`}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div
                key="step-3"
                custom={direction}
                variants={EXERCISE_SLIDE}
                initial="initial"
                animate="animate"
                exit="exit"
                className="flex flex-col gap-4 py-1"
              >
                <div className="flex flex-col items-center text-center gap-2.5">
                  <div className="icon-plinth w-16 h-16 rounded-2xl bg-[var(--teal-soft)] border-[var(--teal)]/30 flex items-center justify-center shrink-0">
                    <EmblemIcon name="target_quest" size={38} />
                  </div>
                  <h2 className="font-display text-2xl font-bold text-[var(--ink)]">
                    {t.onboarding.pickGoal}
                  </h2>
                </div>

                <div className="grid grid-cols-2 gap-3 pb-1">
                  {DAILY_GOALS.map((goal) => {
                    const selected = selectedGoal === goal.xp;
                    return (
                      <button
                        key={goal.xp}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => {
                          sfx.tap();
                          setSelectedGoal(goal.xp);
                        }}
                        style={
                          selected
                            ? ({ "--tile-lip": "var(--teal)" } as React.CSSProperties)
                            : undefined
                        }
                        className={`tile-tactile flex items-center justify-between gap-2 p-3.5 text-left ${
                          selected
                            ? "border-[var(--teal)] bg-[var(--teal-soft)]"
                            : ""
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={`icon-plinth w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                              selected
                                ? "bg-[var(--mango-soft)] border-[var(--mango)]/40"
                                : ""
                            }`.trim()}
                          >
                            <FlameIcon
                              size={20}
                              filled={selected}
                              className={
                                selected
                                  ? "text-[var(--mango)]"
                                  : "text-[var(--ink-muted)]"
                              }
                            />
                          </span>
                          <div className="min-w-0">
                            <div className="font-display font-bold text-base text-[var(--ink)]">
                              {goal.xp} XP
                            </div>
                            <div className="text-xs font-medium text-[var(--ink-muted)] truncate">
                              {isPt ? goal.labelPt : goal.labelEn}
                            </div>
                          </div>
                        </div>
                        {selected && (
                          <CheckCircleIcon
                            size={18}
                            filled
                            className="text-[var(--teal)] shrink-0"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer Navigation */}
        <div className="flex items-center justify-between gap-3 pt-1">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => goStep((step - 1) as 1 | 2)}
              disabled={submitting}
              className="btn-secondary inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl font-bold text-sm"
            >
              <ArrowLeftIcon size={16} />
              <span>{t.onboarding.backBtn}</span>
            </button>
          ) : (
            <span />
          )}

          {step < 3 ? (
            <button
              type="button"
              onClick={() => goStep((step + 1) as 2 | 3)}
              className="btn-tactile btn-primary inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl font-bold text-sm ml-auto"
            >
              <span>{t.onboarding.nextBtn}</span>
              <ChevronRightIcon size={16} />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleFinish}
              disabled={submitting}
              className="btn-tactile btn-primary inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl font-bold text-sm ml-auto"
            >
              <span>{t.onboarding.startBtn}</span>
              <ChevronRightIcon size={16} />
            </button>
          )}
        </div>
      </div>
    </ModalShell>
  );
};
