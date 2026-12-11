import { create } from "zustand";
import { api } from "../lib/tauri";
import { setSfxEnabled } from "../lib/sfx";
import type { NavTab } from "../lib/i18n";
import type {
  BootstrapState,
  Lesson,
  ModelDownloadProgress,
  ProfileSettingsPatch,
  Story,
} from "../lib/types";

export type ToastTone = "info" | "success" | "warn";

export interface ToastState {
  id: number;
  message: string;
  tone: ToastTone;
}

let toastTimer: ReturnType<typeof setTimeout> | null = null;
let toastSeq = 0;
let profileQueue = Promise.resolve();

function inProfileOrder<T>(operation: () => Promise<T>): Promise<T> {
  const result = profileQueue.then(operation);
  profileQueue = result.then(() => {}, () => {});
  return result;
}

interface AppStore {
  boot: BootstrapState | null;
  loading: boolean;
  error: string | null;
  activeTab: NavTab;
  activeLesson: { lesson: Lesson; isLegendary: boolean } | null;
  activeStory: Story | null;
  downloads: Record<string, ModelDownloadProgress>;
  toast: ToastState | null;

  init: () => Promise<void>;
  refresh: () => Promise<void>;
  setTab: (tab: NavTab) => void;
  startLesson: (lesson: Lesson, isLegendary?: boolean) => void;
  closeLesson: () => void;
  startStory: (story: Story) => void;
  closeStory: () => void;
  switchCourse: (courseId: string) => Promise<boolean>;
  updateSettings: (patch: ProfileSettingsPatch) => Promise<boolean>;
  setDownloadProgress: (p: ModelDownloadProgress) => void;
  showToast: (msg: string, tone?: ToastTone) => void;
}

export const useAppStore = create<AppStore>((set, get) => ({
  boot: null,
  loading: true,
  error: null,
  activeTab: "learn",
  activeLesson: null,
  activeStory: null,
  downloads: {},
  toast: null,

  init: () => inProfileOrder(async () => {
    set({ loading: true, error: null });
    try {
      const boot = await api.getBootstrapState();
      setSfxEnabled(boot.profile.sound_effects);
      document.documentElement.classList.toggle("dark", boot.profile.dark_mode);
      set({ boot, loading: false, error: null });
    } catch (e) {
      set({ error: String(e), loading: false });
    }
  }),

  refresh: () => inProfileOrder(async () => {
    try {
      const boot = await api.getBootstrapState();
      setSfxEnabled(boot.profile.sound_effects);
      document.documentElement.classList.toggle("dark", boot.profile.dark_mode);
      set({ boot, error: null });
    } catch (e) {
      if (!get().boot) {
        set({ error: String(e) });
      } else {
        get().showToast(String(e), "warn");
      }
    }
  }),

  setTab: (tab) => set({ activeTab: tab }),

  startLesson: (lesson, isLegendary = false) =>
    set({ activeLesson: { lesson, isLegendary } }),

  closeLesson: () => set({ activeLesson: null }),

  startStory: (story) => set({ activeStory: story }),
  closeStory: () => set({ activeStory: null }),

  switchCourse: (courseId) => inProfileOrder(async () => {
    try {
      const boot = await api.setActiveCourse(courseId);
      setSfxEnabled(boot.profile.sound_effects);
      document.documentElement.classList.toggle("dark", boot.profile.dark_mode);
      set({ boot, error: null });
      return true;
    } catch (e) {
      get().showToast(String(e), "warn");
      return false;
    }
  }),

  updateSettings: (patch) => inProfileOrder(async () => {
    try {
      const profile = await api.updateProfileSettings(patch);
      setSfxEnabled(profile.sound_effects);
      document.documentElement.classList.toggle("dark", profile.dark_mode);
      const cur = get().boot;
      if (cur) {
        set({ boot: { ...cur, profile } });
      }
      return true;
    } catch (e) {
      get().showToast(String(e), "warn");
      return false;
    }
  }),

  setDownloadProgress: (p) => {
    set((s) => ({
      downloads: { ...s.downloads, [p.model_id]: p },
    }));
    if (p.stage === "ready") {
      get().refresh();
    }
  },

  showToast: (msg, tone) => {
    if (toastTimer !== null) {
      clearTimeout(toastTimer);
      toastTimer = null;
    }
    const id = ++toastSeq;
    const resolvedTone: ToastTone =
      tone ?? (msg.trimStart().startsWith("+") ? "success" : "info");
    set({ toast: { id, message: msg, tone: resolvedTone } });
    toastTimer = setTimeout(() => {
      toastTimer = null;
      if (get().toast?.id === id) {
        set({ toast: null });
      }
    }, 3400);
  },
}));
