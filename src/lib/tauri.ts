import { invoke } from "@tauri-apps/api/core";
import { listen, type UnlistenFn } from "@tauri-apps/api/event";
import type {
  AudioCacheStats,
  BootstrapState,
  GameKind,
  CompleteLessonResult,
  CourseSummary,
  FsrsCardView,
  LocalLeagueState,
  MistakeRow,
  ModelDownloadProgress,
  ProfileSettingsPatch,
  PronunciationEvalResponse,
  SpeechModelStatus,
  TextGradeResult,
  TtsSynthesisResult,
  UserProfile,
} from "./types";

export function isTauri(): boolean {
  return typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
}

interface ProviderInput {
  base_url: string;
  model: string;
  api_key: string | null;
}

export const api = {
  saveProvider: (input: ProviderInput) => invoke<void>("save_provider", { input }),
  providerModels: (input: ProviderInput) => invoke<string[]>("provider_models", { input }),
  setLearningGoal: (courseId: string, goal: string) => invoke<void>("set_learning_goal", { courseId, goal }),
  generateDeck: (courseId: string) => invoke<void>("generate_deck", { courseId }),
  finishGame: (courseId: string, source: string, kind: GameKind, score: number, missed: string[], secs: number) =>
    invoke<number>("finish_game", { courseId, source, kind, score, missed, secs }),
  prepareLesson: (courseId: string, goal: string, mode: NonNullable<BootstrapState["tutor"]["mode"]> | "story") =>
    invoke<void>("prepare_lesson", { courseId, goal, mode }),
  getBootstrapState: () => invoke<BootstrapState>("get_bootstrap_state"),
  setActiveCourse: (courseId: string) =>
    invoke<BootstrapState>("set_active_course", { courseId }),
  updateProfileSettings: (patch: ProfileSettingsPatch) =>
    invoke<UserProfile>("update_profile_settings", { patch }),

  completeLesson: (payload: {
    course_id: string;
    lesson_id: string;
    base_xp: number;
    accuracy: number;
    duration_secs: number;
    is_legendary: boolean;
    speech_exercises_done: number;
    vocab: {
      card_id: string;
      word: string;
      translation: string;
      phonetic: string;
      example_sentence: string;
      example_translation: string;
    }[];
    mistakes: {
      exercise_id: string;
      prompt: string;
      expected_answer: string;
      user_answer: string;
      exercise_json: string;
    }[];
  }) => invoke<CompleteLessonResult>("complete_lesson", { payload }),

  completeStory: (courseId: string, storyId: string, attemptId: string) =>
    invoke<CompleteLessonResult>("complete_story", { courseId, storyId, attemptId }),

  claimChest: (courseId: string, chestId: string) =>
    invoke<[number, UserProfile]>("claim_chest", { courseId, chestId }),

  consumeHeart: () => invoke<UserProfile>("consume_heart"),
  refillHeartsPractice: () => invoke<UserProfile>("refill_hearts_practice"),

  gradeTextAnswer: (userAnswer: string, acceptedAnswers: string[]) =>
    invoke<TextGradeResult>("grade_text_answer", { userAnswer, acceptedAnswers }),

  getFsrsDueCards: (courseId: string, limit = 25) =>
    invoke<FsrsCardView[]>("get_fsrs_due_cards", { courseId, limit }),

  getAllVocab: (courseId: string) =>
    invoke<FsrsCardView[]>("get_all_vocab", { courseId }),

  submitFsrsReview: (cardId: string, rating: number) =>
    invoke<FsrsCardView>("submit_fsrs_review", { cardId, rating }),

  getMistakes: (courseId: string) =>
    invoke<MistakeRow[]>("get_mistakes", { courseId }),

  resolveMistake: (mistakeId: number) =>
    invoke<void>("resolve_mistake", { mistakeId }),

  recordPracticeXp: (xp: number, speechInc: number, secs: number) =>
    invoke<UserProfile>("record_practice_xp", { xp, speechInc, secs }),

  claimDailyQuest: (dateIso: string, questId: string) =>
    invoke<[number, UserProfile]>("claim_daily_quest", { dateIso, questId }),

  claimMonthlyChallenge: (monthKey: string) =>
    invoke<[number, UserProfile]>("claim_monthly_challenge", { monthKey }),

  unlockUnitJump: (payload: {
    course_id: string;
    lesson_ids_to_unlock: string[];
    base_xp: number;
    accuracy: number;
    duration_secs: number;
    vocab: {
      card_id: string;
      word: string;
      translation: string;
      phonetic: string;
      example_sentence: string;
      example_translation: string;
    }[];
    mistakes: {
      exercise_id: string;
      prompt: string;
      expected_answer: string;
      user_answer: string;
      exercise_json: string;
    }[];
  }) => invoke<CompleteLessonResult>("unlock_unit_jump", { payload }),

  buyShopItem: (itemId: string) =>
    invoke<UserProfile>("buy_shop_item", { itemId }),

  getLocalLeague: () => invoke<LocalLeagueState>("get_local_league"),


  downloadModel: (modelId: string) =>
    invoke<SpeechModelStatus[]>("download_model", { modelId }),

  importLocalModel: (modelId: string, path: string) =>
    invoke<SpeechModelStatus[]>("import_local_model", { modelId, path }),

  deleteModel: (modelId: string) =>
    invoke<SpeechModelStatus[]>("delete_model", { modelId }),

  synthesizeSpeech: (params: {
    text: string;
    lang: string;
    modelId?: string;
    voiceId?: number;
    speed?: number;
    numSteps?: number;
  }) => invoke<TtsSynthesisResult>("synthesize_speech", params),

  prewarmLessonAudio: (phrases: string[], lang: string) =>
    invoke<number>("prewarm_lesson_audio", { phrases, lang }),

  clearAudioCache: () => invoke<AudioCacheStats>("clear_audio_cache"),

  evaluatePronunciation: (params: {
    pcmSamples: number[];
    sampleRate: number;
    expectedText: string;
    acceptedAnswers?: string[];
    lang: string;
    modelId?: string;
  }) => invoke<PronunciationEvalResponse>("evaluate_pronunciation", params),

  startNativeRecording: () => invoke<void>("start_native_recording"),
  stopNativeRecording: (discard = false) =>
    invoke<{ samples: number[]; sample_rate: number }>("stop_native_recording", { discard }),
  onMicLevel: (cb: (levels: number[]) => void): Promise<UnlistenFn> =>
    listen<number[]>("mic-level", (e) => cb(e.payload)),

  importCustomCourse: (jsonStr: string) =>
    invoke<CourseSummary>("import_custom_course", { jsonStr }),

  exportBackupToFile: () => invoke<boolean>("export_backup_to_file"),
  exportCourseTemplateToFile: () => invoke<boolean>("export_course_template_to_file"),
  importFullBackup: (jsonStr: string) =>
    invoke<UserProfile>("import_full_backup", { jsonStr }),

  onModelDownloadProgress: (
    cb: (progress: ModelDownloadProgress) => void
  ): Promise<UnlistenFn> =>
    listen<ModelDownloadProgress>("model-download-progress", (e) => cb(e.payload)),
};
