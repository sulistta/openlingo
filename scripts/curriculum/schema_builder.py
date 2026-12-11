"""Curriculum schema builders and strict pedagogical validators for OpenLingo."""

from __future__ import annotations

import re
import unicodedata
from functools import lru_cache
from typing import Any, Iterable, Sequence

VOICE_MAP: dict[str, int] = {
    "avatar_maya": 1,
    "avatar_claire": 2,
    "avatar_leo": 5,
    "avatar_tom": 7,
}

NARRATOR_VOICES: tuple[int, ...] = (0, 3, 6)

ALLOWED_AVATARS: frozenset[str] = frozenset(
    {
        "avatar_maya",
        "avatar_claire",
        "avatar_leo",
        "avatar_tom",
        "pico",
    }
)

ALLOWED_ICONS: frozenset[str] = frozenset(
    {
        "accessory_crown",
        "accessory_glasses",
        "accessory_headphones",
        "accessory_scarf",
        "apple",
        "baguette",
        "book",
        "book_guide",
        "brain_fsrs",
        "bread",
        "chat",
        "cheese",
        "clock",
        "coffee",
        "compass",
        "croissant",
        "double_xp",
        "double_xp_15m",
        "gift_closed",
        "gift_open",
        "hand_raise",
        "heart_emblem",
        "heart_refill",
        "hotel",
        "id_card",
        "medal_bronze",
        "medal_gold",
        "medal_silver",
        "mic_studio",
        "milk",
        "moon",
        "music",
        "pencil",
        "pizza",
        "plane",
        "plant",
        "pray",
        "ramen",
        "restaurant",
        "sorry",
        "spark",
        "streak_freeze",
        "sun",
        "sushi",
        "target_quest",
        "tea",
        "thanks",
        "ticket",
        "tier_bronze",
        "tier_legend",
        "tier_obsidian",
        "tier_sapphire",
        "torii",
        "trophy",
        "warning",
        "water",
        "wave",
    }
)

ALLOWED_EXERCISE_KINDS: frozenset[str] = frozenset(
    {
        "word_bank_translate",
        "multiple_choice",
        "listen_select",
        "listen_type",
        "speak_repeat",
        "match_pairs",
        "fill_blank",
        "type_translate",
        "dialogue_complete",
    }
)

ALLOWED_LESSON_KINDS: frozenset[str] = frozenset({"skill", "review", "practice"})

ALLOWED_STORY_LINE_KINDS: frozenset[str] = frozenset(
    {"narration", "dialogue", "question", "match"}
)

EMOJI_RE = re.compile(
    r"[\U0001F1E6-\U0001F1FF\U0001F300-\U0001FAFF\u2600-\u27BF\uFE0F]"
)

_CJK_RE = re.compile(r"[\u3040-\u30FF\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF]")
_HEX_COLOR_RE = re.compile(r"^#[0-9A-Fa-f]{3}([0-9A-Fa-f]{3})?$")


class CurriculumValidationError(ValueError):
    """Raised when one or more schema or pedagogical checks fail."""


def _as_answer_list(accepted_answers: str | Sequence[str]) -> list[str]:
    if isinstance(accepted_answers, str):
        return [accepted_answers]
    if isinstance(accepted_answers, Iterable):
        return [str(a) for a in accepted_answers]
    raise TypeError(
        f"accepted_answers must be str or sequence of str, got {type(accepted_answers).__name__}"
    )


def _normalize_choice(item: str | tuple[Any, ...] | dict[str, Any]) -> dict[str, Any]:
    if isinstance(item, str):
        return {"text": item}
    if isinstance(item, tuple):
        if len(item) == 2:
            return choice(item[0], icon=item[1])
        if len(item) == 3:
            return choice(item[0], icon=item[1], subtext=item[2])
        raise ValueError(f"Choice tuple must have 2 or 3 elements, got {len(item)}")
    if isinstance(item, dict):
        if "text" not in item:
            raise ValueError("Choice dict must contain 'text'")
        return choice(
            item["text"],
            icon=item.get("icon"),
            subtext=item.get("subtext"),
        )
    raise TypeError(f"Unsupported choice item type: {type(item).__name__}")


def _normalize_options(
    options: Sequence[str | tuple[Any, ...] | dict[str, Any]],
) -> list[dict[str, Any]]:
    return [_normalize_choice(opt) for opt in options]


def _normalize_pairs(
    pairs: Sequence[tuple[str, str] | dict[str, str]],
) -> list[dict[str, str]]:
    out: list[dict[str, str]] = []
    for item in pairs:
        if isinstance(item, tuple):
            if len(item) != 2:
                raise ValueError(f"Pair tuple must have 2 items, got {len(item)}")
            out.append({"left": str(item[0]), "right": str(item[1])})
        elif isinstance(item, dict):
            if "left" not in item or "right" not in item:
                raise ValueError("Pair dict must contain 'left' and 'right'")
            out.append({"left": str(item["left"]), "right": str(item["right"])})
        else:
            raise TypeError(f"Unsupported pair type: {type(item).__name__}")
    return out


def _assert_correct_in_options(
    eid: str,
    correct_answer: str | Sequence[str],
    normalized_options: list[dict[str, Any]],
) -> list[str]:
    answers = _as_answer_list(correct_answer)
    if not answers:
        raise ValueError(f"Exercise '{eid}': correct_answer cannot be empty")
    option_texts = [opt["text"] for opt in normalized_options]
    if answers[0] not in option_texts:
        raise ValueError(
            f"Exercise '{eid}': correct_answer {answers[0]!r} not found in options {option_texts!r}"
        )
    return answers


def _attach_optional(target: dict[str, Any], **fields: Any) -> dict[str, Any]:
    for key, val in fields.items():
        if val is not None:
            target[key] = val
    return target


# ---------------------------------------------------------------------------
# Schema Builders
# ---------------------------------------------------------------------------


def vocab(
    word: str,
    translation: str,
    phonetic: str = "",
    example_sentence: str = "",
    example_translation: str = "",
) -> dict[str, str]:
    """Build a VocabItem matching src-tauri/src/courses/mod.rs."""
    return {
        "word": word,
        "translation": translation,
        "phonetic": phonetic,
        "example_sentence": example_sentence,
        "example_translation": example_translation,
    }


def tip(
    title_pt: str,
    title_en: str,
    body_pt: str,
    body_en: str,
) -> dict[str, str]:
    """Build a GuidebookTip."""
    return {
        "title_pt": title_pt,
        "title_en": title_en,
        "body_pt": body_pt,
        "body_en": body_en,
    }


def phrase(
    target: str,
    phonetic: str,
    translation_pt: str,
    translation_en: str,
) -> dict[str, str]:
    """Build a GuidebookPhrase."""
    return {
        "target": target,
        "phonetic": phonetic,
        "translation_pt": translation_pt,
        "translation_en": translation_en,
    }


def guidebook(
    overview_pt: str,
    overview_en: str,
    tips: Sequence[dict[str, str]],
    key_phrases: Sequence[dict[str, str]],
) -> dict[str, Any]:
    """Build a Unit Guidebook."""
    return {
        "overview_pt": overview_pt,
        "overview_en": overview_en,
        "tips": list(tips),
        "key_phrases": list(key_phrases),
    }


def choice(
    text: str | tuple[str, str] | tuple[str, str, str],
    icon: str | None = None,
    subtext: str | None = None,
) -> dict[str, Any]:
    """Build a ChoiceOption (accepts string or (text, icon[, subtext]) tuple)."""
    if isinstance(text, tuple):
        if len(text) == 2:
            raw_text, raw_icon = text
            raw_subtext = subtext
        elif len(text) == 3:
            raw_text, raw_icon, raw_subtext = text
        else:
            raise ValueError(f"Choice tuple must have 2 or 3 items, got {len(text)}")
        if icon is not None:
            raw_icon = icon
    else:
        raw_text, raw_icon, raw_subtext = text, icon, subtext

    out: dict[str, Any] = {"text": str(raw_text)}
    if raw_icon is not None:
        out["icon"] = raw_icon
    if raw_subtext is not None:
        out["subtext"] = raw_subtext
    return out


def ex_mc(
    eid: str,
    prompt_pt: str,
    prompt_en: str,
    source_text: str | None,
    options: Sequence[str | tuple[Any, ...] | dict[str, Any]],
    correct_answer: str | Sequence[str],
    audio_text: str | None = None,
    phonetic: str | None = None,
    speaker_name: str | None = None,
    speaker_voice_id: int | None = None,
    hint_pt: str | None = None,
    hint_en: str | None = None,
    explanation_pt: str | None = None,
    explanation_en: str | None = None,
) -> dict[str, Any]:
    """Build a multiple_choice Exercise."""
    norm_opts = _normalize_options(options)
    accepted = _assert_correct_in_options(eid, correct_answer, norm_opts)
    ex: dict[str, Any] = {
        "id": eid,
        "kind": "multiple_choice",
        "prompt_pt": prompt_pt,
        "prompt_en": prompt_en,
        "options": norm_opts,
        "accepted_answers": accepted,
    }
    return _attach_optional(
        ex,
        source_text=source_text,
        audio_text=audio_text,
        phonetic=phonetic,
        speaker_name=speaker_name,
        speaker_voice_id=speaker_voice_id,
        hint_pt=hint_pt,
        hint_en=hint_en,
        explanation_pt=explanation_pt,
        explanation_en=explanation_en,
    )


def ex_wb(
    eid: str,
    prompt_pt: str,
    prompt_en: str,
    source_text: str,
    word_bank: Sequence[str],
    accepted_answers: str | Sequence[str],
    audio_text: str | None = None,
    phonetic: str | None = None,
    speaker_name: str | None = None,
    speaker_voice_id: int | None = None,
    hint_pt: str | None = None,
    hint_en: str | None = None,
    explanation_pt: str | None = None,
    explanation_en: str | None = None,
) -> dict[str, Any]:
    """Build a word_bank_translate Exercise preserving exact word_bank."""
    answers = _as_answer_list(accepted_answers)
    if not answers:
        raise ValueError(f"Exercise '{eid}': accepted_answers cannot be empty")
    ex: dict[str, Any] = {
        "id": eid,
        "kind": "word_bank_translate",
        "prompt_pt": prompt_pt,
        "prompt_en": prompt_en,
        "source_text": source_text,
        "word_bank": list(word_bank),
        "accepted_answers": answers,
    }
    return _attach_optional(
        ex,
        audio_text=audio_text,
        phonetic=phonetic,
        speaker_name=speaker_name,
        speaker_voice_id=speaker_voice_id,
        hint_pt=hint_pt,
        hint_en=hint_en,
        explanation_pt=explanation_pt,
        explanation_en=explanation_en,
    )


def ex_ls(
    eid: str,
    prompt_pt: str,
    prompt_en: str,
    audio_text: str,
    options: Sequence[str | tuple[Any, ...] | dict[str, Any]],
    correct_answer: str | Sequence[str],
    phonetic: str | None = None,
    speaker_name: str | None = None,
    speaker_voice_id: int | None = None,
    hint_pt: str | None = None,
    hint_en: str | None = None,
    explanation_pt: str | None = None,
    explanation_en: str | None = None,
) -> dict[str, Any]:
    """Build a listen_select Exercise."""
    norm_opts = _normalize_options(options)
    accepted = _assert_correct_in_options(eid, correct_answer, norm_opts)
    ex: dict[str, Any] = {
        "id": eid,
        "kind": "listen_select",
        "prompt_pt": prompt_pt,
        "prompt_en": prompt_en,
        "audio_text": audio_text,
        "options": norm_opts,
        "accepted_answers": accepted,
    }
    return _attach_optional(
        ex,
        phonetic=phonetic,
        speaker_name=speaker_name,
        speaker_voice_id=speaker_voice_id,
        hint_pt=hint_pt,
        hint_en=hint_en,
        explanation_pt=explanation_pt,
        explanation_en=explanation_en,
    )


def ex_lt(
    eid: str,
    prompt_pt: str,
    prompt_en: str,
    audio_text: str,
    accepted_answers: str | Sequence[str],
    phonetic: str | None = None,
    speaker_name: str | None = None,
    speaker_voice_id: int | None = None,
    hint_pt: str | None = None,
    hint_en: str | None = None,
    explanation_pt: str | None = None,
    explanation_en: str | None = None,
) -> dict[str, Any]:
    """Build a listen_type Exercise."""
    answers = _as_answer_list(accepted_answers)
    if not answers:
        raise ValueError(f"Exercise '{eid}': accepted_answers cannot be empty")
    ex: dict[str, Any] = {
        "id": eid,
        "kind": "listen_type",
        "prompt_pt": prompt_pt,
        "prompt_en": prompt_en,
        "audio_text": audio_text,
        "accepted_answers": answers,
    }
    return _attach_optional(
        ex,
        phonetic=phonetic,
        speaker_name=speaker_name,
        speaker_voice_id=speaker_voice_id,
        hint_pt=hint_pt,
        hint_en=hint_en,
        explanation_pt=explanation_pt,
        explanation_en=explanation_en,
    )


def ex_sp(
    eid: str,
    prompt_pt: str,
    prompt_en: str,
    source_text: str,
    accepted_answers: str | Sequence[str] | None = None,
    phonetic: str | None = None,
    speaker_name: str | None = None,
    speaker_voice_id: int | None = None,
    hint_pt: str | None = None,
    hint_en: str | None = None,
    explanation_pt: str | None = None,
    explanation_en: str | None = None,
    audio_text: str | None = None,
) -> dict[str, Any]:
    """Build a speak_repeat Exercise."""
    answers = (
        [source_text]
        if accepted_answers is None
        else _as_answer_list(accepted_answers)
    )
    if not answers:
        raise ValueError(f"Exercise '{eid}': accepted_answers cannot be empty")
    ex: dict[str, Any] = {
        "id": eid,
        "kind": "speak_repeat",
        "prompt_pt": prompt_pt,
        "prompt_en": prompt_en,
        "source_text": source_text,
        "audio_text": source_text if audio_text is None else audio_text,
        "accepted_answers": answers,
    }
    return _attach_optional(
        ex,
        phonetic=phonetic,
        speaker_name=speaker_name,
        speaker_voice_id=speaker_voice_id,
        hint_pt=hint_pt,
        hint_en=hint_en,
        explanation_pt=explanation_pt,
        explanation_en=explanation_en,
    )


def ex_mp(
    eid: str,
    prompt_pt: str,
    prompt_en: str,
    pairs: Sequence[tuple[str, str] | dict[str, str]],
    hint_pt: str | None = None,
    hint_en: str | None = None,
    explanation_pt: str | None = None,
    explanation_en: str | None = None,
) -> dict[str, Any]:
    """Build a match_pairs Exercise."""
    ex: dict[str, Any] = {
        "id": eid,
        "kind": "match_pairs",
        "prompt_pt": prompt_pt,
        "prompt_en": prompt_en,
        "pairs": _normalize_pairs(pairs),
    }
    return _attach_optional(
        ex,
        hint_pt=hint_pt,
        hint_en=hint_en,
        explanation_pt=explanation_pt,
        explanation_en=explanation_en,
    )


def ex_fb(
    eid: str,
    prompt_pt: str,
    prompt_en: str,
    source_text: str,
    options: Sequence[str | tuple[Any, ...] | dict[str, Any]],
    correct_answer: str | Sequence[str],
    audio_text: str | None = None,
    speaker_name: str | None = None,
    speaker_voice_id: int | None = None,
    hint_pt: str | None = None,
    hint_en: str | None = None,
    explanation_pt: str | None = None,
    explanation_en: str | None = None,
    phonetic: str | None = None,
) -> dict[str, Any]:
    """Build a fill_blank Exercise."""
    norm_opts = _normalize_options(options)
    accepted = _assert_correct_in_options(eid, correct_answer, norm_opts)
    ex: dict[str, Any] = {
        "id": eid,
        "kind": "fill_blank",
        "prompt_pt": prompt_pt,
        "prompt_en": prompt_en,
        "source_text": source_text,
        "options": norm_opts,
        "accepted_answers": accepted,
    }
    return _attach_optional(
        ex,
        audio_text=audio_text,
        phonetic=phonetic,
        speaker_name=speaker_name,
        speaker_voice_id=speaker_voice_id,
        hint_pt=hint_pt,
        hint_en=hint_en,
        explanation_pt=explanation_pt,
        explanation_en=explanation_en,
    )


def ex_tt(
    eid: str,
    prompt_pt: str,
    prompt_en: str,
    source_text: str,
    accepted_answers: str | Sequence[str],
    audio_text: str | None = None,
    phonetic: str | None = None,
    speaker_name: str | None = None,
    speaker_voice_id: int | None = None,
    hint_pt: str | None = None,
    hint_en: str | None = None,
    explanation_pt: str | None = None,
    explanation_en: str | None = None,
) -> dict[str, Any]:
    """Build a type_translate Exercise."""
    answers = _as_answer_list(accepted_answers)
    if not answers:
        raise ValueError(f"Exercise '{eid}': accepted_answers cannot be empty")
    ex: dict[str, Any] = {
        "id": eid,
        "kind": "type_translate",
        "prompt_pt": prompt_pt,
        "prompt_en": prompt_en,
        "source_text": source_text,
        "accepted_answers": answers,
    }
    return _attach_optional(
        ex,
        audio_text=audio_text,
        phonetic=phonetic,
        speaker_name=speaker_name,
        speaker_voice_id=speaker_voice_id,
        hint_pt=hint_pt,
        hint_en=hint_en,
        explanation_pt=explanation_pt,
        explanation_en=explanation_en,
    )


def ex_dl(
    eid: str,
    prompt_pt: str,
    prompt_en: str,
    source_text: str,
    options: Sequence[str | tuple[Any, ...] | dict[str, Any]],
    correct_answer: str | Sequence[str],
    audio_text: str | None = None,
    reply_prefix: str | None = None,
    speaker_name: str | None = None,
    speaker_voice_id: int | None = None,
    hint_pt: str | None = None,
    hint_en: str | None = None,
    explanation_pt: str | None = None,
    explanation_en: str | None = None,
) -> dict[str, Any]:
    """Build a dialogue_complete Exercise."""
    norm_opts = _normalize_options(options)
    accepted = _assert_correct_in_options(eid, correct_answer, norm_opts)
    ex: dict[str, Any] = {
        "id": eid,
        "kind": "dialogue_complete",
        "prompt_pt": prompt_pt,
        "prompt_en": prompt_en,
        "source_text": source_text,
        "options": norm_opts,
        "accepted_answers": accepted,
    }
    return _attach_optional(
        ex,
        audio_text=audio_text,
        reply_prefix=reply_prefix,
        speaker_name=speaker_name,
        speaker_voice_id=speaker_voice_id,
        hint_pt=hint_pt,
        hint_en=hint_en,
        explanation_pt=explanation_pt,
        explanation_en=explanation_en,
    )


def story_nar(
    sid: str,
    text: str,
    translation_pt: str,
    translation_en: str | None = None,
    voice_id: int = 0,
) -> dict[str, Any]:
    """Build a StoryLine with kind='narration'."""
    line: dict[str, Any] = {
        "id": sid,
        "kind": "narration",
        "voice_id": voice_id,
        "text": text,
        "translation_pt": translation_pt,
    }
    if translation_en is not None:
        line["translation_en"] = translation_en
    return line


def story_dlg(
    sid: str,
    speaker: str,
    avatar: str,
    text: str,
    translation_pt: str,
    translation_en: str | None = None,
    voice_id: int | None = None,
) -> dict[str, Any]:
    """Build a StoryLine with kind='dialogue' and cast-aligned voice_id."""
    resolved_voice_id = VOICE_MAP.get(avatar, 1) if voice_id is None else voice_id
    line: dict[str, Any] = {
        "id": sid,
        "kind": "dialogue",
        "speaker": speaker,
        "speaker_avatar": avatar,
        "voice_id": resolved_voice_id,
        "text": text,
        "translation_pt": translation_pt,
    }
    if translation_en is not None:
        line["translation_en"] = translation_en
    return line


def story_q(
    sid: str,
    question_pt: str,
    question_en: str,
    options: Sequence[str],
    correct_index: int,
) -> dict[str, Any]:
    """Build a StoryLine with kind='question'."""
    opts = [str(o) for o in options]
    if not (0 <= correct_index < len(opts)):
        raise ValueError(
            f"Story question '{sid}': correct_index {correct_index} out of range for {len(opts)} options"
        )
    return {
        "id": sid,
        "kind": "question",
        "question_pt": question_pt,
        "question_en": question_en,
        "options": opts,
        "correct_index": correct_index,
    }


def story_match(
    sid: str,
    pairs: Sequence[tuple[str, str] | dict[str, str]],
) -> dict[str, Any]:
    """Build a StoryLine with kind='match'."""
    return {
        "id": sid,
        "kind": "match",
        "pairs": _normalize_pairs(pairs),
    }


def story(
    sid: str,
    title_pt: str,
    title_en: str,
    subtitle_pt: str,
    subtitle_en: str,
    icon: str,
    duration_min: int,
    xp_reward: int,
    lines: Sequence[dict[str, Any]],
) -> dict[str, Any]:
    """Build a Story."""
    return {
        "id": sid,
        "title_pt": title_pt,
        "title_en": title_en,
        "subtitle_pt": subtitle_pt,
        "subtitle_en": subtitle_en,
        "icon": icon,
        "duration_min": duration_min,
        "xp_reward": xp_reward,
        "lines": list(lines),
    }


def lesson(
    lid: str,
    title_pt: str,
    title_en: str,
    icon: str,
    xp_reward: int,
    vocab_items: Sequence[dict[str, str]],
    exercises: Sequence[dict[str, Any]],
    kind: str = "skill",
) -> dict[str, Any]:
    """Build a Lesson."""
    return {
        "id": lid,
        "title_pt": title_pt,
        "title_en": title_en,
        "kind": kind,
        "icon": icon,
        "xp_reward": xp_reward,
        "vocab_items": list(vocab_items),
        "exercises": list(exercises),
    }


def unit(
    uid: str,
    number: int,
    section: int | str,
    section_title_pt: str,
    section_title_en: str,
    cefr: str,
    title_pt: str,
    title_en: str,
    subtitle_pt: str,
    subtitle_en: str,
    theme_color: str,
    guidebook: dict[str, Any],
    lessons: Sequence[dict[str, Any]],
    chest_id: str | None = None,
    story: dict[str, Any] | None = None,
) -> dict[str, Any]:
    """Build a Unit."""
    return {
        "id": uid,
        "number": number,
        "section": section,
        "section_title_pt": section_title_pt,
        "section_title_en": section_title_en,
        "cefr": cefr,
        "title_pt": title_pt,
        "title_en": title_en,
        "subtitle_pt": subtitle_pt,
        "subtitle_en": subtitle_en,
        "theme_color": theme_color,
        "chest_id": chest_id,
        "guidebook": guidebook,
        "story": story,
        "lessons": list(lessons),
    }


def course(
    cid: str,
    title_pt: str,
    title_en: str,
    description_pt: str,
    description_en: str,
    from_lang: str,
    target_lang: str,
    tts_lang: str,
    asr_lang: str,
    flag: str,
    accent_color: str,
    cefr_range: str,
    units: Sequence[dict[str, Any]],
) -> dict[str, Any]:
    """Build a full Course dictionary."""
    return {
        "id": cid,
        "title_pt": title_pt,
        "title_en": title_en,
        "description_pt": description_pt,
        "description_en": description_en,
        "from_lang": from_lang,
        "target_lang": target_lang,
        "tts_lang": tts_lang,
        "asr_lang": asr_lang,
        "flag": flag,
        "accent_color": accent_color,
        "cefr_range": cefr_range,
        "units": list(units),
    }


# ---------------------------------------------------------------------------
# Normalization & Tokenization Helpers for Validation
# ---------------------------------------------------------------------------


def _tokenize_words(text: str) -> list[str]:
    """Normalize text identically to src-tauri/src/speech/scoring.rs."""
    nfc = unicodedata.normalize("NFC", text).lower()
    chars: list[str] = []
    for ch in nfc:
        if ch in ("’", "‘"):
            chars.append("'")
        elif ch.isalnum() or ch.isspace() or ch == "'":
            chars.append(ch)
        else:
            chars.append(" ")
    tokens = "".join(chars).split()
    return [tok.strip("'") for tok in tokens if tok.strip("'")]


def _compact_text(text: str) -> str:
    """Join normalized characters without spaces for unspaced CJK matching."""
    return "".join(_tokenize_words(text))


def _match_word_sequence_tiles(
    target_tokens: tuple[str, ...],
    tile_tokens: tuple[tuple[str, ...], ...],
) -> int | None:
    """Return count of distinct tiles used to form target_tokens, or None."""
    if not target_tokens or any(not t for t in tile_tokens):
        return None
    n = len(target_tokens)
    m = len(tile_tokens)

    @lru_cache(maxsize=None)
    def dfs(pos: int, used_mask: int) -> int | None:
        if pos == n:
            return 0
        tried: set[tuple[str, ...]] = set()
        for idx in range(m):
            if used_mask & (1 << idx):
                continue
            toks = tile_tokens[idx]
            if toks in tried:
                continue
            end = pos + len(toks)
            if end <= n and target_tokens[pos:end] == toks:
                tried.add(toks)
                sub = dfs(end, used_mask | (1 << idx))
                if sub is not None:
                    return 1 + sub
        return None

    return dfs(0, 0)


def _match_compact_tiles(
    target_compact: str,
    tile_compacts: tuple[str, ...],
) -> int | None:
    """Return count of distinct tiles used to form unspaced CJK text, or None."""
    if not target_compact or any(not t for t in tile_compacts):
        return None
    n = len(target_compact)
    m = len(tile_compacts)

    @lru_cache(maxsize=None)
    def dfs(pos: int, used_mask: int) -> int | None:
        if pos == n:
            return 0
        tried: set[str] = set()
        for idx in range(m):
            if used_mask & (1 << idx):
                continue
            chunk = tile_compacts[idx]
            if chunk in tried:
                continue
            if target_compact.startswith(chunk, pos):
                tried.add(chunk)
                sub = dfs(pos + len(chunk), used_mask | (1 << idx))
                if sub is not None:
                    return 1 + sub
        return None

    return dfs(0, 0)


def _validate_word_bank(
    ex: dict[str, Any],
    target_lang: str,
    path: str,
    errors: list[str],
) -> None:
    source_text = ex.get("source_text")
    word_bank = ex.get("word_bank")
    accepted_answers = ex.get("accepted_answers")

    if not isinstance(source_text, str) or not source_text.strip():
        errors.append(f"{path}: word_bank_translate missing non-empty source_text")
    if not isinstance(word_bank, list) or not word_bank:
        errors.append(f"{path}: word_bank_translate missing non-empty word_bank")
        return
    if not isinstance(accepted_answers, list) or not accepted_answers:
        errors.append(f"{path}: word_bank_translate missing non-empty accepted_answers")
        return

    tile_words: list[tuple[str, ...]] = []
    tile_compacts: list[str] = []
    for idx, tile in enumerate(word_bank):
        if not isinstance(tile, str) or not tile.strip():
            errors.append(f"{path}.word_bank[{idx}]: tile must be a non-empty string")
            return
        words = tuple(_tokenize_words(tile))
        compact = _compact_text(tile)
        if not words or not compact:
            errors.append(
                f"{path}.word_bank[{idx}]: tile {tile!r} contains no alphanumeric tokens"
            )
            return
        tile_words.append(words)
        tile_compacts.append(compact)

    tile_words_tuple = tuple(tile_words)
    tile_compacts_tuple = tuple(tile_compacts)

    primary = accepted_answers[0]
    if not isinstance(primary, str) or not primary.strip():
        errors.append(f"{path}.accepted_answers[0]: must be a non-empty string")
        return

    # Candidate answers to match against the bank: primary first, and for JA
    # also allow a spaced form if primary is unspaced CJK.
    used_count: int | None = None
    primary_tokens = tuple(_tokenize_words(primary))
    if primary_tokens:
        used_count = _match_word_sequence_tiles(primary_tokens, tile_words_tuple)

    if used_count is None and target_lang == "ja" and _CJK_RE.search(primary):
        for alt in accepted_answers[1:]:
            if isinstance(alt, str) and " " in alt.strip():
                alt_tokens = tuple(_tokenize_words(alt))
                if alt_tokens:
                    used_count = _match_word_sequence_tiles(
                        alt_tokens, tile_words_tuple
                    )
                    if used_count is not None:
                        break
        if used_count is None:
            compact_primary = _compact_text(primary)
            used_count = _match_compact_tiles(compact_primary, tile_compacts_tuple)

    if used_count is None:
        errors.append(
            f"{path}: word_bank {word_bank!r} cannot form primary accepted_answer {primary!r}"
        )
        return

    distractors = len(word_bank) - used_count
    if distractors < 2:
        errors.append(
            f"{path}: word_bank needs >= 2 distractors beyond the {used_count} answer tiles (total {len(word_bank)}, extras {distractors})"
        )


# ---------------------------------------------------------------------------
# Recursive Checks & Validators
# ---------------------------------------------------------------------------


def _scan_no_emojis(obj: Any, path: str, errors: list[str]) -> None:
    if isinstance(obj, str):
        match = EMOJI_RE.search(obj)
        if match:
            errors.append(
                f"{path}: disallowed Unicode emoji {match.group(0)!r} in {obj[:60]!r}"
            )
    elif isinstance(obj, list):
        for idx, item in enumerate(obj):
            _scan_no_emojis(item, f"{path}[{idx}]", errors)
    elif isinstance(obj, dict):
        for key, val in obj.items():
            _scan_no_emojis(val, f"{path}.{key}", errors)


def _is_nonempty_str(val: Any) -> bool:
    return isinstance(val, str) and bool(val.strip())


def _is_real_int(val: Any) -> bool:
    return isinstance(val, int) and not isinstance(val, bool)


def _register_unique_id(
    seen_ids: dict[str, str],
    item_id: Any,
    path: str,
    errors: list[str],
) -> None:
    if not _is_nonempty_str(item_id):
        errors.append(f"{path}: id must be a non-empty string")
        return
    if item_id in seen_ids:
        errors.append(
            f"{path}: duplicate id {item_id!r} (already used at {seen_ids[item_id]})"
        )
    else:
        seen_ids[item_id] = path


def validate_units(
    units: Sequence[dict[str, Any]],
    target_lang: str,
    expected_lessons: int | Iterable[str] | None = None,
    expected_stories: int | Iterable[str] | None = None,
    min_lessons_per_unit: int = 5,
    min_exercises_per_lesson: int = 6,
    min_vocab_per_lesson: int = 5,
) -> dict[str, int]:
    """Validate a list of Unit dicts strictly and return summary counts.

    Raises CurriculumValidationError (subclass of ValueError) on any failure.
    """
    errors: list[str] = []

    if not isinstance(units, (list, tuple)) or not units:
        raise CurriculumValidationError("units must be a non-empty list")

    _scan_no_emojis(list(units), "units", errors)

    seen_ids: dict[str, str] = {}
    lesson_ids_seen: set[str] = set()
    story_ids_seen: set[str] = set()
    unique_vocab_words: set[str] = set()

    total_lessons = 0
    total_exercises = 0
    total_stories = 0

    for u_idx, u in enumerate(units):
        u_path = f"units[{u_idx}]"
        if not isinstance(u, dict):
            errors.append(f"{u_path}: unit must be a dict")
            continue

        uid = u.get("id")
        if _is_nonempty_str(uid):
            u_path = f"unit({uid})"
        _register_unique_id(seen_ids, uid, f"{u_path}.id", errors)

        if not _is_real_int(u.get("number")) or u["number"] < 1:
            errors.append(f"{u_path}.number: must be a positive integer")

        for field in ("title_pt", "title_en", "subtitle_pt", "subtitle_en"):
            if not _is_nonempty_str(u.get(field)):
                errors.append(f"{u_path}.{field}: must be a non-empty string")

        for opt_field in ("section_title_pt", "section_title_en", "cefr"):
            if opt_field in u and not _is_nonempty_str(u.get(opt_field)):
                errors.append(f"{u_path}.{opt_field}: must be a non-empty string")

        if "section" in u and u.get("section") is None:
            errors.append(f"{u_path}.section: cannot be None")

        theme_color = u.get("theme_color")
        if not isinstance(theme_color, str) or not _HEX_COLOR_RE.match(theme_color):
            errors.append(
                f"{u_path}.theme_color: must be a hex color like #0D9488, got {theme_color!r}"
            )

        chest_id = u.get("chest_id")
        if chest_id is not None:
            _register_unique_id(seen_ids, chest_id, f"{u_path}.chest_id", errors)

        # Guidebook
        gb = u.get("guidebook")
        if not isinstance(gb, dict):
            errors.append(f"{u_path}.guidebook: must be a dict")
        else:
            for field in ("overview_pt", "overview_en"):
                if not _is_nonempty_str(gb.get(field)):
                    errors.append(
                        f"{u_path}.guidebook.{field}: must be a non-empty string"
                    )
            tips = gb.get("tips")
            if not isinstance(tips, list) or len(tips) < 2:
                got = len(tips) if isinstance(tips, list) else type(tips).__name__
                errors.append(f"{u_path}.guidebook.tips: expected >= 2 tips, got {got}")
            else:
                for t_idx, t_item in enumerate(tips):
                    if not isinstance(t_item, dict):
                        errors.append(
                            f"{u_path}.guidebook.tips[{t_idx}]: must be a dict"
                        )
                        continue
                    for field in ("title_pt", "title_en", "body_pt", "body_en"):
                        if not _is_nonempty_str(t_item.get(field)):
                            errors.append(
                                f"{u_path}.guidebook.tips[{t_idx}].{field}: must be non-empty"
                            )

            key_phrases = gb.get("key_phrases")
            if not isinstance(key_phrases, list) or len(key_phrases) < 5:
                got = (
                    len(key_phrases)
                    if isinstance(key_phrases, list)
                    else type(key_phrases).__name__
                )
                errors.append(
                    f"{u_path}.guidebook.key_phrases: expected >= 5 phrases, got {got}"
                )
            else:
                for p_idx, p_item in enumerate(key_phrases):
                    if not isinstance(p_item, dict):
                        errors.append(
                            f"{u_path}.guidebook.key_phrases[{p_idx}]: must be a dict"
                        )
                        continue
                    for field in (
                        "target",
                        "phonetic",
                        "translation_pt",
                        "translation_en",
                    ):
                        if not _is_nonempty_str(p_item.get(field)):
                            errors.append(
                                f"{u_path}.guidebook.key_phrases[{p_idx}].{field}: must be non-empty"
                            )

        # Story
        st = u.get("story")
        if st is None:
            errors.append(f"{u_path}.story: must not be None")
        elif not isinstance(st, dict):
            errors.append(f"{u_path}.story: must be a dict")
        else:
            total_stories += 1
            sid = st.get("id")
            st_path = f"{u_path}.story({sid})" if _is_nonempty_str(sid) else f"{u_path}.story"
            _register_unique_id(seen_ids, sid, f"{st_path}.id", errors)
            if _is_nonempty_str(sid):
                story_ids_seen.add(sid)

            for field in ("title_pt", "title_en", "subtitle_pt", "subtitle_en"):
                if not _is_nonempty_str(st.get(field)):
                    errors.append(f"{st_path}.{field}: must be non-empty")

            st_icon = st.get("icon")
            if st_icon not in ALLOWED_ICONS:
                errors.append(f"{st_path}.icon: {st_icon!r} not in ALLOWED_ICONS")

            if not _is_real_int(st.get("duration_min")) or st["duration_min"] < 1:
                errors.append(f"{st_path}.duration_min: must be >= 1")
            if not _is_real_int(st.get("xp_reward")) or st["xp_reward"] < 1:
                errors.append(f"{st_path}.xp_reward: must be >= 1")

            lines = st.get("lines")
            if not isinstance(lines, list) or len(lines) < 8:
                got = len(lines) if isinstance(lines, list) else type(lines).__name__
                errors.append(f"{st_path}.lines: expected >= 8 lines, got {got}")
            else:
                q_count = 0
                m_count = 0
                for sl_idx, sl in enumerate(lines):
                    if not isinstance(sl, dict):
                        errors.append(f"{st_path}.lines[{sl_idx}]: must be a dict")
                        continue
                    sl_id = sl.get("id")
                    sl_path = (
                        f"{st_path}.line({sl_id})"
                        if _is_nonempty_str(sl_id)
                        else f"{st_path}.lines[{sl_idx}]"
                    )
                    _register_unique_id(seen_ids, sl_id, f"{sl_path}.id", errors)

                    sl_kind = sl.get("kind")
                    if sl_kind not in ALLOWED_STORY_LINE_KINDS:
                        errors.append(
                            f"{sl_path}.kind: invalid story line kind {sl_kind!r}"
                        )
                        continue

                    if sl_kind == "narration":
                        if not _is_nonempty_str(sl.get("text")):
                            errors.append(f"{sl_path}.text: narration requires text")
                        if not _is_nonempty_str(sl.get("translation_pt")):
                            errors.append(
                                f"{sl_path}.translation_pt: narration requires translation_pt"
                            )
                        if not _is_real_int(sl.get("voice_id")):
                            errors.append(
                                f"{sl_path}.voice_id: narration requires integer voice_id"
                            )

                    elif sl_kind == "dialogue":
                        if not _is_nonempty_str(sl.get("speaker")):
                            errors.append(
                                f"{sl_path}.speaker: dialogue requires speaker"
                            )
                        if not _is_nonempty_str(sl.get("text")):
                            errors.append(f"{sl_path}.text: dialogue requires text")
                        if not _is_nonempty_str(sl.get("translation_pt")):
                            errors.append(
                                f"{sl_path}.translation_pt: dialogue requires translation_pt"
                            )
                        avatar = sl.get("speaker_avatar")
                        if avatar not in ALLOWED_AVATARS:
                            errors.append(
                                f"{sl_path}.speaker_avatar: {avatar!r} not in {sorted(ALLOWED_AVATARS)}"
                            )
                        vid = sl.get("voice_id")
                        if not _is_real_int(vid):
                            errors.append(
                                f"{sl_path}.voice_id: dialogue requires integer voice_id"
                            )
                        elif avatar in VOICE_MAP and vid != VOICE_MAP[avatar]:
                            errors.append(
                                f"{sl_path}.voice_id: avatar {avatar!r} requires voice_id={VOICE_MAP[avatar]}, got {vid}"
                            )

                    elif sl_kind == "question":
                        q_count += 1
                        for q_field in ("question_pt", "question_en"):
                            if not _is_nonempty_str(sl.get(q_field)):
                                errors.append(
                                    f"{sl_path}.{q_field}: question requires {q_field}"
                                )
                        q_opts = sl.get("options")
                        c_idx = sl.get("correct_index")
                        if not isinstance(q_opts, list) or len(q_opts) < 2:
                            errors.append(
                                f"{sl_path}.options: question requires >= 2 options"
                            )
                        else:
                            for o_i, o_val in enumerate(q_opts):
                                if not _is_nonempty_str(o_val):
                                    errors.append(
                                        f"{sl_path}.options[{o_i}]: must be non-empty string"
                                    )
                            if len(set(q_opts)) != len(q_opts):
                                errors.append(
                                    f"{sl_path}.options: duplicate question options"
                                )
                            if not _is_real_int(c_idx) or not (0 <= c_idx < len(q_opts)):
                                errors.append(
                                    f"{sl_path}.correct_index: {c_idx!r} out of range for {len(q_opts)} options"
                                )

                    elif sl_kind == "match":
                        m_count += 1
                        s_pairs = sl.get("pairs")
                        if not isinstance(s_pairs, list) or len(s_pairs) < 4:
                            got = (
                                len(s_pairs)
                                if isinstance(s_pairs, list)
                                else type(s_pairs).__name__
                            )
                            errors.append(
                                f"{sl_path}.pairs: story match requires >= 4 pairs, got {got}"
                            )
                        else:
                            _validate_pairs(s_pairs, f"{sl_path}.pairs", errors)

                if q_count < 2:
                    errors.append(
                        f"{st_path}: story requires >= 2 'question' lines, found {q_count}"
                    )
                if m_count < 1:
                    errors.append(
                        f"{st_path}: story requires >= 1 'match' line, found {m_count}"
                    )

        # Lessons
        lessons_list = u.get("lessons")
        if not isinstance(lessons_list, list) or len(lessons_list) < min_lessons_per_unit:
            got = (
                len(lessons_list)
                if isinstance(lessons_list, list)
                else type(lessons_list).__name__
            )
            errors.append(
                f"{u_path}.lessons: expected >= {min_lessons_per_unit} lessons, got {got}"
            )
            continue

        for l_idx, les in enumerate(lessons_list):
            l_path = f"{u_path}.lessons[{l_idx}]"
            if not isinstance(les, dict):
                errors.append(f"{l_path}: lesson must be a dict")
                continue

            total_lessons += 1
            lid = les.get("id")
            if _is_nonempty_str(lid):
                l_path = f"{u_path}.lesson({lid})"
                lesson_ids_seen.add(lid)
            _register_unique_id(seen_ids, lid, f"{l_path}.id", errors)

            for field in ("title_pt", "title_en"):
                if not _is_nonempty_str(les.get(field)):
                    errors.append(f"{l_path}.{field}: must be a non-empty string")

            l_kind = les.get("kind")
            if l_kind not in ALLOWED_LESSON_KINDS:
                errors.append(
                    f"{l_path}.kind: {l_kind!r} not in {sorted(ALLOWED_LESSON_KINDS)}"
                )

            l_icon = les.get("icon")
            if l_icon not in ALLOWED_ICONS:
                errors.append(f"{l_path}.icon: {l_icon!r} not in ALLOWED_ICONS")

            if not _is_real_int(les.get("xp_reward")) or les["xp_reward"] < 1:
                errors.append(f"{l_path}.xp_reward: must be a positive integer")

            # Vocab items
            v_items = les.get("vocab_items")
            if not isinstance(v_items, list) or len(v_items) < min_vocab_per_lesson:
                got = (
                    len(v_items)
                    if isinstance(v_items, list)
                    else type(v_items).__name__
                )
                errors.append(
                    f"{l_path}.vocab_items: expected >= {min_vocab_per_lesson} items, got {got}"
                )
            else:
                seen_lesson_vocab: set[str] = set()
                for v_idx, v in enumerate(v_items):
                    if not isinstance(v, dict):
                        errors.append(f"{l_path}.vocab_items[{v_idx}]: must be a dict")
                        continue
                    word = v.get("word")
                    trans = v.get("translation")
                    if not _is_nonempty_str(word):
                        errors.append(
                            f"{l_path}.vocab_items[{v_idx}].word: must be non-empty"
                        )
                    else:
                        norm_word = word.strip().lower()
                        if norm_word in seen_lesson_vocab:
                            errors.append(
                                f"{l_path}.vocab_items[{v_idx}]: duplicate vocab word {word!r} in lesson"
                            )
                        seen_lesson_vocab.add(norm_word)
                        unique_vocab_words.add(norm_word)
                    if not _is_nonempty_str(trans):
                        errors.append(
                            f"{l_path}.vocab_items[{v_idx}].translation: must be non-empty"
                        )
                    for str_field in (
                        "phonetic",
                        "example_sentence",
                        "example_translation",
                    ):
                        if str_field not in v or not isinstance(v.get(str_field), str):
                            errors.append(
                                f"{l_path}.vocab_items[{v_idx}].{str_field}: must be a string"
                            )

            # Exercises
            ex_list = les.get("exercises")
            if not isinstance(ex_list, list) or len(ex_list) < min_exercises_per_lesson:
                got = (
                    len(ex_list)
                    if isinstance(ex_list, list)
                    else type(ex_list).__name__
                )
                errors.append(
                    f"{l_path}.exercises: expected >= {min_exercises_per_lesson} exercises, got {got}"
                )
                continue

            distinct_kinds: set[str] = set()
            for e_idx, ex in enumerate(ex_list):
                e_path = f"{l_path}.exercises[{e_idx}]"
                if not isinstance(ex, dict):
                    errors.append(f"{e_path}: exercise must be a dict")
                    continue

                total_exercises += 1
                eid = ex.get("id")
                if _is_nonempty_str(eid):
                    e_path = f"{l_path}.ex({eid})"
                _register_unique_id(seen_ids, eid, f"{e_path}.id", errors)

                ekind = ex.get("kind")
                if ekind not in ALLOWED_EXERCISE_KINDS:
                    errors.append(f"{e_path}.kind: invalid exercise kind {ekind!r}")
                    continue
                distinct_kinds.add(ekind)

                for p_field in ("prompt_pt", "prompt_en"):
                    if not _is_nonempty_str(ex.get(p_field)):
                        errors.append(f"{e_path}.{p_field}: must be a non-empty string")

                if ekind in (
                    "multiple_choice",
                    "listen_select",
                    "fill_blank",
                    "dialogue_complete",
                ):
                    _validate_choice_exercise(ex, ekind, e_path, errors)
                elif ekind == "word_bank_translate":
                    _validate_word_bank(ex, target_lang, e_path, errors)
                elif ekind == "match_pairs":
                    pairs = ex.get("pairs")
                    if not isinstance(pairs, list) or not (4 <= len(pairs) <= 6):
                        got = (
                            len(pairs)
                            if isinstance(pairs, list)
                            else type(pairs).__name__
                        )
                        errors.append(
                            f"{e_path}.pairs: expected 4..=6 pairs, got {got}"
                        )
                    else:
                        _validate_pairs(pairs, f"{e_path}.pairs", errors)
                elif ekind == "listen_type":
                    if not _is_nonempty_str(ex.get("audio_text")):
                        errors.append(
                            f"{e_path}.audio_text: listen_type requires non-empty audio_text"
                        )
                    _validate_accepted_answers(ex, e_path, errors)
                elif ekind == "type_translate":
                    if not _is_nonempty_str(ex.get("source_text")):
                        errors.append(
                            f"{e_path}.source_text: type_translate requires non-empty source_text"
                        )
                    _validate_accepted_answers(ex, e_path, errors)
                elif ekind == "speak_repeat":
                    if not _is_nonempty_str(ex.get("source_text")):
                        errors.append(
                            f"{e_path}.source_text: speak_repeat requires non-empty source_text"
                        )
                    if not _is_nonempty_str(ex.get("audio_text")):
                        errors.append(
                            f"{e_path}.audio_text: speak_repeat requires non-empty audio_text"
                        )
                    _validate_accepted_answers(ex, e_path, errors)

            if len(distinct_kinds) < 4:
                errors.append(
                    f"{l_path}: expected >= 4 distinct exercise kinds, got {len(distinct_kinds)} ({sorted(distinct_kinds)})"
                )

    if expected_lessons is not None:
        if isinstance(expected_lessons, int) and not isinstance(expected_lessons, bool):
            if total_lessons != expected_lessons:
                errors.append(
                    f"expected_lessons count mismatch: expected {expected_lessons}, got {total_lessons}"
                )
        else:
            missing_lessons = sorted(set(expected_lessons) - lesson_ids_seen)
            if missing_lessons:
                errors.append(f"missing expected lesson IDs: {missing_lessons}")

    if expected_stories is not None:
        if isinstance(expected_stories, int) and not isinstance(expected_stories, bool):
            if total_stories != expected_stories:
                errors.append(
                    f"expected_stories count mismatch: expected {expected_stories}, got {total_stories}"
                )
        else:
            missing_stories = sorted(set(expected_stories) - story_ids_seen)
            if missing_stories:
                errors.append(f"missing expected story IDs: {missing_stories}")

    if errors:
        raise CurriculumValidationError(
            f"Validation failed with {len(errors)} error(s):\n- "
            + "\n- ".join(errors)
        )

    return {
        "units": len(units),
        "lessons": total_lessons,
        "exercises": total_exercises,
        "stories": total_stories,
        "unique_vocab": len(unique_vocab_words),
    }


def _validate_accepted_answers(
    ex: dict[str, Any],
    path: str,
    errors: list[str],
) -> None:
    ans = ex.get("accepted_answers")
    if not isinstance(ans, list) or not ans:
        errors.append(f"{path}.accepted_answers: must be a non-empty list")
        return
    for idx, item in enumerate(ans):
        if not _is_nonempty_str(item):
            errors.append(f"{path}.accepted_answers[{idx}]: must be non-empty string")


def _validate_choice_exercise(
    ex: dict[str, Any],
    kind: str,
    path: str,
    errors: list[str],
) -> None:
    if kind == "listen_select" and not _is_nonempty_str(ex.get("audio_text")):
        errors.append(f"{path}.audio_text: listen_select requires audio_text")
    if kind == "fill_blank":
        src = ex.get("source_text")
        if not _is_nonempty_str(src):
            errors.append(f"{path}.source_text: fill_blank requires source_text")
        elif "___" not in src:
            errors.append(
                f"{path}.source_text: fill_blank source_text must contain '___'"
            )
    if kind == "dialogue_complete" and not _is_nonempty_str(ex.get("source_text")):
        errors.append(f"{path}.source_text: dialogue_complete requires source_text")

    options = ex.get("options")
    if not isinstance(options, list) or len(options) < 3:
        got = len(options) if isinstance(options, list) else type(options).__name__
        errors.append(f"{path}.options: {kind} requires >= 3 options, got {got}")
        return

    option_texts: list[str] = []
    for idx, opt in enumerate(options):
        if not isinstance(opt, dict):
            errors.append(f"{path}.options[{idx}]: option must be a dict")
            return
        text = opt.get("text")
        if not _is_nonempty_str(text):
            errors.append(f"{path}.options[{idx}].text: must be a non-empty string")
            return
        option_texts.append(text)
        if "icon" in opt and opt["icon"] is not None:
            if opt["icon"] not in ALLOWED_ICONS:
                errors.append(
                    f"{path}.options[{idx}].icon: {opt['icon']!r} not in ALLOWED_ICONS"
                )

    if len(set(option_texts)) != len(option_texts):
        errors.append(f"{path}.options: option texts must be unique: {option_texts!r}")

    ans = ex.get("accepted_answers")
    if not isinstance(ans, list) or not ans:
        errors.append(f"{path}.accepted_answers: must be a non-empty list")
        return
    if ans[0] not in option_texts:
        errors.append(
            f"{path}.accepted_answers[0]: {ans[0]!r} does not match any option text verbatim {option_texts!r}"
        )


def _validate_pairs(
    pairs: Sequence[Any],
    path: str,
    errors: list[str],
) -> None:
    lefts: list[str] = []
    rights: list[str] = []
    for idx, p in enumerate(pairs):
        if not isinstance(p, dict):
            errors.append(f"{path}[{idx}]: pair must be a dict")
            return
        left = p.get("left")
        right = p.get("right")
        if not _is_nonempty_str(left):
            errors.append(f"{path}[{idx}].left: must be a non-empty string")
            return
        if not _is_nonempty_str(right):
            errors.append(f"{path}[{idx}].right: must be a non-empty string")
            return
        lefts.append(left)
        rights.append(right)

    if len(set(lefts)) != len(lefts):
        errors.append(f"{path}: duplicate left strings in pairs: {lefts!r}")
    if len(set(rights)) != len(rights):
        errors.append(f"{path}: duplicate right strings in pairs: {rights!r}")


def _collect_course_ids(course_dict: dict[str, Any]) -> set[str]:
    ids: set[str] = set()
    for u in course_dict.get("units", []):
        if isinstance(u, dict):
            if _is_nonempty_str(u.get("id")):
                ids.add(u["id"])
            if _is_nonempty_str(u.get("chest_id")):
                ids.add(u["chest_id"])
            st = u.get("story")
            if isinstance(st, dict):
                if _is_nonempty_str(st.get("id")):
                    ids.add(st["id"])
                for sl in st.get("lines", []):
                    if isinstance(sl, dict) and _is_nonempty_str(sl.get("id")):
                        ids.add(sl["id"])
            for les in u.get("lessons", []):
                if isinstance(les, dict):
                    if _is_nonempty_str(les.get("id")):
                        ids.add(les["id"])
                    for ex in les.get("exercises", []):
                        if isinstance(ex, dict) and _is_nonempty_str(ex.get("id")):
                            ids.add(ex["id"])
    return ids


def validate_course(
    course_dict: dict[str, Any],
    expected_units: int | Iterable[str] | None = None,
    required_existing_ids: Iterable[str] | None = None,
    min_lessons_per_unit: int = 5,
    min_exercises_per_lesson: int = 6,
    min_vocab_per_lesson: int = 5,
) -> dict[str, int]:
    """Validate an entire Course dict and return summary counts.

    Raises CurriculumValidationError (subclass of ValueError) on any failure.
    """
    if not isinstance(course_dict, dict):
        raise CurriculumValidationError("course_dict must be a dict")

    errors: list[str] = []

    required_top_fields = (
        "id",
        "title_pt",
        "title_en",
        "description_pt",
        "description_en",
        "from_lang",
        "target_lang",
        "tts_lang",
        "asr_lang",
        "flag",
        "accent_color",
        "cefr_range",
    )
    for field in required_top_fields:
        if not _is_nonempty_str(course_dict.get(field)):
            errors.append(f"course.{field}: must be a non-empty string")

    accent = course_dict.get("accent_color")
    if isinstance(accent, str) and accent and not _HEX_COLOR_RE.match(accent):
        errors.append(f"course.accent_color: invalid hex color {accent!r}")

    for field in required_top_fields:
        val = course_dict.get(field)
        if isinstance(val, str):
            _scan_no_emojis(val, f"course.{field}", errors)

    units = course_dict.get("units")
    if not isinstance(units, list) or not units:
        errors.append("course.units: must be a non-empty list")
        raise CurriculumValidationError(
            f"Course validation failed with {len(errors)} error(s):\n- "
            + "\n- ".join(errors)
        )

    unit_numbers = [u.get("number") for u in units if isinstance(u, dict)]
    expected_numbers = list(range(1, len(units) + 1))
    if unit_numbers != expected_numbers:
        errors.append(
            f"course.units: unit numbers must be sequential {expected_numbers}, got {unit_numbers}"
        )

    if expected_units is not None:
        if isinstance(expected_units, int) and not isinstance(expected_units, bool):
            if len(units) != expected_units:
                errors.append(
                    f"course.units: expected {expected_units} units, got {len(units)}"
                )
        else:
            unit_ids = {
                u.get("id") for u in units if isinstance(u, dict) and u.get("id")
            }
            missing_units = sorted(set(expected_units) - unit_ids)
            if missing_units:
                errors.append(f"course.units: missing unit IDs {missing_units}")

    if required_existing_ids is not None:
        all_ids = _collect_course_ids(course_dict)
        missing_req = sorted(set(required_existing_ids) - all_ids)
        if missing_req:
            errors.append(
                f"course: missing required legacy/preserved IDs: {missing_req}"
            )

    try:
        stats = validate_units(
            units,
            target_lang=str(course_dict.get("target_lang", "")),
            min_lessons_per_unit=min_lessons_per_unit,
            min_exercises_per_lesson=min_exercises_per_lesson,
            min_vocab_per_lesson=min_vocab_per_lesson,
        )
    except CurriculumValidationError as exc:
        if errors:
            raise CurriculumValidationError(
                f"Course validation failed:\n- "
                + "\n- ".join(errors)
                + "\n"
                + str(exc)
            ) from exc
        raise

    if errors:
        raise CurriculumValidationError(
            f"Course validation failed with {len(errors)} error(s):\n- "
            + "\n- ".join(errors)
        )

    return stats
