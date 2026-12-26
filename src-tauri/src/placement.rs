//! Adaptive placement. Estimates how many levels a learner has mastered, from A1 up to C2,
//! while allowing for lucky guesses and careless mistakes.
use serde::{Deserialize, Serialize};

pub const LEVELS: usize = 6;
pub const PER_LEVEL: usize = 3;
pub const BANK: usize = LEVELS * PER_LEVEL;
const LIMIT: usize = 12;
const CONFIDENT: f64 = 0.8;

#[derive(Clone, Copy, Debug, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "snake_case")]
pub enum Outcome {
    Correct,
    Wrong,
    Unknown,
}

#[derive(Clone, Copy, Debug, Serialize, Deserialize, PartialEq)]
pub struct Answer {
    pub item: usize,
    pub outcome: Outcome,
}

/// Where the test stands. `next` is None once the estimate is good enough.
#[derive(Clone, Debug, Serialize, PartialEq)]
pub struct Progress {
    pub next: Option<usize>,
    pub answered: usize,
    pub limit: usize,
}

/// Chance of an outcome on an item of `level` for someone who has mastered `mastered` levels.
fn likelihood(mastered: usize, level: usize, outcome: Outcome) -> f64 {
    let correct = match level.cmp(&mastered) {
        std::cmp::Ordering::Less => 0.9,
        // The level being learned is partly known.
        std::cmp::Ordering::Equal => 0.4,
        // One in four choices is right by luck.
        std::cmp::Ordering::Greater => 0.25,
    };
    match outcome {
        Outcome::Correct => correct,
        Outcome::Wrong => 1.0 - correct,
        Outcome::Unknown if level < mastered => 0.03,
        Outcome::Unknown => 0.5,
    }
}

type Belief = [f64; LEVELS + 1];

/// Returns the updated belief and how likely the outcome was.
fn update(belief: &Belief, level: usize, outcome: Outcome) -> (Belief, f64) {
    let mut next = *belief;
    for (mastered, p) in next.iter_mut().enumerate() {
        *p *= likelihood(mastered, level, outcome);
    }
    let total: f64 = next.iter().sum();
    (next.map(|p| p / total), total)
}

fn belief(answers: &[Answer]) -> Belief {
    let even = [1.0 / (LEVELS + 1) as f64; LEVELS + 1];
    answers.iter().fold(even, |belief, a| {
        update(&belief, a.item / PER_LEVEL, a.outcome).0
    })
}

/// Uncertainty expected to remain after asking an item of `level`.
fn remaining_doubt(belief: &Belief, level: usize) -> f64 {
    [Outcome::Correct, Outcome::Wrong]
        .into_iter()
        .map(|outcome| {
            let (next, chance) = update(belief, level, outcome);
            -chance * next.iter().map(|p| p * p.ln()).sum::<f64>()
        })
        .sum()
}

pub fn progress(answers: &[Answer]) -> Progress {
    let belief = belief(answers);
    let sure = belief.iter().any(|p| *p >= CONFIDENT);
    let next = (!sure && answers.len() < LIMIT)
        .then(|| {
            (0..LEVELS)
                .filter_map(|level| {
                    let item = (level * PER_LEVEL..(level + 1) * PER_LEVEL)
                        .find(|item| answers.iter().all(|a| a.item != *item))?;
                    Some((item, remaining_doubt(&belief, level)))
                })
                .min_by(|a, b| a.1.total_cmp(&b.1))
                .map(|(item, _)| item)
        })
        .flatten();
    Progress {
        next,
        answered: answers.len(),
        limit: LIMIT,
    }
}

/// Most likely number of mastered levels. Zero means the learner starts before A1.
pub fn mastered(answers: &[Answer]) -> usize {
    let belief = belief(answers);
    (0..=LEVELS)
        .max_by(|a, b| belief[*a].total_cmp(&belief[*b]).then(b.cmp(a)))
        .unwrap_or(0)
}

pub fn valid(answers: &[Answer]) -> bool {
    answers.len() <= LIMIT
        && answers
            .iter()
            .enumerate()
            .all(|(i, a)| a.item < BANK && answers[..i].iter().all(|b| b.item != a.item))
}

#[cfg(test)]
mod tests {
    use super::*;

    /// Takes the test, answering each level through `reply`. Returns mastered levels and length.
    fn take(mut reply: impl FnMut(usize) -> Outcome) -> (usize, usize) {
        let mut answers = vec![];
        while let Some(item) = progress(&answers).next {
            answers.push(Answer {
                item,
                outcome: reply(item / PER_LEVEL),
            });
            assert!(valid(&answers));
        }
        (mastered(&answers), answers.len())
    }

    /// Small deterministic generator, so the simulated learners never make the test flaky.
    fn dice(seed: u64) -> impl FnMut() -> f64 {
        let mut state = seed;
        move || {
            state = state.wrapping_add(0x9E37_79B9_7F4A_7C15);
            let mut z = state;
            z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
            z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
            (z ^ (z >> 31)) as f64 / u64::MAX as f64
        }
    }

    #[test]
    fn honest_learners_are_placed_exactly() {
        for level in 0..=LEVELS {
            let (result, asked) = take(|item| {
                if item < level {
                    Outcome::Correct
                } else {
                    Outcome::Unknown
                }
            });
            assert_eq!(result, level);
            assert!(asked <= 9, "{asked} questions for {level}");
        }
    }

    #[test]
    fn guessing_does_not_raise_the_level() {
        let mut roll = dice(7);
        let mut inflated = 0;
        for _ in 0..2000 {
            let (result, _) = take(|_| {
                if roll() < 0.25 {
                    Outcome::Correct
                } else {
                    Outcome::Wrong
                }
            });
            inflated += usize::from(result > 0);
        }
        assert!(inflated < 200, "{inflated} of 2000 guessers were promoted");
    }

    #[test]
    fn learners_who_guess_and_slip_land_within_one_level() {
        let mut roll = dice(11);
        for level in 0..=LEVELS {
            let close = (0..1000)
                .filter(|_| {
                    let (result, _) = take(|item| {
                        if roll() < if item < level { 0.92 } else { 0.25 } {
                            Outcome::Correct
                        } else {
                            Outcome::Wrong
                        }
                    });
                    result.abs_diff(level) <= 1
                })
                .count();
            assert!(close > 930, "{close} of 1000 at {level}");
        }
    }
}
