use serde::{Deserialize, Serialize};
use std::collections::HashMap;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Course {
    pub id: String,
    pub title_pt: String,
    pub title_en: String,
    pub description_pt: String,
    pub description_en: String,
    pub from_lang: String,
    pub target_lang: String,
    pub tts_lang: String,
    pub asr_lang: String,
    pub flag: String,
    pub accent_color: String,
    pub cefr_range: String,
    pub units: Vec<Unit>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CourseSummary {
    pub id: String,
    pub title_pt: String,
    pub title_en: String,
    pub description_pt: String,
    pub description_en: String,
    pub from_lang: String,
    pub target_lang: String,
    pub tts_lang: String,
    pub asr_lang: String,
    pub flag: String,
    pub accent_color: String,
    pub cefr_range: String,
    pub unit_count: usize,
    pub lesson_count: usize,
    pub story_count: usize,
    pub is_custom: bool,
}

impl Course {
    pub fn to_summary(&self, is_custom: bool) -> CourseSummary {
        let lesson_count = self.units.iter().map(|u| u.lessons.len()).sum();
        let story_count = self.units.iter().filter(|u| u.story.is_some()).count();
        CourseSummary {
            id: self.id.clone(),
            title_pt: self.title_pt.clone(),
            title_en: self.title_en.clone(),
            description_pt: self.description_pt.clone(),
            description_en: self.description_en.clone(),
            from_lang: self.from_lang.clone(),
            target_lang: self.target_lang.clone(),
            tts_lang: self.tts_lang.clone(),
            asr_lang: self.asr_lang.clone(),
            flag: self.flag.clone(),
            accent_color: self.accent_color.clone(),
            cefr_range: self.cefr_range.clone(),
            unit_count: self.units.len(),
            lesson_count,
            story_count,
            is_custom,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Unit {
    pub id: String,
    pub number: u32,
    #[serde(default = "default_section")]
    pub section: u32,
    #[serde(default)]
    pub section_title_pt: String,
    #[serde(default)]
    pub section_title_en: String,
    #[serde(default = "default_cefr")]
    pub cefr: String,
    pub title_pt: String,
    pub title_en: String,
    pub subtitle_pt: String,
    pub subtitle_en: String,
    pub theme_color: String,
    pub guidebook: Guidebook,
    pub lessons: Vec<Lesson>,
    pub chest_id: Option<String>,
    pub story: Option<Story>,
}

fn default_section() -> u32 {
    1
}

fn default_cefr() -> String {
    "A1".to_string()
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Guidebook {
    pub overview_pt: String,
    pub overview_en: String,
    pub tips: Vec<GuidebookTip>,
    pub key_phrases: Vec<GuidebookPhrase>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct GuidebookTip {
    pub title_pt: String,
    pub title_en: String,
    pub body_pt: String,
    pub body_en: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct GuidebookPhrase {
    pub target: String,
    pub phonetic: String,
    pub translation_pt: String,
    pub translation_en: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Lesson {
    pub id: String,
    pub title_pt: String,
    pub title_en: String,
    pub kind: String, // "skill" | "review" | "practice"
    pub icon: String,
    pub xp_reward: i64,
    pub vocab_items: Vec<VocabItem>,
    pub exercises: Vec<Exercise>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct VocabItem {
    pub word: String,
    pub translation: String,
    pub phonetic: String,
    pub example_sentence: String,
    pub example_translation: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PairItem {
    pub left: String,
    pub right: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ChoiceOption {
    pub text: String,
    #[serde(default)]
    pub icon: Option<String>,
    #[serde(default)]
    pub subtext: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize, Default)]
pub struct Exercise {
    pub id: String,
    /// "word_bank_translate" | "multiple_choice" | "listen_select" | "listen_type"
    /// | "speak_repeat" | "match_pairs" | "fill_blank" | "type_translate" | "dialogue_complete"
    pub kind: String,
    pub prompt_pt: String,
    pub prompt_en: String,
    #[serde(default)]
    pub source_text: Option<String>,
    #[serde(default)]
    pub audio_text: Option<String>,
    #[serde(default)]
    pub phonetic: Option<String>,
    #[serde(default)]
    pub speaker_name: Option<String>,
    #[serde(default)]
    pub speaker_voice_id: Option<i32>,
    #[serde(default)]
    pub reply_prefix: Option<String>,
    #[serde(default)]
    pub options: Vec<ChoiceOption>,
    #[serde(default)]
    pub word_bank: Vec<String>,
    #[serde(default)]
    pub pairs: Vec<PairItem>,
    #[serde(default)]
    pub accepted_answers: Vec<String>,
    #[serde(default)]
    pub hint_pt: Option<String>,
    #[serde(default)]
    pub hint_en: Option<String>,
    #[serde(default)]
    pub explanation_pt: Option<String>,
    #[serde(default)]
    pub explanation_en: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Story {
    pub id: String,
    pub title_pt: String,
    pub title_en: String,
    pub subtitle_pt: String,
    pub subtitle_en: String,
    pub icon: String,
    pub duration_min: u32,
    pub xp_reward: i64,
    pub lines: Vec<StoryLine>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct StoryLine {
    pub id: String,
    pub kind: String, // "narration" | "dialogue" | "question" | "match"
    #[serde(default)]
    pub speaker: Option<String>,
    #[serde(default)]
    pub speaker_avatar: Option<String>,
    #[serde(default)]
    pub voice_id: Option<i32>,
    #[serde(default)]
    pub text: Option<String>,
    #[serde(default)]
    pub translation_pt: Option<String>,
    #[serde(default)]
    pub translation_en: Option<String>,
    #[serde(default)]
    pub question_pt: Option<String>,
    #[serde(default)]
    pub question_en: Option<String>,
    #[serde(default)]
    pub options: Vec<String>,
    #[serde(default)]
    pub correct_index: Option<usize>,
    #[serde(default)]
    pub pairs: Vec<PairItem>,
}

pub struct CourseRegistry {
    builtin: HashMap<String, Course>,
    order: Vec<String>,
}

impl CourseRegistry {
    pub fn add_tutor(&mut self) {
        let mut course = self.builtin["en_from_pt"].clone();
        course.id = crate::tutor::COURSE.into();
        course.title_pt = "Inglês com IA".into();
        course.title_en = "English with AI".into();
        course.description_pt = "Teste de nível e lições adaptadas ao seu objetivo.".into();
        course.description_en = "Placement test and lessons tailored to your goal.".into();
        course.cefr_range = "A1 – C1".into();
        course.units.clear();
        self.order.insert(1, course.id.clone());
        self.builtin.insert(course.id.clone(), course);
    }

    pub fn load_builtins() -> Result<Self, String> {
        let raw_packs = [
            include_str!("../../courses/en_from_pt.json"),
            include_str!("../../courses/es_from_pt.json"),
            include_str!("../../courses/fr_from_pt.json"),
            include_str!("../../courses/ja_from_pt.json"),
        ];

        let mut builtin = HashMap::new();
        let mut order = Vec::new();
        for raw in raw_packs {
            let course: Course =
                serde_json::from_str(raw).map_err(|e| format!("Invalid course JSON: {e}"))?;
            order.push(course.id.clone());
            builtin.insert(course.id.clone(), course);
        }
        Ok(Self { builtin, order })
    }

    pub fn validate_course_json(raw: &str) -> Result<Course, String> {
        let course: Course =
            serde_json::from_str(raw).map_err(|e| format!("Invalid course JSON schema: {e}"))?;
        use std::collections::HashSet;

        fn add_id<'a>(seen: &mut HashSet<&'a str>, id: &'a str) -> Result<(), String> {
            if id.is_empty() || id.len() > 128 || id.trim() != id || !seen.insert(id) {
                return Err(format!("Invalid or duplicate course item ID: {id}"));
            }
            Ok(())
        }

        if course.id.trim().is_empty() || course.id.len() > 128 || course.units.is_empty() {
            return Err("Course must have a valid ID and at least one unit.".into());
        }
        if matches!(
            course.id.as_str(),
            crate::tutor::COURSE | "en_from_pt" | "es_from_pt" | "fr_from_pt" | "ja_from_pt"
        ) {
            return Err("Custom course ID is reserved for a bundled course".into());
        }
        let mut units = HashSet::new();
        let mut lessons = HashSet::new();
        let mut exercises = HashSet::new();
        let mut stories = HashSet::new();
        let mut chests = HashSet::new();
        for unit in &course.units {
            add_id(&mut units, &unit.id)?;
            if let Some(chest_id) = &unit.chest_id {
                add_id(&mut chests, chest_id)?;
            }
            if unit.lessons.is_empty() {
                return Err(format!(
                    "Unit '{}' must contain at least one lesson.",
                    unit.id
                ));
            }
            for lesson in &unit.lessons {
                add_id(&mut lessons, &lesson.id)?;
                if lesson.exercises.is_empty() || !(1..=10_000).contains(&lesson.xp_reward) {
                    return Err(format!(
                        "Lesson '{}' has no exercises or an invalid XP reward",
                        lesson.id
                    ));
                }
                for exercise in &lesson.exercises {
                    add_id(&mut exercises, &exercise.id)?;
                    let valid = match exercise.kind.as_str() {
                        "multiple_choice" | "listen_select" | "fill_blank"
                        | "dialogue_complete" => {
                            exercise.options.len() >= 2
                                && exercise.options.iter().any(|option| {
                                    exercise.accepted_answers.iter().any(|answer| {
                                        answer.trim().to_lowercase()
                                            == option.text.trim().to_lowercase()
                                    })
                                })
                        }
                        "word_bank_translate" => {
                            !exercise.word_bank.is_empty() && !exercise.accepted_answers.is_empty()
                        }
                        "match_pairs" => !exercise.pairs.is_empty(),
                        "type_translate" | "listen_type" => !exercise.accepted_answers.is_empty(),
                        "speak_repeat" => exercise
                            .source_text
                            .as_ref()
                            .or(exercise.audio_text.as_ref())
                            .is_some_and(|text| !text.trim().is_empty()),
                        _ => false,
                    };
                    if !valid {
                        return Err(format!("Invalid exercise '{}'", exercise.id));
                    }
                }
            }
            if let Some(story) = &unit.story {
                add_id(&mut stories, &story.id)?;
                if story.lines.is_empty() || !(1..=10_000).contains(&story.xp_reward) {
                    return Err(format!("Invalid story '{}'", story.id));
                }
                let mut lines = HashSet::new();
                for line in &story.lines {
                    add_id(&mut lines, &line.id)?;
                    let valid = match line.kind.as_str() {
                        "narration" | "dialogue" => line
                            .text
                            .as_ref()
                            .is_some_and(|text| !text.trim().is_empty()),
                        "question" => line
                            .correct_index
                            .is_some_and(|idx| idx < line.options.len()),
                        "match" => !line.pairs.is_empty(),
                        _ => false,
                    };
                    if !valid {
                        return Err(format!("Invalid story line '{}'", line.id));
                    }
                }
            }
        }
        Ok(course)
    }

    pub fn all_courses(&self, custom_raw: &[(String, String, i64)]) -> Vec<(Course, bool)> {
        let mut out = Vec::new();
        for id in &self.order {
            if let Some(c) = self.builtin.get(id) {
                out.push((c.clone(), false));
            }
        }
        for (_cid, raw, _) in custom_raw {
            if let Ok(c) = serde_json::from_str::<Course>(raw) {
                if !self.builtin.contains_key(&c.id) {
                    out.push((c, true));
                }
            }
        }
        out
    }

    pub fn get_course(&self, id: &str, custom_raw: &[(String, String, i64)]) -> Option<Course> {
        if let Some(c) = self.builtin.get(id) {
            return Some(c.clone());
        }
        for (_cid, raw, _) in custom_raw {
            if let Ok(c) = serde_json::from_str::<Course>(raw) {
                if c.id == id {
                    return Some(c);
                }
            }
        }
        None
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::HashSet;

    #[test]
    fn bundled_custom_template_passes_validation_and_builtin_ids_are_reserved() {
        let template = include_str!("../../courses/custom_course_template.json");
        assert!(CourseRegistry::validate_course_json(template).is_ok());
        let reserved = template.replacen("custom_it_from_pt", "en_from_pt", 1);
        assert!(CourseRegistry::validate_course_json(&reserved).is_err());
    }

    #[test]
    fn all_embedded_courses_are_valid_and_complete() {
        let reg = CourseRegistry::load_builtins().expect("load builtin courses");
        let courses = reg.all_courses(&[]);
        assert_eq!(courses.len(), 4);
        let mut all_unit_ids = HashSet::new();
        let mut all_lesson_ids = HashSet::new();
        let mut all_exercise_ids = HashSet::new();
        let mut all_story_ids = HashSet::new();
        for (course, is_custom) in &courses {
            assert!(!is_custom);
            assert!(!course.units.is_empty());
            for unit in &course.units {
                assert!(!unit.id.trim().is_empty());
                assert!(
                    all_unit_ids.insert(unit.id.clone()),
                    "Duplicate unit id '{}' in course '{}'",
                    unit.id,
                    course.id
                );
                assert!(unit.section >= 1);
                assert!(!unit.cefr.trim().is_empty());
                assert!(!unit.lessons.is_empty());
                assert!(!unit.guidebook.key_phrases.is_empty());
                if let Some(story) = &unit.story {
                    assert!(!story.id.trim().is_empty());
                    assert!(
                        all_story_ids.insert(story.id.clone()),
                        "Duplicate story id '{}' in course '{}'",
                        story.id,
                        course.id
                    );
                }
                for lesson in &unit.lessons {
                    assert!(!lesson.id.trim().is_empty());
                    assert!(
                        all_lesson_ids.insert(lesson.id.clone()),
                        "Duplicate lesson id '{}' in course '{}'",
                        lesson.id,
                        course.id
                    );
                    assert!(
                        lesson.exercises.len() >= 4,
                        "Lesson {} in {} should have at least 4 exercises",
                        lesson.id,
                        course.id
                    );
                    for ex in &lesson.exercises {
                        assert!(!ex.id.trim().is_empty());
                        assert!(
                            all_exercise_ids.insert(ex.id.clone()),
                            "Duplicate exercise id '{}' in course '{}'",
                            ex.id,
                            course.id
                        );
                        assert!(
                            !ex.prompt_pt.trim().is_empty() && !ex.prompt_en.trim().is_empty(),
                            "Exercise {} in {} must have non-empty prompts",
                            ex.id,
                            course.id
                        );
                        match ex.kind.as_str() {
                            "match_pairs" => {
                                assert!(
                                    !ex.pairs.is_empty()
                                        && ex.pairs.iter().all(|p| !p.left.trim().is_empty()
                                            && !p.right.trim().is_empty()),
                                    "match_pairs exercise {} in {} must have non-empty pairs",
                                    ex.id,
                                    course.id
                                );
                            }
                            "multiple_choice" | "listen_select" | "fill_blank"
                            | "dialogue_complete" => {
                                assert!(
                                    !ex.options.is_empty(),
                                    "Choice exercise {} in {} must have options",
                                    ex.id,
                                    course.id
                                );
                                assert!(
                                    !ex.accepted_answers.is_empty()
                                        && ex.accepted_answers.iter().all(|a| !a.trim().is_empty()),
                                    "Choice exercise {} in {} must have accepted_answers",
                                    ex.id,
                                    course.id
                                );
                            }
                            _ => {
                                assert!(
                                    !ex.accepted_answers.is_empty()
                                        && ex.accepted_answers.iter().all(|a| !a.trim().is_empty()),
                                    "Exercise {} in {} must have accepted_answers",
                                    ex.id,
                                    course.id
                                );
                            }
                        }
                    }
                }
            }
        }
    }

    #[test]
    fn validate_course_json_defaults_section_and_cefr() {
        let custom_json = r##"{
            "id": "custom_it",
            "title_pt": "Italiano",
            "title_en": "Italian",
            "description_pt": "Curso customizado",
            "description_en": "Custom course",
            "from_lang": "pt",
            "target_lang": "it",
            "tts_lang": "it",
            "asr_lang": "it",
            "flag": "it",
            "accent_color": "#10B981",
            "cefr_range": "A1",
            "units": [
                {
                    "id": "custom_u1",
                    "number": 1,
                    "title_pt": "Unidade 1",
                    "title_en": "Unit 1",
                    "subtitle_pt": "Sub",
                    "subtitle_en": "Sub",
                    "theme_color": "#10B981",
                    "guidebook": {
                        "overview_pt": "Resumo",
                        "overview_en": "Overview",
                        "tips": [],
                        "key_phrases": []
                    },
                    "lessons": [
                        {
                            "id": "custom_u1_l1",
                            "title_pt": "Licao 1",
                            "title_en": "Lesson 1",
                            "kind": "skill",
                            "icon": "book",
                            "xp_reward": 20,
                            "vocab_items": [],
                            "exercises": [
                                {
                                    "id": "custom_ex1",
                                    "kind": "type_translate",
                                    "prompt_pt": "Traduza",
                                    "prompt_en": "Translate",
                                    "accepted_answers": ["Ciao"]
                                }
                            ]
                        }
                    ],
                    "chest_id": null,
                    "story": null
                }
            ]
        }"##;

        let course = CourseRegistry::validate_course_json(custom_json)
            .expect("custom course without explicit section/cefr should validate");
        assert_eq!(course.units.len(), 1);
        assert_eq!(course.units[0].section, 1);
        assert_eq!(course.units[0].cefr, "A1");
        assert!(course.units[0].section_title_pt.is_empty());
        assert!(course.units[0].section_title_en.is_empty());
    }
}
