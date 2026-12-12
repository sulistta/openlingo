export interface UserProfile {
  display_name: string;
  ui_lang: "pt-BR" | "en" | string;
  active_course_id: string;
  xp: number;
  gems: number;
  hearts: number;
  max_hearts: number;
  last_heart_regen_at: number;
  next_heart_in_secs: number;
  streak_days: number;
  best_streak: number;
  last_study_date: string;
  streak_freezes: number;
  daily_goal_xp: number;
  today_xp: number;
  zen_mode: boolean;
  sound_effects: boolean;
  auto_play_audio: boolean;
  dark_mode: boolean;
  mascot_accessory: string;
  preferred_tts_model: string;
  preferred_tts_voice: number;
  preferred_tts_speed: number;
  preferred_tts_steps: number;
  preferred_asr_model: string;
  double_xp_until: number;
}

export interface ProfileSettingsPatch {
  display_name?: string;
  ui_lang?: string;
  daily_goal_xp?: number;
  zen_mode?: boolean;
  sound_effects?: boolean;
  auto_play_audio?: boolean;
  dark_mode?: boolean;
  mascot_accessory?: string;
  preferred_tts_model?: string;
  preferred_tts_voice?: number;
  preferred_tts_speed?: number;
  preferred_tts_steps?: number;
  preferred_asr_model?: string;
}

export interface CourseSummary {
  id: string;
  title_pt: string;
  title_en: string;
  description_pt: string;
  description_en: string;
  from_lang: string;
  target_lang: string;
  tts_lang: string;
  asr_lang: string;
  flag: string;
  accent_color: string;
  cefr_range: string;
  unit_count: number;
  lesson_count: number;
  story_count: number;
  is_custom: boolean;
}

export interface GuidebookTip {
  title_pt: string;
  title_en: string;
  body_pt: string;
  body_en: string;
}

export interface GuidebookPhrase {
  target: string;
  phonetic: string;
  translation_pt: string;
  translation_en: string;
}

export interface Guidebook {
  overview_pt: string;
  overview_en: string;
  tips: GuidebookTip[];
  key_phrases: GuidebookPhrase[];
}

export interface VocabItem {
  word: string;
  translation: string;
  phonetic: string;
  example_sentence: string;
  example_translation: string;
}

export interface PairItem {
  left: string;
  right: string;
}

export interface ChoiceOption {
  text: string;
  icon?: string | null;
  subtext?: string | null;
}

export type ExerciseKind =
  | "word_bank_translate"
  | "multiple_choice"
  | "listen_select"
  | "listen_type"
  | "speak_repeat"
  | "match_pairs"
  | "fill_blank"
  | "type_translate"
  | "dialogue_complete";

export interface Exercise {
  game?: GameKind | "pairs" | null;
  id: string;
  kind: ExerciseKind;
  prompt_pt: string;
  prompt_en: string;
  source_text?: string | null;
  audio_text?: string | null;
  phonetic?: string | null;
  speaker_name?: string | null;
  speaker_voice_id?: number | null;
  reply_prefix?: string | null;
  options: ChoiceOption[];
  word_bank: string[];
  pairs: PairItem[];
  accepted_answers: string[];
  hint_pt?: string | null;
  hint_en?: string | null;
  explanation_pt?: string | null;
  explanation_en?: string | null;
}

export interface Lesson {
  id: string;
  title_pt: string;
  title_en: string;
  kind: "skill" | "review" | "practice" | string;
  icon: string;
  xp_reward: number;
  vocab_items: VocabItem[];
  exercises: Exercise[];
}

export interface StoryLine {
  id: string;
  kind: "narration" | "dialogue" | "question" | "match" | string;
  speaker?: string | null;
  speaker_avatar?: string | null;
  voice_id?: number | null;
  text?: string | null;
  translation_pt?: string | null;
  translation_en?: string | null;
  question_pt?: string | null;
  question_en?: string | null;
  options: string[];
  correct_index?: number | null;
  pairs: PairItem[];
}

export interface Story {
  id: string;
  title_pt: string;
  title_en: string;
  subtitle_pt: string;
  subtitle_en: string;
  icon: string;
  duration_min: number;
  xp_reward: number;
  lines: StoryLine[];
}

export interface Unit {
  id: string;
  number: number;
  section?: number;
  section_title_pt?: string;
  section_title_en?: string;
  cefr?: string;
  title_pt: string;
  title_en: string;
  subtitle_pt: string;
  subtitle_en: string;
  theme_color: string;
  guidebook: Guidebook;
  lessons: Lesson[];
  chest_id?: string | null;
  story?: Story | null;
}

export interface Course {
  id: string;
  title_pt: string;
  title_en: string;
  description_pt: string;
  description_en: string;
  from_lang: string;
  target_lang: string;
  tts_lang: string;
  asr_lang: string;
  flag: string;
  accent_color: string;
  cefr_range: string;
  units: Unit[];
}

export interface LessonProgressRow {
  course_id: string;
  lesson_id: string;
  completed_count: number;
  best_accuracy: number;
  legendary_done: boolean;
  last_completed_at: number;
}

export interface StoryProgressRow {
  course_id: string;
  story_id: string;
  completed_count: number;
  last_completed_at: number;
}

export interface DailyQuestRow {
  date_iso: string;
  quest_id: string;
  metric: string;
  title_pt: string;
  title_en: string;
  target: number;
  progress: number;
  reward_gems: number;
  claimed: boolean;
}

export interface MonthlyChallengeRow {
  month_key: string;
  title_pt: string;
  title_en: string;
  target: number;
  progress: number;
  reward_gems: number;
  claimed: boolean;
}

export interface DailyActivityRow {
  date_iso: string;
  xp_earned: number;
  lessons_completed: number;
  study_seconds: number;
}

export interface AchievementRow {
  achievement_id: string;
  tier: number;
  progress: number;
  unlocked_at: number;
}

export interface VoicePreset {
  id: number;
  name: string;
  gender: string;
  tone_pt: string;
  tone_en: string;
  role_pt: string;
  role_en: string;
  avatar?: string | null;
  featured_cast: boolean;
}

export interface SpeechModelStatus {
  id: string;
  kind: "tts" | "asr";
  family: string;
  name: string;
  size_mb: number;
  languages: string[];
  recommended: boolean;
  description_pt: string;
  description_en: string;
  speed_badge: string;
  quality_badge: string;
  download_url: string;
  archive_filename: string;
  voices: VoicePreset[];
  installed: boolean;
  disk_bytes: number;
  install_path: string;
}

export interface AudioCacheStats {
  file_count: number;
  total_bytes: number;
}

export type GameKind = "memory" | "letters" | "verdict";
export type GameCard = Pick<VocabItem, "word" | "translation">;

export interface BootstrapState {
  tutor: {
    completed: number;
    skills?: Record<string, {attempts: number; hits: number}>;
    retained?: number | null;
    ready?: boolean;
    level: string;
    review: string[];
    lesson: Lesson | null;
    mode: "smart" | "listening" | "speaking" | "review" | null;
    games: Record<string, number>;
    deck: { title: string; cards: GameCard[] } | null;
    deck_number: number;
    stories: Story[];
    configured: boolean;
    provider: { base_url: string; model: string; has_key: boolean };
    session_only: boolean;
  };
  profile: UserProfile;
  active_course: Course;
  courses: CourseSummary[];
  lesson_progress: LessonProgressRow[];
  story_progress: StoryProgressRow[];
  claimed_chests: string[];
  daily_quests: DailyQuestRow[];
  monthly_challenge: MonthlyChallengeRow;
  due_fsrs_count: number;
  unresolved_mistakes_count: number;
  owned_shop_items: string[];
  achievements: AchievementRow[];
  activity_heatmap: DailyActivityRow[];
  models: SpeechModelStatus[];
  cache_stats: AudioCacheStats;
}

export interface FsrsCardView {
  card_id: string;
  course_id: string;
  word: string;
  translation: string;
  phonetic: string;
  example_sentence: string;
  example_translation: string;
  stability: number;
  difficulty: number;
  elapsed_days: number;
  scheduled_days: number;
  reps: number;
  lapses: number;
  state: number;
  due_at: number;
  last_review_at: number;
  interval_previews: [string, string, string, string];
  mastery: number;
}

export interface MistakeRow {
  id: number;
  course_id: string;
  lesson_id: string;
  exercise_id: string;
  prompt: string;
  expected_answer: string;
  user_answer: string;
  exercise_json: string;
  resolved: boolean;
  created_at: number;
}

export interface CompleteLessonResult {
  xp_awarded: number;
  double_xp_applied: boolean;
  gems_awarded: number;
  streak_days: number;
  streak_freeze_used: boolean;
  vocab_enrolled: number;
  profile: UserProfile;
}

export interface TextGradeResult {
  correct: boolean;
  status: "exact" | "accent_note" | "typo_note" | "incorrect";
  matched_answer: string;
  message_pt: string;
  message_en: string;
}

export interface TtsSynthesisResult {
  wav_base64: string;
  sample_rate: number;
  duration_ms: number;
  synthesis_ms: number;
  rtf: number;
  cached: boolean;
  model_id: string;
  voice_id: number;
}

export interface WordFeedback {
  expected: string;
  spoken: string;
  status: "exact" | "close" | "missed" | "extra";
  similarity: number;
}

export interface PronunciationFeedback {
  accuracy: number;
  passed: boolean;
  transcribed: string;
  expected: string;
  wpm: number;
  fluency_label: "natural" | "slow" | "fast";
  feedback_key: "excellent" | "good" | "almost" | "retry";
  words: WordFeedback[];
}

export interface TranscriptionResult {
  text: string;
  detected_lang: string;
  inference_ms: number;
  audio_duration_sec: number;
  model_id: string;
}

export interface PronunciationEvalResponse {
  feedback: PronunciationFeedback;
  transcription: TranscriptionResult;
}

export interface ModelDownloadProgress {
  model_id: string;
  stage: "downloading" | "extracting" | "ready" | "error";
  downloaded_bytes: number;
  total_bytes: number;
  percent: number;
  error?: string | null;
}

export interface LocalLeagueState {
  tier_name_pt: string;
  tier_name_en: string;
  tier_index: number;
  user_weekly_xp: number;
  standings: {
    rank: number;
    name: string;
    avatar: string;
    weekly_xp: number;
    is_user: boolean;
  }[];
}
