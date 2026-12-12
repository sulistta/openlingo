use crate::fsrs::{mastery_percent, preview_intervals, review_card, FsrsCard};
use chrono::{Datelike, Duration, Local, NaiveDate, Utc};
use rusqlite::{params, Connection, OptionalExtension, Transaction, TransactionBehavior};
use serde::{Deserialize, Serialize};
use std::collections::HashSet;
use std::path::Path;

const HEART_REGEN_SECS: i64 = 1800; // 30 minutes per heart

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct UserProfile {
    pub display_name: String,
    pub ui_lang: String,
    pub active_course_id: String,
    pub xp: i64,
    pub gems: i64,
    pub hearts: i64,
    pub max_hearts: i64,
    pub last_heart_regen_at: i64,
    pub next_heart_in_secs: i64,
    pub streak_days: i64,
    pub best_streak: i64,
    pub last_study_date: String,
    pub streak_freezes: i64,
    pub daily_goal_xp: i64,
    pub today_xp: i64,
    pub zen_mode: bool,
    pub sound_effects: bool,
    pub auto_play_audio: bool,
    pub dark_mode: bool,
    pub mascot_accessory: String,
    pub preferred_tts_model: String,
    pub preferred_tts_voice: i32,
    pub preferred_tts_speed: f32,
    pub preferred_tts_steps: i32,
    pub preferred_asr_model: String,
    pub double_xp_until: i64,
}

#[derive(Debug, Clone, Deserialize, Default)]
pub struct ProfileSettingsPatch {
    pub display_name: Option<String>,
    pub ui_lang: Option<String>,
    pub daily_goal_xp: Option<i64>,
    pub zen_mode: Option<bool>,
    pub sound_effects: Option<bool>,
    pub auto_play_audio: Option<bool>,
    pub dark_mode: Option<bool>,
    pub mascot_accessory: Option<String>,
    pub preferred_tts_model: Option<String>,
    pub preferred_tts_voice: Option<i32>,
    pub preferred_tts_speed: Option<f32>,
    pub preferred_tts_steps: Option<i32>,
    pub preferred_asr_model: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct LessonProgressRow {
    pub course_id: String,
    pub lesson_id: String,
    pub completed_count: i64,
    pub best_accuracy: i64,
    pub legendary_done: bool,
    pub last_completed_at: i64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct StoryProgressRow {
    pub course_id: String,
    pub story_id: String,
    pub completed_count: i64,
    pub last_completed_at: i64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DailyActivityRow {
    pub date_iso: String,
    pub xp_earned: i64,
    pub lessons_completed: i64,
    pub study_seconds: i64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DailyQuestRow {
    pub date_iso: String,
    pub quest_id: String,
    pub metric: String,
    pub title_pt: String,
    pub title_en: String,
    pub target: i64,
    pub progress: i64,
    pub reward_gems: i64,
    pub claimed: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct MonthlyChallengeRow {
    pub month_key: String,
    pub title_pt: String,
    pub title_en: String,
    pub target: i64,
    pub progress: i64,
    pub reward_gems: i64,
    pub claimed: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct MistakeRow {
    pub id: i64,
    pub course_id: String,
    pub lesson_id: String,
    pub exercise_id: String,
    pub prompt: String,
    pub expected_answer: String,
    pub user_answer: String,
    pub exercise_json: String,
    pub resolved: bool,
    pub created_at: i64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct AchievementRow {
    pub achievement_id: String,
    pub tier: i64,
    pub progress: i64,
    pub unlocked_at: i64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct FsrsCardView {
    #[serde(flatten)]
    pub card: FsrsCard,
    pub interval_previews: [String; 4],
    pub mastery: u8,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct NewVocabInput {
    pub card_id: String,
    pub word: String,
    pub translation: String,
    pub phonetic: String,
    pub example_sentence: String,
    pub example_translation: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct NewMistakeInput {
    pub exercise_id: String,
    pub prompt: String,
    pub expected_answer: String,
    pub user_answer: String,
    pub exercise_json: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CompleteLessonResult {
    pub xp_awarded: i64,
    pub double_xp_applied: bool,
    pub gems_awarded: i64,
    pub streak_days: i64,
    pub streak_freeze_used: bool,
    pub vocab_enrolled: usize,
    pub profile: UserProfile,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct LeagueStanding {
    pub rank: usize,
    pub name: String,
    pub avatar: String,
    pub weekly_xp: i64,
    pub is_user: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct LocalLeagueState {
    pub tier_name_pt: String,
    pub tier_name_en: String,
    pub tier_index: usize,
    pub user_weekly_xp: i64,
    pub standings: Vec<LeagueStanding>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct FullBackup {
    #[serde(default)]
    pub tutor: crate::tutor::Plan,
    #[serde(default)]
    pub language_plans: std::collections::BTreeMap<String, crate::tutor::Plan>,
    pub version: u32,
    pub exported_at: i64,
    pub profile: UserProfile,
    pub lesson_progress: Vec<LessonProgressRow>,
    pub story_progress: Vec<StoryProgressRow>,
    pub claimed_chests: Vec<(String, String, i64)>,
    pub daily_activity: Vec<DailyActivityRow>,
    pub fsrs_cards: Vec<FsrsCard>,
    pub mistakes: Vec<MistakeRow>,
    pub achievements: Vec<AchievementRow>,
    pub shop_items: Vec<(String, bool)>,
    pub custom_courses: Vec<(String, String, i64)>,
    #[serde(default)]
    pub monthly_challenges: Vec<MonthlyChallengeRow>,
    #[serde(default)]
    pub daily_quests: Vec<DailyQuestRow>,
}

fn validate_study_values(xp: i64, accuracy: i64, speech: i64, seconds: i64) -> Result<(), String> {
    if !(0..=10_000).contains(&xp)
        || !(0..=100).contains(&accuracy)
        || !(0..=2048).contains(&speech)
        || !(0..=86_400).contains(&seconds)
    {
        return Err("Study results are outside the supported range".into());
    }
    Ok(())
}

fn accuracy_xp_bonus(accuracy: i64) -> i64 {
    if accuracy == 100 {
        10
    } else if accuracy >= 85 {
        5
    } else {
        0
    }
}

pub struct Db {
    conn: Connection,
}

pub fn today_iso() -> String {
    Local::now().format("%Y-%m-%d").to_string()
}

pub fn now_ts() -> i64 {
    Utc::now().timestamp()
}

impl Db {
    pub fn open(path: &Path) -> Result<Self, String> {
        let conn = Connection::open(path).map_err(|e| format!("Failed opening SQLite: {e}"))?;
        let db = Self { conn };
        db.migrate()?;
        db.ensure_defaults()?;
        Ok(db)
    }

    pub fn open_in_memory() -> Result<Self, String> {
        let conn =
            Connection::open_in_memory().map_err(|e| format!("Failed memory SQLite: {e}"))?;
        let db = Self { conn };
        db.migrate()?;
        db.ensure_defaults()?;
        Ok(db)
    }

    fn write_transaction<T>(&self, apply: impl FnOnce() -> Result<T, String>) -> Result<T, String> {
        let transaction = Transaction::new_unchecked(&self.conn, TransactionBehavior::Immediate)
            .map_err(|e| e.to_string())?;
        let result = apply()?;
        transaction.commit().map_err(|e| e.to_string())?;
        Ok(result)
    }

    fn migrate(&self) -> Result<(), String> {
        self.conn
            .execute_batch(
                r#"
                PRAGMA journal_mode = WAL;
                PRAGMA foreign_keys = ON;
                PRAGMA busy_timeout = 5000;
                PRAGMA synchronous = NORMAL;

                CREATE TABLE IF NOT EXISTS streak_freeze_days (
                    date_iso TEXT PRIMARY KEY
                );

                CREATE TABLE IF NOT EXISTS ai_provider (
                    id INTEGER PRIMARY KEY CHECK(id = 1), base_url TEXT NOT NULL,
                    model TEXT NOT NULL, has_key INTEGER NOT NULL
                );
                CREATE TABLE IF NOT EXISTS tutor_plan (
                    id INTEGER PRIMARY KEY CHECK(id = 1), data TEXT NOT NULL
                );
                CREATE TABLE IF NOT EXISTS language_plans (
                    course_id TEXT PRIMARY KEY, data TEXT NOT NULL
                );
                INSERT OR IGNORE INTO language_plans SELECT 'ai_en_from_pt', data FROM tutor_plan;
                DELETE FROM tutor_plan;
                CREATE TABLE IF NOT EXISTS story_attempts (
                    course_id TEXT NOT NULL,
                    story_id TEXT NOT NULL,
                    attempt_id TEXT NOT NULL,
                    result TEXT NOT NULL,
                    PRIMARY KEY (course_id, story_id, attempt_id)
                );

                CREATE TABLE IF NOT EXISTS user_profile (
                    id INTEGER PRIMARY KEY CHECK (id = 1),
                    display_name TEXT NOT NULL DEFAULT 'Explorador',
                    ui_lang TEXT NOT NULL DEFAULT 'pt-BR',
                    active_course_id TEXT NOT NULL DEFAULT 'en_from_pt',
                    xp INTEGER NOT NULL DEFAULT 0,
                    gems INTEGER NOT NULL DEFAULT 250,
                    hearts INTEGER NOT NULL DEFAULT 5,
                    max_hearts INTEGER NOT NULL DEFAULT 5,
                    last_heart_regen_at INTEGER NOT NULL DEFAULT 0,
                    streak_days INTEGER NOT NULL DEFAULT 0,
                    best_streak INTEGER NOT NULL DEFAULT 0,
                    last_study_date TEXT NOT NULL DEFAULT '',
                    streak_freezes INTEGER NOT NULL DEFAULT 1,
                    daily_goal_xp INTEGER NOT NULL DEFAULT 50,
                    zen_mode INTEGER NOT NULL DEFAULT 0,
                    sound_effects INTEGER NOT NULL DEFAULT 1,
                    auto_play_audio INTEGER NOT NULL DEFAULT 1,
                    dark_mode INTEGER NOT NULL DEFAULT 0,
                    mascot_accessory TEXT NOT NULL DEFAULT 'scarf',
                    preferred_tts_model TEXT NOT NULL DEFAULT 'supertonic-3-int8',
                    preferred_tts_voice INTEGER NOT NULL DEFAULT 0,
                    preferred_tts_speed REAL NOT NULL DEFAULT 1.0,
                    preferred_tts_steps INTEGER NOT NULL DEFAULT 6,
                    preferred_asr_model TEXT NOT NULL DEFAULT 'whisper-tiny',
                    double_xp_until INTEGER NOT NULL DEFAULT 0
                );

                CREATE TABLE IF NOT EXISTS lesson_progress (
                    course_id TEXT NOT NULL,
                    lesson_id TEXT NOT NULL,
                    completed_count INTEGER NOT NULL DEFAULT 0,
                    best_accuracy INTEGER NOT NULL DEFAULT 0,
                    legendary_done INTEGER NOT NULL DEFAULT 0,
                    last_completed_at INTEGER NOT NULL DEFAULT 0,
                    PRIMARY KEY (course_id, lesson_id)
                );

                CREATE TABLE IF NOT EXISTS story_progress (
                    course_id TEXT NOT NULL,
                    story_id TEXT NOT NULL,
                    completed_count INTEGER NOT NULL DEFAULT 0,
                    last_completed_at INTEGER NOT NULL DEFAULT 0,
                    PRIMARY KEY (course_id, story_id)
                );

                CREATE TABLE IF NOT EXISTS claimed_chests (
                    course_id TEXT NOT NULL,
                    chest_id TEXT NOT NULL,
                    claimed_at INTEGER NOT NULL DEFAULT 0,
                    PRIMARY KEY (course_id, chest_id)
                );

                CREATE TABLE IF NOT EXISTS daily_activity (
                    date_iso TEXT PRIMARY KEY,
                    xp_earned INTEGER NOT NULL DEFAULT 0,
                    lessons_completed INTEGER NOT NULL DEFAULT 0,
                    study_seconds INTEGER NOT NULL DEFAULT 0
                );

                CREATE TABLE IF NOT EXISTS fsrs_cards (
                    card_id TEXT PRIMARY KEY,
                    course_id TEXT NOT NULL,
                    word TEXT NOT NULL,
                    translation TEXT NOT NULL,
                    phonetic TEXT NOT NULL DEFAULT '',
                    example_sentence TEXT NOT NULL DEFAULT '',
                    example_translation TEXT NOT NULL DEFAULT '',
                    stability REAL NOT NULL DEFAULT 0.0,
                    difficulty REAL NOT NULL DEFAULT 0.0,
                    elapsed_days REAL NOT NULL DEFAULT 0.0,
                    scheduled_days REAL NOT NULL DEFAULT 0.0,
                    reps INTEGER NOT NULL DEFAULT 0,
                    lapses INTEGER NOT NULL DEFAULT 0,
                    state INTEGER NOT NULL DEFAULT 0,
                    due_at INTEGER NOT NULL DEFAULT 0,
                    last_review_at INTEGER NOT NULL DEFAULT 0
                );

                CREATE TABLE IF NOT EXISTS mistakes (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    course_id TEXT NOT NULL,
                    lesson_id TEXT NOT NULL,
                    exercise_id TEXT NOT NULL,
                    prompt TEXT NOT NULL,
                    expected_answer TEXT NOT NULL,
                    user_answer TEXT NOT NULL,
                    exercise_json TEXT NOT NULL,
                    resolved INTEGER NOT NULL DEFAULT 0,
                    created_at INTEGER NOT NULL DEFAULT 0
                );

                CREATE TABLE IF NOT EXISTS daily_quests (
                    date_iso TEXT NOT NULL,
                    quest_id TEXT NOT NULL,
                    metric TEXT NOT NULL,
                    title_pt TEXT NOT NULL,
                    title_en TEXT NOT NULL,
                    target INTEGER NOT NULL,
                    progress INTEGER NOT NULL DEFAULT 0,
                    reward_gems INTEGER NOT NULL DEFAULT 20,
                    claimed INTEGER NOT NULL DEFAULT 0,
                    PRIMARY KEY (date_iso, quest_id)
                );

                CREATE TABLE IF NOT EXISTS achievements (
                    achievement_id TEXT PRIMARY KEY,
                    tier INTEGER NOT NULL DEFAULT 0,
                    progress INTEGER NOT NULL DEFAULT 0,
                    unlocked_at INTEGER NOT NULL DEFAULT 0
                );

                CREATE TABLE IF NOT EXISTS shop_items (
                    item_id TEXT PRIMARY KEY,
                    owned INTEGER NOT NULL DEFAULT 0
                );

                CREATE TABLE IF NOT EXISTS custom_courses (
                    course_id TEXT PRIMARY KEY,
                    json_data TEXT NOT NULL,
                    created_at INTEGER NOT NULL DEFAULT 0
                );

                CREATE INDEX IF NOT EXISTS idx_openlingo_cards_due ON fsrs_cards(course_id, due_at);
                CREATE INDEX IF NOT EXISTS idx_openlingo_mistakes_unresolved ON mistakes(course_id, resolved, created_at DESC);

                CREATE TABLE IF NOT EXISTS monthly_challenges (
                    month_key TEXT PRIMARY KEY,
                    title_pt TEXT NOT NULL,
                    title_en TEXT NOT NULL,
                    target INTEGER NOT NULL DEFAULT 25,
                    progress INTEGER NOT NULL DEFAULT 0,
                    reward_gems INTEGER NOT NULL DEFAULT 250,
                    claimed INTEGER NOT NULL DEFAULT 0
                );
                "#,
            )
            .map_err(|e| format!("DB migration failed: {e}"))?;
        let version: u32 = self
            .conn
            .pragma_query_value(None, "user_version", |row| row.get(0))
            .map_err(|e| e.to_string())?;
        if version == 0 {
            self.conn
                .pragma_update(None, "user_version", 1)
                .map_err(|e| e.to_string())?;
        }
        Ok(())
    }

    fn ensure_defaults(&self) -> Result<(), String> {
        let ts = now_ts();
        self.conn
            .execute(
                "INSERT OR IGNORE INTO user_profile (id, last_heart_regen_at) VALUES (1, ?1)",
                params![ts],
            )
            .map_err(|e| e.to_string())?;
        self.conn
            .execute(
                "INSERT OR IGNORE INTO shop_items (item_id, owned) VALUES ('accessory_scarf', 1)",
                [],
            )
            .map_err(|e| e.to_string())?;
        // Auto-migrate legacy speech model IDs removed during catalog consolidation
        self.conn
            .execute(
                "UPDATE user_profile
             SET preferred_tts_model = 'supertonic-3-int8'
             WHERE id = 1 AND preferred_tts_model != 'supertonic-3-int8'",
                [],
            )
            .map_err(|e| e.to_string())?;
        self.conn
            .execute(
                "UPDATE user_profile
             SET preferred_asr_model = 'whisper-tiny'
             WHERE id = 1 AND preferred_asr_model NOT IN ('whisper-tiny', 'whisper-base')",
                [],
            )
            .map_err(|e| e.to_string())?;
        let _ = self
            .conn
            .execute(
                "UPDATE user_profile
             SET preferred_tts_voice = 1
             WHERE id = 1 AND (preferred_tts_voice < 0 OR preferred_tts_voice > 9)",
                [],
            )
            .map_err(|e| e.to_string())?;
        self.ensure_daily_quests(&today_iso())?;
        self.ensure_monthly_challenge(Local::now().date_naive())?;
        self.recompute_achievements()?;
        Ok(())
    }

    fn ensure_monthly_challenge(&self, now: NaiveDate) -> Result<(), String> {
        let month_key = now.format("%Y-%m").to_string();
        let (title_pt, title_en) = match now.month() {
            1 => ("Desafio de Janeiro", "January Challenge"),
            2 => ("Desafio de Fevereiro", "February Challenge"),
            3 => ("Desafio de Março", "March Challenge"),
            4 => ("Desafio de Abril", "April Challenge"),
            5 => ("Desafio de Maio", "May Challenge"),
            6 => ("Desafio de Junho", "June Challenge"),
            7 => ("Desafio de Julho", "July Challenge"),
            8 => ("Desafio de Agosto", "August Challenge"),
            9 => ("Desafio de Setembro", "September Challenge"),
            10 => ("Desafio de Outubro", "October Challenge"),
            11 => ("Desafio de Novembro", "November Challenge"),
            _ => ("Desafio de Dezembro", "December Challenge"),
        };
        self.conn
            .execute(
                "INSERT OR IGNORE INTO monthly_challenges
                 (month_key, title_pt, title_en, target, progress, reward_gems, claimed)
                 VALUES (?1, ?2, ?3, 25, 0, 250, 0)",
                params![month_key, title_pt, title_en],
            )
            .map_err(|e| e.to_string())?;
        Ok(())
    }

    fn advance_monthly_challenge(&self, today: NaiveDate, delta: i64) -> Result<(), String> {
        if delta <= 0 {
            return Ok(());
        }
        self.ensure_monthly_challenge(today)?;
        let month_key = today.format("%Y-%m").to_string();
        self.conn
            .execute(
                "UPDATE monthly_challenges
                 SET progress = MIN(target, progress + ?1)
                 WHERE month_key = ?2",
                params![delta, month_key],
            )
            .map_err(|e| e.to_string())?;
        Ok(())
    }

    pub fn get_monthly_challenge(&self) -> Result<MonthlyChallengeRow, String> {
        let today = Local::now().date_naive();
        self.ensure_monthly_challenge(today)?;
        let month_key = today.format("%Y-%m").to_string();
        self.conn
            .query_row(
                "SELECT month_key, title_pt, title_en, target, progress, reward_gems, claimed
                 FROM monthly_challenges WHERE month_key = ?1",
                params![month_key],
                |r| {
                    Ok(MonthlyChallengeRow {
                        month_key: r.get(0)?,
                        title_pt: r.get(1)?,
                        title_en: r.get(2)?,
                        target: r.get(3)?,
                        progress: r.get(4)?,
                        reward_gems: r.get(5)?,
                        claimed: r.get::<_, i64>(6)? != 0,
                    })
                },
            )
            .map_err(|e| e.to_string())
    }

    pub fn claim_monthly_challenge(&self, month_key: &str) -> Result<(i64, UserProfile), String> {
        self.write_transaction(|| {
            let (target, progress, reward, claimed): (i64, i64, i64, i64) = self
                .conn
                .query_row(
                    "SELECT target, progress, reward_gems, claimed
                     FROM monthly_challenges WHERE month_key = ?1",
                    params![month_key],
                    |r| Ok((r.get(0)?, r.get(1)?, r.get(2)?, r.get(3)?)),
                )
                .map_err(|e| e.to_string())?;

            if claimed != 0 {
                return Err("Monthly challenge already claimed".to_string());
            }
            if progress < target {
                return Err("Monthly challenge not completed yet".to_string());
            }

            self.conn
                .execute(
                    "UPDATE monthly_challenges SET claimed = 1 WHERE month_key = ?1 AND claimed = 0",
                    params![month_key],
                )
                .map_err(|e| e.to_string())?;
            self.conn
                .execute(
                    "UPDATE user_profile SET gems = gems + ?1 WHERE id = 1",
                    params![reward],
                )
                .map_err(|e| e.to_string())?;
            self.recompute_achievements()?;
            Ok((reward, self.get_profile()?))
        })
    }

    pub fn ensure_daily_quests(&self, date_iso: &str) -> Result<(), String> {
        let count: i64 = self
            .conn
            .query_row(
                "SELECT COUNT(*) FROM daily_quests WHERE date_iso = ?1",
                params![date_iso],
                |r| r.get(0),
            )
            .map_err(|e| e.to_string())?;

        if count < 4 {
            let daily_goal_xp: i64 = self
                .conn
                .query_row(
                    "SELECT daily_goal_xp FROM user_profile WHERE id = 1",
                    [],
                    |r| r.get(0),
                )
                .optional()
                .map_err(|e| e.to_string())?
                .unwrap_or(50);

            let ordinal = NaiveDate::parse_from_str(date_iso, "%Y-%m-%d")
                .map(|d| d.ordinal())
                .unwrap_or(1) as usize;

            let xp_target = daily_goal_xp.clamp(30, 120);
            let xp_pt = format!("Ganhar {xp_target} XP hoje");
            let xp_en = format!("Earn {xp_target} XP today");

            let lesson_targets = [2_i64, 3, 4];
            let lesson_target = lesson_targets[ordinal % lesson_targets.len()];
            let lesson_reward = if lesson_target >= 3 { 35 } else { 30 };
            let lesson_pt = format!("Completar {lesson_target} lições ou histórias");
            let lesson_en = format!("Complete {lesson_target} lessons or stories");

            let speech_targets = [5_i64, 8, 10];
            let speech_target = speech_targets[(ordinal + 1) % speech_targets.len()];
            let speech_pt = format!("Praticar {speech_target} frases de fala/escuta ou FSRS");
            let speech_en = format!("Practice {speech_target} speech/listening or FSRS cards");

            let (fourth_id, fourth_metric, fourth_pt, fourth_en, fourth_target, fourth_reward) =
                if ordinal.is_multiple_of(2) {
                    let perfect_target = if (ordinal / 2).is_multiple_of(4) {
                        2_i64
                    } else {
                        1_i64
                    };
                    let (pt, en) = if perfect_target == 1 {
                        (
                            "Fazer 1 lição com 100%".to_string(),
                            "Complete 1 perfect lesson".to_string(),
                        )
                    } else {
                        (
                            format!("Fazer {perfect_target} lições com 100%"),
                            format!("Complete {perfect_target} perfect lessons"),
                        )
                    };
                    (
                        "q_perfect",
                        "perfect_lessons",
                        pt,
                        en,
                        perfect_target,
                        40_i64,
                    )
                } else {
                    (
                        "q_stories",
                        "stories",
                        "Concluir 1 história interativa".to_string(),
                        "Finish 1 interactive story".to_string(),
                        1_i64,
                        35_i64,
                    )
                };

            let quests = [
                ("q_xp", "xp", xp_pt, xp_en, xp_target, 25_i64),
                (
                    "q_lessons",
                    "lessons",
                    lesson_pt,
                    lesson_en,
                    lesson_target,
                    lesson_reward,
                ),
                (
                    "q_speech",
                    "speech_or_review",
                    speech_pt,
                    speech_en,
                    speech_target,
                    35_i64,
                ),
                (
                    fourth_id,
                    fourth_metric,
                    fourth_pt,
                    fourth_en,
                    fourth_target,
                    fourth_reward,
                ),
            ];
            for (qid, metric, t_pt, t_en, target, reward) in quests {
                self.conn
                    .execute(
                        "INSERT OR IGNORE INTO daily_quests
                        (date_iso, quest_id, metric, title_pt, title_en, target, progress, reward_gems, claimed)
                        VALUES (?1, ?2, ?3, ?4, ?5, ?6, 0, ?7, 0)",
                        params![date_iso, qid, metric, t_pt, t_en, target, reward],
                    )
                    .map_err(|e| e.to_string())?;
            }
        }
        Ok(())
    }

    fn refresh_hearts_and_streak(&self) -> Result<(), String> {
        let ts = now_ts();
        let (mut hearts, max_hearts, mut last_regen): (i64, i64, i64) = self
            .conn
            .query_row(
                "SELECT hearts, max_hearts, last_heart_regen_at FROM user_profile WHERE id = 1",
                [],
                |row| Ok((row.get(0)?, row.get(1)?, row.get(2)?)),
            )
            .map_err(|e| e.to_string())?;

        if hearts < max_hearts && last_regen > 0 {
            let elapsed = (ts - last_regen).max(0);
            let gained = elapsed / HEART_REGEN_SECS;
            if gained > 0 {
                hearts = (hearts + gained).min(max_hearts);
                last_regen = if hearts >= max_hearts {
                    ts
                } else {
                    last_regen + gained * HEART_REGEN_SECS
                };
                self.conn
                    .execute(
                        "UPDATE user_profile SET hearts = ?1, last_heart_regen_at = ?2 WHERE id = 1",
                        params![hearts, last_regen],
                    )
                    .map_err(|e| e.to_string())?;
            }
        }

        self.refresh_streak(Local::now().date_naive())
    }

    fn refresh_streak(&self, today: NaiveDate) -> Result<(), String> {
        let (streak, last_date, freezes): (i64, String, i64) = self.conn.query_row(
            "SELECT streak_days, last_study_date, streak_freezes FROM user_profile WHERE id = 1",
            [],
            |row| Ok((row.get(0)?, row.get(1)?, row.get(2)?)),
        ).map_err(|e| e.to_string())?;
        let Ok(last) = NaiveDate::parse_from_str(&last_date, "%Y-%m-%d") else {
            return Ok(());
        };
        let missed = (today - last).num_days() - 1;
        if streak <= 0 || missed <= 0 {
            return Ok(());
        }
        if missed <= freezes {
            let yesterday = (today - Duration::days(1)).format("%Y-%m-%d").to_string();
            self.conn
                .execute(
                    "INSERT OR IGNORE INTO streak_freeze_days (date_iso) VALUES (?1)",
                    [today.format("%Y-%m-%d").to_string()],
                )
                .map_err(|e| e.to_string())?;
            self.conn.execute(
                "UPDATE user_profile SET streak_freezes = ?1, last_study_date = ?2 WHERE id = 1",
                params![freezes - missed, yesterday],
            ).map_err(|e| e.to_string())?;
        } else {
            self.conn
                .execute("UPDATE user_profile SET streak_days = 0 WHERE id = 1", [])
                .map_err(|e| e.to_string())?;
        }
        Ok(())
    }

    pub fn provider(&self) -> Result<crate::provider::Settings, String> {
        self.conn
            .query_row(
                "SELECT base_url,model,has_key FROM ai_provider WHERE id=1",
                [],
                |row| {
                    Ok(crate::provider::Settings {
                        base_url: row.get(0)?,
                        model: row.get(1)?,
                        has_key: row.get(2)?,
                    })
                },
            )
            .optional()
            .map(Option::unwrap_or_default)
            .map_err(|e| e.to_string())
    }

    pub fn save_provider(&self, settings: &crate::provider::Settings) -> Result<(), String> {
        self.conn.execute("INSERT OR REPLACE INTO ai_provider (id,base_url,model,has_key) VALUES (1,?1,?2,?3)",
            params![settings.base_url,settings.model,settings.has_key]).map_err(|e| e.to_string())?;
        Ok(())
    }

    pub fn plan(&self, course_id: &str) -> Result<crate::tutor::Plan, String> {
        let raw: Option<String> = self
            .conn
            .query_row(
                "SELECT data FROM language_plans WHERE course_id=?1",
                [course_id],
                |r| r.get(0),
            )
            .optional()
            .map_err(|e| e.to_string())?;
        raw.map(|s| serde_json::from_str(&s).map_err(|e| e.to_string()))
            .transpose()
            .map(Option::unwrap_or_default)
    }

    pub fn save_plan(&self, course_id: &str, plan: &crate::tutor::Plan) -> Result<(), String> {
        plan.validate()?;
        self.conn
            .execute(
                "INSERT OR REPLACE INTO language_plans (course_id,data) VALUES (?1,?2)",
                params![
                    course_id,
                    serde_json::to_string(plan).map_err(|e| e.to_string())?
                ],
            )
            .map_err(|e| e.to_string())?;
        Ok(())
    }

    pub fn get_profile(&self) -> Result<UserProfile, String> {
        self.refresh_hearts_and_streak()?;
        let today = today_iso();
        let today_xp: i64 = self
            .conn
            .query_row(
                "SELECT COALESCE(xp_earned, 0) FROM daily_activity WHERE date_iso = ?1",
                params![today],
                |r| r.get(0),
            )
            .optional()
            .map_err(|e| e.to_string())?
            .unwrap_or(0);

        let ts = now_ts();
        self.conn
            .query_row(
                "SELECT display_name, ui_lang, active_course_id, xp, gems, hearts, max_hearts,
                        last_heart_regen_at, streak_days, best_streak, last_study_date,
                        streak_freezes, daily_goal_xp, zen_mode, sound_effects, auto_play_audio,
                        dark_mode, mascot_accessory, preferred_tts_model, preferred_tts_voice,
                        preferred_tts_speed, preferred_tts_steps, preferred_asr_model, double_xp_until
                 FROM user_profile WHERE id = 1",
                [],
                |r| {
                    let hearts: i64 = r.get(5)?;
                    let max_hearts: i64 = r.get(6)?;
                    let last_regen: i64 = r.get(7)?;
                    let next_heart_in_secs = if hearts < max_hearts {
                        (HEART_REGEN_SECS - (ts - last_regen).max(0)).max(0)
                    } else {
                        0
                    };
                    Ok(UserProfile {
                        display_name: r.get(0)?,
                        ui_lang: r.get(1)?,
                        active_course_id: r.get(2)?,
                        xp: r.get(3)?,
                        gems: r.get(4)?,
                        hearts,
                        max_hearts,
                        last_heart_regen_at: last_regen,
                        next_heart_in_secs,
                        streak_days: r.get(8)?,
                        best_streak: r.get(9)?,
                        last_study_date: r.get(10)?,
                        streak_freezes: r.get(11)?,
                        daily_goal_xp: r.get(12)?,
                        today_xp,
                        zen_mode: r.get::<_, i64>(13)? != 0,
                        sound_effects: r.get::<_, i64>(14)? != 0,
                        auto_play_audio: r.get::<_, i64>(15)? != 0,
                        dark_mode: r.get::<_, i64>(16)? != 0,
                        mascot_accessory: r.get(17)?,
                        preferred_tts_model: crate::speech::catalog::normalize_tts_model_id(
                            &r.get::<_, String>(18)?,
                        ),
                        preferred_tts_voice: r.get(19)?,
                        preferred_tts_speed: r.get(20)?,
                        preferred_tts_steps: r.get(21)?,
                        preferred_asr_model: crate::speech::catalog::normalize_asr_model_id(
                            &r.get::<_, String>(22)?,
                        ),
                        double_xp_until: r.get(23)?,
                    })
                },
            )
            .map_err(|e| e.to_string())
    }

    pub fn set_active_course(&self, course_id: &str) -> Result<UserProfile, String> {
        self.conn
            .execute(
                "UPDATE user_profile SET active_course_id = ?1 WHERE id = 1",
                params![course_id],
            )
            .map_err(|e| e.to_string())?;
        self.get_profile()
    }

    pub fn update_settings(&self, patch: ProfileSettingsPatch) -> Result<UserProfile, String> {
        if patch
            .display_name
            .as_ref()
            .is_some_and(|value| value.len() > 256 || value.contains('\0'))
            || patch
                .ui_lang
                .as_deref()
                .is_some_and(|lang| !matches!(lang, "pt-BR" | "en"))
            || patch
                .daily_goal_xp
                .is_some_and(|value| !(1..=10_000).contains(&value))
            || patch
                .preferred_tts_speed
                .is_some_and(|value| !value.is_finite())
        {
            return Err("Invalid profile settings".into());
        }
        self.write_transaction(|| {
            let cur = self.get_profile()?;
            if let Some(accessory) = &patch.mascot_accessory {
                let owned = self.get_owned_shop_items()?;
                if !owned.contains(accessory) && !owned.contains(&format!("accessory_{accessory}"))
                {
                    return Err("Accessory is not owned".into());
                }
            }
            self.conn
                .execute(
                    "UPDATE user_profile SET
                        display_name = ?1,
                        ui_lang = ?2,
                        daily_goal_xp = ?3,
                        zen_mode = ?4,
                        sound_effects = ?5,
                        auto_play_audio = ?6,
                        dark_mode = ?7,
                        mascot_accessory = ?8,
                        preferred_tts_model = ?9,
                        preferred_tts_voice = ?10,
                        preferred_tts_speed = ?11,
                        preferred_tts_steps = ?12,
                        preferred_asr_model = ?13
                     WHERE id = 1",
                    params![
                        patch.display_name.unwrap_or(cur.display_name),
                        patch.ui_lang.unwrap_or(cur.ui_lang),
                        patch.daily_goal_xp.unwrap_or(cur.daily_goal_xp),
                        if patch.zen_mode.unwrap_or(cur.zen_mode) {
                            1
                        } else {
                            0
                        },
                        if patch.sound_effects.unwrap_or(cur.sound_effects) {
                            1
                        } else {
                            0
                        },
                        if patch.auto_play_audio.unwrap_or(cur.auto_play_audio) {
                            1
                        } else {
                            0
                        },
                        if patch.dark_mode.unwrap_or(cur.dark_mode) {
                            1
                        } else {
                            0
                        },
                        patch.mascot_accessory.unwrap_or(cur.mascot_accessory),
                        crate::speech::catalog::normalize_tts_model_id(
                            &patch.preferred_tts_model.unwrap_or(cur.preferred_tts_model),
                        ),
                        patch.preferred_tts_voice.unwrap_or(cur.preferred_tts_voice),
                        patch
                            .preferred_tts_speed
                            .unwrap_or(cur.preferred_tts_speed)
                            .clamp(0.5, 1.6),
                        patch
                            .preferred_tts_steps
                            .unwrap_or(cur.preferred_tts_steps)
                            .clamp(3, 12),
                        crate::speech::catalog::normalize_asr_model_id(
                            &patch.preferred_asr_model.unwrap_or(cur.preferred_asr_model),
                        ),
                    ],
                )
                .map_err(|e| e.to_string())?;
            self.get_profile()
        })
    }

    pub fn consume_heart(&self) -> Result<UserProfile, String> {
        self.write_transaction(|| {
            let profile = self.get_profile()?;
            if profile.zen_mode {
                return Ok(profile);
            }
            let ts = now_ts();
            let new_hearts = (profile.hearts - 1).max(0);
            let regen_at = if profile.hearts >= profile.max_hearts {
                ts
            } else {
                profile.last_heart_regen_at
            };
            self.conn
                .execute(
                    "UPDATE user_profile SET hearts = ?1, last_heart_regen_at = ?2 WHERE id = 1",
                    params![new_hearts, regen_at],
                )
                .map_err(|e| e.to_string())?;
            self.get_profile()
        })
    }

    pub fn refill_hearts_practice(&self) -> Result<UserProfile, String> {
        self.write_transaction(|| {
            let profile = self.get_profile()?;
            if profile.zen_mode || profile.hearts >= profile.max_hearts {
                return Ok(profile);
            }
            let new_hearts = profile.hearts + 1;
            let regen_at = if new_hearts >= profile.max_hearts {
                now_ts()
            } else {
                profile.last_heart_regen_at
            };
            self.conn
                .execute(
                    "UPDATE user_profile SET hearts = ?1, last_heart_regen_at = ?2 WHERE id = 1",
                    params![new_hearts, regen_at],
                )
                .map_err(|e| e.to_string())?;
            self.get_profile()
        })
    }

    fn advance_daily_quest(&self, date: NaiveDate, metric: &str, delta: i64) -> Result<(), String> {
        let today = date.format("%Y-%m-%d").to_string();
        self.ensure_daily_quests(&today)?;
        self.conn
            .execute(
                "UPDATE daily_quests
                 SET progress = MIN(target, progress + ?1)
                 WHERE date_iso = ?2 AND metric = ?3",
                params![delta, today, metric],
            )
            .map_err(|e| e.to_string())?;
        Ok(())
    }

    fn record_xp_and_streak(
        &self,
        today_d: NaiveDate,
        xp: i64,
        lessons_inc: i64,
        duration_secs: i64,
    ) -> Result<(i64, bool), String> {
        let today = today_d.format("%Y-%m-%d").to_string();
        self.refresh_streak(today_d)?;
        let freeze_used = self
            .conn
            .execute(
                "DELETE FROM streak_freeze_days WHERE date_iso <= ?1",
                [&today],
            )
            .map_err(|e| e.to_string())?
            > 0;
        self.conn
            .execute(
                "INSERT INTO daily_activity (date_iso, xp_earned, lessons_completed, study_seconds)
                 VALUES (?1, ?2, ?3, ?4)
                 ON CONFLICT(date_iso) DO UPDATE SET
                    xp_earned = xp_earned + excluded.xp_earned,
                    lessons_completed = lessons_completed + excluded.lessons_completed,
                    study_seconds = study_seconds + excluded.study_seconds",
                params![today, xp, lessons_inc, duration_secs],
            )
            .map_err(|e| e.to_string())?;

        let (mut streak, mut best_streak, last_date): (i64, i64, String) = self
            .conn
            .query_row(
                "SELECT streak_days, best_streak, last_study_date FROM user_profile WHERE id = 1",
                [],
                |r| Ok((r.get(0)?, r.get(1)?, r.get(2)?)),
            )
            .map_err(|e| e.to_string())?;

        if last_date.as_str() < today.as_str() {
            if let Ok(last_d) = NaiveDate::parse_from_str(&last_date, "%Y-%m-%d") {
                let diff = (today_d - last_d).num_days();
                if diff == 1 {
                    streak = streak.saturating_add(1);
                } else {
                    streak = 1;
                }
            } else {
                streak = 1;
            }
            if streak > best_streak {
                best_streak = streak;
            }
            self.conn
                .execute(
                    "UPDATE user_profile SET streak_days = ?1, best_streak = ?2, last_study_date = ?3 WHERE id = 1",
                    params![streak, best_streak, today],
                )
                .map_err(|e| e.to_string())?;
        }

        self.advance_daily_quest(today_d, "xp", xp)?;
        if lessons_inc > 0 {
            self.advance_daily_quest(today_d, "lessons", lessons_inc)?;
        }
        Ok((streak, freeze_used))
    }

    fn enroll_vocab_items(
        &self,
        course_id: &str,
        vocab: Vec<NewVocabInput>,
        base_ts: i64,
        stagger_days: bool,
    ) -> Result<usize, String> {
        let mut enrolled = 0;
        for (idx, item) in vocab.into_iter().enumerate() {
            let exists: Option<String> = self
                .conn
                .query_row(
                    "SELECT card_id FROM fsrs_cards WHERE card_id = ?1",
                    params![item.card_id],
                    |r| r.get(0),
                )
                .optional()
                .map_err(|e| e.to_string())?;
            if exists.is_none() {
                let due_at = if stagger_days {
                    base_ts + (((idx as i64 % 5) + 2) * 86_400)
                } else {
                    base_ts
                };
                self.conn
                    .execute(
                        "INSERT INTO fsrs_cards
                         (card_id, course_id, word, translation, phonetic, example_sentence, example_translation, due_at)
                         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)",
                        params![
                            item.card_id,
                            course_id,
                            item.word,
                            item.translation,
                            item.phonetic,
                            item.example_sentence,
                            item.example_translation,
                            due_at
                        ],
                    )
                    .map_err(|e| e.to_string())?;
                enrolled += 1;
            }
        }
        Ok(enrolled)
    }

    fn insert_mistakes(
        &self,
        course_id: &str,
        lesson_id: &str,
        mistakes: Vec<NewMistakeInput>,
        ts: i64,
    ) -> Result<(), String> {
        for m in mistakes {
            self.conn
                .execute(
                    "INSERT INTO mistakes (course_id, lesson_id, exercise_id, prompt, expected_answer, user_answer, exercise_json, resolved, created_at)
                     VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, 0, ?8)",
                    params![
                        course_id,
                        lesson_id,
                        m.exercise_id,
                        m.prompt,
                        m.expected_answer,
                        m.user_answer,
                        m.exercise_json,
                        ts
                    ],
                )
                .map_err(|e| e.to_string())?;
        }
        Ok(())
    }

    #[allow(clippy::too_many_arguments)]
    pub fn complete_lesson(
        &self,
        written_alternatives: &[usize],
        course_id: &str,
        lesson_id: &str,
        base_xp: i64,
        accuracy: i64,
        duration_secs: i64,
        is_legendary: bool,
        speech_exercises_done: i64,
        vocab: Vec<NewVocabInput>,
        mistakes: Vec<NewMistakeInput>,
    ) -> Result<CompleteLessonResult, String> {
        validate_study_values(base_xp, accuracy, speech_exercises_done, duration_secs)?;
        self.write_transaction(|| {
            let today = Local::now().date_naive();
            let profile = self.get_profile()?;
            let ts = now_ts();
            let double_xp_applied = profile.double_xp_until > ts;
            let earned_legendary = is_legendary && accuracy >= 80;
            let accuracy_bonus = accuracy_xp_bonus(accuracy);
            let legendary_bonus = if earned_legendary { 20 } else { 0 };
            let raw_xp = base_xp + accuracy_bonus + legendary_bonus;
            let xp_awarded = if double_xp_applied { raw_xp * 2 } else { raw_xp };
            let gems_awarded = if earned_legendary { 25 } else { 10 };

            if lesson_id.strip_prefix("ai_").is_some_and(|id| id.parse::<u32>().is_ok()) {
                let mut plan = self.plan(course_id)?;
                plan.finish_with_alternatives(lesson_id, &mistakes, written_alternatives)?;
                self.save_plan(course_id,&plan)?;
            }
            let lesson_id = lesson_id.strip_prefix("replay_ai_").map(|n| format!("ai_{n}")).unwrap_or_else(|| lesson_id.to_string());
            let is_synthetic = lesson_id.ends_with("_speech_drill")
                || lesson_id.starts_with("daily_mix_")
                || lesson_id.starts_with("unit_jump_");

            if !is_synthetic {
                self.conn
                    .execute(
                        "INSERT INTO lesson_progress (course_id, lesson_id, completed_count, best_accuracy, legendary_done, last_completed_at)
                         VALUES (?1, ?2, 1, ?3, ?4, ?5)
                         ON CONFLICT(course_id, lesson_id) DO UPDATE SET
                            completed_count = completed_count + 1,
                            best_accuracy = MAX(best_accuracy, excluded.best_accuracy),
                            legendary_done = MAX(legendary_done, excluded.legendary_done),
                            last_completed_at = excluded.last_completed_at",
                        params![course_id, lesson_id, accuracy, if earned_legendary { 1 } else { 0 }, ts],
                    )
                    .map_err(|e| e.to_string())?;
            }

            self.conn
                .execute(
                    "UPDATE user_profile SET xp = xp + ?1, gems = gems + ?2 WHERE id = 1",
                    params![xp_awarded, gems_awarded],
                )
                .map_err(|e| e.to_string())?;

            let (streak_days, streak_freeze_used) =
                self.record_xp_and_streak(today, xp_awarded, 1, duration_secs.max(10))?;

            if !is_synthetic && accuracy == 100 {
                self.advance_daily_quest(today, "perfect_lessons", 1)?;
            }
            if earned_legendary {
                self.advance_monthly_challenge(today, 1)?;
            }
            if speech_exercises_done > 0 {
                self.advance_daily_quest(today, "speech_or_review", speech_exercises_done)?;
            }

            let enrolled = self.enroll_vocab_items(course_id, vocab, ts, false)?;
            self.insert_mistakes(course_id, &lesson_id, mistakes, ts)?;
            self.recompute_achievements()?;

            Ok(CompleteLessonResult {
                xp_awarded,
                double_xp_applied,
                gems_awarded,
                streak_days,
                streak_freeze_used,
                vocab_enrolled: enrolled,
                profile: self.get_profile()?,
            })
        })
    }

    #[allow(clippy::too_many_arguments)]
    pub fn unlock_unit_jump(
        &self,
        course_id: &str,
        lesson_ids_to_unlock: Vec<String>,
        base_xp: i64,
        accuracy: i64,
        duration_secs: i64,
        vocab: Vec<NewVocabInput>,
        mistakes: Vec<NewMistakeInput>,
    ) -> Result<CompleteLessonResult, String> {
        validate_study_values(base_xp, accuracy, 0, duration_secs)?;
        self.write_transaction(|| {
            let today = Local::now().date_naive();
            let profile = self.get_profile()?;
            let ts = now_ts();
            let double_xp_applied = profile.double_xp_until > ts;

            if accuracy < 80 {
                let raw_xp = (base_xp / 2).max(10);
                let xp_awarded = if double_xp_applied { raw_xp * 2 } else { raw_xp };
                let gems_awarded = 5;

                self.conn
                    .execute(
                        "UPDATE user_profile SET xp = xp + ?1, gems = gems + ?2 WHERE id = 1",
                        params![xp_awarded, gems_awarded],
                    )
                    .map_err(|e| e.to_string())?;

                let (streak_days, streak_freeze_used) =
                    self.record_xp_and_streak(today, xp_awarded, 0, duration_secs.max(10))?;
                self.insert_mistakes(course_id, "unit_jump", mistakes, ts)?;
                self.recompute_achievements()?;

                return Ok(CompleteLessonResult {
                    xp_awarded,
                    double_xp_applied,
                    gems_awarded,
                    streak_days,
                    streak_freeze_used,
                    vocab_enrolled: 0,
                    profile: self.get_profile()?,
                });
            }

            let accuracy_bonus = accuracy_xp_bonus(accuracy);
            let raw_xp = base_xp + accuracy_bonus;
            let xp_awarded = if double_xp_applied { raw_xp * 2 } else { raw_xp };
            let gems_awarded = 30;

            for lid in &lesson_ids_to_unlock {
                self.conn
                    .execute(
                        "INSERT INTO lesson_progress (course_id, lesson_id, completed_count, best_accuracy, legendary_done, last_completed_at)
                         VALUES (?1, ?2, 1, ?3, 0, ?4)
                         ON CONFLICT(course_id, lesson_id) DO UPDATE SET
                            completed_count = MAX(completed_count, 1),
                            best_accuracy = MAX(best_accuracy, excluded.best_accuracy),
                            last_completed_at = excluded.last_completed_at",
                        params![course_id, lid, accuracy, ts],
                    )
                    .map_err(|e| e.to_string())?;
            }

            self.conn
                .execute(
                    "UPDATE user_profile SET xp = xp + ?1, gems = gems + ?2 WHERE id = 1",
                    params![xp_awarded, gems_awarded],
                )
                .map_err(|e| e.to_string())?;

            let (streak_days, streak_freeze_used) =
                self.record_xp_and_streak(today, xp_awarded, 1, duration_secs.max(10))?;
            let enrolled = self.enroll_vocab_items(course_id, vocab, ts, true)?;
            self.insert_mistakes(course_id, "unit_jump", mistakes, ts)?;
            self.advance_monthly_challenge(today, 2)?;
            self.recompute_achievements()?;

            Ok(CompleteLessonResult {
                xp_awarded,
                double_xp_applied,
                gems_awarded,
                streak_days,
                streak_freeze_used,
                vocab_enrolled: enrolled,
                profile: self.get_profile()?,
            })
        })
    }

    pub fn complete_story(
        &self,
        course_id: &str,
        story_id: &str,
        xp: i64,
        attempt_id: &str,
    ) -> Result<CompleteLessonResult, String> {
        validate_study_values(xp, 100, 0, 90)?;
        self.write_transaction(|| {
            let today = Local::now().date_naive();
            let previous: Option<String> = self.conn.query_row(
                "SELECT result FROM story_attempts WHERE course_id = ?1 AND story_id = ?2 AND attempt_id = ?3",
                params![course_id, story_id, attempt_id],
                |row| row.get(0),
            ).optional().map_err(|e| e.to_string())?;
            if let Some(previous) = previous {
                return serde_json::from_str(&previous).map_err(|e| e.to_string());
            }
            let profile = self.get_profile()?;
            let ts = now_ts();
            let double_xp_applied = profile.double_xp_until > ts;
            let xp_awarded = if double_xp_applied { xp * 2 } else { xp };
            let gems_awarded = 15;

            self.conn
                .execute(
                    "INSERT INTO story_progress (course_id, story_id, completed_count, last_completed_at)
                     VALUES (?1, ?2, 1, ?3)
                     ON CONFLICT(course_id, story_id) DO UPDATE SET
                        completed_count = completed_count + 1,
                        last_completed_at = excluded.last_completed_at",
                    params![course_id, story_id, ts],
                )
                .map_err(|e| e.to_string())?;

            self.conn
                .execute(
                    "UPDATE user_profile SET xp = xp + ?1, gems = gems + ?2 WHERE id = 1",
                    params![xp_awarded, gems_awarded],
                )
                .map_err(|e| e.to_string())?;

            let (streak_days, streak_freeze_used) = self.record_xp_and_streak(today, xp_awarded, 1, 90)?;
            self.advance_daily_quest(today, "stories", 1)?;
            self.advance_monthly_challenge(today, 1)?;
            self.recompute_achievements()?;

            let result = CompleteLessonResult {
                xp_awarded,
                double_xp_applied,
                gems_awarded,
                streak_days,
                streak_freeze_used,
                vocab_enrolled: 0,
                profile: self.get_profile()?,
            };
            let serialized = serde_json::to_string(&result).map_err(|e| e.to_string())?;
            self.conn.execute(
                "INSERT INTO story_attempts (course_id, story_id, attempt_id, result) VALUES (?1, ?2, ?3, ?4)",
                params![course_id, story_id, attempt_id, serialized],
            ).map_err(|e| e.to_string())?;
            Ok(result)
        })
    }

    pub fn claim_chest(
        &self,
        course_id: &str,
        chest_id: &str,
    ) -> Result<(i64, UserProfile), String> {
        self.write_transaction(|| {
            let already: Option<i64> = self
                .conn
                .query_row(
                    "SELECT claimed_at FROM claimed_chests WHERE course_id = ?1 AND chest_id = ?2",
                    params![course_id, chest_id],
                    |r| r.get(0),
                )
                .optional()
                .map_err(|e| e.to_string())?;
            if already.is_some() {
                return Err("Chest already claimed".to_string());
            }
            let ts = now_ts();
            let gems_reward = 25 + (ts.abs() % 21); // 25..=45 gems
            self.conn
                .execute(
                    "INSERT INTO claimed_chests (course_id, chest_id, claimed_at) VALUES (?1, ?2, ?3)",
                    params![course_id, chest_id, ts],
                )
                .map_err(|e| e.to_string())?;
            self.conn
                .execute(
                    "UPDATE user_profile SET gems = gems + ?1 WHERE id = 1",
                    params![gems_reward],
                )
                .map_err(|e| e.to_string())?;
            Ok((gems_reward, self.get_profile()?))
        })
    }

    pub fn get_claimed_chests(&self, course_id: &str) -> Result<Vec<String>, String> {
        let mut stmt = self
            .conn
            .prepare("SELECT chest_id FROM claimed_chests WHERE course_id = ?1")
            .map_err(|e| e.to_string())?;
        let rows = stmt
            .query_map(params![course_id], |r| r.get(0))
            .map_err(|e| e.to_string())?;
        let mut out = Vec::new();
        for r in rows {
            out.push(r.map_err(|e| e.to_string())?);
        }
        Ok(out)
    }

    pub fn get_lesson_progress(&self, course_id: &str) -> Result<Vec<LessonProgressRow>, String> {
        let mut stmt = self
            .conn
            .prepare(
                "SELECT course_id, lesson_id, completed_count, best_accuracy, legendary_done, last_completed_at
                 FROM lesson_progress WHERE course_id = ?1",
            )
            .map_err(|e| e.to_string())?;
        let rows = stmt
            .query_map(params![course_id], |r| {
                Ok(LessonProgressRow {
                    course_id: r.get(0)?,
                    lesson_id: r.get(1)?,
                    completed_count: r.get(2)?,
                    best_accuracy: r.get(3)?,
                    legendary_done: r.get::<_, i64>(4)? != 0,
                    last_completed_at: r.get(5)?,
                })
            })
            .map_err(|e| e.to_string())?;
        let mut out = Vec::new();
        for r in rows {
            out.push(r.map_err(|e| e.to_string())?);
        }
        Ok(out)
    }

    pub fn get_story_progress(&self, course_id: &str) -> Result<Vec<StoryProgressRow>, String> {
        let mut stmt = self
            .conn
            .prepare(
                "SELECT course_id, story_id, completed_count, last_completed_at
                 FROM story_progress WHERE course_id = ?1",
            )
            .map_err(|e| e.to_string())?;
        let rows = stmt
            .query_map(params![course_id], |r| {
                Ok(StoryProgressRow {
                    course_id: r.get(0)?,
                    story_id: r.get(1)?,
                    completed_count: r.get(2)?,
                    last_completed_at: r.get(3)?,
                })
            })
            .map_err(|e| e.to_string())?;
        let mut out = Vec::new();
        for r in rows {
            out.push(r.map_err(|e| e.to_string())?);
        }
        Ok(out)
    }

    pub fn get_daily_quests(&self) -> Result<Vec<DailyQuestRow>, String> {
        let today = today_iso();
        self.ensure_daily_quests(&today)?;
        self.read_daily_quests(Some(&today))
    }

    fn read_daily_quests(&self, date: Option<&str>) -> Result<Vec<DailyQuestRow>, String> {
        let mut stmt = self
            .conn
            .prepare(
                "SELECT date_iso, quest_id, metric, title_pt, title_en, target, progress, reward_gems, claimed
                 FROM daily_quests WHERE (?1 IS NULL OR date_iso = ?1)",
            )
            .map_err(|e| e.to_string())?;
        let rows = stmt
            .query_map(params![date], |r| {
                Ok(DailyQuestRow {
                    date_iso: r.get(0)?,
                    quest_id: r.get(1)?,
                    metric: r.get(2)?,
                    title_pt: r.get(3)?,
                    title_en: r.get(4)?,
                    target: r.get(5)?,
                    progress: r.get(6)?,
                    reward_gems: r.get(7)?,
                    claimed: r.get::<_, i64>(8)? != 0,
                })
            })
            .map_err(|e| e.to_string())?;
        let mut out = Vec::new();
        for r in rows {
            out.push(r.map_err(|e| e.to_string())?);
        }
        Ok(out)
    }

    pub fn claim_daily_quest(
        &self,
        date_iso: &str,
        quest_id: &str,
    ) -> Result<(i64, UserProfile), String> {
        self.write_transaction(|| {
            let today = Local::now().date_naive();
            let (target, progress, reward, claimed): (i64, i64, i64, i64) = self
                .conn
                .query_row(
                    "SELECT target, progress, reward_gems, claimed
                     FROM daily_quests WHERE date_iso = ?1 AND quest_id = ?2",
                    params![date_iso, quest_id],
                    |r| Ok((r.get(0)?, r.get(1)?, r.get(2)?, r.get(3)?)),
                )
                .map_err(|e| e.to_string())?;

            if claimed != 0 {
                return Err("Quest already claimed".to_string());
            }
            if progress < target {
                return Err("Quest not completed yet".to_string());
            }

            self.conn
                .execute(
                    "UPDATE daily_quests SET claimed = 1 WHERE date_iso = ?1 AND quest_id = ?2 AND claimed = 0",
                    params![date_iso, quest_id],
                )
                .map_err(|e| e.to_string())?;
            self.conn
                .execute(
                    "UPDATE user_profile SET gems = gems + ?1 WHERE id = 1",
                    params![reward],
                )
                .map_err(|e| e.to_string())?;
            self.advance_monthly_challenge(today, 1)?;
            self.recompute_achievements()?;
            Ok((reward, self.get_profile()?))
        })
    }

    fn row_to_fsrs_card(r: &rusqlite::Row<'_>) -> rusqlite::Result<FsrsCard> {
        Ok(FsrsCard {
            card_id: r.get(0)?,
            course_id: r.get(1)?,
            word: r.get(2)?,
            translation: r.get(3)?,
            phonetic: r.get(4)?,
            example_sentence: r.get(5)?,
            example_translation: r.get(6)?,
            stability: r.get(7)?,
            difficulty: r.get(8)?,
            elapsed_days: r.get(9)?,
            scheduled_days: r.get(10)?,
            reps: r.get(11)?,
            lapses: r.get(12)?,
            state: r.get::<_, u8>(13)?,
            due_at: r.get(14)?,
            last_review_at: r.get(15)?,
        })
    }

    pub fn get_due_fsrs_cards(
        &self,
        course_id: &str,
        limit: usize,
    ) -> Result<Vec<FsrsCardView>, String> {
        let ts = now_ts();
        let mut stmt = self
            .conn
            .prepare(
                "SELECT card_id, course_id, word, translation, phonetic, example_sentence, example_translation,
                        stability, difficulty, elapsed_days, scheduled_days, reps, lapses, state, due_at, last_review_at
                 FROM fsrs_cards
                 WHERE course_id = ?1 AND due_at <= ?2
                 ORDER BY due_at ASC
                 LIMIT ?3",
            )
            .map_err(|e| e.to_string())?;
        let rows = stmt
            .query_map(params![course_id, ts, limit as i64], Self::row_to_fsrs_card)
            .map_err(|e| e.to_string())?;
        let mut out = Vec::new();
        for r in rows {
            let card = r.map_err(|e| e.to_string())?;
            let interval_previews = preview_intervals(&card, ts);
            let mastery = mastery_percent(&card, ts);
            out.push(FsrsCardView {
                card,
                interval_previews,
                mastery,
            });
        }
        Ok(out)
    }

    pub fn get_all_vocab(&self, course_id: &str) -> Result<Vec<FsrsCardView>, String> {
        let ts = now_ts();
        let mut stmt = self
            .conn
            .prepare(
                "SELECT card_id, course_id, word, translation, phonetic, example_sentence, example_translation,
                        stability, difficulty, elapsed_days, scheduled_days, reps, lapses, state, due_at, last_review_at
                 FROM fsrs_cards
                 WHERE course_id = ?1
                 ORDER BY word ASC",
            )
            .map_err(|e| e.to_string())?;
        let rows = stmt
            .query_map(params![course_id], Self::row_to_fsrs_card)
            .map_err(|e| e.to_string())?;
        let mut out = Vec::new();
        for r in rows {
            let card = r.map_err(|e| e.to_string())?;
            let interval_previews = preview_intervals(&card, ts);
            let mastery = mastery_percent(&card, ts);
            out.push(FsrsCardView {
                card,
                interval_previews,
                mastery,
            });
        }
        Ok(out)
    }

    pub fn count_due_fsrs(&self, course_id: &str) -> Result<i64, String> {
        let ts = now_ts();
        self.conn
            .query_row(
                "SELECT COUNT(*) FROM fsrs_cards WHERE course_id = ?1 AND due_at <= ?2",
                params![course_id, ts],
                |r| r.get(0),
            )
            .map_err(|e| e.to_string())
    }

    pub fn submit_fsrs_review(&self, card_id: &str, rating: u8) -> Result<FsrsCardView, String> {
        if !(1..=4).contains(&rating) {
            return Err("Invalid FSRS rating".into());
        }
        self.write_transaction(|| {
            let today = Local::now().date_naive();
            let ts = now_ts();
            let card: FsrsCard = self
                .conn
                .query_row(
                    "SELECT card_id, course_id, word, translation, phonetic, example_sentence, example_translation,
                            stability, difficulty, elapsed_days, scheduled_days, reps, lapses, state, due_at, last_review_at
                     FROM fsrs_cards WHERE card_id = ?1",
                    params![card_id],
                    Self::row_to_fsrs_card,
                )
                .map_err(|e| e.to_string())?;

            let updated = review_card(&card, rating, ts);
            self.conn
                .execute(
                    "UPDATE fsrs_cards SET
                        stability = ?1, difficulty = ?2, elapsed_days = ?3, scheduled_days = ?4,
                        reps = ?5, lapses = ?6, state = ?7, due_at = ?8, last_review_at = ?9
                     WHERE card_id = ?10",
                    params![
                        updated.stability,
                        updated.difficulty,
                        updated.elapsed_days,
                        updated.scheduled_days,
                        updated.reps,
                        updated.lapses,
                        updated.state,
                        updated.due_at,
                        updated.last_review_at,
                        updated.card_id,
                    ],
                )
                .map_err(|e| e.to_string())?;

            self.conn
                .execute("UPDATE user_profile SET xp = xp + 5 WHERE id = 1", [])
                .map_err(|e| e.to_string())?;
            let _ = self.record_xp_and_streak(today, 5, 0, 15)?;
            self.advance_daily_quest(today, "speech_or_review", 1)?;
            self.recompute_achievements()?;

            let interval_previews = preview_intervals(&updated, ts);
            let mastery = mastery_percent(&updated, ts);
            Ok(FsrsCardView {
                card: updated,
                interval_previews,
                mastery,
            })
        })
    }

    pub fn count_mistakes(&self, course_id: &str) -> Result<usize, String> {
        let count: i64 = self
            .conn
            .query_row(
                "SELECT COUNT(*) FROM mistakes WHERE course_id = ?1 AND resolved = 0",
                [course_id],
                |row| row.get(0),
            )
            .map_err(|e| e.to_string())?;
        usize::try_from(count).map_err(|e| e.to_string())
    }

    pub fn get_mistakes(&self, course_id: &str) -> Result<Vec<MistakeRow>, String> {
        let mut stmt = self
            .conn
            .prepare(
                "SELECT id, course_id, lesson_id, exercise_id, prompt, expected_answer, user_answer, exercise_json, resolved, created_at
                 FROM mistakes WHERE course_id = ?1 AND resolved = 0
                 ORDER BY created_at DESC LIMIT 40",
            )
            .map_err(|e| e.to_string())?;
        let rows = stmt
            .query_map(params![course_id], |r| {
                Ok(MistakeRow {
                    id: r.get(0)?,
                    course_id: r.get(1)?,
                    lesson_id: r.get(2)?,
                    exercise_id: r.get(3)?,
                    prompt: r.get(4)?,
                    expected_answer: r.get(5)?,
                    user_answer: r.get(6)?,
                    exercise_json: r.get(7)?,
                    resolved: r.get::<_, i64>(8)? != 0,
                    created_at: r.get(9)?,
                })
            })
            .map_err(|e| e.to_string())?;
        let mut out = Vec::new();
        for r in rows {
            out.push(r.map_err(|e| e.to_string())?);
        }
        Ok(out)
    }

    pub fn resolve_mistake(&self, mistake_id: i64) -> Result<(), String> {
        self.write_transaction(|| {
            let today = Local::now().date_naive();
            let changed = self
                .conn
                .execute(
                    "UPDATE mistakes SET resolved = 1 WHERE id = ?1 AND resolved = 0",
                    params![mistake_id],
                )
                .map_err(|e| e.to_string())?;
            if changed > 0 {
                self.conn
                    .execute("UPDATE user_profile SET xp = xp + 5 WHERE id = 1", [])
                    .map_err(|e| e.to_string())?;
                let _ = self.record_xp_and_streak(today, 5, 0, 10)?;
                self.recompute_achievements()?;
            }
            Ok(())
        })
    }

    pub fn record_practice_xp(
        &self,
        xp: i64,
        speech_inc: i64,
        secs: i64,
    ) -> Result<UserProfile, String> {
        validate_study_values(xp, 100, speech_inc, secs)?;
        if xp == 0 {
            return self.get_profile();
        }
        self.write_transaction(|| self.apply_practice_xp(xp, speech_inc, secs))
    }

    pub fn finish_game(
        &self,
        course: &str,
        source: &str,
        kind: &str,
        score: u8,
        missed: Vec<String>,
        secs: i64,
    ) -> Result<i64, String> {
        validate_study_values(0, score as i64, 0, secs)?;
        self.write_transaction(|| {
            let mut plan = self.plan(course)?;
            let xp = plan.finish_game(source, kind, score, missed)?;
            self.save_plan(course, &plan)?;
            if xp > 0 {
                self.apply_practice_xp(xp, 0, secs)?;
            }
            Ok(xp)
        })
    }

    fn apply_practice_xp(
        &self,
        xp: i64,
        speech_inc: i64,
        secs: i64,
    ) -> Result<UserProfile, String> {
        let today = Local::now().date_naive();
        self.conn
            .execute(
                "UPDATE user_profile SET xp = xp + ?1 WHERE id = 1",
                params![xp],
            )
            .map_err(|e| e.to_string())?;
        let _ = self.record_xp_and_streak(today, xp, 0, secs)?;
        if speech_inc > 0 {
            self.advance_daily_quest(today, "speech_or_review", speech_inc)?;
        }
        self.recompute_achievements()?;
        self.get_profile()
    }

    pub fn buy_shop_item(&self, item_id: &str) -> Result<UserProfile, String> {
        self.write_transaction(|| {
            let profile = self.get_profile()?;
            let (cost, kind): (i64, &str) = match item_id {
                "streak_freeze" => (120, "consumable"),
                "double_xp_15m" => (100, "boost"),
                "heart_refill" => (80, "hearts"),
                "accessory_scarf" => (0, "accessory"),
                "accessory_crown" => (200, "accessory"),
                "accessory_headphones" => (160, "accessory"),
                "accessory_glasses" => (140, "accessory"),
                _ => return Err("Unknown shop item".to_string()),
            };

            if kind == "accessory" {
                let owned: i64 = self
                    .conn
                    .query_row(
                        "SELECT COALESCE(owned, 0) FROM shop_items WHERE item_id = ?1",
                        params![item_id],
                        |r| r.get(0),
                    )
                    .optional()
                    .map_err(|e| e.to_string())?
                    .unwrap_or(0);
                let acc_key = item_id.trim_start_matches("accessory_");
                if owned == 1 {
                    self.conn
                        .execute(
                            "UPDATE user_profile SET mascot_accessory = ?1 WHERE id = 1",
                            params![acc_key],
                        )
                        .map_err(|e| e.to_string())?;
                    return self.get_profile();
                }
                if profile.gems < cost {
                    return Err("Insufficient gems".to_string());
                }
                self.conn
                    .execute(
                        "INSERT INTO shop_items (item_id, owned) VALUES (?1, 1)
                         ON CONFLICT(item_id) DO UPDATE SET owned = 1",
                        params![item_id],
                    )
                    .map_err(|e| e.to_string())?;
                self.conn
                    .execute(
                        "UPDATE user_profile SET gems = gems - ?1, mascot_accessory = ?2 WHERE id = 1",
                        params![cost, acc_key],
                    )
                    .map_err(|e| e.to_string())?;
            } else if item_id == "streak_freeze" {
                if profile.streak_freezes >= 3 {
                    return Err("Streak freezes already at maximum (3/3)".to_string());
                }
                if profile.gems < cost {
                    return Err("Insufficient gems".to_string());
                }
                self.conn
                    .execute(
                        "UPDATE user_profile SET gems = gems - ?1, streak_freezes = MIN(3, streak_freezes + 1) WHERE id = 1",
                        params![cost],
                    )
                    .map_err(|e| e.to_string())?;
            } else if item_id == "double_xp_15m" {
                if profile.gems < cost {
                    return Err("Insufficient gems".to_string());
                }
                let new_until = profile.double_xp_until.max(now_ts()) + 900;
                self.conn
                    .execute(
                        "UPDATE user_profile SET gems = gems - ?1, double_xp_until = ?2 WHERE id = 1",
                        params![cost, new_until],
                    )
                    .map_err(|e| e.to_string())?;
            } else if item_id == "heart_refill" {
                if profile.zen_mode || profile.hearts >= profile.max_hearts {
                    return Err("Hearts are already full".to_string());
                }
                if profile.gems < cost {
                    return Err("Insufficient gems".to_string());
                }
                self.conn
                    .execute(
                        "UPDATE user_profile SET gems = gems - ?1, hearts = max_hearts, last_heart_regen_at = ?2 WHERE id = 1",
                        params![cost, now_ts()],
                    )
                    .map_err(|e| e.to_string())?;
            }

            self.get_profile()
        })
    }

    pub fn get_owned_shop_items(&self) -> Result<Vec<String>, String> {
        let mut stmt = self
            .conn
            .prepare("SELECT item_id FROM shop_items WHERE owned = 1")
            .map_err(|e| e.to_string())?;
        let rows = stmt
            .query_map([], |r| r.get(0))
            .map_err(|e| e.to_string())?;
        let mut out = Vec::new();
        for r in rows {
            out.push(r.map_err(|e| e.to_string())?);
        }
        Ok(out)
    }

    pub fn get_activity_heatmap(&self, days: i64) -> Result<Vec<DailyActivityRow>, String> {
        let today = Local::now().date_naive();
        let start = (today - Duration::days(days - 1))
            .format("%Y-%m-%d")
            .to_string();
        let mut stmt = self
            .conn
            .prepare(
                "SELECT date_iso, xp_earned, lessons_completed, study_seconds
                 FROM daily_activity WHERE date_iso BETWEEN ?1 AND ?2 ORDER BY date_iso ASC",
            )
            .map_err(|e| e.to_string())?;
        let rows = stmt
            .query_map(params![start, today.format("%Y-%m-%d").to_string()], |r| {
                Ok(DailyActivityRow {
                    date_iso: r.get(0)?,
                    xp_earned: r.get(1)?,
                    lessons_completed: r.get(2)?,
                    study_seconds: r.get(3)?,
                })
            })
            .map_err(|e| e.to_string())?;
        let mut out = Vec::new();
        for r in rows {
            out.push(r.map_err(|e| e.to_string())?);
        }
        Ok(out)
    }

    pub fn get_achievements(&self) -> Result<Vec<AchievementRow>, String> {
        let mut stmt = self
            .conn
            .prepare("SELECT achievement_id, tier, progress, unlocked_at FROM achievements")
            .map_err(|e| e.to_string())?;
        let rows = stmt
            .query_map([], |r| {
                Ok(AchievementRow {
                    achievement_id: r.get(0)?,
                    tier: r.get(1)?,
                    progress: r.get(2)?,
                    unlocked_at: r.get(3)?,
                })
            })
            .map_err(|e| e.to_string())?;
        let mut out = Vec::new();
        for r in rows {
            out.push(r.map_err(|e| e.to_string())?);
        }
        Ok(out)
    }

    fn recompute_achievements(&self) -> Result<(), String> {
        let ts = now_ts();
        let (xp, best_streak): (i64, i64) = self
            .conn
            .query_row(
                "SELECT xp, best_streak FROM user_profile WHERE id = 1",
                [],
                |r| Ok((r.get(0)?, r.get(1)?)),
            )
            .map_err(|e| e.to_string())?;
        let lessons_total: i64 = self
            .conn
            .query_row(
                "SELECT COALESCE(SUM(completed_count), 0) FROM lesson_progress",
                [],
                |r| r.get(0),
            )
            .map_err(|e| e.to_string())?;
        let legendary_total: i64 = self
            .conn
            .query_row(
                "SELECT COUNT(*) FROM lesson_progress WHERE legendary_done = 1",
                [],
                |r| r.get(0),
            )
            .map_err(|e| e.to_string())?;
        let vocab_total: i64 = self
            .conn
            .query_row("SELECT COUNT(*) FROM fsrs_cards", [], |r| r.get(0))
            .map_err(|e| e.to_string())?;
        let stories_total: i64 = self
            .conn
            .query_row(
                "SELECT COUNT(*) FROM story_progress WHERE completed_count > 0",
                [],
                |r| r.get(0),
            )
            .map_err(|e| e.to_string())?;
        let perfect_lessons: i64 = self
            .conn
            .query_row(
                "SELECT COUNT(*) FROM lesson_progress WHERE best_accuracy = 100",
                [],
                |r| r.get(0),
            )
            .map_err(|e| e.to_string())?;
        let started_courses: i64 = self
            .conn
            .query_row(
                "SELECT COUNT(*) FROM (
                    SELECT course_id FROM lesson_progress GROUP BY course_id HAVING SUM(completed_count) >= 1
                 )",
                [],
                |r| r.get(0),
            )
            .map_err(|e| e.to_string())?;
        let deep_courses: i64 = self
            .conn
            .query_row(
                "SELECT COUNT(*) FROM (
                    SELECT course_id FROM lesson_progress GROUP BY course_id HAVING SUM(completed_count) >= 5
                 )",
                [],
                |r| r.get(0),
            )
            .map_err(|e| e.to_string())?;
        let polyglot_score = started_courses + deep_courses;
        let fsrs_reps_total: i64 = self
            .conn
            .query_row("SELECT COALESCE(SUM(reps), 0) FROM fsrs_cards", [], |r| {
                r.get(0)
            })
            .map_err(|e| e.to_string())?;
        let quests_claimed_total: i64 = self
            .conn
            .query_row(
                "SELECT COUNT(*) FROM daily_quests WHERE claimed = 1",
                [],
                |r| r.get(0),
            )
            .map_err(|e| e.to_string())?;

        let specs: [(&str, i64, [i64; 5]); 10] = [
            ("xp_collector", xp, [100, 500, 2000, 7500, 25000]),
            ("streak_keeper", best_streak, [3, 7, 14, 30, 100]),
            ("lesson_explorer", lessons_total, [3, 15, 45, 90, 150]),
            ("legendary_champion", legendary_total, [1, 5, 15, 35, 75]),
            ("word_hoarder", vocab_total, [15, 60, 150, 350, 700]),
            ("story_buff", stories_total, [1, 4, 10, 20, 32]),
            ("sharpshooter", perfect_lessons, [1, 5, 15, 30, 60]),
            ("polyglot", polyglot_score, [1, 2, 3, 4, 6]),
            ("fsrs_scholar", fsrs_reps_total, [10, 50, 150, 400, 1000]),
            ("quest_hunter", quests_claimed_total, [1, 5, 15, 35, 75]),
        ];

        for (aid, val, thresholds) in specs {
            let tier = thresholds.iter().filter(|&&t| val >= t).count() as i64;
            self.conn
                .execute(
                    "INSERT INTO achievements (achievement_id, tier, progress, unlocked_at)
                     VALUES (?1, ?2, ?3, ?4)
                     ON CONFLICT(achievement_id) DO UPDATE SET
                        tier = MAX(tier, excluded.tier),
                        progress = excluded.progress,
                        unlocked_at = CASE WHEN excluded.tier > tier AND unlocked_at = 0 THEN excluded.unlocked_at ELSE unlocked_at END",
                    params![aid, tier, val, if tier > 0 { ts } else { 0 }],
                )
                .map_err(|e| e.to_string())?;
        }
        Ok(())
    }

    pub fn get_local_league(&self) -> Result<LocalLeagueState, String> {
        let profile = self.get_profile()?;
        let today = Local::now().date_naive();
        let days_from_mon = today.weekday().num_days_from_monday() as i64;
        let monday = (today - Duration::days(days_from_mon))
            .format("%Y-%m-%d")
            .to_string();

        let user_weekly_xp: i64 = self
            .conn
            .query_row(
                "SELECT COALESCE(SUM(xp_earned), 0) FROM daily_activity WHERE date_iso BETWEEN ?1 AND ?2",
                params![monday, today.format("%Y-%m-%d").to_string()],
                |r| r.get(0),
            )
            .map_err(|e| e.to_string())?;

        let tiers = [
            ("Liga Bronze", "Bronze League"),
            ("Liga Safira", "Sapphire League"),
            ("Liga Obsidiana", "Obsidian League"),
            ("Liga Tucano Lendário", "Toucan Legend League"),
        ];
        let tier_index = if profile.xp >= 2500 {
            3
        } else if profile.xp >= 1000 {
            2
        } else if profile.xp >= 300 {
            1
        } else {
            0
        };

        let day_progress = days_from_mon + 1;
        let bots = [
            ("Maya Tanaka", "rival_fox", 12 * day_progress + 35),
            ("Lucas Silva", "rival_lion", 18 * day_progress + 20),
            ("Elena Rostova", "rival_owl", 24 * day_progress + 45),
            ("Mateo Cruz", "rival_wolf", 9 * day_progress + 15),
            ("Sofia Lind", "avatar_maya", 15 * day_progress + 30),
            ("Kenji Sato", "avatar_leo", 21 * day_progress + 10),
            ("Camila Ferreira", "avatar_claire", 7 * day_progress + 10),
        ];

        let mut standings = vec![LeagueStanding {
            rank: 0,
            name: profile.display_name.clone(),
            avatar: "pico".to_string(),
            weekly_xp: user_weekly_xp,
            is_user: true,
        }];
        for (name, avatar, xp) in bots {
            standings.push(LeagueStanding {
                rank: 0,
                name: name.to_string(),
                avatar: avatar.to_string(),
                weekly_xp: xp,
                is_user: false,
            });
        }
        standings.sort_by(|a, b| {
            b.weekly_xp
                .cmp(&a.weekly_xp)
                .then(b.is_user.cmp(&a.is_user))
        });
        for (idx, item) in standings.iter_mut().enumerate() {
            item.rank = idx + 1;
        }

        Ok(LocalLeagueState {
            tier_name_pt: tiers[tier_index].0.to_string(),
            tier_name_en: tiers[tier_index].1.to_string(),
            tier_index,
            user_weekly_xp,
            standings,
        })
    }

    pub fn import_custom_course(&self, course_id: &str, json_data: &str) -> Result<(), String> {
        self.write_transaction(|| {
            self.save_custom_course(course_id, json_data)?;
            self.set_active_course(course_id)?;
            Ok(())
        })
    }

    pub fn save_custom_course(&self, course_id: &str, json_data: &str) -> Result<(), String> {
        self.conn
            .execute(
                "INSERT INTO custom_courses (course_id, json_data, created_at) VALUES (?1, ?2, ?3)
                 ON CONFLICT(course_id) DO UPDATE SET json_data = excluded.json_data, created_at = excluded.created_at",
                params![course_id, json_data, now_ts()],
            )
            .map_err(|e| e.to_string())?;
        Ok(())
    }

    pub fn list_custom_courses(&self) -> Result<Vec<(String, String, i64)>, String> {
        let mut stmt = self
            .conn
            .prepare("SELECT course_id, json_data, created_at FROM custom_courses ORDER BY created_at DESC")
            .map_err(|e| e.to_string())?;
        let rows = stmt
            .query_map([], |r| Ok((r.get(0)?, r.get(1)?, r.get(2)?)))
            .map_err(|e| e.to_string())?;
        let mut out = Vec::new();
        for r in rows {
            out.push(r.map_err(|e| e.to_string())?);
        }
        Ok(out)
    }

    pub fn export_backup(&self) -> Result<FullBackup, String> {
        let profile = self.get_profile()?;

        let mut lp_stmt = self
            .conn
            .prepare("SELECT course_id, lesson_id, completed_count, best_accuracy, legendary_done, last_completed_at FROM lesson_progress")
            .map_err(|e| e.to_string())?;
        let lesson_progress = lp_stmt
            .query_map([], |r| {
                Ok(LessonProgressRow {
                    course_id: r.get(0)?,
                    lesson_id: r.get(1)?,
                    completed_count: r.get(2)?,
                    best_accuracy: r.get(3)?,
                    legendary_done: r.get::<_, i64>(4)? != 0,
                    last_completed_at: r.get(5)?,
                })
            })
            .map_err(|e| e.to_string())?
            .collect::<Result<Vec<_>, _>>()
            .map_err(|e| e.to_string())?;

        let mut sp_stmt = self
            .conn
            .prepare("SELECT course_id, story_id, completed_count, last_completed_at FROM story_progress")
            .map_err(|e| e.to_string())?;
        let story_progress = sp_stmt
            .query_map([], |r| {
                Ok(StoryProgressRow {
                    course_id: r.get(0)?,
                    story_id: r.get(1)?,
                    completed_count: r.get(2)?,
                    last_completed_at: r.get(3)?,
                })
            })
            .map_err(|e| e.to_string())?
            .collect::<Result<Vec<_>, _>>()
            .map_err(|e| e.to_string())?;

        let mut cc_stmt = self
            .conn
            .prepare("SELECT course_id, chest_id, claimed_at FROM claimed_chests")
            .map_err(|e| e.to_string())?;
        let claimed_chests = cc_stmt
            .query_map([], |r| Ok((r.get(0)?, r.get(1)?, r.get(2)?)))
            .map_err(|e| e.to_string())?
            .collect::<Result<Vec<_>, _>>()
            .map_err(|e| e.to_string())?;

        let mut da_stmt = self
            .conn
            .prepare(
                "SELECT date_iso, xp_earned, lessons_completed, study_seconds FROM daily_activity",
            )
            .map_err(|e| e.to_string())?;
        let daily_activity = da_stmt
            .query_map([], |r| {
                Ok(DailyActivityRow {
                    date_iso: r.get(0)?,
                    xp_earned: r.get(1)?,
                    lessons_completed: r.get(2)?,
                    study_seconds: r.get(3)?,
                })
            })
            .map_err(|e| e.to_string())?
            .collect::<Result<Vec<_>, _>>()
            .map_err(|e| e.to_string())?;

        let mut fc_stmt = self
            .conn
            .prepare(
                "SELECT card_id, course_id, word, translation, phonetic, example_sentence, example_translation,
                        stability, difficulty, elapsed_days, scheduled_days, reps, lapses, state, due_at, last_review_at
                 FROM fsrs_cards",
            )
            .map_err(|e| e.to_string())?;
        let fsrs_cards = fc_stmt
            .query_map([], Self::row_to_fsrs_card)
            .map_err(|e| e.to_string())?
            .collect::<Result<Vec<_>, _>>()
            .map_err(|e| e.to_string())?;

        let mut m_stmt = self
            .conn
            .prepare("SELECT id, course_id, lesson_id, exercise_id, prompt, expected_answer, user_answer, exercise_json, resolved, created_at FROM mistakes")
            .map_err(|e| e.to_string())?;
        let mistakes = m_stmt
            .query_map([], |r| {
                Ok(MistakeRow {
                    id: r.get(0)?,
                    course_id: r.get(1)?,
                    lesson_id: r.get(2)?,
                    exercise_id: r.get(3)?,
                    prompt: r.get(4)?,
                    expected_answer: r.get(5)?,
                    user_answer: r.get(6)?,
                    exercise_json: r.get(7)?,
                    resolved: r.get::<_, i64>(8)? != 0,
                    created_at: r.get(9)?,
                })
            })
            .map_err(|e| e.to_string())?
            .collect::<Result<Vec<_>, _>>()
            .map_err(|e| e.to_string())?;

        let achievements = self.get_achievements()?;
        let owned: HashSet<String> = self.get_owned_shop_items()?.into_iter().collect();
        let shop_items = owned.into_iter().map(|id| (id, true)).collect();
        let custom_courses = self.list_custom_courses()?;

        let mut mc_stmt = self
            .conn
            .prepare(
                "SELECT month_key, title_pt, title_en, target, progress, reward_gems, claimed
                 FROM monthly_challenges",
            )
            .map_err(|e| e.to_string())?;
        let monthly_challenges = mc_stmt
            .query_map([], |r| {
                Ok(MonthlyChallengeRow {
                    month_key: r.get(0)?,
                    title_pt: r.get(1)?,
                    title_en: r.get(2)?,
                    target: r.get(3)?,
                    progress: r.get(4)?,
                    reward_gems: r.get(5)?,
                    claimed: r.get::<_, i64>(6)? != 0,
                })
            })
            .map_err(|e| e.to_string())?
            .collect::<Result<Vec<_>, _>>()
            .map_err(|e| e.to_string())?;

        Ok(FullBackup {
            tutor: self.plan("ai_en_from_pt")?,
            language_plans: {
                let mut plans = std::collections::BTreeMap::new();
                let mut stmt = self
                    .conn
                    .prepare(
                        "SELECT course_id FROM language_plans WHERE course_id != 'ai_en_from_pt'",
                    )
                    .map_err(|e| e.to_string())?;
                for id in stmt
                    .query_map([], |row| row.get::<_, String>(0))
                    .map_err(|e| e.to_string())?
                {
                    let id = id.map_err(|e| e.to_string())?;
                    plans.insert(id.clone(), self.plan(&id)?);
                }
                plans
            },
            version: 2,
            exported_at: now_ts(),
            profile,
            lesson_progress,
            story_progress,
            claimed_chests,
            daily_activity,
            fsrs_cards,
            mistakes,
            achievements,
            shop_items,
            custom_courses,
            monthly_challenges,
            daily_quests: self.read_daily_quests(None)?,
        })
    }

    pub fn import_backup(&mut self, backup: FullBackup) -> Result<UserProfile, String> {
        if !matches!(backup.version, 1 | 2) {
            return Err("Unsupported backup version".into());
        }
        let profile = &backup.profile;
        let valid_counter = |value| (0..=1_000_000_000_000_i64).contains(&value);
        if !matches!(profile.ui_lang.as_str(), "pt-BR" | "en")
            || !valid_counter(profile.xp)
            || !valid_counter(profile.gems)
            || !(1..=100).contains(&profile.max_hearts)
            || !(0..=profile.max_hearts).contains(&profile.hearts)
            || !valid_counter(profile.streak_days)
            || !valid_counter(profile.best_streak)
            || !(0..=3).contains(&profile.streak_freezes)
            || !profile.preferred_tts_speed.is_finite()
            || !valid_counter(profile.last_heart_regen_at)
            || !valid_counter(profile.double_xp_until)
            || backup.daily_activity.iter().any(|row| {
                !valid_counter(row.xp_earned)
                    || !valid_counter(row.lessons_completed)
                    || !valid_counter(row.study_seconds)
            })
            || backup.daily_quests.iter().any(|row| {
                !valid_counter(row.reward_gems)
                    || !valid_counter(row.progress)
                    || !valid_counter(row.target)
            })
            || backup.monthly_challenges.iter().any(|row| {
                !valid_counter(row.reward_gems)
                    || !valid_counter(row.progress)
                    || !valid_counter(row.target)
            })
            || backup.fsrs_cards.iter().any(|card| {
                card.state > 3
                    || ![
                        card.stability,
                        card.difficulty,
                        card.elapsed_days,
                        card.scheduled_days,
                    ]
                    .iter()
                    .all(|value| value.is_finite() && *value >= 0.0)
            })
        {
            return Err("Backup contains invalid profile or study data".into());
        }
        for (id, json, _) in &backup.custom_courses {
            let course = crate::courses::CourseRegistry::validate_course_json(json)?;
            if &course.id != id {
                return Err("Backup course IDs do not match".into());
            }
        }
        let tx = Transaction::new_unchecked(&self.conn, TransactionBehavior::Immediate)
            .map_err(|e| e.to_string())?;
        tx.execute_batch(
            "DELETE FROM language_plans;
             DELETE FROM lesson_progress;
             DELETE FROM streak_freeze_days;
             DELETE FROM story_progress;
             DELETE FROM story_attempts;
             DELETE FROM daily_quests;
             DELETE FROM claimed_chests;
             DELETE FROM daily_activity;
             DELETE FROM fsrs_cards;
             DELETE FROM mistakes;
             DELETE FROM achievements;
             DELETE FROM shop_items;
             DELETE FROM custom_courses;
             DELETE FROM monthly_challenges;",
        )
        .map_err(|e| e.to_string())?;

        self.save_plan("ai_en_from_pt", &backup.tutor)?;
        for (id, plan) in &backup.language_plans {
            self.save_plan(id, plan)?;
        }
        let p = &backup.profile;
        tx.execute(
            "UPDATE user_profile SET
                display_name = ?1, ui_lang = ?2, active_course_id = ?3, xp = ?4, gems = ?5,
                hearts = ?6, max_hearts = ?7, last_heart_regen_at = ?8, streak_days = ?9,
                best_streak = ?10, last_study_date = ?11, streak_freezes = ?12, daily_goal_xp = ?13,
                zen_mode = ?14, sound_effects = ?15, auto_play_audio = ?16, dark_mode = ?17,
                mascot_accessory = ?18, preferred_tts_model = ?19, preferred_tts_voice = ?20,
                preferred_tts_speed = ?21, preferred_tts_steps = ?22, preferred_asr_model = ?23,
                double_xp_until = ?24
             WHERE id = 1",
            params![
                p.display_name,
                p.ui_lang,
                p.active_course_id,
                p.xp,
                p.gems,
                p.hearts,
                p.max_hearts,
                p.last_heart_regen_at,
                p.streak_days,
                p.best_streak,
                p.last_study_date,
                p.streak_freezes,
                p.daily_goal_xp,
                if p.zen_mode { 1 } else { 0 },
                if p.sound_effects { 1 } else { 0 },
                if p.auto_play_audio { 1 } else { 0 },
                if p.dark_mode { 1 } else { 0 },
                p.mascot_accessory,
                p.preferred_tts_model,
                p.preferred_tts_voice,
                p.preferred_tts_speed,
                p.preferred_tts_steps,
                p.preferred_asr_model,
                p.double_xp_until,
            ],
        )
        .map_err(|e| e.to_string())?;

        for row in backup.lesson_progress {
            tx.execute(
                "INSERT INTO lesson_progress (course_id, lesson_id, completed_count, best_accuracy, legendary_done, last_completed_at)
                 VALUES (?1, ?2, ?3, ?4, ?5, ?6)",
                params![row.course_id, row.lesson_id, row.completed_count, row.best_accuracy, if row.legendary_done { 1 } else { 0 }, row.last_completed_at],
            )
            .map_err(|e| e.to_string())?;
        }
        for row in backup.story_progress {
            tx.execute(
                "INSERT INTO story_progress (course_id, story_id, completed_count, last_completed_at)
                 VALUES (?1, ?2, ?3, ?4)",
                params![row.course_id, row.story_id, row.completed_count, row.last_completed_at],
            )
            .map_err(|e| e.to_string())?;
        }
        for (cid, chid, cat) in backup.claimed_chests {
            tx.execute(
                "INSERT INTO claimed_chests (course_id, chest_id, claimed_at) VALUES (?1, ?2, ?3)",
                params![cid, chid, cat],
            )
            .map_err(|e| e.to_string())?;
        }
        for row in backup.daily_activity {
            tx.execute(
                "INSERT INTO daily_activity (date_iso, xp_earned, lessons_completed, study_seconds) VALUES (?1, ?2, ?3, ?4)",
                params![row.date_iso, row.xp_earned, row.lessons_completed, row.study_seconds],
            )
            .map_err(|e| e.to_string())?;
        }
        for c in backup.fsrs_cards {
            tx.execute(
                "INSERT INTO fsrs_cards
                 (card_id, course_id, word, translation, phonetic, example_sentence, example_translation,
                  stability, difficulty, elapsed_days, scheduled_days, reps, lapses, state, due_at, last_review_at)
                 VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15, ?16)",
                params![
                    c.card_id, c.course_id, c.word, c.translation, c.phonetic,
                    c.example_sentence, c.example_translation, c.stability, c.difficulty,
                    c.elapsed_days, c.scheduled_days, c.reps, c.lapses, c.state, c.due_at, c.last_review_at
                ],
            )
            .map_err(|e| e.to_string())?;
        }
        for m in backup.mistakes {
            tx.execute(
                "INSERT INTO mistakes (course_id, lesson_id, exercise_id, prompt, expected_answer, user_answer, exercise_json, resolved, created_at)
                 VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)",
                params![m.course_id, m.lesson_id, m.exercise_id, m.prompt, m.expected_answer, m.user_answer, m.exercise_json, if m.resolved { 1 } else { 0 }, m.created_at],
            )
            .map_err(|e| e.to_string())?;
        }
        for a in backup.achievements {
            tx.execute(
                "INSERT INTO achievements (achievement_id, tier, progress, unlocked_at) VALUES (?1, ?2, ?3, ?4)",
                params![a.achievement_id, a.tier, a.progress, a.unlocked_at],
            )
            .map_err(|e| e.to_string())?;
        }
        for (item_id, owned) in backup.shop_items {
            tx.execute(
                "INSERT INTO shop_items (item_id, owned) VALUES (?1, ?2)",
                params![item_id, if owned { 1 } else { 0 }],
            )
            .map_err(|e| e.to_string())?;
        }
        for (cid, json_data, created_at) in backup.custom_courses {
            tx.execute(
                "INSERT INTO custom_courses (course_id, json_data, created_at) VALUES (?1, ?2, ?3)",
                params![cid, json_data, created_at],
            )
            .map_err(|e| e.to_string())?;
        }
        for mc in backup.monthly_challenges {
            tx.execute(
                "INSERT INTO monthly_challenges (month_key, title_pt, title_en, target, progress, reward_gems, claimed)
                 VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)",
                params![
                    mc.month_key,
                    mc.title_pt,
                    mc.title_en,
                    mc.target,
                    mc.progress,
                    mc.reward_gems,
                    if mc.claimed { 1 } else { 0 }
                ],
            )
            .map_err(|e| e.to_string())?;
        }

        for quest in backup.daily_quests {
            tx.execute(
                "INSERT INTO daily_quests (date_iso, quest_id, metric, title_pt, title_en, target, progress, reward_gems, claimed)
                 VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)",
                params![quest.date_iso, quest.quest_id, quest.metric, quest.title_pt, quest.title_en,
                    quest.target, quest.progress, quest.reward_gems, quest.claimed],
            ).map_err(|e| e.to_string())?;
        }
        tx.execute(
            "INSERT INTO shop_items (item_id, owned) VALUES ('accessory_scarf', 1)
                    ON CONFLICT(item_id) DO UPDATE SET owned = 1",
            [],
        )
        .map_err(|e| e.to_string())?;
        self.ensure_monthly_challenge(Local::now().date_naive())?;
        let profile = self.get_profile()?;
        tx.commit().map_err(|e| e.to_string())?;
        Ok(profile)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn story_retries_only_reward_one_attempt() {
        let db = Db::open_in_memory().unwrap();
        let first = db
            .complete_story("en_from_pt", "example", 35, "attempt")
            .unwrap();
        let retry = db
            .complete_story("en_from_pt", "example", 35, "attempt")
            .unwrap();
        assert_eq!(first.xp_awarded, retry.xp_awarded);
        assert_eq!(db.get_profile().unwrap().xp, 35);
        assert_eq!(
            db.get_story_progress("en_from_pt").unwrap()[0].completed_count,
            1
        );

        db.complete_story("en_from_pt", "example", 35, "new attempt")
            .unwrap();
        assert_eq!(db.get_profile().unwrap().xp, 70);
    }

    #[test]
    fn story_reward_rolls_back_when_profile_update_fails() {
        let db = Db::open_in_memory().unwrap();
        db.conn
            .execute_batch(
                "CREATE TRIGGER reject_story_reward BEFORE UPDATE OF xp ON user_profile
             BEGIN SELECT RAISE(ABORT, 'test write failure'); END;",
            )
            .unwrap();
        assert!(db
            .complete_story("en_from_pt", "example", 35, "attempt")
            .is_err());
        assert!(db.get_story_progress("en_from_pt").unwrap().is_empty());
        assert_eq!(db.get_profile().unwrap().xp, 0);
    }

    #[test]
    fn two_missed_days_use_two_freezes_when_practice_resumes() {
        let db = Db::open_in_memory().unwrap();
        let last = (Local::now().date_naive() - Duration::days(3))
            .format("%Y-%m-%d")
            .to_string();
        db.conn.execute(
            "UPDATE user_profile SET streak_days = 6, best_streak = 6, streak_freezes = 2, last_study_date = ?1",
            [last],
        ).unwrap();
        let profile = db.record_practice_xp(10, 0, 30).unwrap();
        assert_eq!(profile.streak_freezes, 0);
        assert_eq!(profile.streak_days, 7);
    }

    #[test]
    fn backup_restores_daily_quests_and_accepts_v1() {
        let db = Db::open_in_memory().unwrap();
        db.record_practice_xp(200, 0, 30).unwrap();
        db.claim_daily_quest(&today_iso(), "q_xp").unwrap();
        let backup = db.export_backup().unwrap();
        assert_eq!(backup.version, 2);
        assert!(backup.daily_quests.iter().any(|quest| quest.claimed));
        let mut restored = Db::open_in_memory().unwrap();
        restored.import_backup(backup.clone()).unwrap();
        assert!(restored
            .get_daily_quests()
            .unwrap()
            .iter()
            .any(|quest| quest.claimed));
        let mut legacy = serde_json::to_value(backup).unwrap();
        legacy["version"] = 1.into();
        legacy.as_object_mut().unwrap().remove("daily_quests");
        restored
            .import_backup(serde_json::from_value(legacy).unwrap())
            .unwrap();
        assert!(restored
            .get_daily_quests()
            .unwrap()
            .iter()
            .all(|quest| !quest.claimed));
        let mut invalid = restored.export_backup().unwrap();
        invalid.version = 3;
        assert!(restored.import_backup(invalid).is_err());
        assert_eq!(restored.get_profile().unwrap().xp, 200);
    }

    #[test]
    fn db_lifecycle_and_backup_roundtrip() {
        let mut db = Db::open_in_memory().expect("open memory db");
        let p = db.get_profile().expect("default profile");
        assert_eq!(p.gems, 250);
        assert_eq!(p.hearts, 5);
        assert_eq!(p.active_course_id, "en_from_pt");

        let p2 = db.consume_heart().expect("consume heart");
        assert_eq!(p2.hearts, 4);

        let res = db
            .complete_lesson(
                &[],
                "en_from_pt",
                "u1_l1",
                25,
                100,
                42,
                false,
                2,
                vec![NewVocabInput {
                    card_id: "en_from_pt:hello".into(),
                    word: "Hello".into(),
                    translation: "Olá".into(),
                    phonetic: "həˈloʊ".into(),
                    example_sentence: "Hello, how are you?".into(),
                    example_translation: "Olá, como vai você?".into(),
                }],
                vec![],
            )
            .expect("complete lesson");
        assert_eq!(res.xp_awarded, 35); // 25 + 10 perfect bonus
        assert_eq!(res.vocab_enrolled, 1);
        assert_eq!(res.streak_days, 1);

        let due = db.get_due_fsrs_cards("en_from_pt", 10).expect("due cards");
        assert_eq!(due.len(), 1);
        let reviewed = db
            .submit_fsrs_review(&due[0].card.card_id, 4)
            .expect("review card");
        assert!(reviewed.card.scheduled_days >= 4.0);

        let quests = db.get_daily_quests().expect("quests");
        assert_eq!(quests.len(), 4);

        let backup = db.export_backup().expect("export backup");
        assert_eq!(backup.lesson_progress.len(), 1);
        assert_eq!(backup.fsrs_cards.len(), 1);

        let restored = db.import_backup(backup).expect("import backup");
        assert_eq!(restored.xp, res.profile.xp + 5);
    }

    #[test]
    fn owned_accessory_can_be_reequipped_with_zero_gems() {
        let db = Db::open_in_memory().expect("open memory db");
        // Default gems = 250; buy crown (200 gems) -> 50 gems left
        let p = db.buy_shop_item("accessory_crown").expect("buy crown");
        assert_eq!(p.mascot_accessory, "crown");
        assert_eq!(p.gems, 50);

        // Switch back to scarf (free, already owned)
        let p = db.buy_shop_item("accessory_scarf").expect("equip scarf");
        assert_eq!(p.mascot_accessory, "scarf");

        // Drain gems to 0
        db.conn
            .execute("UPDATE user_profile SET gems = 0 WHERE id = 1", [])
            .expect("zero gems");

        // Re-equipping owned crown succeeds at 0 gems
        let p = db
            .buy_shop_item("accessory_crown")
            .expect("re-equip owned crown with 0 gems");
        assert_eq!(p.mascot_accessory, "crown");
        assert_eq!(p.gems, 0);

        // Unowned accessory still fails when gems == 0
        let err = db
            .buy_shop_item("accessory_glasses")
            .expect_err("unowned accessory should fail with 0 gems");
        assert_eq!(err, "Insufficient gems");
    }

    #[test]
    fn streak_freeze_rejected_at_max_without_deducting_gems() {
        let db = Db::open_in_memory().expect("open memory db");
        db.conn
            .execute("UPDATE user_profile SET gems = 500 WHERE id = 1", [])
            .expect("set gems");

        // Default streak_freezes = 1; buy two more to reach 3/3
        let p = db.buy_shop_item("streak_freeze").expect("buy freeze 2");
        assert_eq!(p.streak_freezes, 2);
        assert_eq!(p.gems, 380);

        let p = db.buy_shop_item("streak_freeze").expect("buy freeze 3");
        assert_eq!(p.streak_freezes, 3);
        assert_eq!(p.gems, 260);

        // Buying a 4th must error and preserve gems
        let err = db
            .buy_shop_item("streak_freeze")
            .expect_err("4th freeze should fail");
        assert_eq!(err, "Streak freezes already at maximum (3/3)");

        let after = db.get_profile().expect("profile after");
        assert_eq!(after.gems, 260);
        assert_eq!(after.streak_freezes, 3);
    }

    #[test]
    fn heart_refill_rejected_when_full_or_zen_mode() {
        let db = Db::open_in_memory().expect("open memory db");
        let initial_gems = db.get_profile().expect("profile").gems;

        // Hearts are full (5/5) by default
        let err = db
            .buy_shop_item("heart_refill")
            .expect_err("full hearts should reject refill");
        assert_eq!(err, "Hearts are already full");
        assert_eq!(db.get_profile().expect("profile").gems, initial_gems);

        // Lose one heart (4/5), then enable Zen Mode -> still rejected without deducting gems
        let p = db.consume_heart().expect("consume heart");
        assert_eq!(p.hearts, 4);
        db.update_settings(ProfileSettingsPatch {
            zen_mode: Some(true),
            ..Default::default()
        })
        .expect("enable zen mode");

        let err = db
            .buy_shop_item("heart_refill")
            .expect_err("zen mode should reject refill");
        assert_eq!(err, "Hearts are already full");
        assert_eq!(db.get_profile().expect("profile").gems, initial_gems);

        // Disable Zen Mode while at 4/5 -> refill succeeds and deducts 80 gems
        db.update_settings(ProfileSettingsPatch {
            zen_mode: Some(false),
            ..Default::default()
        })
        .expect("disable zen mode");
        let refilled = db.buy_shop_item("heart_refill").expect("refill hearts");
        assert_eq!(refilled.hearts, refilled.max_hearts);
        assert_eq!(refilled.gems, initial_gems - 80);
    }

    #[test]
    fn double_xp_extends_active_duration() {
        let db = Db::open_in_memory().expect("open memory db");
        db.conn
            .execute("UPDATE user_profile SET gems = 500 WHERE id = 1", [])
            .expect("set gems");

        let p1 = db
            .buy_shop_item("double_xp_15m")
            .expect("first double xp purchase");
        assert_eq!(p1.gems, 400);
        assert!(p1.double_xp_until >= now_ts() + 895);

        let p2 = db
            .buy_shop_item("double_xp_15m")
            .expect("second double xp purchase extends boost");
        assert_eq!(p2.gems, 300);
        assert_eq!(p2.double_xp_until, p1.double_xp_until + 900);
    }

    #[test]
    fn resolve_mistake_is_idempotent() {
        let db = Db::open_in_memory().expect("open memory db");
        let res = db
            .complete_lesson(
                &[],
                "en_from_pt",
                "u1_l1",
                95,
                80,
                30,
                false,
                0,
                vec![],
                vec![NewMistakeInput {
                    exercise_id: "ex1".into(),
                    prompt: "Translate Hello".into(),
                    expected_answer: "Olá".into(),
                    user_answer: "Oi".into(),
                    exercise_json: "{}".into(),
                }],
            )
            .expect("complete lesson with mistake");

        let mistakes = db.get_mistakes("en_from_pt").expect("get mistakes");
        assert_eq!(mistakes.len(), 1);
        let mistake_id = mistakes[0].id;
        let xp_before = res.profile.xp;
        assert_eq!(xp_before, 95);

        // First resolution awards +5 XP (crossing 100 XP achievement tier 1)
        db.resolve_mistake(mistake_id)
            .expect("resolve mistake once");
        let after_first = db.get_profile().expect("profile after first resolve");
        assert_eq!(after_first.xp, xp_before + 5);
        assert!(db.get_mistakes("en_from_pt").expect("mistakes").is_empty());

        let achievements = db.get_achievements().expect("achievements");
        let xp_ach = achievements
            .iter()
            .find(|a| a.achievement_id == "xp_collector")
            .expect("xp_collector achievement");
        assert_eq!(xp_ach.tier, 1);
        assert_eq!(xp_ach.progress, 100);

        // Second resolution on same mistake awards 0 XP
        db.resolve_mistake(mistake_id)
            .expect("resolve mistake twice is idempotent");
        let after_second = db.get_profile().expect("profile after second resolve");
        assert_eq!(after_second.xp, xp_before + 5);
    }

    #[test]
    fn complete_lesson_skips_progress_for_speech_drill_and_gates_legendary() {
        let db = Db::open_in_memory().expect("open memory db");

        // Synthetic quick speech drill should NOT create a lesson_progress row
        let drill = db
            .complete_lesson(
                &[],
                "en_from_pt",
                "en_from_pt_speech_drill",
                20,
                90,
                45,
                false,
                3,
                vec![],
                vec![],
            )
            .expect("complete speech drill");
        assert_eq!(drill.xp_awarded, 25); // 20 + 5 accuracy bonus
        assert!(db
            .get_lesson_progress("en_from_pt")
            .expect("progress")
            .is_empty());

        // Legendary attempt below 80% accuracy must NOT grant legendary bonus or badge
        let failed_leg = db
            .complete_lesson(
                &[],
                "en_from_pt",
                "u1_l1",
                25,
                60,
                40,
                true,
                0,
                vec![],
                vec![],
            )
            .expect("failed legendary attempt");
        assert_eq!(failed_leg.xp_awarded, 25);
        assert_eq!(failed_leg.gems_awarded, 10);
        let prog = db.get_lesson_progress("en_from_pt").expect("progress");
        assert_eq!(prog.len(), 1);
        assert!(!prog[0].legendary_done);

        // Legendary attempt at >= 80% accuracy grants bonus, 25 gems, and legendary_done
        let passed_leg = db
            .complete_lesson(
                &[],
                "en_from_pt",
                "u1_l1",
                25,
                80,
                40,
                true,
                0,
                vec![],
                vec![],
            )
            .expect("passed legendary attempt");
        assert_eq!(passed_leg.xp_awarded, 45); // 25 + 20 legendary
        assert_eq!(passed_leg.gems_awarded, 25);
        let prog = db.get_lesson_progress("en_from_pt").expect("progress");
        assert_eq!(prog.len(), 1);
        assert!(prog[0].legendary_done);
    }

    #[test]
    fn daily_quests_generates_four_varied_quests() {
        let db = Db::open_in_memory().expect("open memory db");

        db.update_settings(ProfileSettingsPatch {
            daily_goal_xp: Some(15),
            ..Default::default()
        })
        .expect("set low goal");
        db.ensure_daily_quests("2026-01-02")
            .expect("even day quests");
        let even_quests = {
            let mut stmt = db
                .conn
                .prepare("SELECT quest_id, metric, target, reward_gems FROM daily_quests WHERE date_iso = '2026-01-02'")
                .expect("prepare");
            stmt.query_map([], |r| {
                Ok((
                    r.get::<_, String>(0)?,
                    r.get::<_, String>(1)?,
                    r.get::<_, i64>(2)?,
                    r.get::<_, i64>(3)?,
                ))
            })
            .expect("query")
            .collect::<Result<Vec<_>, _>>()
            .expect("collect")
        };
        assert_eq!(even_quests.len(), 4);
        let q_xp = even_quests.iter().find(|q| q.0 == "q_xp").expect("q_xp");
        assert_eq!(q_xp.2, 30); // clamped from 15 -> 30
        assert!(even_quests
            .iter()
            .any(|q| q.0 == "q_perfect" && q.1 == "perfect_lessons"));

        db.update_settings(ProfileSettingsPatch {
            daily_goal_xp: Some(250),
            ..Default::default()
        })
        .expect("set high goal");
        db.ensure_daily_quests("2026-01-03")
            .expect("odd day quests");
        let odd_quests = {
            let mut stmt = db
                .conn
                .prepare("SELECT quest_id, metric, target FROM daily_quests WHERE date_iso = '2026-01-03'")
                .expect("prepare");
            stmt.query_map([], |r| {
                Ok((
                    r.get::<_, String>(0)?,
                    r.get::<_, String>(1)?,
                    r.get::<_, i64>(2)?,
                ))
            })
            .expect("query")
            .collect::<Result<Vec<_>, _>>()
            .expect("collect")
        };
        assert_eq!(odd_quests.len(), 4);
        let q_xp_high = odd_quests
            .iter()
            .find(|q| q.0 == "q_xp")
            .expect("q_xp high");
        assert_eq!(q_xp_high.2, 120); // clamped from 250 -> 120
        assert!(odd_quests
            .iter()
            .any(|q| q.0 == "q_stories" && q.1 == "stories"));

        // Legacy 3-quest day gets upgraded cleanly with the 4th quest while preserving progress
        for (qid, metric, title) in [
            ("q_xp", "xp", "XP"),
            ("q_lessons", "lessons", "Lessons"),
            ("q_speech", "speech_or_review", "Speech"),
        ] {
            db.conn
                .execute(
                    "INSERT INTO daily_quests (date_iso, quest_id, metric, title_pt, title_en, target, progress, reward_gems, claimed)
                     VALUES ('2026-01-04', ?1, ?2, ?3, ?3, 50, 17, 25, 0)",
                    params![qid, metric, title],
                )
                .expect("insert legacy quest");
        }
        db.ensure_daily_quests("2026-01-04")
            .expect("upgrade legacy quests");
        let count: i64 = db
            .conn
            .query_row(
                "SELECT COUNT(*) FROM daily_quests WHERE date_iso = '2026-01-04'",
                [],
                |r| r.get(0),
            )
            .expect("count upgraded quests");
        assert_eq!(count, 4);
        let kept_prog: i64 = db
            .conn
            .query_row("SELECT progress FROM daily_quests WHERE date_iso = '2026-01-04' AND quest_id = 'q_xp'", [], |r| r.get(0))
            .expect("kept progress");
        assert_eq!(kept_prog, 17);
    }

    #[test]
    fn monthly_challenge_progress_and_claim_works() {
        let mut db = Db::open_in_memory().expect("open memory db");
        let mc = db
            .get_monthly_challenge()
            .expect("initial monthly challenge");
        assert_eq!(mc.target, 25);
        assert_eq!(mc.progress, 0);
        assert_eq!(mc.reward_gems, 250);
        assert!(!mc.claimed);
        assert!(!mc.title_pt.is_empty());
        assert!(!mc.title_en.is_empty());

        // Cannot claim before reaching target
        let err = db
            .claim_monthly_challenge(&mc.month_key)
            .expect_err("cannot claim incomplete monthly challenge");
        assert_eq!(err, "Monthly challenge not completed yet");

        // Advance via story (+1), legendary lesson (+1), and direct delta capped at target (25)
        db.complete_story("en_from_pt", "en_story_1", 35, "attempt1")
            .expect("complete story");
        db.complete_lesson(
            &[],
            "en_from_pt",
            "u1_l1",
            25,
            90,
            30,
            true,
            0,
            vec![],
            vec![],
        )
        .expect("complete legendary");
        let mc_mid = db.get_monthly_challenge().expect("mid monthly challenge");
        assert_eq!(mc_mid.progress, 2);

        db.advance_monthly_challenge(Local::now().date_naive(), 100)
            .expect("cap at target");
        let mc_full = db.get_monthly_challenge().expect("full monthly challenge");
        assert_eq!(mc_full.progress, 25);

        let gems_before = db.get_profile().expect("profile").gems;
        let (reward, profile_after) = db
            .claim_monthly_challenge(&mc_full.month_key)
            .expect("claim monthly challenge");
        assert_eq!(reward, 250);
        assert_eq!(profile_after.gems, gems_before + 250);

        let mc_claimed = db
            .get_monthly_challenge()
            .expect("claimed monthly challenge");
        assert!(mc_claimed.claimed);

        let err2 = db
            .claim_monthly_challenge(&mc_full.month_key)
            .expect_err("cannot claim twice");
        assert_eq!(err2, "Monthly challenge already claimed");

        // Backup roundtrip preserves monthly challenges and still parses legacy JSON without field
        let backup = db.export_backup().expect("export backup");
        assert_eq!(backup.monthly_challenges.len(), 1);
        assert!(backup.monthly_challenges[0].claimed);

        let mut legacy_val = serde_json::to_value(&backup).expect("to value");
        legacy_val
            .as_object_mut()
            .expect("obj")
            .remove("monthly_challenges");
        let legacy_backup: FullBackup = serde_json::from_value(legacy_val)
            .expect("parse legacy backup without monthly_challenges");
        assert!(legacy_backup.monthly_challenges.is_empty());

        let _ = db.import_backup(backup).expect("import full backup");
        assert!(db.get_monthly_challenge().expect("restored mc").claimed);
    }

    #[test]
    fn achievements_compute_ten_metrics_five_tiers() {
        let db = Db::open_in_memory().expect("open memory db");

        // Populate progress across all 10 metrics
        db.complete_lesson(
            &[],
            "en_from_pt",
            "en_u1_l1",
            100,
            100,
            40,
            true,
            0,
            (0..15)
                .map(|i| NewVocabInput {
                    card_id: format!("en_from_pt:v{i}"),
                    word: format!("word{i}"),
                    translation: format!("trad{i}"),
                    phonetic: String::new(),
                    example_sentence: String::new(),
                    example_translation: String::new(),
                })
                .collect(),
            vec![],
        )
        .expect("en lesson 1");

        // Add 4 more completions in en_from_pt so deep_courses = 1, total lessons >= 5
        for i in 0..4 {
            db.complete_lesson(
                &[],
                "en_from_pt",
                &format!("en_u1_l{}", i + 2),
                30,
                90,
                20,
                false,
                0,
                vec![],
                vec![],
            )
            .expect("en extra lesson");
        }
        // Start a 2nd course (es_from_pt) for polyglot started=2, deep=1 -> score 3 (tier 3)
        db.complete_lesson(
            &[],
            "es_from_pt",
            "es_u1_l1",
            30,
            85,
            20,
            false,
            0,
            vec![],
            vec![],
        )
        .expect("es lesson");

        // Complete 1 story
        db.complete_story("en_from_pt", "en_story_1", 35, "attempt1")
            .expect("story");

        // Review cards 10 times for fsrs_scholar tier 1
        for i in 0..10 {
            db.submit_fsrs_review(&format!("en_from_pt:v{i}"), 3)
                .expect("review fsrs card");
        }

        // Claim 1 daily quest (xp quest should be complete with > 120 XP)
        let today = today_iso();
        db.claim_daily_quest(&today, "q_xp").expect("claim q_xp");

        // Set streak to 100 in profile and recompute to test tier 5
        db.conn
            .execute(
                "UPDATE user_profile SET best_streak = 100, xp = 25000 WHERE id = 1",
                [],
            )
            .expect("set high xp and streak");
        db.recompute_achievements().expect("recompute");

        let achievements = db.get_achievements().expect("achievements");
        assert_eq!(achievements.len(), 10);

        let find_ach = |id: &str| {
            achievements
                .iter()
                .find(|a| a.achievement_id == id)
                .unwrap_or_else(|| panic!("missing achievement {id}"))
        };

        assert_eq!(find_ach("xp_collector").tier, 5);
        assert_eq!(find_ach("streak_keeper").tier, 5);
        assert_eq!(find_ach("lesson_explorer").tier, 1); // 6 >= 3
        assert_eq!(find_ach("legendary_champion").tier, 1); // 1 >= 1
        assert_eq!(find_ach("word_hoarder").tier, 1); // 15 >= 15
        assert_eq!(find_ach("story_buff").tier, 1); // 1 >= 1
        assert_eq!(find_ach("sharpshooter").tier, 1); // 1 >= 1
        assert_eq!(find_ach("polyglot").tier, 3); // started=2 + deep=1 = 3 >= 3
        assert_eq!(find_ach("fsrs_scholar").tier, 1); // 10 >= 10
        assert_eq!(find_ach("quest_hunter").tier, 1); // 1 >= 1
    }

    #[test]
    fn unlock_unit_jump_requires_80_accuracy_and_staggers_vocab() {
        let db = Db::open_in_memory().expect("open memory db");
        let vocab: Vec<NewVocabInput> = (0..7)
            .map(|i| NewVocabInput {
                card_id: format!("en_from_pt:jump_{i}"),
                word: format!("jump{i}"),
                translation: format!("pulo{i}"),
                phonetic: String::new(),
                example_sentence: String::new(),
                example_translation: String::new(),
            })
            .collect();

        // Failing attempt (< 80%) awards consolation XP/gems, records mistakes, does NOT unlock lessons or vocab
        let fail_res = db
            .unlock_unit_jump(
                "en_from_pt",
                vec!["en_u1_l1".into(), "en_u1_l2".into()],
                40,
                75,
                50,
                vocab.clone(),
                vec![NewMistakeInput {
                    exercise_id: "j_ex1".into(),
                    prompt: "Prompt".into(),
                    expected_answer: "Answer".into(),
                    user_answer: "Wrong".into(),
                    exercise_json: "{}".into(),
                }],
            )
            .expect("failed unit jump");
        assert_eq!(fail_res.xp_awarded, 20);
        assert_eq!(fail_res.gems_awarded, 5);
        assert_eq!(fail_res.vocab_enrolled, 0);
        assert!(db
            .get_lesson_progress("en_from_pt")
            .expect("prog")
            .is_empty());
        assert_eq!(db.get_mistakes("en_from_pt").expect("mistakes").len(), 1);
        assert_eq!(db.get_monthly_challenge().expect("mc").progress, 0);

        // Passing attempt (>= 80%) unlocks all lessons, staggers vocab across days 2..6, advances monthly +2
        let pass_res = db
            .unlock_unit_jump(
                "en_from_pt",
                vec!["en_u1_l1".into(), "en_u1_l2".into()],
                40,
                90,
                60,
                vocab,
                vec![],
            )
            .expect("passed unit jump");
        assert_eq!(pass_res.xp_awarded, 45); // 40 + 5 accuracy bonus
        assert_eq!(pass_res.gems_awarded, 30);
        assert_eq!(pass_res.vocab_enrolled, 7);

        let prog = db.get_lesson_progress("en_from_pt").expect("prog");
        assert_eq!(prog.len(), 2);
        assert!(prog
            .iter()
            .all(|p| p.completed_count == 1 && p.best_accuracy == 90 && !p.legendary_done));

        // Vocab should be staggered in the future (0 due immediately)
        assert_eq!(db.count_due_fsrs("en_from_pt").expect("due"), 0);
        let cards = db.get_all_vocab("en_from_pt").expect("all vocab");
        assert_eq!(cards.len(), 7);
        let min_due = cards.iter().map(|c| c.card.due_at).min().expect("min due");
        let max_due = cards.iter().map(|c| c.card.due_at).max().expect("max due");
        assert!(max_due - min_due == 4 * 86_400); // days 2..6 span 4 days
        assert_eq!(db.get_monthly_challenge().expect("mc").progress, 2);
    }

    #[test]
    fn complete_lesson_skips_progress_for_daily_mix_and_unit_jump() {
        let db = Db::open_in_memory().expect("open memory db");

        for synthetic_id in ["daily_mix_2026-01-01", "unit_jump_en_u2"] {
            let res = db
                .complete_lesson(
                    &[],
                    "en_from_pt",
                    synthetic_id,
                    25,
                    100,
                    30,
                    false,
                    0,
                    vec![],
                    vec![],
                )
                .expect("complete synthetic lesson");
            assert_eq!(res.xp_awarded, 35);
        }

        assert!(db
            .get_lesson_progress("en_from_pt")
            .expect("progress")
            .is_empty());

        // Synthetic 100% lessons should not advance perfect_lessons quest
        db.ensure_daily_quests("2026-01-02").expect("even day");
        let today = today_iso();
        if let Some(q) = db
            .get_daily_quests()
            .expect("quests")
            .into_iter()
            .find(|q| q.date_iso == today && q.metric == "perfect_lessons")
        {
            assert_eq!(q.progress, 0);
        }
    }
}
