import React, { useState } from "react";
import { googleErrorMessage } from "../lib/googleErrors";
import { api } from "../lib/tauri";
import { motion } from "framer-motion";
import {
  CharacterAvatar,
  CheckCircleIcon,
  ClockIcon,
  EmblemIcon,
  FlagBadge,
  PlayIcon,
  ZapIcon,
} from "../components/icons";
import { PicoMascot } from "../components/PicoMascot";
import { FlatBadge, PageHeader } from "../components/ui/Primitives";
import { getTranslations } from "../lib/i18n";
import { SPRING_SMOOTH, STAGGER_CONTAINER, STAGGER_ITEM } from "../lib/motion";
import { sfx } from "../lib/sfx";
import type { Story } from "../lib/types";
import { useAppStore } from "../store/useAppStore";

interface CastMember {
  key: string;
  avatarId: string;
  name: string;
}

function extractStoryCast(story: Story): CastMember[] {
  const seen = new Set<string>();
  const cast: CastMember[] = [];

  for (const line of story.lines) {
    if (line.kind !== "dialogue") continue;
    const avatarId = line.speaker_avatar || "pico";
    const name = (line.speaker || "").trim();
    if (!name && !line.speaker_avatar) continue;

    const normalizedName = name.toLowerCase().replace(/\s+/g, " ");
    const dedupKey = normalizedName || `avatar:${avatarId.toLowerCase()}`;
    if (seen.has(dedupKey)) continue;
    seen.add(dedupKey);

    cast.push({
      key: dedupKey,
      avatarId,
      name: name || avatarId,
    });

    if (cast.length >= 4) break;
  }

  return cast;
}

export const StoriesPage: React.FC = () => {
  const { boot, startStory, refresh, showToast, setTab } = useAppStore();
  const [busy, setBusy] = useState(false);
  if (!boot) return null;

  const { profile, active_course, story_progress } = boot;
  const t = getTranslations(profile.ui_lang);
  const isPt = profile.ui_lang !== "en";
  const doneIds = new Set(
    story_progress.filter((s) => s.completed_count > 0).map((s) => s.story_id)
  );

  const stories = boot.tutor.stories;
  const canGenerate = boot.tutor.completed > 0 && boot.tutor.configured;
  const generate = async () => {
    if (!canGenerate) return setTab("learn");
    setBusy(true);
    try {
      await api.prepareLesson(active_course.id, "story");
      await refresh();
    } catch (e) {
      showToast(googleErrorMessage(e, isPt), "warn");
    } finally {
      setBusy(false);
    }
  };
  const completedCount = stories.filter(story => doneIds.has(story.id)).length;
  const allStoriesDone = stories.length > 0 && completedCount === stories.length;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t.stories.title}
        subtitle={t.stories.subtitle}
        action={
          <div className="card-surface inline-flex items-center gap-2.5 px-3.5 py-2 rounded-2xl shrink-0">
            <FlagBadge code={active_course.flag} size={20} />
            <span className="text-xs font-bold text-[var(--ink)] max-w-[170px] truncate">
              {isPt ? active_course.title_pt : active_course.title_en}
            </span>
            <span
              aria-hidden="true"
              className="w-px h-4 bg-[var(--border)] shrink-0"
            />
            <FlatBadge
              tone={allStoriesDone ? "success" : "accent"}
              className="tabular-nums"
            >
              {allStoriesDone && <CheckCircleIcon size={12} filled />}
              <span>
                {completedCount}/{stories.length}
              </span>
            </FlatBadge>
          </div>
        }
      />

      <button type="button" onClick={generate} disabled={busy}
        className="btn-tactile btn-primary px-5 py-3 font-bold self-start">
        {!canGenerate ? (isPt ? "Preparar minha trilha" : "Set up my learning path")
          : busy ? (isPt ? "Gerando história…" : "Generating story…")
          : (isPt ? "Gerar história" : "Generate story") + " · " + boot.tutor.level}
      </button>
      {stories.length === 0 ? (
        <div className="card-surface p-8 flex flex-col items-center text-center gap-3.5">
          <PicoMascot
            mood="happy"
            accessory={profile.mascot_accessory}
            size="md"
          />
          <h3 className="font-display text-xl font-bold text-[var(--ink)]">
            {isPt
              ? "Nenhuma história neste curso ainda"
              : "No stories in this course yet"}
          </h3>
          <p className="text-sm font-medium text-[var(--ink-muted)] max-w-sm leading-relaxed">
            {isPt
              ? "Depois de iniciar a trilha, gere uma história com perguntas sobre o que você leu."
              : "After starting your path, generate a story with questions about what you read."}
          </p>
        </div>
      ) : (
        <motion.div
          variants={STAGGER_CONTAINER}
          initial="initial"
          animate="animate"
          className="grid grid-cols-1 sm:grid-cols-2 gap-4"
        >
          {stories.map((story) => {
            const isDone = doneIds.has(story.id);
            const cast = extractStoryCast(story);

            return (
              <motion.article
                key={story.id}
                variants={STAGGER_ITEM}
                whileHover={{ y: -2 }}
                transition={SPRING_SMOOTH}
                className={`card-surface p-5 flex flex-col justify-between gap-4 transition-colors ${
                  isDone
                    ? "border-[var(--success)]/45"
                    : "hover:border-[var(--border-strong)]"
                }`}
              >
                <div className="flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-12 h-12 rounded-xl icon-plinth flex items-center justify-center shrink-0">
                        <EmblemIcon name={story.icon || "book"} size={34} />
                      </div>
                      <div className="min-w-0">
                        <div className="inline-flex items-center gap-1.5">
                          <FlagBadge code={active_course.flag} size={15} />
                          <span className="text-xs font-bold text-[var(--cobalt-ink)]">
                            {isPt ? active_course.title_pt : active_course.title_en}
                          </span>
                        </div>
                        <h3 className="font-display text-xl font-bold leading-snug mt-0.5 line-clamp-2 text-[var(--ink)]">
                          {isPt ? story.title_pt : story.title_en}
                        </h3>
                      </div>
                    </div>

                    {isDone && (
                      <FlatBadge tone="success" className="shrink-0">
                        <CheckCircleIcon size={13} filled />
                        <span>{t.stories.completed}</span>
                      </FlatBadge>
                    )}
                  </div>

                  <p className="text-sm font-medium text-[var(--ink-muted)] leading-relaxed">
                    {isPt ? story.subtitle_pt : story.subtitle_en}
                  </p>

                  {cast.length > 0 && (
                    <div className="flex items-center gap-3 pt-0.5">
                      <div className="flex items-center -space-x-2 pl-0.5 shrink-0">
                        {cast.map((member) => (
                          <CharacterAvatar
                            key={member.key}
                            id={member.avatarId}
                            size={32}
                            alt={member.name}
                            className="ring-2 ring-[var(--surface)]"
                          />
                        ))}
                      </div>
                      <span className="text-xs font-semibold text-[var(--ink-muted)] truncate">
                        {cast.map((m) => m.name).join(" · ")}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 pt-3 border-t border-[var(--border)]">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--ink-muted)]">
                      <ClockIcon size={14} />
                      <span>
                        {story.duration_min} {t.stories.minutes}
                      </span>
                    </span>
                    <FlatBadge tone="gold">
                      <ZapIcon size={12} filled />
                      <span>+{story.xp_reward} XP</span>
                    </FlatBadge>
                  </div>

                  <button
                    type="button"
                    aria-label={isPt ? `Ler e ouvir: ${story.title_pt}` : `Read and listen: ${story.title_en}`}
                    onClick={() => {
                      sfx.tap();
                      startStory(story);
                    }}
                    className={`btn-tactile inline-flex items-center gap-1.5 px-4 py-2 rounded-xl font-bold text-xs shrink-0 ${
                      isDone ? "btn-primary" : "btn-accent"
                    }`}
                  >
                    <PlayIcon size={13} filled />
                    <span>{t.stories.startStory}</span>
                  </button>
                </div>
              </motion.article>
            );
          })}
        </motion.div>
      )}
    </div>
  );
};
