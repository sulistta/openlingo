"""Build and validate OpenLingo course JSON files from curriculum modules.

Module contract:
  Each module in scripts/curriculum/ (en_s1..en_s4, es_p1..es_p2, fr_p1..fr_p2,
  ja_p1..ja_p2) exposes either:
    - UNITS: list[dict]
    - or get_units() -> list[dict]
  Optional module attribute:
    - CEFR_RANGE: str (overrides derived course cefr_range)
"""

from __future__ import annotations

import argparse
import importlib
import json
import sys
from pathlib import Path
from typing import Any

_SCRIPT_DIR = Path(__file__).resolve().parent
_REPO_ROOT = _SCRIPT_DIR.parents[1]

if str(_REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(_REPO_ROOT))
if str(_SCRIPT_DIR) not in sys.path:
    sys.path.append(str(_SCRIPT_DIR))

import scripts.curriculum.schema_builder as schema_builder  # noqa: E402

sys.modules.setdefault("schema_builder", schema_builder)

from scripts.curriculum.schema_builder import (  # noqa: E402
    CurriculumValidationError,
    course,
    validate_course,
    validate_units,
)

COURSES_DIR = _REPO_ROOT / "src-tauri" / "courses"

COURSE_SPECS: dict[str, dict[str, Any]] = {
    "en": {
        "course_id": "en_from_pt",
        "filename": "en_from_pt.json",
        "modules": ("en_s1", "en_s2", "en_s3", "en_s4"),
        "expected_units": 12,
        "meta": {
            "title_pt": "Inglês",
            "title_en": "English",
            "description_pt": "Aprenda inglês do dia a dia, viagem e conversação natural com voz neural local.",
            "description_en": "Learn everyday English, travel, and natural conversation with local neural voices.",
            "from_lang": "pt",
            "target_lang": "en",
            "tts_lang": "en",
            "asr_lang": "en",
            "flag": "en",
            "accent_color": "#0D9488",
            "default_cefr_range": "A1 – A2",
        },
        "required_existing_ids": (
            *(f"en_u{i}" for i in range(1, 13)),
            "en_u1_l1",
            "en_u1_l2",
            "en_u1_l3",
            "en_u1_l4",
            "en_u2_l1",
            "en_u2_l2",
            "en_u2_l3",
            "en_u3_l1",
            "en_u3_l2",
            "en_story_1",
            "en_story_2",
            "en_u1_chest",
            "en_u2_chest",
            "en_u3_chest",
        ),
        "story_unit_map": {
            "en_story_1": "en_u1",
            "en_story_2": "en_u2",
        },
    },
    "es": {
        "course_id": "es_from_pt",
        "filename": "es_from_pt.json",
        "modules": ("es_p1", "es_p2"),
        "expected_units": 8,
        "meta": {
            "title_pt": "Espanhol",
            "title_en": "Spanish",
            "description_pt": "Domine espanhol natural evitando falsos cognatos e treinando pronúncia real.",
            "description_en": "Master natural Spanish while avoiding false friends and training pronunciation.",
            "from_lang": "pt",
            "target_lang": "es",
            "tts_lang": "es",
            "asr_lang": "es",
            "flag": "es",
            "accent_color": "#E11D48",
            "default_cefr_range": "A1 – A2",
        },
        "required_existing_ids": (
            *(f"es_u{i}" for i in range(1, 9)),
            "es_u1_l1",
            "es_u1_l2",
            "es_u2_l1",
            "es_story_1",
            "es_u1_chest",
            "es_u2_chest",
        ),
        "story_unit_map": {
            "es_story_1": "es_u1",
        },
    },
    "fr": {
        "course_id": "fr_from_pt",
        "filename": "fr_from_pt.json",
        "modules": ("fr_p1", "fr_p2"),
        "expected_units": 6,
        "meta": {
            "title_pt": "Francês",
            "title_en": "French",
            "description_pt": "Explore o francês de padarias, cafés e viagens com pronúncia neural cristalina.",
            "description_en": "Explore everyday French for cafés and travel with crystal-clear neural speech.",
            "from_lang": "pt",
            "target_lang": "fr",
            "tts_lang": "fr",
            "asr_lang": "fr",
            "flag": "fr",
            "accent_color": "#4F46E5",
            "default_cefr_range": "A1",
        },
        "required_existing_ids": (
            *(f"fr_u{i}" for i in range(1, 7)),
            "fr_u1_l1",
            "fr_u1_l2",
            "fr_story_1",
            "fr_u1_chest",
        ),
        "story_unit_map": {
            "fr_story_1": "fr_u1",
        },
    },
    "ja": {
        "course_id": "ja_from_pt",
        "filename": "ja_from_pt.json",
        "modules": ("ja_p1", "ja_p2"),
        "expected_units": 6,
        "meta": {
            "title_pt": "Japonês",
            "title_en": "Japanese",
            "description_pt": "Aprenda japonês com hiragana, romaji, etiquetas culturais e pronúncia neural.",
            "description_en": "Learn Japanese with hiragana, romaji, etiquette, and natural neural speech.",
            "from_lang": "pt",
            "target_lang": "ja",
            "tts_lang": "ja",
            "asr_lang": "ja",
            "flag": "ja",
            "accent_color": "#059669",
            "default_cefr_range": "JLPT N5",
        },
        "required_existing_ids": (
            *(f"ja_u{i}" for i in range(1, 7)),
            "ja_u1_l1",
            "ja_u1_l2",
            "ja_story_1",
            "ja_u1_chest",
        ),
        "story_unit_map": {
            "ja_story_1": "ja_u1",
        },
    },
}

LANG_ALIASES: dict[str, str] = {
    "en": "en",
    "en_from_pt": "en",
    "es": "es",
    "es_from_pt": "es",
    "fr": "fr",
    "fr_from_pt": "fr",
    "ja": "ja",
    "ja_from_pt": "ja",
}


def _module_exists(mod_name: str) -> bool:
    return (_SCRIPT_DIR / f"{mod_name}.py").is_file()


def _load_module_units(mod_name: str) -> tuple[list[dict[str, Any]], str | None]:
    fq_name = f"scripts.curriculum.{mod_name}"
    mod = importlib.import_module(fq_name)
    mod = importlib.reload(mod)

    if callable(getattr(mod, "get_units", None)):
        raw_units = mod.get_units()
    elif hasattr(mod, "UNITS"):
        raw_units = getattr(mod, "UNITS")
    elif hasattr(mod, "units"):
        raw_units = getattr(mod, "units")
    else:
        raise AttributeError(
            f"Module '{fq_name}' must export UNITS, units, or get_units()"
        )

    if not isinstance(raw_units, (list, tuple)):
        raise TypeError(
            f"Module '{fq_name}' exported units of type {type(raw_units).__name__}, expected list"
        )

    cefr_override = getattr(mod, "CEFR_RANGE", None)
    if cefr_override is not None and not isinstance(cefr_override, str):
        raise TypeError(f"Module '{fq_name}' CEFR_RANGE must be a str")

    return list(raw_units), cefr_override


def _derive_cefr_range(
    units: list[dict[str, Any]],
    override: str | None,
    default_range: str,
) -> str:
    if override and override.strip():
        return override.strip()
    cefrs = [str(u["cefr"]).strip() for u in units if u.get("cefr")]
    if not cefrs:
        return default_range
    if len(set(cefrs)) == 1:
        return cefrs[0]
    return f"{cefrs[0]} – {cefrs[-1]}"


def _compute_stats(course_dict: dict[str, Any]) -> dict[str, int]:
    units = course_dict.get("units", [])
    lessons_count = 0
    exercises_count = 0
    stories_count = 0
    vocab_words: set[str] = set()

    for u in units:
        if u.get("story") is not None:
            stories_count += 1
        for les in u.get("lessons", []):
            lessons_count += 1
            exercises_count += len(les.get("exercises", []))
            for v in les.get("vocab_items", []):
                w = str(v.get("word", "")).strip().lower()
                if w:
                    vocab_words.add(w)

    return {
        "units": len(units),
        "lessons": lessons_count,
        "exercises": exercises_count,
        "stories": stories_count,
        "unique_vocab": len(vocab_words),
    }


def _collect_unit_ids(units: list[dict[str, Any]]) -> set[str]:
    ids: set[str] = set()
    for u in units:
        if u.get("id"):
            ids.add(u["id"])
        if u.get("chest_id"):
            ids.add(u["chest_id"])
        st = u.get("story")
        if isinstance(st, dict) and st.get("id"):
            ids.add(st["id"])
        for les in u.get("lessons", []):
            if les.get("id"):
                ids.add(les["id"])
            for ex in les.get("exercises", []):
                if ex.get("id"):
                    ids.add(ex["id"])
    return ids


def _check_partial_legacy_ids(
    units: list[dict[str, Any]],
    spec: dict[str, Any],
) -> None:
    loaded_unit_ids = {u.get("id") for u in units if u.get("id")}
    present_ids = _collect_unit_ids(units)
    story_unit_map: dict[str, str] = spec.get("story_unit_map", {})

    applicable_required: list[str] = []
    for req_id in spec["required_existing_ids"]:
        if req_id in story_unit_map:
            if story_unit_map[req_id] in loaded_unit_ids:
                applicable_required.append(req_id)
        elif any(
            req_id == uid or req_id.startswith(f"{uid}_")
            for uid in loaded_unit_ids
        ):
            applicable_required.append(req_id)

    missing = sorted(set(applicable_required) - present_ids)
    if missing:
        raise CurriculumValidationError(
            f"{spec['course_id']} partial build missing required legacy IDs for loaded units: {missing}"
        )


def _format_stats_line(label: str, mode: str, stats: dict[str, int]) -> str:
    return (
        f"  {label:<12} [{mode:<9}] "
        f"units={stats['units']:<2} "
        f"lessons={stats['lessons']:<3} "
        f"exercises={stats['exercises']:<4} "
        f"stories={stats['stories']:<2} "
        f"unique_vocab={stats['unique_vocab']}"
    )


def _load_baseline_course(spec: dict[str, Any]) -> dict[str, Any]:
    path = COURSES_DIR / spec["filename"]
    if not path.is_file():
        raise FileNotFoundError(f"Baseline course file not found: {path}")
    with path.open("r", encoding="utf-8") as fh:
        return json.load(fh)


def _build_course_from_modules(
    spec: dict[str, Any],
    mod_names: tuple[str, ...],
) -> dict[str, Any]:
    units: list[dict[str, Any]] = []
    cefr_override: str | None = None
    for mod_name in mod_names:
        mod_units, mod_cefr = _load_module_units(mod_name)
        units.extend(mod_units)
        if mod_cefr:
            cefr_override = mod_cefr

    meta = spec["meta"]
    cefr_range = _derive_cefr_range(units, cefr_override, meta["default_cefr_range"])
    return course(
        cid=spec["course_id"],
        title_pt=meta["title_pt"],
        title_en=meta["title_en"],
        description_pt=meta["description_pt"],
        description_en=meta["description_en"],
        from_lang=meta["from_lang"],
        target_lang=meta["target_lang"],
        tts_lang=meta["tts_lang"],
        asr_lang=meta["asr_lang"],
        flag=meta["flag"],
        accent_color=meta["accent_color"],
        cefr_range=cefr_range,
        units=units,
    )


def _parse_langs(raw_langs: list[str] | None, run_all: bool) -> list[str]:
    if run_all or not raw_langs:
        return list(COURSE_SPECS.keys())
    selected: list[str] = []
    for item in raw_langs:
        for part in item.split(","):
            key = part.strip().lower()
            if not key:
                continue
            if key not in LANG_ALIASES:
                valid = ", ".join(COURSE_SPECS.keys())
                raise ValueError(f"Unknown language {part!r}; expected one of: {valid}")
            canonical = LANG_ALIASES[key]
            if canonical not in selected:
                selected.append(canonical)
    return selected


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        description="Build and validate OpenLingo curriculum JSON courses."
    )
    parser.add_argument(
        "--lang",
        nargs="+",
        help="Target language(s) to build/validate (e.g., --lang en or --lang es fr).",
    )
    parser.add_argument(
        "--all",
        action="store_true",
        help="Require all curriculum modules for all 4 courses and write JSON outputs.",
    )
    parser.add_argument(
        "--dry-run",
        "--check",
        action="store_true",
        dest="dry_run",
        help="Validate without writing files to src-tauri/courses/.",
    )
    parser.add_argument(
        "--baseline",
        action="store_true",
        help="Inspect existing src-tauri/courses/*.json files read-only without modifying them.",
    )
    args = parser.parse_args(argv)

    try:
        langs = _parse_langs(args.lang, args.all)
    except ValueError as exc:
        print(f"Error: {exc}", file=sys.stderr)
        return 2

    all_modules_exist = all(
        _module_exists(m)
        for lang in COURSE_SPECS
        for m in COURSE_SPECS[lang]["modules"]
    )
    strict_all = args.all or (not args.lang and not args.baseline and all_modules_exist)

    if args.baseline:
        print("Baseline course summary (read-only):")
        for lang in langs:
            spec = COURSE_SPECS[lang]
            data = _load_baseline_course(spec)
            stats = _compute_stats(data)
            print(_format_stats_line(spec["course_id"], "baseline", stats))
        return 0

    summary_lines: list[str] = []
    errors: list[str] = []
    wrote_files: list[Path] = []

    for lang in langs:
        spec = COURSE_SPECS[lang]
        modules: tuple[str, ...] = spec["modules"]
        present_mods = tuple(m for m in modules if _module_exists(m))
        missing_mods = tuple(m for m in modules if not _module_exists(m))

        if not present_mods:
            if strict_all:
                errors.append(
                    f"{spec['course_id']}: missing all curriculum modules {list(missing_mods)}"
                )
                continue
            baseline = _load_baseline_course(spec)
            stats = _compute_stats(baseline)
            summary_lines.append(
                _format_stats_line(spec["course_id"], "baseline", stats)
                + f"  (pending modules: {', '.join(missing_mods)})"
            )
            continue

        if missing_mods:
            if strict_all:
                errors.append(
                    f"{spec['course_id']}: incomplete modules; missing {list(missing_mods)}"
                )
                continue
            partial_units: list[dict[str, Any]] = []
            for mod_name in present_mods:
                mod_units, _ = _load_module_units(mod_name)
                partial_units.extend(mod_units)
            stats = validate_units(
                partial_units,
                target_lang=spec["meta"]["target_lang"],
            )
            _check_partial_legacy_ids(partial_units, spec)
            summary_lines.append(
                _format_stats_line(spec["course_id"], "partial", stats)
                + f"  (loaded: {', '.join(present_mods)}; pending: {', '.join(missing_mods)})"
            )
            continue

        # All modules exist for this language -> build & strictly validate full course
        course_dict = _build_course_from_modules(spec, modules)
        stats = validate_course(
            course_dict,
            expected_units=spec["expected_units"],
            required_existing_ids=spec["required_existing_ids"],
        )

        mode_label = "checked" if args.dry_run else "built"
        if not args.dry_run:
            out_path = COURSES_DIR / spec["filename"]
            out_path.parent.mkdir(parents=True, exist_ok=True)
            out_path.write_text(
                json.dumps(course_dict, indent=2, ensure_ascii=False) + "\n",
                encoding="utf-8",
            )
            wrote_files.append(out_path)

        summary_lines.append(_format_stats_line(spec["course_id"], mode_label, stats))

    if errors:
        print("Build failed:", file=sys.stderr)
        for err in errors:
            print(f"  - {err}", file=sys.stderr)
        return 1

    print("OpenLingo Curriculum Summary:")
    for line in summary_lines:
        print(line)
    if wrote_files:
        print(f"Wrote {len(wrote_files)} course JSON file(s) to {COURSES_DIR}")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except CurriculumValidationError as exc:
        print(f"Validation error:\n{exc}", file=sys.stderr)
        raise SystemExit(1)
