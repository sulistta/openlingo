use serde::Serialize;
use unicode_normalization::UnicodeNormalization;

#[derive(Debug, Clone, Serialize)]
pub struct WordFeedback {
    pub expected: String,
    pub spoken: String,
    /// "exact" | "close" | "missed" | "extra"
    pub status: String,
    pub similarity: f32,
}

#[derive(Debug, Clone, Serialize)]
pub struct PronunciationFeedback {
    pub accuracy: u8,
    pub passed: bool,
    pub transcribed: String,
    pub expected: String,
    pub wpm: u32,
    pub fluency_label: String, // "natural" | "slow" | "fast"
    pub feedback_key: String,  // "excellent" | "good" | "almost" | "retry"
    pub words: Vec<WordFeedback>,
}

#[derive(Debug, Clone, Serialize)]
pub struct TextGradeResult {
    pub correct: bool,
    /// "exact" | "accent_note" | "typo_note" | "incorrect"
    pub status: String,
    pub matched_answer: String,
    pub message_pt: String,
    pub message_en: String,
}

pub fn strip_diacritics(input: &str) -> String {
    input
        .nfd()
        .filter(|&c| {
            c == '\u{3099}' || c == '\u{309A}' || !unicode_normalization::char::is_combining_mark(c)
        })
        .collect::<String>()
        .nfc()
        .collect()
}

fn is_cjk_char(c: char) -> bool {
    matches!(
        c,
        '\u{3040}'..='\u{30FF}'
            | '\u{31F0}'..='\u{31FF}'
            | '\u{3400}'..='\u{4DBF}'
            | '\u{4E00}'..='\u{9FFF}'
    )
}

fn collapse_cjk_spaces(s: &str) -> String {
    let words: Vec<&str> = s.split_whitespace().collect();
    let mut out = String::with_capacity(s.len());
    for (idx, word) in words.iter().enumerate() {
        if idx > 0 {
            let prev_cjk = out.chars().last().is_some_and(is_cjk_char);
            let next_cjk = word.chars().next().is_some_and(is_cjk_char);
            if !prev_cjk && !next_cjk {
                out.push(' ');
            }
        }
        out.push_str(word);
    }
    out
}

pub fn normalize_for_compare(input: &str, keep_accents: bool) -> String {
    let nfc: String = input.nfkc().collect();
    let base = if keep_accents {
        nfc.to_lowercase()
    } else {
        strip_diacritics(&nfc).to_lowercase()
    };
    let base = if keep_accents {
        base
    } else {
        base.replace('œ', "oe").replace('æ', "ae")
    };
    let cleaned: String = base
        .chars()
        .map(|c| match c {
            'ァ'..='ヶ' => char::from_u32(c as u32 - 0x60).unwrap_or(c),
            _ => c,
        })
        .map(|c| {
            if c.is_alphanumeric() || c.is_whitespace() || c == '\'' || c == '’' {
                if c == '’' {
                    '\''
                } else {
                    c
                }
            } else {
                ' '
            }
        })
        .collect();
    collapse_cjk_spaces(&cleaned)
}

pub fn levenshtein(a: &str, b: &str) -> usize {
    let va: Vec<char> = a.chars().collect();
    let vb: Vec<char> = b.chars().collect();
    let n = va.len();
    let m = vb.len();
    if n == 0 {
        return m;
    }
    if m == 0 {
        return n;
    }
    let mut prev: Vec<usize> = (0..=m).collect();
    let mut cur = vec![0; m + 1];
    for (i, &ca) in va.iter().enumerate() {
        cur[0] = i + 1;
        for (j, &cb) in vb.iter().enumerate() {
            let cost = if ca == cb { 0 } else { 1 };
            cur[j + 1] = (cur[j] + 1).min(prev[j + 1] + 1).min(prev[j] + cost);
        }
        std::mem::swap(&mut prev, &mut cur);
    }
    prev[m]
}

fn char_similarity(a: &str, b: &str) -> f32 {
    if a == b {
        return 1.0;
    }
    let max_len = a.chars().count().max(b.chars().count());
    if max_len == 0 {
        return 1.0;
    }
    let dist = levenshtein(a, b);
    (1.0 - (dist as f32 / max_len as f32)).max(0.0)
}

pub fn expand_contractions(normalized: &str) -> String {
    let mut out: Vec<&str> = Vec::new();
    let mut tokens = normalized.split_whitespace().peekable();
    while let Some(token) = tokens.next() {
        match token {
            "i'd" | "you'd" | "he'd" | "she'd" | "we'd" | "they'd"
                if tokens.peek() == Some(&"better") =>
            {
                out.extend_from_slice(&[token.trim_end_matches("'d"), "had"]);
            }
            "i'm" => out.extend_from_slice(&["i", "am"]),
            "you're" => out.extend_from_slice(&["you", "are"]),
            "we're" => out.extend_from_slice(&["we", "are"]),
            "they're" => out.extend_from_slice(&["they", "are"]),
            "he's" => out.extend_from_slice(&["he", "is"]),
            "she's" => out.extend_from_slice(&["she", "is"]),
            "it's" => out.extend_from_slice(&["it", "is"]),
            "that's" => out.extend_from_slice(&["that", "is"]),
            "there's" => out.extend_from_slice(&["there", "is"]),
            "here's" => out.extend_from_slice(&["here", "is"]),
            "what's" => out.extend_from_slice(&["what", "is"]),
            "where's" => out.extend_from_slice(&["where", "is"]),
            "who's" => out.extend_from_slice(&["who", "is"]),
            "how's" => out.extend_from_slice(&["how", "is"]),
            "let's" => out.extend_from_slice(&["let", "us"]),
            "don't" => out.extend_from_slice(&["do", "not"]),
            "doesn't" => out.extend_from_slice(&["does", "not"]),
            "didn't" => out.extend_from_slice(&["did", "not"]),
            "can't" | "cannot" => out.extend_from_slice(&["can", "not"]),
            "won't" => out.extend_from_slice(&["will", "not"]),
            "isn't" => out.extend_from_slice(&["is", "not"]),
            "aren't" => out.extend_from_slice(&["are", "not"]),
            "wasn't" => out.extend_from_slice(&["was", "not"]),
            "weren't" => out.extend_from_slice(&["were", "not"]),
            "haven't" => out.extend_from_slice(&["have", "not"]),
            "hasn't" => out.extend_from_slice(&["has", "not"]),
            "hadn't" => out.extend_from_slice(&["had", "not"]),
            "wouldn't" => out.extend_from_slice(&["would", "not"]),
            "couldn't" => out.extend_from_slice(&["could", "not"]),
            "shouldn't" => out.extend_from_slice(&["should", "not"]),
            "i've" => out.extend_from_slice(&["i", "have"]),
            "you've" => out.extend_from_slice(&["you", "have"]),
            "we've" => out.extend_from_slice(&["we", "have"]),
            "they've" => out.extend_from_slice(&["they", "have"]),
            "i'll" => out.extend_from_slice(&["i", "will"]),
            "you'll" => out.extend_from_slice(&["you", "will"]),
            "he'll" => out.extend_from_slice(&["he", "will"]),
            "she'll" => out.extend_from_slice(&["she", "will"]),
            "it'll" => out.extend_from_slice(&["it", "will"]),
            "we'll" => out.extend_from_slice(&["we", "will"]),
            "they'll" => out.extend_from_slice(&["they", "will"]),
            "i'd" => out.extend_from_slice(&["i", "would"]),
            "you'd" => out.extend_from_slice(&["you", "would"]),
            "he'd" => out.extend_from_slice(&["he", "would"]),
            "she'd" => out.extend_from_slice(&["she", "would"]),
            "we'd" => out.extend_from_slice(&["we", "would"]),
            "they'd" => out.extend_from_slice(&["they", "would"]),
            "wanna" => out.extend_from_slice(&["want", "to"]),
            "gonna" => out.extend_from_slice(&["going", "to"]),
            "gotta" => out.extend_from_slice(&["got", "to"]),
            other => out.push(other),
        }
    }
    out.join(" ")
}

const ONES_EN: [&str; 20] = [
    "zero",
    "one",
    "two",
    "three",
    "four",
    "five",
    "six",
    "seven",
    "eight",
    "nine",
    "ten",
    "eleven",
    "twelve",
    "thirteen",
    "fourteen",
    "fifteen",
    "sixteen",
    "seventeen",
    "eighteen",
    "nineteen",
];
const TENS_EN: [&str; 8] = [
    "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety",
];
const ONES_ES: [&str; 30] = [
    "cero",
    "uno",
    "dos",
    "tres",
    "cuatro",
    "cinco",
    "seis",
    "siete",
    "ocho",
    "nueve",
    "diez",
    "once",
    "doce",
    "trece",
    "catorce",
    "quince",
    "dieciseis",
    "diecisiete",
    "dieciocho",
    "diecinueve",
    "veinte",
    "veintiuno",
    "veintidos",
    "veintitres",
    "veinticuatro",
    "veinticinco",
    "veintiseis",
    "veintisiete",
    "veintiocho",
    "veintinueve",
];
const TENS_ES: [&str; 7] = [
    "treinta",
    "cuarenta",
    "cincuenta",
    "sesenta",
    "setenta",
    "ochenta",
    "noventa",
];
const ONES_FR: [&str; 20] = [
    "zero", "un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf", "dix", "onze",
    "douze", "treize", "quatorze", "quinze", "seize", "dix sept", "dix huit", "dix neuf",
];
const TENS_FR: [&str; 5] = ["vingt", "trente", "quarante", "cinquante", "soixante"];
const ONES_JA: [&str; 10] = ["零", "一", "二", "三", "四", "五", "六", "七", "八", "九"];

/// Spells 0 to 100 without accents or hyphens, matching normalized tokens. Transcripts
/// write "20" where the learner was asked to say "twenty".
fn number_words(n: usize, lang: &str) -> Option<String> {
    let join = |tens: &str, link: &str, ones: usize, names: &[&str]| match ones {
        0 => tens.to_string(),
        _ => format!("{tens}{link}{}", names[ones]),
    };
    Some(match (lang, n) {
        ("en", 0..=19) => ONES_EN[n].into(),
        ("en", 20..=99) => join(TENS_EN[n / 10 - 2], " ", n % 10, &ONES_EN),
        ("en", 100) => "one hundred".into(),
        ("es", 0..=29) => ONES_ES[n].into(),
        ("es", 30..=99) => join(TENS_ES[n / 10 - 3], " y ", n % 10, &ONES_ES),
        ("es", 100) => "cien".into(),
        ("fr", 0..=19) => ONES_FR[n].into(),
        ("fr", 71) => "soixante et onze".into(),
        ("fr", 80) => "quatre vingts".into(),
        ("fr", 81..=99) => format!("quatre vingt {}", ONES_FR[n - 80]),
        ("fr", 20..=79) => {
            let tens = (n / 10).min(6);
            let link = if n % 10 == 1 { " et " } else { " " };
            join(TENS_FR[tens - 2], link, n - tens * 10, &ONES_FR)
        }
        ("fr", 100) => "cent".into(),
        ("ja", 0..=9) => ONES_JA[n].into(),
        ("ja", 10..=19) => join("十", "", n % 10, &ONES_JA),
        ("ja", 20..=99) => join(&format!("{}十", ONES_JA[n / 10]), "", n % 10, &ONES_JA),
        ("ja", 100) => "百".into(),
        _ => return None,
    })
}

fn push_token(tokens: &mut Vec<String>, token: String, lang: &str) {
    let words = token
        .bytes()
        .all(|byte| byte.is_ascii_digit())
        .then(|| token.parse().ok().and_then(|n| number_words(n, lang)))
        .flatten();
    match words {
        Some(words) if lang == "ja" => tokens.extend(words.chars().map(String::from)),
        Some(words) => tokens.extend(words.split(' ').map(String::from)),
        None => tokens.push(token),
    }
}

fn tokenize_words_or_chars(s: &str, lang: &str) -> Vec<String> {
    let lang = lang.split(['-', '_']).next().unwrap_or_default();
    let norm = expand_contractions(&normalize_for_compare(s, false));
    let mut tokens = Vec::new();
    let mut latin = String::new();
    for character in norm.chars() {
        if character.is_whitespace() || is_cjk_char(character) {
            if !latin.is_empty() {
                push_token(&mut tokens, std::mem::take(&mut latin), lang);
            }
            if is_cjk_char(character) {
                tokens.push(character.to_string());
            }
        } else {
            latin.push(character);
        }
    }
    if !latin.is_empty() {
        push_token(&mut tokens, latin, lang);
    }
    tokens.truncate(256);
    tokens
}

/// Needleman-Wunsch dynamic programming alignment between expected and spoken tokens.
pub fn evaluate_pronunciation(
    expected: &str,
    transcribed: &str,
    lang: &str,
    audio_duration_sec: f32,
) -> PronunciationFeedback {
    let exp_tokens = tokenize_words_or_chars(expected, lang);
    let spk_tokens = tokenize_words_or_chars(transcribed, lang);

    let n = exp_tokens.len();
    let m = spk_tokens.len();

    let mut dp = vec![vec![0.0f32; m + 1]; n + 1];
    let gap = -0.35f32;
    for (i, row) in dp.iter_mut().enumerate() {
        row[0] = i as f32 * gap;
    }
    for (j, score) in dp[0].iter_mut().enumerate() {
        *score = j as f32 * gap;
    }

    for i in 1..=n {
        for j in 1..=m {
            let sim = char_similarity(&exp_tokens[i - 1], &spk_tokens[j - 1]);
            let match_score = dp[i - 1][j - 1] + (sim * 2.0 - 0.8);
            let del = dp[i - 1][j] + gap;
            let ins = dp[i][j - 1] + gap;
            dp[i][j] = match_score.max(del).max(ins);
        }
    }

    let mut aligned = Vec::new();
    let (mut i, mut j) = (n, m);
    while i > 0 || j > 0 {
        if i > 0 && j > 0 {
            let sim = char_similarity(&exp_tokens[i - 1], &spk_tokens[j - 1]);
            let match_score = dp[i - 1][j - 1] + (sim * 2.0 - 0.8);
            if (dp[i][j] - match_score).abs() < 1e-4 {
                let status = if sim >= 0.99 {
                    "exact"
                } else if sim >= 0.55 {
                    "close"
                } else {
                    "missed"
                };
                aligned.push(WordFeedback {
                    expected: exp_tokens[i - 1].clone(),
                    spoken: spk_tokens[j - 1].clone(),
                    status: status.to_string(),
                    similarity: sim,
                });
                i -= 1;
                j -= 1;
                continue;
            }
        }
        if i > 0 && (j == 0 || (dp[i][j] - (dp[i - 1][j] + gap)).abs() < 1e-4) {
            aligned.push(WordFeedback {
                expected: exp_tokens[i - 1].clone(),
                spoken: String::new(),
                status: "missed".to_string(),
                similarity: 0.0,
            });
            i -= 1;
        } else {
            aligned.push(WordFeedback {
                expected: String::new(),
                spoken: spk_tokens[j - 1].clone(),
                status: "extra".to_string(),
                similarity: 0.0,
            });
            j -= 1;
        }
    }
    aligned.reverse();

    let total_expected = exp_tokens.len().max(1) as f32;
    let sum_sim: f32 = aligned
        .iter()
        .filter(|w| !w.expected.is_empty())
        .map(|w| w.similarity)
        .sum();
    let extra_penalty =
        (aligned.iter().filter(|w| w.status == "extra").count() as f32 * 0.08).min(0.25);
    let raw_acc = ((sum_sim / total_expected) - extra_penalty).clamp(0.0, 1.0);
    let accuracy = (raw_acc * 100.0).round() as u8;
    let passed = accuracy >= 70;

    let spoken_count = spk_tokens.len() as f32;
    let mins = (audio_duration_sec / 60.0).max(0.02);
    let wpm = (spoken_count / mins).round() as u32;
    let uses_characters = expected.chars().any(is_cjk_char);
    let (slow, fast) = if uses_characters {
        (120, 420)
    } else {
        (65, 185)
    };
    let fluency_label = if wpm < slow {
        "slow"
    } else if wpm > fast {
        "fast"
    } else {
        "natural"
    }
    .to_string();

    let feedback_key = if accuracy >= 92 {
        "excellent"
    } else if accuracy >= 75 {
        "good"
    } else if accuracy >= 55 {
        "almost"
    } else {
        "retry"
    }
    .to_string();

    PronunciationFeedback {
        accuracy,
        passed,
        transcribed: transcribed.to_string(),
        expected: expected.to_string(),
        wpm,
        fluency_label,
        feedback_key,
        words: aligned,
    }
}

pub fn evaluate_pronunciation_variants(
    expected: &str,
    alternatives: &[String],
    transcription: &str,
    lang: &str,
    duration: f32,
) -> PronunciationFeedback {
    let mut best = evaluate_pronunciation(expected, transcription, lang, duration);
    let japanese = expected.chars().any(is_cjk_char);
    for alternative in alternatives {
        if alternative.is_empty() || (japanese && !alternative.chars().any(is_cjk_char)) {
            continue;
        }
        let candidate = evaluate_pronunciation(alternative, transcription, lang, duration);
        if candidate.accuracy > best.accuracy {
            best = candidate;
        }
        if best.accuracy == 100 {
            break;
        }
    }
    best
}

pub fn grade_written_answer(user_answer: &str, accepted_answers: &[String]) -> TextGradeResult {
    let user_exact = expand_contractions(&normalize_for_compare(user_answer, true));
    let user_no_acc = expand_contractions(&normalize_for_compare(user_answer, false));

    if user_no_acc.is_empty() {
        return TextGradeResult {
            correct: false,
            status: "incorrect".into(),
            matched_answer: accepted_answers.first().cloned().unwrap_or_default(),
            message_pt: "Digite sua resposta antes de verificar.".into(),
            message_en: "Enter your answer before checking.".into(),
        };
    }

    // 1. Exact normalized match
    for ans in accepted_answers {
        if expand_contractions(&normalize_for_compare(ans, true)) == user_exact {
            return TextGradeResult {
                correct: true,
                status: "exact".into(),
                matched_answer: ans.clone(),
                message_pt: "Perfeito!".into(),
                message_en: "Spot on!".into(),
            };
        }
    }

    // 2. Match ignoring accents/diacritics
    for ans in accepted_answers {
        if expand_contractions(&normalize_for_compare(ans, false)) == user_no_acc {
            return TextGradeResult {
                correct: true,
                status: "accent_note".into(),
                matched_answer: ans.clone(),
                message_pt: format!("Correto! Atenção aos acentos: \"{ans}\""),
                message_en: format!("Correct! Pay attention to accents: \"{ans}\""),
            };
        }
    }

    // 3. Small typo tolerance
    for ans in accepted_answers {
        let target = expand_contractions(&normalize_for_compare(ans, false));
        let len = target.chars().count();
        let dist = levenshtein(&user_no_acc, &target);
        let max_typo = if target.chars().any(is_cjk_char) {
            0
        } else if len >= 8 {
            2
        } else if len >= 5 {
            1
        } else {
            0
        };
        if dist <= max_typo {
            return TextGradeResult {
                correct: true,
                status: "typo_note".into(),
                matched_answer: ans.clone(),
                message_pt: format!("Quase perfeito — pequeno erro de digitação: \"{ans}\""),
                message_en: format!("Almost spotless — tiny typo: \"{ans}\""),
            };
        }
    }

    let canonical = accepted_answers.first().cloned().unwrap_or_default();
    TextGradeResult {
        correct: false,
        status: "incorrect".into(),
        matched_answer: canonical.clone(),
        message_pt: format!("Resposta esperada: \"{canonical}\""),
        message_en: format!("Correct answer: \"{canonical}\""),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn japanese_scoring_accepts_kana_and_explicit_kanji_but_not_wrong_words() {
        let alternatives = vec!["お疲れ様でした".to_string()];
        assert_eq!(
            evaluate_pronunciation_variants(
                "おつかれさまでした",
                &alternatives,
                "お疲れ様でした。",
                "ja",
                2.0
            )
            .accuracy,
            100
        );
        assert_eq!(
            evaluate_pronunciation("オチャヲクダサイ", "おちゃをください", "ja", 2.0).accuracy,
            100
        );
        assert!(!grade_written_answer("駅へ来ます", &["駅へ行きます".into()]).correct);
        assert!(grade_written_answer("You had better go", &["You'd better go".into()]).correct);
        assert!(grade_written_answer("coup de coeur", &["coup de cœur".into()]).correct);
    }

    #[test]
    fn pronunciation_alignment_works() {
        let res = evaluate_pronunciation(
            "Good morning, thank you!",
            "Good morning thank you",
            "en",
            1.8,
        );
        assert_eq!(res.accuracy, 100);
        assert!(res.passed);
        assert_eq!(res.words.len(), 4);
        assert!(res.words.iter().all(|w| w.status == "exact"));

        let partial = evaluate_pronunciation(
            "I would like a coffee please",
            "I like coffee please",
            "en",
            2.1,
        );
        assert!(partial.accuracy < 90);
        assert!(partial.words.iter().any(|w| w.status == "missed"));
    }

    #[test]
    fn text_grading_handles_accents_and_typos() {
        let r1 = grade_written_answer(
            "Buenos dias, muchas gracias!",
            &["Buenos días, muchas gracias".into()],
        );
        assert!(r1.correct);
        assert_eq!(r1.status, "accent_note");

        let r2 = grade_written_answer(
            "I study Engish every day",
            &["I study English every day".into()],
        );
        assert!(r2.correct);
        assert_eq!(r2.status, "typo_note");

        let r3 = grade_written_answer("Goodbye train", &["Good morning".into()]);
        assert!(!r3.correct);
        assert_eq!(r3.status, "incorrect");
    }

    #[test]
    fn contractions_match_expanded_forms_in_speech_and_text() {
        let speech = evaluate_pronunciation(
            "Hello, I am from Brazil.",
            "HELLO I'M FROM BRAZIL",
            "en",
            2.2,
        );
        assert_eq!(speech.accuracy, 100);
        assert!(speech.passed);
        assert!(speech.words.iter().all(|w| w.status == "exact"));

        let reverse = evaluate_pronunciation(
            "I don't know, it's fine.",
            "I do not know it is fine",
            "en",
            2.5,
        );
        assert_eq!(reverse.accuracy, 100);
        assert!(reverse.passed);

        let written = grade_written_answer(
            "Hello, I'm from Brazil",
            &["Hello, I am from Brazil.".into()],
        );
        assert!(written.correct);
        assert_eq!(written.status, "exact");
    }

    #[test]
    fn digits_in_transcripts_match_spoken_numbers() {
        for (lang, expected, heard) in [
            ("en", "I am twenty years old.", "I'm 20 years old."),
            ("en-US", "I have twenty-one books", "I have 21 books"),
            ("es", "Tengo dieciséis años", "Tengo 16 años"),
            ("es", "Son treinta y dos", "Son 32"),
            ("fr", "J'ai vingt et un ans", "J'ai 21 ans"),
            ("fr", "soixante-dix-sept", "77"),
            ("fr", "soixante et onze", "71"),
            ("fr", "quatre-vingt-onze", "91"),
            ("ja", "私は二十歳です", "私は20歳です"),
        ] {
            let result = evaluate_pronunciation(expected, heard, lang, 2.0);
            assert_eq!(result.accuracy, 100, "{expected} / {heard}");
        }
        let wrong = evaluate_pronunciation("I am twenty", "I am 30", "en", 2.0);
        assert!(wrong.accuracy < 100);
        for lang in ["en", "es", "fr", "ja"] {
            assert!((0..=100).all(|n| number_words(n, lang).is_some()));
            assert!(number_words(101, lang).is_none());
        }
    }

    #[test]
    fn japanese_cjk_spacing_matches_cleanly() {
        let word_bank = grade_written_answer(
            "すみません ラーメン を ください",
            &["すみません、ラーメンをください。".into()],
        );
        assert!(word_bank.correct);
        assert_eq!(word_bank.status, "exact");

        let speech = evaluate_pronunciation(
            "すみません、ラーメンをください。",
            "すみません ラーメン を ください",
            "ja",
            2.4,
        );
        assert_eq!(speech.accuracy, 100);
        assert!(speech.passed);

        assert_eq!(strip_diacritics("がばぱです"), "がばぱです");
        let dakuten_mismatch = grade_written_answer("か", &["が".into()]);
        assert!(!dakuten_mismatch.correct);
        assert_eq!(dakuten_mismatch.status, "incorrect");

        let desu_dakuten_mismatch = grade_written_answer("てす", &["です".into()]);
        assert!(!desu_dakuten_mismatch.correct);
        assert_eq!(desu_dakuten_mismatch.status, "incorrect");

        let romaji_spaces = grade_written_answer(
            "Oishii desu",
            &["おいしいです".into(), "oishii desu".into()],
        );
        assert!(romaji_spaces.correct);
        assert_eq!(romaji_spaces.status, "exact");
        assert_eq!(normalize_for_compare("Oishii desu", false), "oishii desu");
    }
}
