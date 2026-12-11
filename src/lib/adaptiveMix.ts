import type {
  ChoiceOption,
  Course,
  Exercise,
  ExerciseKind,
  FsrsCardView,
  Lesson,
  LessonProgressRow,
  MistakeRow,
  PairItem,
  Unit,
  VocabItem,
} from "./types";

export type AdaptiveMixMode = "smart" | "listening" | "speaking" | "review";

function shuffle<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function normText(value?: string | null): string {
  return (value ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

function createIdFactory(prefix: string): (tag: string) => string {
  let seq = 0;
  const used = new Set<string>();
  return (tag: string) => {
    const safeTag = tag.replace(/_retry_\d+/g, "").replace(/[^a-zA-Z0-9_-]/g, "_");
    let candidate = `${prefix}_${safeTag}_${seq}`;
    seq += 1;
    while (used.has(candidate) || candidate.includes("_retry_")) {
      candidate = `${prefix}_${safeTag}_${seq}`;
      seq += 1;
    }
    used.add(candidate);
    return candidate;
  };
}

function sanitizeExercise(
  raw: Exercise,
  nextId: (tag: string) => string,
  isPt: boolean
): Exercise | null {
  if (!raw || typeof raw !== "object" || !raw.kind) return null;

  const fallbackPrompt =
    raw.prompt_pt?.trim() ||
    raw.prompt_en?.trim() ||
    (isPt ? "Complete o exercício:" : "Complete the exercise:");
  const prompt_pt = raw.prompt_pt?.trim() || fallbackPrompt;
  const prompt_en = raw.prompt_en?.trim() || fallbackPrompt;

  const rawOptions = Array.isArray(raw.options) ? raw.options : [];
  const seenOpt = new Set<string>();
  const options: ChoiceOption[] = [];
  for (const item of rawOptions) {
    if (!item || typeof item !== "object") continue;
    const text = typeof item.text === "string" ? item.text.trim() : "";
    const key = normText(text);
    if (!text || seenOpt.has(key)) continue;
    seenOpt.add(key);
    options.push({
      text,
      icon: item.icon ?? null,
      subtext: item.subtext ?? null,
    });
  }

  const word_bank = Array.isArray(raw.word_bank)
    ? raw.word_bank
        .filter((w): w is string => typeof w === "string" && w.trim().length > 0)
        .map((w) => w.trim())
    : [];

  const rawPairs = Array.isArray(raw.pairs) ? raw.pairs : [];
  const seenLeft = new Set<string>();
  const seenRight = new Set<string>();
  const pairs: PairItem[] = [];
  for (const p of rawPairs) {
    if (!p || typeof p !== "object") continue;
    const left = typeof p.left === "string" ? p.left.trim() : "";
    const right = typeof p.right === "string" ? p.right.trim() : "";
    const lk = normText(left);
    const rk = normText(right);
    if (!left || !right || seenLeft.has(lk) || seenRight.has(rk)) continue;
    seenLeft.add(lk);
    seenRight.add(rk);
    pairs.push({ left, right });
  }

  let accepted_answers = Array.isArray(raw.accepted_answers)
    ? raw.accepted_answers
        .filter((a): a is string => typeof a === "string" && a.trim().length > 0)
        .map((a) => a.trim())
    : [];

  const source_text = raw.source_text?.trim() || null;
  const audio_text = raw.audio_text?.trim() || null;

  switch (raw.kind) {
    case "match_pairs":
      if (pairs.length < 2) return null;
      break;
    case "multiple_choice":
    case "fill_blank":
    case "dialogue_complete":
      if (options.length < 2 || accepted_answers.length === 0) return null;
      if (
        !accepted_answers.some((ans) =>
          options.some((opt) => normText(opt.text) === normText(ans))
        )
      ) {
        return null;
      }
      break;
    case "listen_select":
      if (!audio_text || options.length < 2 || accepted_answers.length === 0) {
        return null;
      }
      if (
        !accepted_answers.some((ans) =>
          options.some((opt) => normText(opt.text) === normText(ans))
        )
      ) {
        return null;
      }
      break;
    case "listen_type":
      if (!audio_text || accepted_answers.length === 0) return null;
      break;
    case "word_bank_translate":
      if (word_bank.length < 2 || accepted_answers.length === 0) return null;
      break;
    case "type_translate":
      if (accepted_answers.length === 0 || (!source_text && !audio_text)) {
        return null;
      }
      break;
    case "speak_repeat": {
      const phrase = source_text || audio_text;
      if (!phrase) return null;
      if (accepted_answers.length === 0) {
        accepted_answers = [phrase];
      }
      break;
    }
    default:
      return null;
  }

  return {
    ...raw,
    id: nextId(raw.id || raw.kind),
    prompt_pt,
    prompt_en,
    source_text,
    audio_text,
    options,
    word_bank,
    pairs,
    accepted_answers,
  };
}

function exerciseSignature(ex: Exercise): string {
  if (ex.kind === "match_pairs") {
    const keys = ex.pairs.map((p) => normText(p.left)).sort().join("|");
    return `match_pairs:${keys}`;
  }
  const core =
    normText(ex.source_text) ||
    normText(ex.audio_text) ||
    normText(ex.accepted_answers[0]) ||
    normText(ex.prompt_en);
  return `${ex.kind}:${core}`;
}

function collectLessonVocab(units: readonly Unit[]): VocabItem[] {
  const seen = new Set<string>();
  const out: VocabItem[] = [];
  for (const unit of units) {
    for (const lesson of unit.lessons) {
      for (const v of lesson.vocab_items) {
        const word = v.word?.trim() ?? "";
        const translation = v.translation?.trim() ?? "";
        const key = normText(word);
        if (!word || !translation || seen.has(key)) continue;
        seen.add(key);
        out.push({
          word,
          translation,
          phonetic: v.phonetic?.trim() ?? "",
          example_sentence: v.example_sentence?.trim() ?? "",
          example_translation: v.example_translation?.trim() ?? "",
        });
      }
    }
  }
  return out;
}

function collectSynthesisVocab(
  units: readonly Unit[],
  fromLang: string,
  extraCards: readonly FsrsCardView[] = []
): VocabItem[] {
  const seen = new Set<string>();
  const out: VocabItem[] = [];

  const pushItem = (item: VocabItem) => {
    const word = item.word.trim();
    const translation = item.translation.trim();
    const key = normText(word);
    if (!word || !translation || key === normText(translation) || seen.has(key)) return;
    seen.add(key);
    out.push({
      word,
      translation,
      phonetic: item.phonetic.trim(),
      example_sentence: item.example_sentence.trim(),
      example_translation: item.example_translation.trim(),
    });
  };

  for (const c of extraCards) {
    pushItem({
      word: c.word,
      translation: c.translation,
      phonetic: c.phonetic,
      example_sentence: c.example_sentence,
      example_translation: c.example_translation,
    });
  }

  for (const v of collectLessonVocab(units)) {
    pushItem(v);
  }

  for (const unit of units) {
    for (const kp of unit.guidebook?.key_phrases ?? []) {
      pushItem({
        word: kp.target,
        translation: fromLang === "en" ? kp.translation_en : kp.translation_pt,
        phonetic: kp.phonetic ?? "",
        example_sentence: kp.target,
        example_translation: fromLang === "en" ? kp.translation_en : kp.translation_pt,
      });
    }
  }

  return out;
}

function resolveUnlockedUnits(
  course: Course,
  lessonProgress?: LessonProgressRow[]
): Unit[] {
  if (course.units.length === 0) return [];
  const sortedUnits = [...course.units].sort((a, b) => a.number - b.number);
  const completedIds = new Set(
    (lessonProgress ?? [])
      .filter((r) => r.completed_count > 0)
      .map((r) => r.lesson_id)
  );
  if (completedIds.size === 0) {
    return [sortedUnits[0]];
  }

  const unlocked: Unit[] = [];
  let highestCompletedIdx = -1;
  sortedUnits.forEach((unit, idx) => {
    const hasCompleted = unit.lessons.some((l) => completedIds.has(l.id));
    if (hasCompleted) {
      unlocked.push(unit);
      highestCompletedIdx = idx;
    }
  });

  if (highestCompletedIdx >= 0) {
    const frontierUnit = sortedUnits[highestCompletedIdx];
    const allFrontierDone = frontierUnit.lessons.every((l) =>
      completedIds.has(l.id)
    );
    const nextUnit = sortedUnits[highestCompletedIdx + 1];
    if (allFrontierDone && nextUnit && !unlocked.includes(nextUnit)) {
      unlocked.push(nextUnit);
    }
  }

  return unlocked.length > 0 ? unlocked : [sortedUnits[0]];
}

function synthMultipleChoice(
  item: VocabItem,
  pool: readonly VocabItem[],
  nextId: (tag: string) => string,
  preferMeaning: boolean
): Exercise | null {
  const itemWordKey = normText(item.word);
  const itemTransKey = normText(item.translation);
  if (!itemWordKey || !itemTransKey) return null;

  const seenTrans = new Set<string>([itemTransKey]);
  const seenWords = new Set<string>([itemWordKey]);
  const distractors: VocabItem[] = [];

  for (const cand of shuffle(pool)) {
    const wk = normText(cand.word);
    const tk = normText(cand.translation);
    if (!wk || !tk || seenWords.has(wk) || seenTrans.has(tk)) continue;
    seenWords.add(wk);
    seenTrans.add(tk);
    distractors.push(cand);
    if (distractors.length >= 3) break;
  }

  if (distractors.length === 0) return null;

  if (preferMeaning) {
    const options: ChoiceOption[] = shuffle([
      { text: item.translation.trim() },
      ...distractors.map((d) => ({ text: d.translation.trim() })),
    ]);
    return {
      id: nextId("syn_mc_mean"),
      kind: "multiple_choice",
      prompt_pt: "O que significa esta expressão?",
      prompt_en: "What does this expression mean?",
      source_text: item.word.trim(),
      audio_text: item.word.trim(),
      phonetic: item.phonetic?.trim() || null,
      options,
      word_bank: [],
      pairs: [],
      accepted_answers: [item.translation.trim()],
      explanation_pt: `"${item.word.trim()}" significa "${item.translation.trim()}".`,
      explanation_en: `"${item.word.trim()}" means "${item.translation.trim()}".`,
    };
  }

  const options: ChoiceOption[] = shuffle([
    {
      text: item.word.trim(),
      subtext: item.phonetic?.trim() || null,
    },
    ...distractors.map((d) => ({
      text: d.word.trim(),
      subtext: d.phonetic?.trim() || null,
    })),
  ]);

  return {
    id: nextId("syn_mc_tgt"),
    kind: "multiple_choice",
    prompt_pt: `Como se diz "${item.translation.trim()}"?`,
    prompt_en: `How do you say "${item.translation.trim()}"?`,
    source_text: item.translation.trim(),
    options,
    word_bank: [],
    pairs: [],
    accepted_answers: [item.word.trim()],
    explanation_pt: `"${item.translation.trim()}" em destaque: "${item.word.trim()}".`,
    explanation_en: `"${item.translation.trim()}" corresponds to "${item.word.trim()}".`,
  };
}

function synthListenSelect(
  item: VocabItem,
  pool: readonly VocabItem[],
  nextId: (tag: string) => string,
  targetLang: string
): Exercise | null {
  const itemWordKey = normText(item.word);
  const itemTransKey = normText(item.translation);
  if (!itemWordKey || !itemTransKey) return null;

  const seenWords = new Set<string>([itemWordKey]);
  const seenTrans = new Set<string>([itemTransKey]);
  const distractors: VocabItem[] = [];

  for (const cand of shuffle(pool)) {
    const wk = normText(cand.word);
    const tk = normText(cand.translation);
    if (!wk || !tk || seenWords.has(wk) || seenTrans.has(tk)) continue;
    seenWords.add(wk);
    seenTrans.add(tk);
    distractors.push(cand);
    if (distractors.length >= 3) break;
  }

  if (distractors.length === 0) return null;

  const useTargetOptions = targetLang !== "ja" && Math.random() < 0.5;
  if (useTargetOptions) {
    return {
      id: nextId("syn_ls_tgt"),
      kind: "listen_select",
      prompt_pt: "Ouça e escolha a expressão correta:",
      prompt_en: "Listen and pick the phrase you hear:",
      audio_text: item.word.trim(),
      options: shuffle([
        { text: item.word.trim() },
        ...distractors.map((d) => ({ text: d.word.trim() })),
      ]),
      word_bank: [],
      pairs: [],
      accepted_answers: [item.word.trim()],
      explanation_pt: `${item.word.trim()} — ${item.translation.trim()}`,
      explanation_en: `${item.word.trim()} — ${item.translation.trim()}`,
    };
  }

  return {
    id: nextId("syn_ls_mean"),
    kind: "listen_select",
    prompt_pt: "Ouça e escolha a tradução correta:",
    prompt_en: "Listen and choose the correct meaning:",
    audio_text: item.word.trim(),
    options: shuffle([
      { text: item.translation.trim() },
      ...distractors.map((d) => ({ text: d.translation.trim() })),
    ]),
    word_bank: [],
    pairs: [],
    accepted_answers: [item.translation.trim()],
    explanation_pt: `${item.word.trim()} = ${item.translation.trim()}`,
    explanation_en: `${item.word.trim()} = ${item.translation.trim()}`,
  };
}

function synthMatchPairs(
  candidates: readonly VocabItem[],
  nextId: (tag: string) => string,
  maxPairs = 4
): Exercise | null {
  const seenLeft = new Set<string>();
  const seenRight = new Set<string>();
  const pairs: PairItem[] = [];

  for (const item of candidates) {
    const left = item.word.trim();
    const right = item.translation.trim();
    const lk = normText(left);
    const rk = normText(right);
    if (!left || !right || seenLeft.has(lk) || seenRight.has(rk)) continue;
    seenLeft.add(lk);
    seenRight.add(rk);
    pairs.push({ left, right });
    if (pairs.length >= maxPairs) break;
  }

  if (pairs.length < 2) return null;

  return {
    id: nextId("syn_match"),
    kind: "match_pairs",
    prompt_pt: "Combine os pares correspondentes:",
    prompt_en: "Match the pairs:",
    options: [],
    word_bank: [],
    pairs,
    accepted_answers: [],
  };
}

function synthSpeakRepeat(
  phrase: string,
  translation: string,
  phonetic: string,
  nextId: (tag: string) => string
): Exercise | null {
  const clean = phrase.trim();
  if (!clean) return null;
  const cleanTrans = translation.trim();
  const cleanPhonetic = phonetic.trim();

  return {
    id: nextId("syn_speak"),
    kind: "speak_repeat",
    prompt_pt: "Fale esta frase em voz alta:",
    prompt_en: "Speak this phrase aloud:",
    source_text: clean,
    audio_text: clean,
    phonetic: cleanPhonetic || null,
    options: [],
    word_bank: [],
    pairs: [],
    accepted_answers: [clean],
    explanation_pt: cleanTrans ? `${clean} — ${cleanTrans}` : null,
    explanation_en: cleanTrans ? `${clean} — ${cleanTrans}` : null,
  };
}

function parseMistakeExercise(
  mistake: MistakeRow,
  nextId: (tag: string) => string,
  isPt: boolean
): Exercise | null {
  if (mistake.exercise_json) {
    try {
      const parsed: unknown = JSON.parse(mistake.exercise_json);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        const sanitized = sanitizeExercise(parsed as Exercise, nextId, isPt);
        if (sanitized) return sanitized;
      }
    } catch {
      // Fall back to prompt + expected_answer synthesis below
    }
  }

  const prompt = mistake.prompt?.trim();
  const expected = mistake.expected_answer?.trim();
  if (!prompt || !expected) return null;

  return {
    id: nextId("mistake_fb"),
    kind: "type_translate",
    prompt_pt: prompt,
    prompt_en: prompt,
    source_text: prompt,
    options: [],
    word_bank: [],
    pairs: [],
    accepted_answers: [expected],
    explanation_pt: `Resposta esperada: ${expected}`,
    explanation_en: `Expected answer: ${expected}`,
  };
}

function bucketForKind(
  kind: ExerciseKind
): "mc" | "wb" | "listen" | "context" | "match" | "speak" {
  switch (kind) {
    case "multiple_choice":
      return "mc";
    case "word_bank_translate":
      return "wb";
    case "listen_select":
    case "listen_type":
      return "listen";
    case "match_pairs":
      return "match";
    case "speak_repeat":
      return "speak";
    case "fill_blank":
    case "dialogue_complete":
    case "type_translate":
    default:
      return "context";
  }
}

export function getUnitJumpUnlockIds(
  course: Course,
  targetUnitNumber: number
): { lessonIds: string[]; vocab: VocabItem[] } {
  const earlierUnits = [...course.units]
    .filter((u) => u.number < targetUnitNumber)
    .sort((a, b) => a.number - b.number);

  const lessonIds: string[] = [];
  const seenLessonIds = new Set<string>();
  const vocab: VocabItem[] = [];
  const seenWords = new Set<string>();

  for (const unit of earlierUnits) {
    for (const lesson of unit.lessons) {
      if (lesson.id && !seenLessonIds.has(lesson.id)) {
        seenLessonIds.add(lesson.id);
        lessonIds.push(lesson.id);
      }
      for (const item of lesson.vocab_items) {
        const word = item.word?.trim() ?? "";
        const key = word.toLowerCase();
        if (!word || seenWords.has(key)) continue;
        seenWords.add(key);
        vocab.push({
          word,
          translation: item.translation?.trim() ?? "",
          phonetic: item.phonetic?.trim() ?? "",
          example_sentence: item.example_sentence?.trim() ?? "",
          example_translation: item.example_translation?.trim() ?? "",
        });
      }
    }
  }

  return { lessonIds, vocab };
}

export function buildUnitJumpExam(
  course: Course,
  targetUnitNumber: number,
  isPt: boolean
): Lesson {
  const nextId = createIdFactory(`jump_${course.id}_u${targetUnitNumber}`);
  const TARGET_COUNT = 10;

  const eligibleUnits = [...course.units]
    .filter((u) => u.number <= targetUnitNumber)
    .sort((a, b) => a.number - b.number);
  const scopeUnits =
    eligibleUnits.length > 0
      ? eligibleUnits
      : [...course.units].sort((a, b) => a.number - b.number);

  const priorityUnits = scopeUnits.filter(
    (u) => u.number === targetUnitNumber || u.number === targetUnitNumber - 1
  );
  const earlierUnits = scopeUnits
    .filter((u) => u.number < targetUnitNumber - 1)
    .sort((a, b) => b.number - a.number);

  const collectTierExercises = (units: readonly Unit[]): Exercise[] => {
    const out: Exercise[] = [];
    for (const unit of units) {
      for (const lesson of unit.lessons) {
        for (const ex of lesson.exercises) {
          const clean = sanitizeExercise(ex, nextId, isPt);
          if (clean) out.push(clean);
        }
      }
    }
    return shuffle(out);
  };

  const tier1 = collectTierExercises(priorityUnits);
  const tier2 = collectTierExercises(earlierUnits);
  const combinedPool = [...tier1, ...tier2];

  const picked: Exercise[] = [];
  const seenSig = new Set<string>();
  const seenIds = new Set<string>();

  const tryAdd = (ex: Exercise): boolean => {
    const sig = exerciseSignature(ex);
    if (seenSig.has(sig) || seenIds.has(ex.id)) return false;
    seenSig.add(sig);
    seenIds.add(ex.id);
    picked.push(ex);
    return true;
  };

  const bucketTargets: {
    bucket: ReturnType<typeof bucketForKind>;
    quota: number;
  }[] = [
    { bucket: "mc", quota: 2 },
    { bucket: "wb", quota: 2 },
    { bucket: "listen", quota: 2 },
    { bucket: "context", quota: 2 },
    { bucket: "match", quota: 1 },
    { bucket: "speak", quota: 1 },
  ];

  // Round-robin across buckets so we keep a balanced mix even if pool < 10
  const bucketCounts: Record<string, number> = {};
  let progressed = true;
  while (picked.length < TARGET_COUNT && progressed) {
    progressed = false;
    for (const { bucket, quota } of bucketTargets) {
      if (picked.length >= TARGET_COUNT) break;
      const curCount = bucketCounts[bucket] ?? 0;
      if (curCount >= quota) continue;
      const match = combinedPool.find(
        (ex) =>
          bucketForKind(ex.kind) === bucket &&
          !seenSig.has(exerciseSignature(ex)) &&
          !seenIds.has(ex.id)
      );
      if (match && tryAdd(match)) {
        bucketCounts[bucket] = curCount + 1;
        progressed = true;
      }
    }
  }

  // Fill any remaining slots from priority/earlier exercises (keep speak_repeat <= 2)
  for (const ex of combinedPool) {
    if (picked.length >= TARGET_COUNT) break;
    if (
      ex.kind === "speak_repeat" &&
      picked.filter((p) => p.kind === "speak_repeat").length >= 2
    ) {
      continue;
    }
    tryAdd(ex);
  }

  // Synthesize from scope vocab if fewer than 10 exercises exist
  if (picked.length < TARGET_COUNT) {
    const scopeVocab = collectSynthesisVocab(
      [...priorityUnits, ...earlierUnits],
      course.from_lang
    );
    const shuffledVocab = shuffle(scopeVocab);

    if (
      picked.length < TARGET_COUNT &&
      !picked.some((ex) => ex.kind === "match_pairs")
    ) {
      const m = synthMatchPairs(shuffledVocab, nextId, 4);
      if (m) tryAdd(m);
    }

    for (let i = 0; i < shuffledVocab.length && picked.length < TARGET_COUNT; i++) {
      const item = shuffledVocab[i];
      const candidates = [
        synthMultipleChoice(item, scopeVocab, nextId, i % 2 === 0),
        synthListenSelect(item, scopeVocab, nextId, course.target_lang),
      ];
      for (const cand of candidates) {
        if (picked.length >= TARGET_COUNT) break;
        if (cand) tryAdd(cand);
      }
    }
  }

  const ordered = shuffle(picked);
  const examVocab = collectLessonVocab(priorityUnits).slice(0, 10);

  return {
    id: `unit_jump_${course.id}_${targetUnitNumber}`,
    title_pt: `Teste de Nivelamento · Unidade ${targetUnitNumber}`,
    title_en: `Placement Test · Unit ${targetUnitNumber}`,
    kind: "review",
    icon: "trophy",
    xp_reward: 60,
    vocab_items: examVocab,
    exercises: ordered,
  };
}

export function buildAdaptiveMixLesson(params: {
  course: Course;
  mode: AdaptiveMixMode;
  isPt: boolean;
  lessonProgress?: LessonProgressRow[];
  mistakes?: MistakeRow[];
  vocabCards?: FsrsCardView[];
}): Lesson {
  const { course, mode, isPt, lessonProgress, mistakes, vocabCards } = params;
  const stamp = Date.now();
  const nextId = createIdFactory(`mix_${course.id}_${mode}_${stamp}`);
  const TARGET_COUNT = 10;

  const unlockedUnits = resolveUnlockedUnits(course, lessonProgress);
  const allUnits = [...course.units].sort((a, b) => a.number - b.number);
  const remainingUnits = allUnits.filter((u) => !unlockedUnits.includes(u));

  const sortedWeakCards = [...(vocabCards ?? [])].sort((a, b) => {
    const masteryDiff = a.mastery - b.mastery;
    if (Math.abs(masteryDiff) > 0.001) return masteryDiff;
    return a.due_at - b.due_at;
  });

  const weakVocabItems: VocabItem[] = sortedWeakCards
    .filter((c) => c.word.trim() && c.translation.trim())
    .map((c) => ({
      word: c.word.trim(),
      translation: c.translation.trim(),
      phonetic: c.phonetic?.trim() ?? "",
      example_sentence: c.example_sentence?.trim() ?? "",
      example_translation: c.example_translation?.trim() ?? "",
    }));

  const unlockedVocab = collectSynthesisVocab(unlockedUnits, course.from_lang, sortedWeakCards);
  const allVocab = collectSynthesisVocab(allUnits, course.from_lang, sortedWeakCards);
  const distractorPool = allVocab.length >= 4 ? allVocab : unlockedVocab;

  const extractExercises = (units: readonly Unit[]): Exercise[] => {
    const list: Exercise[] = [];
    for (const u of units) {
      for (const l of u.lessons) {
        for (const ex of l.exercises) {
          const clean = sanitizeExercise(ex, nextId, isPt);
          if (clean) list.push(clean);
        }
      }
    }
    return shuffle(list);
  };

  const picked: Exercise[] = [];
  const seenSig = new Set<string>();
  const seenSourceKey = new Set<string>();

  const addExercise = (ex: Exercise | null): boolean => {
    if (!ex) return false;
    const sig = exerciseSignature(ex);
    if (seenSig.has(sig)) return false;
    const phraseKey = normText(ex.source_text || ex.audio_text || ex.accepted_answers[0]);
    if (phraseKey && seenSourceKey.has(`${ex.kind}:${phraseKey}`)) {
      return false;
    }
    seenSig.add(sig);
    if (phraseKey) seenSourceKey.add(`${ex.kind}:${phraseKey}`);
    picked.push(ex);
    return true;
  };

  if (mode === "smart") {
    // 1. Prioritize unresolved mistakes
    const unresolvedMistakes = (mistakes ?? []).filter((m) => !m.resolved);
    const mistakePool = shuffle(
      unresolvedMistakes.length > 0 ? unresolvedMistakes : mistakes ?? []
    );
    let mistakeAdded = 0;
    for (const m of mistakePool) {
      if (mistakeAdded >= 3 || picked.length >= TARGET_COUNT) break;
      const parsed = parseMistakeExercise(m, nextId, isPt);
      if (addExercise(parsed)) {
        mistakeAdded += 1;
      }
    }

    // 2. Lowest-mastery FSRS vocab cards (match_pairs + MC + speak_repeat)
    if (weakVocabItems.length >= 2 && picked.length < TARGET_COUNT) {
      const matchCandidates =
        weakVocabItems.length >= 4
          ? weakVocabItems
          : [...weakVocabItems, ...shuffle(unlockedVocab)];
      addExercise(synthMatchPairs(matchCandidates, nextId, 4));
    }

    let weakMcAdded = 0;
    for (let i = 0; i < weakVocabItems.length && weakMcAdded < 2 && picked.length < TARGET_COUNT; i++) {
      const mc = synthMultipleChoice(
        weakVocabItems[i],
        distractorPool,
        nextId,
        i % 2 === 0
      );
      if (addExercise(mc)) weakMcAdded += 1;
    }

    if (weakVocabItems.length > 0 && picked.length < TARGET_COUNT) {
      const card = weakVocabItems[0];
      const phrase = card.example_sentence || card.word;
      const trans = card.example_translation || card.translation;
      addExercise(synthSpeakRepeat(phrase, trans, card.phonetic, nextId));
    }

    // 3. Varied course exercises across unlocked units (or unit 1)
    const unlockedPool = extractExercises(unlockedUnits);
    const desiredOrder: ReturnType<typeof bucketForKind>[] = [
      "wb",
      "listen",
      "context",
      "mc",
      "speak",
      "match",
    ];
    let progressed = true;
    while (picked.length < TARGET_COUNT && progressed) {
      progressed = false;
      for (const bucket of desiredOrder) {
        if (picked.length >= TARGET_COUNT) break;
        const candidate = unlockedPool.find(
          (ex) =>
            bucketForKind(ex.kind) === bucket &&
            !seenSig.has(exerciseSignature(ex))
        );
        if (candidate && addExercise(candidate)) {
          progressed = true;
        }
      }
    }

    for (const ex of unlockedPool) {
      if (picked.length >= TARGET_COUNT) break;
      addExercise(ex);
    }

    // 4. Fallback synthesis from unlocked/all vocab if course is tiny
    for (let i = 0; i < unlockedVocab.length && picked.length < TARGET_COUNT; i++) {
      const item = unlockedVocab[i];
      addExercise(synthMultipleChoice(item, distractorPool, nextId, i % 2 === 1));
      if (picked.length < TARGET_COUNT) {
        addExercise(synthListenSelect(item, distractorPool, nextId, course.target_lang));
      }
    }
  } else if (mode === "listening") {
    const isListening = (ex: Exercise) =>
      ex.kind === "listen_select" || ex.kind === "listen_type";

    const unlockedListen = extractExercises(unlockedUnits).filter(isListening);
    const otherListen = extractExercises(remainingUnits).filter(isListening);
    const allListen = [...unlockedListen, ...otherListen];

    // Balance listen_select and listen_type
    const selectList = allListen.filter((e) => e.kind === "listen_select");
    const typeList = allListen.filter((e) => e.kind === "listen_type");
    const maxLen = Math.max(selectList.length, typeList.length);
    for (let i = 0; i < maxLen && picked.length < TARGET_COUNT; i++) {
      if (selectList[i] && picked.length < TARGET_COUNT) {
        addExercise(selectList[i]);
      }
      if (typeList[i] && picked.length < TARGET_COUNT) {
        addExercise(typeList[i]);
      }
    }

    // Synthesize extra listen_select if fewer than 8 exist across the course
    if (picked.length < 8) {
      const vocabOrder = shuffle(
        unlockedVocab.length >= 4 ? unlockedVocab : allVocab
      );
      for (const item of vocabOrder) {
        if (picked.length >= TARGET_COUNT) break;
        addExercise(synthListenSelect(item, distractorPool, nextId, course.target_lang));
      }

    }
  } else if (mode === "speaking") {
    const isSpeaking = (ex: Exercise) => ex.kind === "speak_repeat";
    const unlockedSpeak = extractExercises(unlockedUnits).filter(isSpeaking);
    const otherSpeak = extractExercises(remainingUnits).filter(isSpeaking);
    const courseSpeak = [...unlockedSpeak, ...otherSpeak];

    const keyPhrases = shuffle([
      ...unlockedUnits.flatMap((u) => u.guidebook?.key_phrases ?? []),
      ...remainingUnits.flatMap((u) => u.guidebook?.key_phrases ?? []),
    ]);

    // Mix course speak_repeat + FSRS weak vocabCards + guidebook key_phrases
    for (let i = 0; i < Math.min(5, courseSpeak.length) && picked.length < TARGET_COUNT; i++) {
      addExercise(courseSpeak[i]);
    }

    for (const card of weakVocabItems) {
      if (picked.length >= TARGET_COUNT) break;
      const phrase = card.example_sentence || card.word;
      const trans = card.example_translation || card.translation;
      addExercise(synthSpeakRepeat(phrase, trans, card.phonetic, nextId));
    }

    for (const kp of keyPhrases) {
      if (picked.length >= TARGET_COUNT) break;
      const trans = course.from_lang === "en" ? kp.translation_en : kp.translation_pt;
      addExercise(synthSpeakRepeat(kp.target, trans, kp.phonetic ?? "", nextId));
    }

    for (const ex of courseSpeak) {
      if (picked.length >= TARGET_COUNT) break;
      addExercise(ex);
    }

    for (const item of shuffle(allVocab)) {
      if (picked.length >= TARGET_COUNT) break;
      const phrase = item.example_sentence || item.word;
      const trans = item.example_translation || item.translation;
      addExercise(synthSpeakRepeat(phrase, trans, item.phonetic, nextId));
    }
  } else {
    // "review": broad balanced sampler across unlocked units (or whole course)
    const unlockedPool = extractExercises(unlockedUnits);
    const restPool = extractExercises(remainingUnits);
    const reviewPool =
      unlockedPool.length >= TARGET_COUNT
        ? unlockedPool
        : [...unlockedPool, ...restPool];

    const kindBuckets: ReturnType<typeof bucketForKind>[] = [
      "mc",
      "wb",
      "listen",
      "context",
      "match",
      "speak",
    ];

    let progressed = true;
    while (picked.length < TARGET_COUNT && progressed) {
      progressed = false;
      for (const bucket of kindBuckets) {
        if (picked.length >= TARGET_COUNT) break;
        const match = reviewPool.find(
          (ex) =>
            bucketForKind(ex.kind) === bucket &&
            !seenSig.has(exerciseSignature(ex))
        );
        if (match && addExercise(match)) {
          progressed = true;
        }
      }
    }

    for (const ex of reviewPool) {
      if (picked.length >= TARGET_COUNT) break;
      addExercise(ex);
    }

    if (picked.length < 8) {
      const synthSource = shuffle(allVocab);
      if (synthSource.length >= 2) {
        addExercise(synthMatchPairs(synthSource, nextId, 4));
      }
      for (let i = 0; i < synthSource.length && picked.length < TARGET_COUNT; i++) {
        addExercise(
          synthMultipleChoice(synthSource[i], distractorPool, nextId, i % 2 === 0)
        );
      }
    }
  }

  const modeMeta: Record<
    AdaptiveMixMode,
    { title_pt: string; title_en: string; icon: string }
  > = {
    smart: {
      title_pt: "Mix Inteligente",
      title_en: "Smart Mix",
      icon: "spark",
    },
    listening: {
      title_pt: "Foco em Escuta",
      title_en: "Listening Focus",
      icon: "music",
    },
    speaking: {
      title_pt: "Foco em Fala",
      title_en: "Speaking Focus",
      icon: "mic_studio",
    },
    review: {
      title_pt: "Revisão Geral",
      title_en: "General Review",
      icon: "trophy",
    },
  };

  const meta = modeMeta[mode];

  return {
    id: `daily_mix_${course.id}_${mode}_${stamp}`,
    title_pt: meta.title_pt,
    title_en: meta.title_en,
    kind: "practice",
    icon: meta.icon,
    xp_reward: 35,
    vocab_items: [],
    exercises: shuffle(picked).slice(0, TARGET_COUNT),
  };
}
