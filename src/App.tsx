import { useShallow } from "zustand/react/shallow";
import { DialogLayer } from "./components/DialogLayer";
import React, { lazy, Suspense, useEffect } from "react";
import { motion } from "framer-motion";
import { api, isTauri } from "./lib/tauri";
import { sfx } from "./lib/sfx";
import { useAppStore } from "./store/useAppStore";
import { AppShell } from "./components/AppShell";
const LessonRunner = lazy(() => import("./components/LessonRunner").then((module) => ({ default: module.LessonRunner })));
const StoryPlayer = lazy(() => import("./components/StoryPlayer").then((module) => ({ default: module.StoryPlayer })));
import { OnboardingModal } from "./components/OnboardingModal";
import { PicoMascot } from "./components/PicoMascot";
import { ToastBanner } from "./components/MotionPrimitives";
import { AlertCircleIcon, RotateCcwIcon } from "./components/icons";
import { TutorPage } from "./pages/TutorPage";
import { LearnPage } from "./pages/LearnPage";
const StoriesPage = lazy(() => import("./pages/StoriesPage").then((module) => ({ default: module.StoriesPage })));
const PracticePage = lazy(() => import("./pages/PracticePage").then((module) => ({ default: module.PracticePage })));
const SpeechStudioPage = lazy(() => import("./pages/SpeechStudioPage").then((module) => ({ default: module.SpeechStudioPage })));
const LeaguePage = lazy(() => import("./pages/LeaguePage").then((module) => ({ default: module.LeaguePage })));
const ShopPage = lazy(() => import("./pages/ShopPage").then((module) => ({ default: module.ShopPage })));
const ProfilePage = lazy(() => import("./pages/ProfilePage").then((module) => ({ default: module.ProfilePage })));
const SettingsPage = lazy(() => import("./pages/SettingsPage").then((module) => ({ default: module.SettingsPage })));

export const App: React.FC = () => {
  const {
    boot,
    loading,
    error,
    activeTab,
    activeLesson,
    activeStory,
    toast,
    init,
    closeLesson,
    closeStory,
    setDownloadProgress,
  } = useAppStore(useShallow((state) => ({
    boot: state.boot, loading: state.loading, error: state.error, activeTab: state.activeTab,
    activeLesson: state.activeLesson, activeStory: state.activeStory, toast: state.toast,
    init: state.init, closeLesson: state.closeLesson, closeStory: state.closeStory,
    setDownloadProgress: state.setDownloadProgress,
  })));

  useEffect(() => {
    init();
    let disposed = false;
    let unlisten: (() => void) | undefined;
    if (isTauri()) {
      api
        .onModelDownloadProgress((p) => {
          if (!disposed) {
            setDownloadProgress(p);
          }
        })
        .then((fn) => {
          if (disposed) {
            fn();
          } else {
            unlisten = fn;
          }
        })
        .catch(() => {});
    }
    return () => {
      disposed = true;
      unlisten?.();
    };
  }, [init, setDownloadProgress]);

  const prefersPt =
    typeof navigator !== "undefined" &&
    navigator.language.toLowerCase().startsWith("pt");

  const isPt = boot ? boot.profile.ui_lang !== "en" : prefersPt;
  useEffect(() => {
    document.documentElement.lang = isPt ? "pt-BR" : "en";
  }, [isPt]);
  const loadingContent = <p role="status" className="p-6 text-center text-[var(--ink-muted)]">
    {isPt ? "Carregando…" : "Loading…"}
  </p>;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg)] p-6">
        <div
          role="status"
          aria-live="polite"
          className="card-surface max-w-sm w-full p-8 flex flex-col items-center text-center gap-5"
        >
          <div className="w-full flex items-center justify-center py-5 px-6 rounded-2xl card-subtle">
            <PicoMascot mood="happy" size="lg" />
          </div>

          <div className="space-y-1.5">
            <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--ink)]">
              OpenLingo
            </h1>
            <p className="text-sm font-semibold text-[var(--ink-muted)]">
              {prefersPt ? "Carregando..." : "Loading..."}
            </p>
          </div>

          <div
            aria-hidden="true"
            className="w-40 h-2.5 rounded-full bg-[var(--surface-subtle)] border border-[var(--border)] overflow-hidden p-0.5 shadow-[inset_0_1px_2px_rgba(0,0,0,0.08)]"
          >
            <motion.div
              className="h-full w-1/2 rounded-full bg-[var(--teal)] relative overflow-hidden"
              animate={{ x: ["0%", "100%", "0%"] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
            >
              <span className="pointer-events-none absolute inset-x-1 top-[1px] h-[35%] rounded-full bg-white/30" />
            </motion.div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !boot) {
    const fallbackError = prefersPt
      ? "Execute dentro do Tauri (`pnpm tauri dev`) para inicializar o motor local."
      : "Run inside Tauri (`pnpm tauri dev`) to initialize the local engine.";
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg)] p-6">
        <div
          role="alert"
          className="card-surface max-w-md w-full p-7 flex flex-col items-center text-center gap-5"
        >
          <div className="w-full flex items-center justify-center py-5 px-6 rounded-2xl card-subtle">
            <PicoMascot mood="thinking" size="lg" />
          </div>

          <div className="flex flex-col items-center gap-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--coral-soft)] border border-current/15 text-[var(--coral-ink)] text-xs font-bold">
              <AlertCircleIcon size={15} filled className="text-[var(--coral)]" />
              <span>
                {prefersPt ? "Falha ao iniciar" : "Unable to start"}
              </span>
            </div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--ink)]">
              OpenLingo
            </h1>
          </div>

          <p className="w-full text-sm font-medium text-[var(--coral-ink)] bg-[var(--coral-soft)]/70 border border-[var(--coral)]/25 rounded-xl px-4 py-3 leading-relaxed">
            {error || fallbackError}
          </p>

          <button
            type="button"
            onClick={() => {
              sfx.tap();
              init();
            }}
            className="btn-tactile btn-primary inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl font-bold text-sm w-full sm:w-auto"
          >
            <RotateCcwIcon size={16} />
            <span>{prefersPt ? "Tentar novamente" : "Retry"}</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <AppShell>
        <Suspense fallback={loadingContent}>
          <div key={activeTab} className="tab-enter">
            {activeTab === "learn" && (boot.active_course.id === "ai_en_from_pt" ? <TutorPage /> : <LearnPage key={boot.active_course.id} />)}
            {activeTab === "stories" && <StoriesPage />}
            {activeTab === "practice" && <PracticePage />}
            {activeTab === "speech" && <SpeechStudioPage />}
            {activeTab === "league" && <LeaguePage />}
            {activeTab === "shop" && <ShopPage />}
            {activeTab === "profile" && <ProfilePage />}
            {activeTab === "settings" && <SettingsPage />}
          </div>
        </Suspense>
      </AppShell>

      {!activeLesson && !activeStory && <OnboardingModal />}

      {activeLesson && (
        <DialogLayer label={isPt ? activeLesson.lesson.title_pt : activeLesson.lesson.title_en}>
          <Suspense fallback={loadingContent}>
            <LessonRunner
              key={`${activeLesson.lesson.id}-${activeLesson.isLegendary ? "leg" : "std"}`}
              lesson={activeLesson.lesson}
              isLegendary={activeLesson.isLegendary}
              onClose={closeLesson}
            />
          </Suspense>
        </DialogLayer>
      )}

      {activeStory && (
        <DialogLayer label={isPt ? activeStory.title_pt : activeStory.title_en}>
          <Suspense fallback={loadingContent}>
            <StoryPlayer key={activeStory.id} story={activeStory} onClose={closeStory} />
          </Suspense>
        </DialogLayer>
      )}

      <ToastBanner
        message={toast?.message ?? null}
        tone={toast?.tone ?? "info"}
        toastId={toast?.id}
      />
    </>
  );
};

export default App;
