use serde::{Deserialize, Serialize};

/// Standard FSRS-5 19 default parameters.
const W: [f64; 19] = [
    0.40255, 1.18385, 3.173, 15.69105, 7.1949, 0.5345, 1.4604, 0.0046, 1.54575, 0.1192, 1.01925,
    1.9395, 0.11, 0.29605, 2.2698, 0.2315, 2.9898, 0.51655, 0.6621,
];

const DESIRED_RETENTION: f64 = 0.90;
const DECAY: f64 = -0.5;
const FACTOR: f64 = 19.0 / 81.0;
const MAX_INTERVAL_DAYS: f64 = 36_500.0;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[repr(u8)]
pub enum CardState {
    New = 0,
    Learning = 1,
    Review = 2,
    Relearning = 3,
}

impl CardState {
    pub fn from_u8(val: u8) -> Self {
        match val {
            1 => CardState::Learning,
            2 => CardState::Review,
            3 => CardState::Relearning,
            _ => CardState::New,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct FsrsCard {
    pub card_id: String,
    pub course_id: String,
    pub word: String,
    pub translation: String,
    pub phonetic: String,
    pub example_sentence: String,
    pub example_translation: String,
    pub stability: f64,
    pub difficulty: f64,
    pub elapsed_days: f64,
    pub scheduled_days: f64,
    pub reps: u32,
    pub lapses: u32,
    pub state: u8,
    pub due_at: i64,
    pub last_review_at: i64,
}

impl FsrsCard {
    #[allow(clippy::too_many_arguments)]
    pub fn new_card(
        card_id: String,
        course_id: String,
        word: String,
        translation: String,
        phonetic: String,
        example_sentence: String,
        example_translation: String,
        now_ts: i64,
    ) -> Self {
        Self {
            card_id,
            course_id,
            word,
            translation,
            phonetic,
            example_sentence,
            example_translation,
            stability: 0.0,
            difficulty: 0.0,
            elapsed_days: 0.0,
            scheduled_days: 0.0,
            reps: 0,
            lapses: 0,
            state: CardState::New as u8,
            due_at: now_ts,
            last_review_at: 0,
        }
    }
}

/// Memory retrievability using the FSRS-5 power forgetting curve.
pub fn retrievability(elapsed_days: f64, stability: f64) -> f64 {
    if !stability.is_finite() || stability <= 0.0 {
        return 0.0;
    }
    (1.0 + FACTOR * (elapsed_days.max(0.0) / stability)).powf(DECAY)
}

fn clamp_difficulty(d: f64) -> f64 {
    if d.is_finite() {
        d.clamp(1.0, 10.0)
    } else {
        5.0
    }
}

fn init_stability(rating: u8) -> f64 {
    let idx = (rating.clamp(1, 4) - 1) as usize;
    W[idx].max(0.1)
}

fn init_difficulty(rating: u8) -> f64 {
    let g = rating.clamp(1, 4) as f64;
    clamp_difficulty(W[4] - ((g - 1.0) * W[5]).exp() + 1.0)
}

fn next_interval(stability: f64) -> f64 {
    let interval = (stability / FACTOR) * (DESIRED_RETENTION.powf(1.0 / DECAY) - 1.0);
    interval.clamp(1.0, MAX_INTERVAL_DAYS).round()
}

fn mean_reversion(init_d: f64, d: f64) -> f64 {
    W[7] * init_d + (1.0 - W[7]) * d
}

fn next_difficulty(d: f64, rating: u8) -> f64 {
    let g = rating.clamp(1, 4) as f64;
    let next_d = d - W[6] * (g - 3.0) * (10.0 - d) / 9.0;
    clamp_difficulty(mean_reversion(init_difficulty(4), next_d))
}

fn next_recall_stability(d: f64, s: f64, r: f64, rating: u8) -> f64 {
    let hard_penalty = if rating == 2 { W[15] } else { 1.0 };
    let easy_bonus = if rating == 4 { W[16] } else { 1.0 };
    let next_s = s
        * (1.0
            + W[8].exp()
                * (11.0 - d)
                * s.powf(-W[9])
                * ((W[10] * (1.0 - r)).exp() - 1.0)
                * hard_penalty
                * easy_bonus);
    next_s.max(0.1)
}

fn next_forget_stability(d: f64, s: f64, r: f64) -> f64 {
    let next_s = W[11] * d.powf(-W[12]) * ((s + 1.0).powf(W[13]) - 1.0) * (W[14] * (1.0 - r)).exp();
    next_s.min(s).max(0.1)
}

fn short_term_stability(s: f64, rating: u8) -> f64 {
    let g = rating.clamp(1, 4) as f64;
    (s * (W[17] * (g - 3.0 + W[18])).exp()).max(0.1)
}

/// Review a card with rating 1=Again, 2=Hard, 3=Good, 4=Easy and return updated card.
pub fn review_card(card: &FsrsCard, rating: u8, now_ts: i64) -> FsrsCard {
    let rating = rating.clamp(1, 4);
    let stability = if card.stability.is_finite() {
        card.stability.clamp(0.1, MAX_INTERVAL_DAYS)
    } else {
        0.1
    };
    let mut next = card.clone();
    let elapsed_days = if card.last_review_at > 0 && now_ts > card.last_review_at {
        (now_ts.saturating_sub(card.last_review_at)) as f64 / 86_400.0
    } else {
        0.0
    };
    next.elapsed_days = elapsed_days;
    next.last_review_at = now_ts;
    next.reps = next.reps.saturating_add(1);

    let current_state = CardState::from_u8(card.state);
    match current_state {
        CardState::New => {
            next.difficulty = init_difficulty(rating);
            next.stability = init_stability(rating);

            match rating {
                1 => {
                    next.state = CardState::Learning as u8;
                    next.scheduled_days = 0.0;
                    next.due_at = now_ts.saturating_add(60); // 1 min
                }
                2 => {
                    next.state = CardState::Learning as u8;
                    next.scheduled_days = 0.0;
                    next.due_at = now_ts.saturating_add(600); // 10 min
                }
                3 => {
                    let days = next_interval(next.stability).max(1.0);
                    next.state = CardState::Review as u8;
                    next.scheduled_days = days.min(MAX_INTERVAL_DAYS);
                    next.due_at = now_ts.saturating_add((next.scheduled_days * 86_400.0) as i64);
                }
                _ => {
                    let days = next_interval(next.stability).max(4.0);
                    next.state = CardState::Review as u8;
                    next.scheduled_days = days.min(MAX_INTERVAL_DAYS);
                    next.due_at = now_ts.saturating_add((next.scheduled_days * 86_400.0) as i64);
                }
            }
        }
        CardState::Learning | CardState::Relearning => {
            let s = stability;
            let d = if card.difficulty > 0.0 {
                card.difficulty
            } else {
                init_difficulty(rating)
            };
            next.difficulty = next_difficulty(d, rating);
            next.stability = if elapsed_days < 1.0 {
                short_term_stability(s, rating)
            } else if rating == 1 {
                next_forget_stability(d, s, retrievability(elapsed_days, s))
            } else {
                next_recall_stability(d, s, retrievability(elapsed_days, s), rating)
            };

            match rating {
                1 => {
                    next.state = current_state as u8;
                    next.scheduled_days = 0.0;
                    next.due_at = now_ts.saturating_add(60);
                }
                2 => {
                    next.state = current_state as u8;
                    next.scheduled_days = 0.0;
                    next.due_at = now_ts.saturating_add(600);
                }
                3 => {
                    let days = next_interval(next.stability).max(1.0);
                    next.state = CardState::Review as u8;
                    next.scheduled_days = days.min(MAX_INTERVAL_DAYS);
                    next.due_at = now_ts.saturating_add((next.scheduled_days * 86_400.0) as i64);
                }
                _ => {
                    let days = next_interval(next.stability).max(4.0);
                    next.state = CardState::Review as u8;
                    next.scheduled_days = days.min(MAX_INTERVAL_DAYS);
                    next.due_at = now_ts.saturating_add((next.scheduled_days * 86_400.0) as i64);
                }
            }
        }
        CardState::Review => {
            let s = stability;
            let d = clamp_difficulty(card.difficulty);
            let r = retrievability(elapsed_days, s);
            next.difficulty = next_difficulty(d, rating);

            let stability_for_rating = |grade| {
                if elapsed_days < 1.0 {
                    short_term_stability(s, grade)
                } else if grade == 1 {
                    next_forget_stability(d, s, r)
                } else {
                    next_recall_stability(d, s, r, grade)
                }
            };
            next.stability = stability_for_rating(rating);

            if rating == 1 {
                next.lapses = next.lapses.saturating_add(1);
                next.state = CardState::Relearning as u8;
                next.scheduled_days = 0.0;
                next.due_at = now_ts.saturating_add(300); // 5 min
            } else {
                let mut days = next_interval(next.stability);
                if rating == 2 {
                    days = days.max(1.0);
                } else if rating == 3 {
                    let hard_days = next_interval(stability_for_rating(2));
                    days = days.max(hard_days + 1.0);
                } else if rating == 4 {
                    let good_days = next_interval(stability_for_rating(3));
                    days = days.max(good_days + 1.0);
                }
                next.state = CardState::Review as u8;
                next.scheduled_days = days.min(MAX_INTERVAL_DAYS);
                next.due_at = now_ts.saturating_add((next.scheduled_days * 86_400.0) as i64);
            }
        }
    }

    next.stability = next.stability.min(MAX_INTERVAL_DAYS);
    next
}

pub fn format_interval(seconds: i64) -> String {
    if seconds < 60 {
        "<1m".to_string()
    } else if seconds < 3600 {
        format!("{}m", (seconds as f64 / 60.0).round() as i64)
    } else if seconds < 86_400 {
        format!("{}h", (seconds as f64 / 3600.0).round() as i64)
    } else {
        let days = (seconds as f64 / 86_400.0).round() as i64;
        if days < 30 {
            format!("{days}d")
        } else if days < 365 {
            format!("{}mo", (days as f64 / 30.0).round() as i64)
        } else {
            format!("{:.1}y", days as f64 / 365.0)
        }
    }
}

/// Preview human-readable next intervals for ratings [Again, Hard, Good, Easy].
pub fn preview_intervals(card: &FsrsCard, now_ts: i64) -> [String; 4] {
    [1, 2, 3, 4].map(|rating| {
        let simulated = review_card(card, rating, now_ts);
        format_interval(simulated.due_at.saturating_sub(now_ts).max(60))
    })
}

/// Mastery percentage 0..=100 derived from stability and retrievability.
pub fn mastery_percent(card: &FsrsCard, now_ts: i64) -> u8 {
    if card.reps == 0 || card.stability <= 0.0 {
        return 0;
    }
    let elapsed = if card.last_review_at > 0 && now_ts > card.last_review_at {
        (now_ts.saturating_sub(card.last_review_at)) as f64 / 86_400.0
    } else {
        0.0
    };
    let r = retrievability(elapsed, card.stability);
    let stab_factor = (card.stability / 30.0).min(1.0);
    let score = (0.45 * r + 0.55 * stab_factor) * 100.0;
    score.round().clamp(5.0, 100.0) as u8
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn new_card_intervals_are_ordered() {
        let now = 1_700_000_000;
        let card = FsrsCard::new_card(
            "c1".into(),
            "en_from_pt".into(),
            "hello".into(),
            "olá".into(),
            "həˈloʊ".into(),
            "Hello, friend!".into(),
            "Olá, amigo!".into(),
            now,
        );
        let c1 = review_card(&card, 1, now);
        let c2 = review_card(&card, 2, now);
        let c3 = review_card(&card, 3, now);
        let c4 = review_card(&card, 4, now);
        assert!(c1.due_at < c2.due_at);
        assert!(c2.due_at < c3.due_at);
        assert!(c3.due_at < c4.due_at);
        let previews = preview_intervals(&card, now);
        assert_eq!(previews[0], "1m");
        assert_eq!(previews[1], "10m");
    }

    #[test]
    fn review_growth_and_lapse_reset() {
        let mut now = 1_700_000_000;
        let mut card = FsrsCard::new_card(
            "c2".into(),
            "en_from_pt".into(),
            "coffee".into(),
            "café".into(),
            "ˈkɔfi".into(),
            "I want coffee.".into(),
            "Eu quero café.".into(),
            now,
        );
        card = review_card(&card, 3, now);
        let s1 = card.stability;
        assert_eq!(card.state, CardState::Review as u8);
        now = card.due_at;
        card = review_card(&card, 3, now);
        assert!(card.stability > s1);
        assert!(card.difficulty >= 1.0 && card.difficulty <= 10.0);

        // Lapse should reduce stability and increment lapses
        let prev_s = card.stability;
        now = card.due_at;
        card = review_card(&card, 1, now);
        assert_eq!(card.lapses, 1);
        assert!(card.stability <= prev_s);
        assert_eq!(card.state, CardState::Relearning as u8);
    }
}
