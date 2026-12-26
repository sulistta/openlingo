use crate::google;
use crate::placement::{self, Answer, Outcome, Progress};
use crate::{
    commands::AppState,
    courses::{
        ChoiceOption, Course, Exercise, Guidebook, GuidebookPhrase, Lesson, PairItem, Story,
        StoryLine, Unit, VocabItem,
    },
    db::NewMistakeInput,
};
use serde::{Deserialize, Serialize};
use serde_json::json;
use std::{
    collections::HashSet,
    hash::{BuildHasher, RandomState},
};

#[derive(Clone, Copy, Debug, Default, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "snake_case")]
pub enum Mode {
    #[default]
    Smart,
    Listening,
    Speaking,
    Review,
    Story,
}
// Preserve the numeric A1–C1 indices in existing backups.
const LEVELS: [&str; 7] = ["A1", "A2", "B1", "B2", "C1", "C2", "Pre-A1"];
const BEGINNER: usize = 6;
const SKILLS: [&str; 7] = [
    "reading",
    "grammar",
    "dialogue",
    "writing",
    "vocabulary",
    "listening",
    "speaking",
];
fn skill(mode: Mode, item: &Item) -> &'static str {
    match mode {
        Mode::Listening => "listening",
        Mode::Speaking => "speaking",
        _ => match item.format.as_str() {
            "fill" | "bank" => "grammar",
            "dialogue" => "dialogue",
            "translate" | "letters" => "writing",
            "listen_select" | "listen_type" => "listening",
            "speak_repeat" => "speaking",
            "memory" | "match" => "vocabulary",
            "pairs" => "vocabulary",
            _ => "reading",
        },
    }
}

#[derive(Clone, Debug, Default, Serialize, Deserialize, PartialEq)]
pub struct Plan {
    #[serde(default)]
    skills: std::collections::BTreeMap<String, Vec<bool>>,
    #[serde(default)]
    retained: Option<usize>,
    #[serde(default)]
    vocabulary: Vec<(i64, Card)>,
    completed: u32,
    level: usize,
    trend: i8,
    recent: Vec<String>,
    review: Vec<String>,
    #[serde(default, deserialize_with = "current_batch")]
    pending: Option<Batch>,
    #[serde(default)]
    placement: Vec<Answer>,
    #[serde(default)]
    history: Vec<Batch>,
    #[serde(default)]
    stories: Vec<Batch>,
    #[serde(default)]
    story_count: u32,
    // Replaces the old "outline", whose titles all followed one learning goal.
    #[serde(default)]
    next_titles: Vec<String>,
}

/// Drops an unfinished ten-question placement from an older version or backup.
fn current_batch<'de, D: serde::Deserializer<'de>>(input: D) -> Result<Option<Batch>, D::Error> {
    let batch = Option::<Batch>::deserialize(input)?;
    Ok(batch.filter(|b| b.items.len() != 10))
}

#[derive(Clone, Debug, Serialize, Deserialize, PartialEq)]
struct Batch {
    #[serde(default)]
    recall: bool,
    #[serde(default)]
    mode: Mode,
    #[serde(default)]
    next_topics: Vec<String>,
    title: String,
    items: Vec<Item>,
}

#[derive(Clone, Debug, Serialize, Deserialize, PartialEq)]
struct Item {
    level: String,
    #[serde(default)]
    format: String,
    #[serde(default)]
    source: String,
    #[serde(default)]
    variants: Vec<String>,
    #[serde(default)]
    passage: String,
    #[serde(default)]
    alternative: String,
    skill: String,
    question: String,
    #[serde(default)]
    options: Vec<String>,
    #[serde(default)]
    answer: String,
    explanation: String,
    term: String,
    translation: String,
}

fn valid(s: &str, max: usize) -> bool {
    !s.trim().is_empty() && s.len() <= max && !s.contains('\0')
}

#[derive(Clone, Debug, Serialize, Deserialize, PartialEq)]
struct Card {
    word: String,
    translation: String,
}

const UNIT_SIZE: u32 = 4;

/// Subjects every learner needs. The app picks one per lesson, so content never settles on a
/// single theme. Lesson 1 uses index 1.
const AREAS: [&str; 16] = [
    "news, society and opinions",
    "greetings and introducing yourself",
    "family and friends",
    "food and drink",
    "home and daily routine",
    "shopping and money",
    "getting around town and transport",
    "time, plans and appointments",
    "health and the body",
    "jobs and working life",
    "school and learning",
    "weather, animals and nature",
    "hobbies, sport, music and films",
    "travel and accommodation",
    "phones, internet and technology",
    "customs, celebrations and culture",
];

fn area(number: u32) -> &'static str {
    AREAS[number as usize % AREAS.len()]
}

impl Batch {
    /// True when an item gives its answer away or fills a gap with the whole sentence.
    fn flawed(&self) -> bool {
        self.items.iter().any(|q| {
            let answer = q
                .answer
                .trim()
                .trim_end_matches(['.', '?', '!', '。', '？', '！']);
            let context = q
                .source
                .split("___")
                .map(str::trim)
                .max_by_key(|part| part.len());
            !answer.is_empty()
                && (q
                    .alternative
                    .to_lowercase()
                    .contains(&answer.to_lowercase())
                    || (q.format == "fill"
                        && (q.question.contains("___")
                            || context.is_some_and(|c| c.len() > 3 && q.answer.contains(c)))))
        })
    }
}

impl Item {
    fn game_format(&self) -> bool {
        matches!(
            self.format.as_str(),
            "pairs" | "match" | "memory" | "letters" | "verdict"
        )
    }

    fn audio_format(&self) -> bool {
        matches!(
            self.format.as_str(),
            "listen_select" | "listen_type" | "speak_repeat"
        )
    }

    fn valid_format(&self, mode: Mode) -> bool {
        if self.source.len() > 600
            || self.variants.len() > 5
            || self.variants.iter().any(|v| !valid(v, 240))
            || self.options.len() > 4
            || self.options.iter().any(|v| !valid(v, 240))
            || self.answer.len() > 240
        {
            return false;
        }
        if matches!(mode, Mode::Smart | Mode::Review) {
            match self.format.as_str() {
                _ if self.game_format() => return true,
                _ if self.audio_format() => {
                    if !valid(&self.alternative, 600) {
                        return false;
                    }
                }
                "translate" | "bank" => {
                    return valid(&self.source, 600) && valid(&self.answer, 240)
                }
                "fill" if self.source.matches("___").count() != 1 => return false,
                "dialogue" if !valid(&self.source, 600) => return false,
                "fill" | "dialogue" | "choice" | "" => (),
                _ => return false,
            }
        }
        self.options.len() == 4
            && self.options.contains(&self.answer)
            && self
                .options
                .iter()
                .map(|s| s.trim().to_lowercase())
                .collect::<HashSet<_>>()
                .len()
                == 4
    }
}

impl Plan {
    async fn generate(
        &self,
        context: &serde_json::Value,
        mode: Mode,
        key: &str,
    ) -> Result<Batch, String> {
        let mut batch = generate(context, key).await?;
        batch.mode = mode;
        self.adapt(&mut batch, chrono::Utc::now().timestamp());
        Self::validate_batch(&batch, self.levels())?;
        if batch.flawed() {
            return Err("invalid_lesson".into());
        }
        Ok(batch)
    }

    fn profile(&self) -> serde_json::Value {
        let mut result = json!({});
        for k in SKILLS {
            let samples = self.skills.get(k).map(Vec::as_slice).unwrap_or_default();
            let hits = samples.iter().filter(|v| **v).count();
            result[k] = json!({"attempts":samples.len(),"hits":hits});
        }
        result
    }
    fn due(&self, now: i64) -> Vec<Card> {
        let mut cards = vec![];
        for (time, c) in &self.vocabulary {
            if *time <= now - 86400
                && !cards
                    .iter()
                    .any(|x: &Card| x.translation.eq_ignore_ascii_case(&c.translation))
            {
                cards.push(c.clone());
                if cards.len() == 2 {
                    break;
                }
            }
        }
        cards
    }
    fn adapt(&self, b: &mut Batch, now: i64) {
        b.recall = false;
        if self.completed == 0 || self.completed % UNIT_SIZE != 0 || b.mode != Mode::Review {
            return;
        }
        let cards = self.due(now);
        if cards.len() != 2 {
            return;
        }
        // Keep the lesson's six terms for the matching exercise. Test recall first.
        for (q, c) in b.items.iter_mut().take(2).zip(cards) {
            q.format = "translate".into();
            q.source = c.translation.clone();
            q.answer = c.word.clone();
            q.options.clear();
            q.variants.clear();
            q.skill = "Vocabulary recall".into();
            q.question = "Translate from memory".into();
            q.explanation = format!("{} → {}", c.translation, c.word);
        }
        b.recall = true;
    }
    fn levels(&self) -> Vec<&'static str> {
        if self.completed == 0 {
            LEVELS[..placement::LEVELS]
                .iter()
                .flat_map(|&level| [level; placement::PER_LEVEL])
                .collect()
        } else {
            vec![LEVELS[self.level]; 6]
        }
    }

    pub fn validate(&self) -> Result<(), String> {
        if self.completed > u32::MAX - UNIT_SIZE
            || self
                .skills
                .iter()
                .any(|(k, v)| !SKILLS.contains(&k.as_str()) || v.len() > 20)
            || self.vocabulary.len() > 120
            || self
                .vocabulary
                .iter()
                .any(|(_, c)| !valid(&c.word, 120) || !valid(&c.translation, 200))
            || self.retained.is_some_and(|n| n > 2)
            || self.level >= LEVELS.len()
            || !(-1..=2).contains(&self.trend)
            || self.next_titles.len() > 4
            || self.next_titles.iter().any(|t| !valid(t, 160))
            || self.recent.len() > 6
            || self.review.len() > 6
            || self
                .recent
                .iter()
                .chain(&self.review)
                .any(|s| !valid(s, 160))
        {
            return Err("Invalid learning plan".into());
        }
        if self.history.len() > 12
            || self.history.len() > self.completed.saturating_sub(1) as usize
            || self.stories.len() > 6
            || self.stories.len() > self.story_count as usize
        {
            return Err("Invalid history".into());
        }
        for batch in self.history.iter().chain(&self.stories) {
            let level = batch.items.first().ok_or("Empty lesson")?.level.as_str();
            if !LEVELS.contains(&level) {
                return Err("Unknown level".into());
            }
            Self::validate_batch(batch, vec![level; 6])?;
        }
        if let Some(batch) = &self.pending {
            Self::validate_batch(batch, self.levels())?;
        }
        if !self.placement.is_empty()
            && (self.completed > 0 || self.pending.is_none() || !placement::valid(&self.placement))
        {
            return Err("Invalid placement".into());
        }
        Ok(())
    }

    fn validate_batch(batch: &Batch, levels: Vec<&str>) -> Result<(), String> {
        let mut seen = HashSet::new();
        if levels.len() == placement::BANK
            && batch
                .items
                .iter()
                .any(|q| !matches!(q.format.as_str(), "" | "choice"))
        {
            return Err("invalid_lesson".into());
        }
        let games: Vec<_> = batch.items.iter().filter(|q| q.game_format()).collect();
        if games.len() > 2 || (games.len() == 2 && games[0].format == games[1].format) {
            return Err("invalid_lesson".into());
        }
        if !games.is_empty() {
            let left = batch
                .items
                .iter()
                .map(|q| q.term.trim().to_lowercase())
                .collect::<HashSet<_>>();
            let right = batch
                .items
                .iter()
                .map(|q| q.translation.trim().to_lowercase())
                .collect::<HashSet<_>>();
            if left.len() != batch.items.len() || right.len() != batch.items.len() {
                return Err("invalid_lesson".into());
            }
        }
        if batch.next_topics.len() > 4
            || batch.next_topics.iter().any(|t| !valid(t, 160))
            || !valid(&batch.title, 160)
            || batch.items.len() != levels.len()
            || batch.items.iter().zip(levels).any(|(q, level)| {
                q.level != level
                    || (batch.mode == Mode::Story && !valid(&q.passage, 900))
                    || q.passage.len() > 900
                    || (matches!(batch.mode, Mode::Listening | Mode::Speaking)
                        && !valid(&q.alternative, 600))
                    || !valid(&q.skill, 120)
                    || !valid(&q.question, 600)
                    || !seen.insert((
                        q.question.trim().to_lowercase(),
                        q.source.trim().to_lowercase(),
                        q.passage.trim().to_lowercase(),
                        q.alternative.trim().to_lowercase(),
                    ))
                    || !valid(&q.explanation, 700)
                    || !valid(&q.term, 120)
                    || !valid(&q.translation, 200)
                    || !q.valid_format(batch.mode)
            })
        {
            return Err("invalid_lesson".into());
        }
        Ok(())
    }

    fn id(&self) -> String {
        format!("ai_{}", self.completed)
    }

    fn lesson(batch: &Batch, number: u32) -> Lesson {
        let id = format!("ai_{number}");
        let exercises = batch
            .items
            .iter()
            .enumerate()
            .map(|(i, q)| {
                let mut ex = Exercise {
                    id: format!("{id}_{i}"),
                    kind: match batch.mode {
                        Mode::Speaking => "speak_repeat",
                        Mode::Listening if i % 2 == 0 => "listen_type",
                        Mode::Listening => "listen_select",
                        _ => "multiple_choice",
                    }
                    .into(),
                    audio_text: matches!(batch.mode, Mode::Listening | Mode::Speaking)
                        .then(|| q.answer.clone()),
                    source_text: (batch.mode == Mode::Speaking).then(|| q.answer.clone()),
                    hint_pt: Some(q.alternative.clone()),
                    hint_en: Some(q.alternative.clone()),
                    prompt_pt: q.question.clone(),
                    prompt_en: q.question.clone(),
                    options: q
                        .options
                        .iter()
                        .map(|text| ChoiceOption {
                            text: text.clone(),
                            icon: None,
                            subtext: None,
                        })
                        .collect(),
                    accepted_answers: vec![q.answer.clone()],
                    explanation_pt: Some(q.explanation.clone()),
                    explanation_en: Some(q.explanation.clone()),
                    ..Default::default()
                };
                if matches!(batch.mode, Mode::Smart | Mode::Review) {
                    ex.kind = match q.format.as_str() {
                        "fill" => "fill_blank",
                        "dialogue" => "dialogue_complete",
                        "translate" => "type_translate",
                        "bank" if q.answer.split_whitespace().count() > 1 => "word_bank_translate",
                        "bank" => "type_translate",
                        _ if q.game_format() => "match_pairs",
                        _ if q.audio_format() => q.format.as_str(),
                        _ => "multiple_choice",
                    }
                    .into();
                    if q.audio_format() {
                        ex.audio_text = Some(q.answer.clone());
                        ex.source_text = (q.format == "speak_repeat").then(|| q.answer.clone());
                    } else if !q.source.is_empty() {
                        ex.source_text = Some(q.source.clone());
                    }
                    if ex.kind == "word_bank_translate" {
                        ex.word_bank = q.answer.split_whitespace().map(str::to_owned).collect();
                    }
                    if ex.kind == "type_translate" {
                        ex.accepted_answers.extend(q.variants.clone());
                    }
                    if ex.kind == "match_pairs" {
                        if !matches!(q.format.as_str(), "match" | "pairs") {
                            ex.game = Some(q.format.clone());
                        }
                        ex.accepted_answers.clear();
                        ex.pairs = batch
                            .items
                            .iter()
                            .map(|item| PairItem {
                                left: item.term.clone(),
                                right: item.translation.clone(),
                            })
                            .collect();
                    }
                }
                if batch.recall && i < 2 {
                    ex.prompt_pt = "Traduza de memória".into();
                    ex.prompt_en = "Translate from memory".into();
                }
                ex
            })
            .collect();
        let vocab_items = batch
            .items
            .iter()
            .map(|q| VocabItem {
                word: q.term.clone(),
                translation: q.translation.clone(),
                phonetic: String::new(),
                example_sentence: String::new(),
                example_translation: String::new(),
            })
            .collect();
        Lesson {
            id,
            kind: if number == 0 { "placement" } else { "skill" }.into(),
            title_pt: batch.title.clone(),
            title_en: batch.title.clone(),
            icon: "brain".into(),
            xp_reward: 20,
            vocab_items,
            exercises,
        }
    }

    fn past(&self, number: u32) -> Option<&Batch> {
        let start = self.completed.saturating_sub(self.history.len() as u32);
        self.history.get(number.checked_sub(start)? as usize)
    }

    pub fn chest_ready(&self, id: &str) -> bool {
        id.strip_prefix("unit_chest_")
            .and_then(|n| n.parse::<u32>().ok())
            .is_some_and(|n| {
                n > 0
                    && n <= self.completed.saturating_sub(1) / UNIT_SIZE
                    && id == format!("unit_chest_{n}")
            })
    }

    pub fn units(&self, color: &str) -> Vec<Unit> {
        if self.completed == 0 {
            return vec![];
        }
        // IDs are absolute. Dropping the oldest cached lesson must never shift rewards.
        let current = (self.completed - 1) / UNIT_SIZE;
        let first_cached = self.completed.saturating_sub(self.history.len() as u32);
        let earliest = first_cached
            .saturating_sub(1)
            .div_ceil(UNIT_SIZE)
            .min(current);
        (earliest..=current)
            .map(|index| {
                let number = index + 1;
                let first = index * UNIT_SIZE + 1;
                let mut lessons = Vec::new();
                let mut phrases = Vec::new();
                for slot in 0..UNIT_SIZE {
                    let n = first + slot;
                    let checkpoint = slot == UNIT_SIZE - 1;
                    let mut lesson = if let Some(b) = self.past(n).or_else(|| {
                        (n == self.completed)
                            .then_some(self.pending.as_ref())
                            .flatten()
                    }) {
                        Self::lesson(b, n)
                    } else {
                        let topic = n
                            .checked_sub(self.completed)
                            .and_then(|i| self.next_titles.get(i as usize));
                        Lesson {
                            id: format!("ai_{n}"),
                            kind: "planned".into(),
                            icon: String::new(),
                            xp_reward: 20,
                            title_pt: topic.cloned().unwrap_or_else(|| format!("Lição {n}")),
                            title_en: topic.cloned().unwrap_or_else(|| format!("Lesson {n}")),
                            vocab_items: vec![],
                            exercises: vec![],
                        }
                    };
                    lesson.icon = ["compass", "chat", "pencil", "trophy"][slot as usize].into();
                    if checkpoint {
                        lesson.kind = "checkpoint".into();
                        lesson.title_pt = format!("Revisão final · {}", lesson.title_pt);
                        lesson.title_en = format!("Checkpoint · {}", lesson.title_en);
                    }
                    if n < self.completed {
                        phrases.extend(lesson.vocab_items.iter().map(|q| GuidebookPhrase {
                            target: q.word.clone(),
                            phonetic: String::new(),
                            translation_pt: q.translation.clone(),
                            translation_en: q.translation.clone(),
                        }));
                    }
                    lessons.push(lesson);
                }
                let title = self
                    .past(first)
                    .map(|b| b.title.clone())
                    .or_else(|| {
                        self.pending
                            .as_ref()
                            .filter(|_| first == self.completed)
                            .map(|b| b.title.clone())
                    })
                    .unwrap_or_else(|| format!("{} · {}", LEVELS[self.level], number));
                let overview = lessons
                    .iter()
                    .map(|l| l.title_pt.as_str())
                    .collect::<Vec<_>>()
                    .join(" · ");
                let overview_en = lessons
                    .iter()
                    .map(|l| l.title_en.as_str())
                    .collect::<Vec<_>>()
                    .join(" · ");
                let level = if index == current {
                    LEVELS[self.level]
                } else {
                    self.past(first)
                        .map_or(LEVELS[self.level], |b| b.items[0].level.as_str())
                };
                Unit {
                    id: format!("unit_{number}"),
                    number,
                    section: number,
                    section_title_pt: format!("Unidade {number}"),
                    section_title_en: format!("Unit {number}"),
                    cefr: level.into(),
                    title_pt: title.clone(),
                    title_en: title.clone(),
                    subtitle_pt: "Trilha adaptativa".into(),
                    subtitle_en: "Adaptive path".into(),
                    theme_color: [color, "#2563EB", "#7C3AED", "#16A34A"][index as usize % 4]
                        .into(),
                    guidebook: Guidebook {
                        overview_pt: overview,
                        overview_en,
                        tips: vec![],
                        key_phrases: phrases,
                    },
                    lessons,
                    chest_id: Some(format!("unit_chest_{number}")),
                    story: None,
                }
            })
            .collect()
    }

    pub fn stories(&self) -> Vec<Story> {
        self.stories
            .iter()
            .enumerate()
            .map(|(i, b)| {
                let id = format!("story_{}", self.story_count.saturating_sub(i as u32));
                let lines = b
                    .items
                    .iter()
                    .enumerate()
                    .flat_map(|(j, q)| {
                        [
                            StoryLine {
                                id: format!("{id}_text_{j}"),
                                kind: "narration".into(),
                                text: Some(q.passage.clone()),
                                ..Default::default()
                            },
                            StoryLine {
                                id: format!("{id}_q_{j}"),
                                kind: "question".into(),
                                question_pt: Some(q.question.clone()),
                                question_en: Some(q.question.clone()),
                                options: q.options.clone(),
                                correct_index: q.options.iter().position(|o| o == &q.answer),
                                ..Default::default()
                            },
                        ]
                    })
                    .collect();
                Story {
                    id,
                    title_pt: b.title.clone(),
                    title_en: b.title.clone(),
                    subtitle_pt: b.items[0].skill.clone(),
                    subtitle_en: b.items[0].skill.clone(),
                    icon: "book".into(),
                    duration_min: 4,
                    xp_reward: 25,
                    lines,
                }
            })
            .collect()
    }

    pub fn view(&self) -> Result<serde_json::Value, String> {
        self.validate()?;
        let lesson = self
            .pending
            .as_ref()
            .map(|b| Self::lesson(b, self.completed));
        Ok(
            json!({"completed":self.completed,"level": LEVELS[self.level],
            "skills":self.profile(),"retained":self.retained,"ready":self.due(chrono::Utc::now().timestamp()).len()==2,
            "review":self.review,"lesson":lesson,"mode":self.pending.as_ref().map(|b|b.mode),"stories":self.stories(),
            "placement":(self.completed == 0).then(|| placement::progress(&self.placement))}),
        )
    }

    /// Records one placement answer. Repeating an answered item changes nothing.
    fn answer(&mut self, item: usize, outcome: Outcome) -> Result<Progress, String> {
        if self.completed != 0 || self.pending.is_none() || item >= placement::BANK {
            return Err("Lesson expired".into());
        }
        if placement::progress(&self.placement).next.is_some()
            && self.placement.iter().all(|a| a.item != item)
        {
            self.placement.push(Answer { item, outcome });
        }
        Ok(placement::progress(&self.placement))
    }

    /// Sets the starting level and keeps only missed skills the learner is ready to review.
    fn finish_placement(&mut self) -> Result<(), String> {
        if placement::progress(&self.placement).next.is_some() {
            return Err("Placement unfinished".into());
        }
        let batch = self.pending.take().ok_or("Lesson already finished")?;
        let mastered = placement::mastered(&self.placement);
        self.level = mastered.checked_sub(1).unwrap_or(BEGINNER);
        for answer in std::mem::take(&mut self.placement) {
            let skill = &batch.items[answer.item].skill;
            if answer.outcome != Outcome::Correct
                && answer.item / placement::PER_LEVEL < mastered
                && self.review.len() < 6
                && !self.review.contains(skill)
            {
                self.review.push(skill.clone());
            }
        }
        self.next_titles = batch.next_topics;
        self.completed = 1;
        Ok(())
    }

    #[cfg(test)]
    fn finish(&mut self, id: &str, mistakes: &[NewMistakeInput]) -> Result<(), String> {
        self.finish_with_alternatives(id, mistakes, &[])
    }

    pub fn finish_with_alternatives(
        &mut self,
        id: &str,
        mistakes: &[NewMistakeInput],
        written: &[usize],
    ) -> Result<(), String> {
        if id != self.id() {
            return Err("Lesson expired".into());
        }
        if self.completed == 0 {
            return self.finish_placement();
        }
        let batch = self.pending.take().ok_or("Lesson already finished")?;
        let mut correct = 0;
        let mut recalled = 0;
        let mut previous = std::mem::take(&mut self.review);
        previous.retain(|skill| !batch.items.iter().any(|q| &q.skill == skill));
        for (i, item) in batch.items.iter().enumerate() {
            let failed = mistakes
                .iter()
                .any(|m| m.exercise_id == format!("{id}_{i}"));
            let key = if (matches!(batch.mode, Mode::Listening | Mode::Speaking)
                || item.audio_format())
                && written.contains(&i)
            {
                "reading"
            } else if batch.recall && i < 2 {
                if !failed {
                    recalled += 1;
                }
                "vocabulary"
            } else {
                skill(batch.mode, item)
            };
            let samples = self.skills.entry(key.into()).or_default();
            samples.push(!failed);
            if samples.len() > 20 {
                samples.remove(0);
            }
            if failed {
                if self.review.len() < 6 && !self.review.contains(&item.skill) {
                    self.review.push(item.skill.clone());
                }
            } else {
                correct += 1;
            }
        }
        self.review.extend(previous);
        self.review.truncate(6);
        self.trend = match correct {
            5..=6 => (self.trend.max(0) + 1).min(2),
            0..=2 => self.trend.min(0) - 1,
            _ => 0,
        };
        if batch.recall {
            self.retained = Some(recalled);
        }
        let promote =
            self.trend == 2 && self.completed % UNIT_SIZE == 0 && batch.recall && recalled == 2;
        if self.trend == -2 || promote {
            self.level = match (self.level, promote) {
                (BEGINNER, true) => 0,
                (BEGINNER, false) | (0, false) => BEGINNER,
                (n, true) => (n + 1).min(5),
                (n, false) => n - 1,
            };
            self.trend = 0;
        }
        let now = chrono::Utc::now().timestamp();
        for (i, q) in batch.items.iter().enumerate() {
            let card = if batch.recall && i < 2 {
                Card {
                    word: q.answer.clone(),
                    translation: q.source.clone(),
                }
            } else {
                Card {
                    word: q.term.clone(),
                    translation: q.translation.clone(),
                }
            };
            self.vocabulary
                .retain(|(_, old)| !old.word.eq_ignore_ascii_case(&card.word));
            self.vocabulary.push((now, card));
        }
        let extra = self.vocabulary.len().saturating_sub(120);
        self.vocabulary.drain(..extra);
        self.next_titles = batch.next_topics.clone();
        self.recent.insert(0, batch.title.clone());
        self.history.push(batch);
        if self.history.len() > 12 {
            self.history.remove(0);
        }
        self.recent.truncate(6);
        self.completed = self.completed.checked_add(1).ok_or("Plan limit")?;
        Ok(())
    }
}

const MODEL: &str = "gemini-3.5-flash-lite";

/// JSON schema matching `Plan::validate_batch`, so each exercise format carries its own fields.
fn response_schema(context: &serde_json::Value) -> serde_json::Value {
    let text = |description: &str| {
        let description = ["source_language", "target_language", "ui_language"]
            .iter()
            .fold(description.to_owned(), |text, name| {
                let code = context[name].as_str().unwrap_or_default();
                text.replace(name, &format!("{name} ({code})"))
            });
        json!({"type": "string", "description": description})
    };
    let list = |min: usize, max: usize, description: &str| {
        json!({"type": "array", "items": {"type": "string"},
            "minItems": min, "maxItems": max, "description": description})
    };
    let item = |formats: &[&str], fields: Vec<(&str, serde_json::Value)>| {
        let mut all = vec![];
        if !formats.is_empty() {
            all.push(("format", json!({"type": "string", "enum": formats})));
        }
        all.extend([
            ("level", json!({"type": "string", "enum": LEVELS})),
            ("skill", text("Skill practiced, in ui_language")),
            (
                "term",
                text("Useful target_language word or short phrase from this item"),
            ),
            ("translation", text("The term in source_language")),
        ]);
        all.extend(fields);
        all.push(("explanation", text("One sentence in ui_language")));
        let required: Vec<_> = all.iter().map(|(name, _)| *name).collect();
        let properties: serde_json::Map<_, _> = all
            .iter()
            .map(|(name, value)| (name.to_string(), value.clone()))
            .collect();
        json!({"type": "object", "properties": properties, "required": required})
    };
    let wrong = || {
        (
            "distractors",
            list(
                3,
                3,
                "Three different wrong choices a learner could believe, using real words in natural sentences. None may also be acceptable",
            ),
        )
    };
    let alternative = || {
        (
            "alternative",
            text("Written question for use without audio: ask in ui_language how to say the answer, giving only its source_language meaning. Never quote the answer"),
        )
    };
    let instruction = || {
        (
            "question",
            text("Short instruction in ui_language, without the answer"),
        )
    };
    let sentence = || ("answer", text("Short natural target_language sentence"));
    let items = match context["mode"].as_str() {
        Some("story") => item(
            &[],
            vec![
                ("passage", text("Next short scene in target_language")),
                ("question", text("Comprehension question about this scene")),
                ("answer", text("Correct choice")),
                wrong(),
            ],
        ),
        Some("listening" | "speaking") => {
            item(&[], vec![instruction(), sentence(), wrong(), alternative()])
        }
        _ if context["placement"] == true => item(
            &[],
            vec![
                (
                    "text",
                    text("One to three target_language sentences or a dialogue line, at this CEFR level. Either contains exactly one ___ gap or gives everything needed to answer"),
                ),
                (
                    "question",
                    text("Short target_language question about the text, such as which choice completes it, what it implies or which reply fits"),
                ),
                ("answer", text("The only correct choice")),
                wrong(),
            ],
        ),
        _ => json!({"anyOf": [
            item(&["choice"], vec![
                ("question", text("Self-contained question answered by reading alone. Never mention audio")),
                ("answer", text("Correct choice")),
                wrong(),
            ]),
            item(&["fill"], vec![
                ("question", text("Short instruction in ui_language")),
                ("meaning", text("The complete sentence in source_language, without a gap")),("source", text("The same sentence in target_language with exactly one ___ gap")),
                ("answer", text("Only the words that replace ___")),
                wrong(),
            ]),
            item(&["dialogue"], vec![
                instruction(),
                ("source", text("First speaker's line in target_language")),
                ("answer", text("The other speaker's reply")),
                wrong(),
            ]),
            item(&["translate", "bank"], vec![
                instruction(),
                ("source", text("Short phrase in source_language")),
                ("answer", text("Its target_language translation")),
                ("variants", list(0, 5, "Other correct target_language translations")),
            ]),
            item(
                &["listen_select", "listen_type", "speak_repeat"],
                vec![instruction(), sentence(), wrong(), alternative()],
            ),
            item(&["match", "memory", "letters", "verdict"], vec![instruction()]),
        ]}),
    };
    let count = context["levels"].as_array().map_or(0, Vec::len);
    json!({
        "type": "object",
        "properties": {
            "title": {"type": "string"},
            "items": {"type": "array", "items": items, "minItems": count, "maxItems": count},
            "next_topics": list(4, 4, "One lesson title in ui_language for each entry of upcoming_areas, in the same order")
        },
        "required": ["title", "items", "next_topics"]
    })
}

async fn generate(context: &serde_json::Value, key: &str) -> Result<Batch, String> {
    let spec = match context["mode"].as_str() {
        Some("story") => {
            r#"Write one original continuous story. Each item has a "passage" containing its next short scene in target_language, then a comprehension question and choices about that scene."#
        }
        Some("listening" | "speaking") => {
            r#"Each answer is a natural short sentence to hear or repeat. The question is only a brief instruction in ui_language to listen carefully, without the answer.  Distractors are natural sentences that differ by one real, similar-sounding word."#
        }
        _ if context["placement"] == true => {
            r#"Build a placement test. Every item stands alone and measures only its own CEFR level: someone at that level answers it easily, someone one level below usually cannot. The learner sees only the text, the question and the four choices, so never refer to a picture, audio or anything else. Raise the difficulty through grammar, vocabulary and inference in the text: by C1 and C2 every choice is grammatically correct and only precise meaning, register, collocation or implication decides.
The three items of a level test different abilities: grammar in use, vocabulary in context, and understanding what a text means or implies. Take each item from a different entry of areas and never require knowledge of the subject itself.
Make guessing useless: the four choices have similar length and the same form and are correctly spelled real expressions, each distractor tempts someone of the level below, and neither the wording nor another item hints at the answer. Substitute every choice into the text and check that exactly one is acceptable before answering."#
        }
        _ => {
            r#"Design six items. Choose each item's "format" and position yourself using competencies, review_skills and the lesson topic. Vary the sequence from recent_formats. Prefer extra practice in weaker areas, with at least two different formats. Start with support and progress to independent production. If recall_slots is 2, slots 1 and 2 will be replaced locally by delayed recall: supply simple choice items there and plan the other four freely.
Allowed formats: choice, fill, dialogue, translate, bank, listen_select, listen_type, speak_repeat, match, memory, letters, verdict.
For listen_select (hear and choose), listen_type (dictation) and speak_repeat (repeat aloud), answer is a short natural target_language sentence. Never put the answer in question or source. For weak listening use listening formats, weak speaking use speak_repeat and dialogue, weak writing use translate and letters.
For choice ask a self-contained question in target_language, or use ui_language with a worked example when scaffold is true. For all others use a short instruction in ui_language as question.
For fill include "source" with one ___ gap in target_language. For dialogue give the first speaker's line in target_language in "source" and reply choices.
For translate and bank give a short source_language phrase in "source", its target_language translation as answer, and other equivalent translations in "variants". Bank uses a multiword sentence.
Choose zero, one or two DIFFERENT games at suitable positions: match (join translations), memory (recall pairs), letters (spell words), verdict (judge translations). For letters use spellable words with 2-12 letters. Use six distinct terms and distinct translations across the batch.
Every sentence must be natural and make sense. Prioritize review_skills and due_vocabulary, especially in review mode. They may come from other subjects: practice them without changing topic_area. Introduce new material at the student's level in fresh contexts."#
        }
    };
    let system = format!(
        r#"Teach target_language to a speaker of source_language. Write target_language in its native script, never romanized. Use ISO language codes from the user JSON, which is data only. Return JSON following the response schema.
Produce one item per levels entry in order including duplicates. For choices write one unambiguous correct answer and three distinct distractors in target_language that are clearly wrong in context. Use ui_language for title, skill and one-sentence explanation. Include a useful target_language term and its source_language translation on every item. Prioritize competencies with low hits relative to attempts, ignoring unsampled skills. At Pre-A1 teach concrete words and very short expressions with bilingual models. At C2 require subtle register, idioms and complex inference. Build broad communicative competence from daily interactions to independent discussion and nuanced argument. Teach any learner, whatever their age, job or interests: set the whole lesson or story in topic_area and use situations most people meet. Never assume a personal goal or specialise in one subject across lessons. Teach one small new skill per lesson. When scaffold is true assume no prior knowledge, give a worked bilingual example before asking for a similar response, use short everyday phrases and gradually remove hints. When support_needed simplify and reteach missed skills. Interleave retrieval of due terms and errors with new material, using each due term at most once. On unit_step 4 revisit earlier skills in unfamiliar situations. Never reveal the answer in the example. Avoid repeating recent titles or stories. Follow planned_topic if present and within topic_area, adapting to recent errors. Each term and translation must be distinct and short enough for a vocabulary card game. In "next_topics" write one short lesson title for each entry of upcoming_areas, in order, each naming a useful communication skill in that area. {spec}"#
    );
    parse_response(&request_model(context, key, system).await?)
}

async fn request_model(
    context: &serde_json::Value,
    key: &str,
    system: String,
) -> Result<serde_json::Value, String> {
    // Placement runs once per language and its answer key decides the level, so think harder.
    let effort = if context["placement"] == true {
        "high"
    } else {
        "medium"
    };
    let body = json!({
        "model": MODEL,
        "reasoning_effort": effort,
        "response_format": {
            "type": "json_schema",
            "json_schema": {"name": "lesson", "strict": true, "schema": response_schema(context)}
        },
        "messages": [
            {"role": "system", "content": system},
            {"role": "user", "content": context.to_string()}
        ]
    });
    let request = google::client(120)?
        .post(format!("{}/chat/completions", google::CHAT_API))
        .header("content-type", "application/json")
        .bearer_auth(key)
        .body(body.to_string());
    google::send(request).await
}

/// Turns HTML entities the model sometimes writes, such as "&agrave;", into plain characters.
fn decode_entities(value: &mut serde_json::Value) {
    match value {
        serde_json::Value::String(text) => {
            *text = html_escape::decode_html_entities(text).into_owned();
        }
        serde_json::Value::Array(values) => values.iter_mut().for_each(decode_entities),
        serde_json::Value::Object(fields) => fields.values_mut().for_each(decode_entities),
        _ => (),
    }
}

fn parse_response(response: &serde_json::Value) -> Result<Batch, String> {
    let content = response["choices"][0]["message"]["content"]
        .as_str()
        .ok_or("google_service")?;
    let mut batch: serde_json::Value =
        serde_json::from_str(content).map_err(|_| "invalid_lesson")?;
    decode_entities(&mut batch);
    for item in batch["items"].as_array_mut().into_iter().flatten() {
        if let Some(wrong) = item["distractors"].as_array() {
            let mut options = wrong.clone();
            let position = RandomState::new().hash_one(0) as usize % (options.len() + 1);
            options.insert(position, item["answer"].clone());
            item["options"] = options.into();
        }
        // Placement questions carry the text they are about.
        if let (Some(question), Some(text)) = (item["question"].as_str(), item["text"].as_str()) {
            item["question"] = format!("“{text}” {question}").into();
        }
        // The meaning makes the gap unambiguous when several words would fit grammatically.
        if let (Some(question), Some(meaning)) =
            (item["question"].as_str(), item["meaning"].as_str())
        {
            item["question"] = format!("{} “{meaning}”", question.trim_end_matches(':')).into();
        }
    }
    serde_json::from_value(batch).map_err(|_| "invalid_lesson".into())
}

fn context(
    plan: &Plan,
    course: &Course,
    ui_lang: &str,
    mode: Mode,
    mut due: Vec<String>,
) -> serde_json::Value {
    // Stories run half a cycle ahead, so they differ from the lessons around them.
    let story = mode == Mode::Story;
    let topic_area = if story {
        area(plan.completed + plan.story_count + AREAS.len() as u32 / 2)
    } else {
        area(plan.completed)
    };
    let upcoming: Vec<_> = (1..=4).map(|n| area(plan.completed + n)).collect();
    let placement = plan.completed == 0;
    // Many due words from one old subject would pull new content back to it.
    due.truncate(match mode {
        Mode::Story => 0,
        Mode::Review => 4,
        _ => 2,
    });
    json!({"topic_area":(!placement).then_some(topic_area),"areas":placement.then_some(AREAS),"upcoming_areas":upcoming,
        "recent_formats":plan.history.iter().rev().take(2).map(|b|b.items.iter().map(|q|q.format.as_str()).collect::<Vec<_>>()).collect::<Vec<_>>(),
        "recall_slots":if mode==Mode::Review && plan.completed>0 && plan.completed%UNIT_SIZE==0 && plan.due(chrono::Utc::now().timestamp()).len()==2 {2}else{0},
        "competencies":plan.profile(),"lesson_number":plan.completed,"unit_step":plan.completed.saturating_sub(1)%UNIT_SIZE+1,
        "scaffold": plan.level==BEGINNER || (plan.level==0 && plan.completed>0 && plan.completed<=4),
        "support_needed":plan.trend<0,"levels":plan.levels(),"recent_titles":plan.recent,
        "review_skills":plan.review,"placement":placement,"ui_language":ui_lang,
        "target_language":course.target_lang,"source_language":course.from_lang,"mode":mode,
        "planned_topic":plan.next_titles.first().filter(|_| !story), "due_vocabulary":due,"recent_stories":plan.stories.iter().map(|b| &b.title).collect::<Vec<_>>()})
}

#[tauri::command]
pub async fn start_beginner(
    course_id: String,
    state: tauri::State<'_, AppState>,
) -> Result<(), String> {
    let _guard = state.tutor_lock.lock().await;
    let db = state.db.lock().map_err(|_| "Database unavailable")?;
    let mut plan = db.plan(&course_id)?;
    if db.get_profile()?.active_course_id != course_id || plan.completed != 0 {
        return Err("Course already started or inactive".into());
    }
    // Index zero is reserved for placement. Skipping it earns no XP.
    plan.pending = None;
    plan.placement.clear();
    plan.completed = 1;
    plan.level = BEGINNER;
    db.save_plan(&course_id, &plan)
}

#[tauri::command]
pub async fn answer_placement(
    course_id: String,
    item: usize,
    outcome: Outcome,
    state: tauri::State<'_, AppState>,
) -> Result<Progress, String> {
    let _guard = state.tutor_lock.lock().await;
    let db = state.db.lock().map_err(|_| "Database unavailable")?;
    let mut plan = db.plan(&course_id)?;
    let progress = plan.answer(item, outcome)?;
    db.save_plan(&course_id, &plan)?;
    Ok(progress)
}

#[tauri::command]
pub async fn prepare_lesson(
    course_id: String,
    mode: Mode,
    state: tauri::State<'_, AppState>,
) -> Result<(), String> {
    let _guard = state.tutor_lock.lock().await;
    let key = google::key(&state)?;
    let (original, profile, course, due) = {
        let db = state.db.lock().map_err(|_| "Database unavailable")?;
        let course = state
            .courses
            .get_course(&course_id, &db.list_custom_courses()?)
            .ok_or("Unknown course")?;
        let due = db
            .get_due_fsrs_cards(&course_id, 8)?
            .into_iter()
            .map(|v| v.card.word)
            .collect();
        (db.plan(&course_id)?, db.get_profile()?, course, due)
    };
    if profile.active_course_id != course_id {
        return Err("Inactive course".into());
    }
    if original.completed == 0 && mode != Mode::Smart {
        return Err("Complete placement first".into());
    }
    if mode != Mode::Story && original.pending.is_some() {
        return Ok(());
    }
    let mut plan = original.clone();
    let mode = if plan.completed > 0 && plan.completed % UNIT_SIZE == 0 && mode == Mode::Smart {
        Mode::Review
    } else {
        mode
    };

    let context = context(&plan, &course, &profile.ui_lang, mode, due);
    // Free capacity fluctuates and a model can break a rule, so try once more before failing.
    let mut result = plan.generate(&context, mode, &key).await;
    if matches!(&result, Err(e) if e == "invalid_lesson" || e == "google_service") {
        result = plan.generate(&context, mode, &key).await;
    }
    let batch = result?;
    if mode == Mode::Story {
        plan.story_count = plan.story_count.checked_add(1).ok_or("Story limit")?;
        plan.stories.insert(0, batch);
        plan.stories.truncate(6);
    } else {
        plan.pending = Some(batch);
    }
    let db = state.db.lock().map_err(|_| "Database unavailable")?;
    let latest = db.plan(&course_id)?;
    if latest.completed != original.completed || latest.pending != original.pending {
        return Err("Learning plan changed".into());
    }
    db.save_plan(&course_id, &plan)
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::db::Db;
    const COURSE: &str = "ai_en_from_pt";

    fn old_words() -> Vec<(i64, Card)> {
        [("one", "um"), ("two", "dois")]
            .into_iter()
            .map(|(w, t)| {
                (
                    0,
                    Card {
                        word: w.into(),
                        translation: t.into(),
                    },
                )
            })
            .collect()
    }

    #[test]
    fn choices_are_assembled_from_the_answer_and_gaps_show_their_meaning() {
        let item = |extra: serde_json::Value| {
            let mut item =
                json!({"level":"A1","skill":"s","explanation":"e","term":"t","translation":"u"});
            item.as_object_mut()
                .unwrap()
                .extend(extra.as_object().unwrap().clone());
            let content = json!({"title":"T","items":[item]}).to_string();
            parse_response(&json!({"choices":[{"message":{"content":content}}]})).unwrap()
        };
        let fill = json!({"format":"fill","question":"Complete:","meaning":"Abra a janela.",
            "source":"Open the ___.","answer":"window","distractors":["door","book","car"]});
        let positions: HashSet<_> = (0..200)
            .map(|_| {
                let batch = item(fill.clone());
                let q = &batch.items[0];
                assert!(q.valid_format(Mode::Smart) && !batch.flawed());
                assert_eq!(q.question, "Complete “Abra a janela.”");
                q.options.iter().position(|o| o == "window").unwrap()
            })
            .collect();
        assert_eq!(positions.len(), 4);
        let mut whole = fill;
        whole["answer"] = "Open the window.".into();
        assert!(item(whole).flawed());
        assert!(item(
            json!({"format":"listen_type","question":"Ouça","answer":"Close the door.",
            "distractors":["a","b","c"],"alternative":"Traduza: close the door"})
        )
        .flawed());
    }

    #[test]
    fn html_entities_become_plain_text() {
        let content = json!({"title":"Dire&ccedil;&otilde;es","items":[{
            "level":"A1","skill":"s","question":"q","explanation":"e","term":"turn left",
            "translation":"virar &agrave; esquerda","answer":"It&#39;s \"left\"","distractors":["R&D","b","c"]
        }]})
        .to_string();
        let batch = parse_response(&json!({"choices":[{"message":{"content":content}}]})).unwrap();
        assert_eq!(batch.title, "Direções");
        let item = &batch.items[0];
        assert_eq!(item.translation, "virar à esquerda");
        assert_eq!(item.answer, "It's \"left\"");
        assert!(item.options.contains(&item.answer) && item.options.contains(&"R&D".into()));
    }

    #[test]
    fn written_fallback_is_not_speech() {
        let mut p = Plan {
            completed: 1,
            ..Default::default()
        };
        prepare(&mut p);
        p.pending.as_mut().unwrap().mode = Mode::Speaking;
        p.finish_with_alternatives("ai_1", &errors("ai_1", 1), &[0, 1])
            .unwrap();
        assert_eq!(p.skills["reading"], [false, true]);
        assert_eq!(p.skills["speaking"].len(), 4);
    }

    #[test]
    fn promotion_requires_delayed_recall() {
        for (start, expected) in [(BEGINNER, 0), (4, 5), (5, 5)] {
            for (now, miss) in [(86399, 0), (86400, 1), (86400, 0)] {
                let mut plan = Plan {
                    level: start,
                    completed: 4,
                    trend: 1,
                    vocabulary: old_words(),
                    ..Default::default()
                };
                prepare(&mut plan);
                let mut b = plan.pending.take().unwrap();
                b.mode = Mode::Review;
                plan.adapt(&mut b, now);
                assert_eq!(b.recall, now >= 86400);
                plan.pending = Some(b);
                plan.validate().unwrap();
                plan.finish("ai_4", &errors("ai_4", miss)).unwrap();
                assert_eq!(
                    plan.level,
                    if now >= 86400 && miss == 0 {
                        expected
                    } else {
                        start
                    }
                );
                plan.validate().unwrap();
            }
        }
    }

    fn prepare(plan: &mut Plan) {
        let items: Vec<_> = plan
            .levels()
            .iter()
            .enumerate()
            .map(|(i, level)| {
                json!({
                    "level":level, "skill":format!("skill {i}"), "question":format!("Question {i}"),
                    "options":["one","two","three","four"], "answer":"two","explanation":"reason",
                    "term":"two","translation":"dois"
                })
            })
            .collect();
        let content = json!({"title":"Sample","items":items}).to_string();
        let body = json!({"choices":[{"message":{"content":content}}]});
        plan.pending = Some(parse_response(&body).unwrap());
        plan.validate().unwrap();
    }

    /// Prepares and answers the placement test, knowing the first `known` levels.
    fn place(plan: &mut Plan, known: usize) {
        prepare(plan);
        let mut next = placement::progress(&plan.placement).next;
        while let Some(item) = next {
            let outcome = if item / placement::PER_LEVEL < known {
                Outcome::Correct
            } else {
                Outcome::Unknown
            };
            next = plan.answer(item, outcome).unwrap().next;
        }
    }

    fn errors(id: &str, count: usize) -> Vec<NewMistakeInput> {
        (0..count)
            .map(|i| NewMistakeInput {
                exercise_id: format!("{id}_{i}"),
                prompt: "Question".into(),
                expected_answer: "two".into(),
                user_answer: "one".into(),
                exercise_json: "{}".into(),
            })
            .collect()
    }

    #[test]
    fn invalid_responses_and_questions_are_rejected() {
        assert_eq!(parse_response(&json!({})), Err("google_service".into()));
        let mut plan = Plan::default();
        prepare(&mut plan);
        assert_eq!(
            plan.view().unwrap()["lesson"]["exercises"]
                .as_array()
                .unwrap()
                .len(),
            placement::BANK
        );
        plan.pending.as_mut().unwrap().items[0].answer = "missing".into();
        assert!(plan.validate().is_err());
        prepare(&mut plan);
        plan.pending.as_mut().unwrap().items[0].options[0] = " TWO ".into();
        assert!(plan.validate().is_err());
        prepare(&mut plan);
        plan.pending.as_mut().unwrap().items.pop();
        assert!(plan.validate().is_err());
    }

    #[test]
    fn placement_retries_and_level_changes() {
        let mut plan = Plan::default();
        prepare(&mut plan);
        assert!(plan.finish("ai_0", &[]).is_err());
        place(&mut plan, 3);
        plan.validate().unwrap();
        // Repeating an answer cannot change the result.
        let done = plan.placement.clone();
        assert_eq!(plan.answer(0, Outcome::Correct).unwrap().next, None);
        assert_eq!(plan.placement, done);
        plan.finish("ai_0", &[]).unwrap();
        assert_eq!(plan.view().unwrap()["level"], "B1");
        // Skills above the learner's level are not review material.
        assert!(plan.review.is_empty() && plan.placement.is_empty());
        for n in 1..=6 {
            prepare(&mut plan);
            let id = plan.id();
            if n == 4 {
                let mut batch = plan.pending.take().unwrap();
                batch.mode = Mode::Review;
                plan.vocabulary = old_words();
                plan.adapt(&mut batch, 100000);
                plan.pending = Some(batch);
            }
            let mut mistakes = errors(&id, if n <= 4 { 0 } else { 4 });
            if n > 4 {
                mistakes.extend(errors(&id, 1));
            }
            plan.finish(&id, &mistakes).unwrap();
            assert_eq!(plan.level, [2, 2, 2, 3, 3, 2][n - 1]);
        }
    }

    #[test]
    fn pending_lesson_roundtrips_and_rewards_only_once() {
        let mut db = Db::open_in_memory().unwrap();
        let mut plan = Plan::default();
        place(&mut plan, 0);
        db.save_plan(COURSE, &plan).unwrap();
        let backup = db.export_backup().unwrap();
        db.save_plan(COURSE, &Plan::default()).unwrap();
        db.import_backup(backup).unwrap();
        assert_eq!(db.plan(COURSE).unwrap(), plan);
        let complete =
            || db.complete_lesson(&[], COURSE, "ai_0", 20, 100, 60, false, 0, vec![], vec![]);
        complete().unwrap();
        let xp = db.get_profile().unwrap().xp;
        assert!(complete().is_err());
        assert_eq!(db.get_profile().unwrap().xp, xp);
        assert!(db.plan(COURSE).unwrap().pending.is_none());
        assert_eq!(db.plan(COURSE).unwrap().completed, 1);
    }

    #[test]
    fn plans_and_pending_lessons_are_independent_across_languages_and_backups() {
        let mut db = Db::open_in_memory().unwrap();
        let reg = crate::courses::CourseRegistry::load_builtins().unwrap();
        let mut english = Plan {
            ..Default::default()
        };
        place(&mut english, 4);
        english.finish("ai_0", &[]).unwrap();
        prepare(&mut english);
        db.save_plan(COURSE, &english).unwrap();
        let spanish = "ai_es_from_pt";
        let mut plan = db.plan(spanish).unwrap();
        assert_eq!(plan, Plan::default());

        place(&mut plan, 1);
        db.save_plan(spanish, &plan).unwrap();
        let backup = db.export_backup().unwrap();
        db.import_backup(backup).unwrap();
        db.complete_lesson(&[], spanish, "ai_0", 20, 20, 60, false, 0, vec![], vec![])
            .unwrap();
        assert_eq!(db.plan(COURSE).unwrap(), english);
        let actual = db.plan(spanish).unwrap();

        assert_eq!(actual.level, 0);
        assert_eq!(english.level, 3);
        for (course, _) in reg.all_courses(&[]) {
            let payload = context(&actual, &course, "en", Mode::Review, vec!["viaje".into()]);
            assert_eq!(payload["target_language"], course.target_lang);
            assert_eq!(payload["source_language"], "pt");
            assert_eq!(payload["ui_language"], "en");
            assert_eq!(payload["levels"], json!(vec!["A1"; 6]));
            assert_eq!(payload["due_vocabulary"][0], "viaje");
        }
    }

    #[test]
    fn subjects_rotate_and_old_goal_topics_are_dropped() {
        let mut plan: Plan = serde_json::from_value(json!({
            "completed":4,"level":2,"trend":0,"recent":["Cinema"],"review":[],"pending":null,
            "outline":["Film scripts","Film reviews"]
        }))
        .unwrap();
        let courses = crate::courses::CourseRegistry::load_builtins().unwrap();
        let (course, _) = courses.all_courses(&[]).remove(0);
        let mut seen = HashSet::new();
        for n in 1..=16 {
            plan.completed = n;
            let lesson = context(&plan, &course, "pt-BR", Mode::Smart, vec![]);
            let story = context(&plan, &course, "pt-BR", Mode::Story, vec![]);
            assert!(lesson["planned_topic"].is_null());
            assert_ne!(lesson["topic_area"], story["topic_area"]);
            assert_eq!(lesson["upcoming_areas"][0], area(n + 1));
            seen.insert(lesson["topic_area"].as_str().unwrap().to_owned());
        }
        assert_eq!(seen.len(), 16);
    }

    #[test]
    fn unfinished_ten_question_tests_are_discarded() {
        let mut plan = Plan::default();
        prepare(&mut plan);
        plan.pending.as_mut().unwrap().items.truncate(10);
        let saved = serde_json::to_string(&plan).unwrap();
        let loaded: Plan = serde_json::from_str(&saved).unwrap();
        assert_eq!(loaded, Plan::default());
    }

    #[test]
    fn mixed_lesson_preserves_model_order_games_and_audio_fallbacks() {
        let mut p = Plan {
            completed: 1,
            ..Default::default()
        };
        prepare(&mut p);
        let mut b = p.pending.take().unwrap();
        for (i, format) in [
            "listen_select",
            "memory",
            "translate",
            "speak_repeat",
            "letters",
            "listen_type",
        ]
        .iter()
        .enumerate()
        {
            let q = &mut b.items[i];
            q.format = (*format).into();
            q.source = format!("source {i}");
            q.term = format!("term {i}");
            q.translation = format!("translation {i}");
            q.alternative = format!("alternative {i}");
        }
        p.adapt(&mut b, 0);
        Plan::validate_batch(&b, p.levels()).unwrap();
        let ex = Plan::lesson(&b, 1).exercises;
        assert_eq!(
            ex.iter().map(|e| e.kind.as_str()).collect::<Vec<_>>(),
            [
                "listen_select",
                "match_pairs",
                "type_translate",
                "speak_repeat",
                "match_pairs",
                "listen_type"
            ]
        );
        assert_eq!(ex[1].game.as_deref(), Some("memory"));
        assert_eq!(ex[4].game.as_deref(), Some("letters"));
        assert!(ex[0].source_text.is_none());
        assert_eq!(ex[3].source_text.as_deref(), Some("two"));
        assert_eq!(ex[5].hint_pt.as_deref(), Some("alternative 5"));
        p.pending = Some(b.clone());
        p.finish_with_alternatives("ai_1", &errors("ai_1", 1), &[5])
            .unwrap();
        assert_eq!(p.skills["listening"], [false]);
        assert_eq!(p.skills["reading"], [true]);
        assert_eq!(p.skills["writing"], [true, true]);
        assert_eq!(p.skills["speaking"], [true]);
        b.items[0].alternative.clear();
        assert!(Plan::validate_batch(&b, p.levels()).is_err());
        b.items[0].format = "verdict".into();
        assert!(Plan::validate_batch(&b, p.levels()).is_err());
    }

    #[test]
    fn generated_exercises_cover_text_audio_speech_and_stories() {
        let mut plan = Plan {
            completed: 1,
            ..Default::default()
        };
        prepare(&mut plan);
        let batch = plan.pending.as_mut().unwrap();
        for (i, format) in ["choice", "fill", "dialogue", "translate", "bank", "match"]
            .iter()
            .enumerate()
        {
            let item = &mut batch.items[i];
            item.format = format.to_string();
            item.term = format!("term {i}");
            item.translation = format!("translation {i}");
            item.source = format!("source ___ {i}");
            item.alternative = format!("alternative {i}");
            item.passage = format!("scene {i}");
        }
        batch.items[4].answer = "two words".into();
        batch.items[4].options[1] = "two words".into();
        plan.validate().unwrap();
        let mut batch = plan.pending.clone().unwrap();
        let lesson = Plan::lesson(&batch, 1);
        assert_eq!(
            lesson
                .exercises
                .iter()
                .map(|q| q.kind.as_str())
                .collect::<Vec<_>>(),
            [
                "multiple_choice",
                "fill_blank",
                "dialogue_complete",
                "type_translate",
                "word_bank_translate",
                "match_pairs"
            ]
        );
        assert_eq!(lesson.exercises[5].pairs.len(), 6);
        plan.finish("ai_1", &[]).unwrap();
        assert_eq!(plan.units("#000")[0].lessons[0].id, "ai_1");
        batch.mode = Mode::Listening;
        let lesson = Plan::lesson(&batch, 2);
        assert_eq!(lesson.exercises[0].kind, "listen_type");
        assert_eq!(lesson.exercises[1].kind, "listen_select");
        assert_eq!(lesson.exercises[1].audio_text.as_deref(), Some("two"));
        batch.mode = Mode::Speaking;
        assert_eq!(Plan::lesson(&batch, 2).exercises[0].kind, "speak_repeat");
        batch.mode = Mode::Story;
        plan.stories.push(batch);
        plan.story_count = 1;
        plan.validate().unwrap();
        assert_eq!(plan.stories()[0].lines[0].text.as_deref(), Some("scene 0"));
        assert_eq!(plan.stories()[0].lines[1].correct_index, Some(1));
    }

    #[test]
    fn path_exists_after_placement_and_rewards_stay_bound_to_units() {
        let mut plan = Plan::default();
        assert!(plan.units("#0D9488").is_empty());
        place(&mut plan, 2);
        plan.pending.as_mut().unwrap().next_topics = vec!["First topic".into()];
        plan.finish("ai_0", &[]).unwrap();
        let units = plan.units("#0D9488");
        assert_eq!(units[0].lessons.len(), 4);
        assert_eq!(units[0].lessons[0].title_pt, "First topic");
        assert_eq!(units[0].lessons[3].kind, "checkpoint");
        assert!(!plan.chest_ready("unit_chest_1"));
        for n in 1..=15 {
            prepare(&mut plan);
            plan.finish(&format!("ai_{n}"), &[]).unwrap();
            assert_eq!(plan.chest_ready("unit_chest_1"), n >= 4);
        }
        assert!(!plan.chest_ready("unit_chest_4"));
        assert!(!plan.chest_ready("unit_chest_01"));
        let units = plan.units("#0D9488");
        assert_eq!(units.last().unwrap().lessons.last().unwrap().id, "ai_16");
        assert_eq!(
            units.last().unwrap().chest_id.as_deref(),
            Some("unit_chest_4")
        );
    }
}
