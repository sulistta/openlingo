import { useMicLab } from "./speech/useMicLab";
import {
  ALL_MIC_SAMPLES, ALL_PLAYGROUND_SAMPLES, formatDuration, formatMb, IDLE_BAR_BASE_HEIGHTS,
  isSupportedFlagCode, MIC_SAMPLES, PLAYGROUND_SAMPLES, SPEED_PRESETS,
  STEP_PRESETS, STUDIO_LANGS, type PlaygroundMetrics, type StudioLangCode, type StudioTab,
} from "./speech/studioContent";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { open as openDialog } from "@tauri-apps/plugin-dialog";
import { AnimatePresence, motion } from "framer-motion";
import { speakText, stopSpeaking } from "../lib/audio";
import { getTranslations } from "../lib/i18n";
import {
  SPRING_BOUNCY,
  SPRING_SMOOTH,
  STAGGER_CONTAINER,
  STAGGER_ITEM,
  TAB_TRANSITION,
} from "../lib/motion";
import { sfx } from "../lib/sfx";
import { api } from "../lib/tauri";
import type { PronunciationEvalResponse, SpeechModelStatus } from "../lib/types";
import { useAppStore } from "../store/useAppStore";
import { PicoMascot } from "../components/PicoMascot";
import {
  FlatBadge,
  PageHeader,
  ProgressBar,
  SegmentedTabs,
  type SegmentedTabItem,
} from "../components/ui/Primitives";
import {
  AlertCircleIcon,
  CharacterAvatar,
  CheckCircleIcon,
  CheckIcon,
  ChevronRightIcon,
  DownloadIcon,
  EmblemIcon,
  FlagBadge,
  FolderOpenIcon,
  HardDriveIcon,
  MicIcon,
  PlayIcon,
  RotateCcwIcon,
  SquareIcon,
  StarIcon,
  TrashIcon,
  TurtleIcon,
  VolumeIcon,
  XIcon,
  ZapIcon,
} from "../components/icons";
import {
  AnimatedCounter,
  ModalShell,
  RadialScoreGauge,
  SoundWaveBars,
} from "../components/MotionPrimitives";

export const SpeechStudioPage: React.FC = () => {
  const { boot, downloads, refresh, updateSettings, showToast, setDownloadProgress } = useAppStore();
  const [tab, setTab] = useState<StudioTab>("models");

  // Models tab state
  const [deleteTarget, setDeleteTarget] = useState<SpeechModelStatus | null>(null);
  const [deletingModel, setDeletingModel] = useState(false);
  const [clearingCache, setClearingCache] = useState(false);

  // Playground state
  const [pgLang, setPgLang] = useState<StudioLangCode>("en");
  const [pgText, setPgText] = useState<string>(PLAYGROUND_SAMPLES.en[0]);
  const [pgMetrics, setPgMetrics] = useState<PlaygroundMetrics | null>(null);
  const [synthesizing, setSynthesizing] = useState(false);
  const [playingVoiceId, setPlayingVoiceId] = useState<number | null>(null);
  const pgSeqRef = useRef(0);

  const [micLang, setMicLang] = useState<StudioLangCode>("en");
  const [micPhrase, setMicPhrase] = useState<string>(MIC_SAMPLES.en[0]);
  const [refPlaying, setRefPlaying] = useState<null | "normal" | "slow">(null);
  const refSeqRef = useRef(0);
  const {
    recording, evaluating, recordSecs, levels, evalRes, micErr, setEvalRes, setMicErr,
    startMicLab, stopMicLab, cancelMicLab,
  } = useMicLab(micLang, micPhrase, boot?.profile.ui_lang !== "en");

  useEffect(() => () => {
    pgSeqRef.current += 1;
    refSeqRef.current += 1;
    stopSpeaking();
  }, []);

  const activeDownloadsCount = useMemo(
    () =>
      Object.values(downloads).filter(
        (d) => d.stage === "downloading" || d.stage === "extracting"
      ).length,
    [downloads]
  );

  if (!boot) return null;
  const { profile, models, cache_stats } = boot;
  const t = getTranslations(profile.ui_lang);
  const isPt = profile.ui_lang !== "en";

  const ttsModels = models.filter((m) => m.kind === "tts");
  const asrModels = models.filter((m) => m.kind === "asr");
  const activeTtsModel =
    ttsModels.find((m) => m.id === profile.preferred_tts_model) || ttsModels[0];
  const installedTtsModel =
    ttsModels.find((m) => m.id === profile.preferred_tts_model && m.installed) ||
    ttsModels.find((m) => m.installed);
  const installedAsrModel =
    asrModels.find((m) => m.id === profile.preferred_asr_model && m.installed) ||
    asrModels.find((m) => m.installed);
  const anyTtsInstalled = Boolean(installedTtsModel);
  const anyAsrInstalled = Boolean(installedAsrModel);
  const installedTtsCount = ttsModels.filter((m) => m.installed).length;
  const installedAsrCount = asrModels.filter((m) => m.installed).length;
  const totalInstalledCount = installedTtsCount + installedAsrCount;

  const stopAllAudio = () => {
    pgSeqRef.current += 1;
    refSeqRef.current += 1;
    stopSpeaking();
    setSynthesizing(false);
    setPlayingVoiceId(null);
    setRefPlaying(null);
  };

  const switchStudioTab = (next: StudioTab) => {
    if (next === tab) return;
    sfx.tap();
    stopAllAudio();
    cancelMicLab();
    setTab(next);
  };

  // --- Model Manager Handlers ---

  const handleDownload = async (modelId: string) => {
    sfx.tap();
    try {
      await api.downloadModel(modelId);
      await refresh();
      showToast(isPt ? "Modelo instalado com sucesso!" : "Model installed!");
    } catch (e) {
      setDownloadProgress({
        model_id: modelId, stage: "error", downloaded_bytes: 0, total_bytes: 0, percent: 0, error: String(e),
      });
      showToast(String(e));
    }
  };

  const handleImportLocal = async (modelId: string, directoryMode: boolean) => {
    sfx.tap();
    try {
      const selected = await openDialog({
        directory: directoryMode,
        multiple: false,
        filters: directoryMode
          ? undefined
          : [{ name: "Sherpa Archive", extensions: ["bz2", "tar"] }],
      });
      if (!selected || Array.isArray(selected)) return;
      await api.importLocalModel(modelId, selected);
      await refresh();
      showToast(isPt ? "Modelo local importado!" : "Local model imported!");
    } catch (e) {
      showToast(String(e));
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || deletingModel) return;
    setDeletingModel(true);
    try {
      await api.deleteModel(deleteTarget.id);
      await refresh();
      showToast(isPt ? "Modelo removido do disco." : "Model removed.");
      setDeleteTarget(null);
    } catch (e) {
      showToast(String(e));
    } finally {
      setDeletingModel(false);
    }
  };

  const handleSetActiveModel = async (m: SpeechModelStatus) => {
    sfx.tap();
    try {
      if (!(await updateSettings(
        m.kind === "tts" ? { preferred_tts_model: m.id } : { preferred_asr_model: m.id }
      ))) return;
      showToast(isPt ? `${m.name} definido como ativo!` : `${m.name} is now active!`);
    } catch (e) {
      showToast(String(e));
    }
  };

  const handleClearCache = async () => {
    if (clearingCache) return;
    sfx.tap();
    setClearingCache(true);
    try {
      await api.clearAudioCache();
      await refresh();
      showToast(isPt ? "Cache de áudio limpo!" : "Audio cache cleared!");
    } catch (e) {
      showToast(String(e));
    } finally {
      setClearingCache(false);
    }
  };

  // --- TTS Playground Handlers ---

  const handleSelectPgLang = (code: StudioLangCode) => {
    sfx.tap();
    setPgLang(code);
    if (!pgText.trim() || ALL_PLAYGROUND_SAMPLES.has(pgText.trim())) {
      setPgText(PLAYGROUND_SAMPLES[code][0]);
    }
  };

  const playVoiceWithText = async (voiceId: number) => {
    const clean = pgText.trim();
    if (!clean) return;

    const mySeq = ++pgSeqRef.current;
    setSynthesizing(true);
    setPlayingVoiceId(voiceId);
    try {
      await speakText(clean, pgLang, {
        voiceId,
        modelId: profile.preferred_tts_model,
        numSteps: profile.preferred_tts_steps,
        onEngineInfo: (info) => {
          if (pgSeqRef.current === mySeq) {
            setPgMetrics(info);
          }
        },
      });
    } finally {
      if (pgSeqRef.current === mySeq) {
        setSynthesizing(false);
        setPlayingVoiceId(null);
      }
    }
  };

  const handlePlaygroundPlayOrStop = async () => {
    if (synthesizing) {
      sfx.tap();
      pgSeqRef.current += 1;
      stopSpeaking();
      setSynthesizing(false);
      setPlayingVoiceId(null);
      return;
    }

    sfx.tap();
    await playVoiceWithText(profile.preferred_tts_voice);
  };

  const handleAuditionVoice = async (voiceId: number) => {
    if (synthesizing && playingVoiceId === voiceId) {
      sfx.tap();
      pgSeqRef.current += 1;
      stopSpeaking();
      setSynthesizing(false);
      setPlayingVoiceId(null);
      return;
    }
    sfx.tap();
    if (profile.preferred_tts_voice !== voiceId) {
      updateSettings({ preferred_tts_voice: voiceId });
    }
    await playVoiceWithText(voiceId);
  };

  // --- Mic Pronunciation Lab Handlers ---

  const handleSelectMicLang = (code: StudioLangCode) => {
    sfx.tap();
    setMicLang(code);
    setEvalRes(null);
    setMicErr(null);
    if (!micPhrase.trim() || ALL_MIC_SAMPLES.has(micPhrase.trim())) {
      setMicPhrase(MIC_SAMPLES[code][0]);
    }
  };

  const handlePlayReference = async (mode: "normal" | "slow") => {
    if (refPlaying === mode) {
      sfx.tap();
      refSeqRef.current += 1;
      stopSpeaking();
      setRefPlaying(null);
      return;
    }

    const clean = micPhrase.trim();
    if (!clean) return;

    sfx.tap();
    const mySeq = ++refSeqRef.current;
    setRefPlaying(mode);
    try {
      await speakText(clean, micLang, mode === "slow" ? { slow: true } : {});
    } finally {
      if (refSeqRef.current === mySeq) {
        setRefPlaying(null);
      }
    }
  };

  const getFeedbackMeta = (
    key: PronunciationEvalResponse["feedback"]["feedback_key"]
  ) => {
    switch (key) {
      case "excellent":
        return {
          title: isPt ? "Pronúncia excelente!" : "Excellent pronunciation!",
          toneClass:
            "bg-[var(--success-soft)] border-[var(--success)]/40 text-[var(--success-ink)]",
        };
      case "good":
        return {
          title: isPt ? "Muito bom! Quase nativo." : "Great job! Very clear.",
          toneClass:
            "bg-[var(--teal-soft)] border-[var(--teal)]/40 text-[var(--teal-ink)]",
        };
      case "almost":
        return {
          title: isPt ? "Quase lá — ajuste os destaques." : "Almost there — refine highlighted words.",
          toneClass:
            "bg-[var(--mango-soft)] border-[var(--mango)]/40 text-[var(--mango-ink)]",
        };
      case "retry":
      default:
        return {
          title: isPt ? "Ouça a referência e tente novamente." : "Listen to the reference and try again.",
          toneClass:
            "bg-[var(--coral-soft)] border-[var(--coral)]/40 text-[var(--coral-ink)]",
        };
    }
  };

  const getFluencyLabel = (
    fluency: PronunciationEvalResponse["feedback"]["fluency_label"]
  ) => {
    if (fluency === "natural") return isPt ? "Ritmo natural" : "Natural pace";
    if (fluency === "slow") return isPt ? "Ritmo pausado" : "Measured pace";
    return isPt ? "Ritmo acelerado" : "Fast pace";
  };

  const renderModelCard = (m: SpeechModelStatus) => {
    const dl = downloads[m.id];
    const isDownloading = Boolean(
      dl && (dl.stage === "downloading" || dl.stage === "extracting")
    );
    const hasDownloadError = Boolean(dl && dl.stage === "error" && dl.error);
    const isActive =
      m.kind === "tts"
        ? profile.preferred_tts_model === m.id
        : profile.preferred_asr_model === m.id;
    const isActiveInstalled = isActive && m.installed;
    const isTts = m.kind === "tts";

    return (
      <motion.div
        key={m.id}
        variants={STAGGER_ITEM}
        className={`card-surface relative overflow-hidden p-4 sm:p-5 flex flex-col gap-3.5 transition-colors ${
          isActiveInstalled
            ? "border-[var(--teal)]"
            : "hover:border-[var(--teal)]/50"
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3.5 min-w-0">
            <div
              className={`icon-plinth w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border ${
                isActiveInstalled
                  ? "bg-[var(--teal-soft)] border-[var(--teal)]/35 text-[var(--teal-ink)]"
                  : isTts
                  ? "bg-[var(--cobalt-soft)] border-[var(--cobalt)]/25 text-[var(--cobalt-ink)]"
                  : "bg-[var(--teal-soft)] border-[var(--teal)]/25 text-[var(--teal-ink)]"
              }`}
            >
              {isTts ? (
                <VolumeIcon size={22} filled={isActiveInstalled} />
              ) : (
                <MicIcon size={22} filled={isActiveInstalled} />
              )}
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h4 className="font-display text-lg font-bold leading-snug">{m.name}</h4>

                {m.recommended && (
                  <FlatBadge tone="gold">
                    <StarIcon size={11} filled />
                    <span>{t.speech.recommended}</span>
                  </FlatBadge>
                )}

                {m.installed && (
                  <FlatBadge tone="success">
                    <CheckCircleIcon size={12} filled />
                    <span>{t.speech.installed}</span>
                  </FlatBadge>
                )}

                {isActiveInstalled && (
                  <FlatBadge tone="brand">
                    <CheckIcon size={11} filled />
                    <span>{t.speech.active}</span>
                  </FlatBadge>
                )}
              </div>

              <p className="text-xs font-medium text-[var(--ink-muted)] mt-1 leading-relaxed">
                {isPt ? m.description_pt : m.description_en}
              </p>
            </div>
          </div>

          <div className="flex flex-col items-end gap-1.5 shrink-0">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)] text-xs font-bold tabular-nums text-[var(--ink)]">
              <HardDriveIcon size={12} className="text-[var(--ink-muted)]" />
              {m.installed && m.disk_bytes > 0 ? `${formatMb(m.disk_bytes)} MB` : `${m.size_mb} MB`}
            </span>
            {m.speed_badge && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[var(--cobalt-soft)] text-[var(--cobalt-ink)] text-xs font-bold">
                <ZapIcon size={11} filled />
                {m.speed_badge}
              </span>
            )}
            {m.quality_badge && (
              <span className="text-xs font-medium text-[var(--ink-muted)]">
                {m.quality_badge}
              </span>
            )}
          </div>
        </div>

        {/* Connected Cast Preview Strip (for Supertonic TTS) */}
        {m.voices.some((v) => v.featured_cast && v.avatar) && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-2xl bg-[var(--surface-subtle)] border border-[var(--border)]">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex items-center -space-x-2 shrink-0">
                {m.voices
                  .filter((v) => v.featured_cast && v.avatar)
                  .map((v) => (
                    <CharacterAvatar
                      key={v.id}
                      id={v.avatar}
                      size={36}
                      ring
                      alt={v.name}
                    />
                  ))}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-[var(--ink)] truncate">
                  {isPt
                    ? "Elenco conectado: Maya, Claire, Leo e Tom"
                    : "Wired cast: Maya, Claire, Leo & Tom"}
                </p>
                <p className="text-xs font-medium text-[var(--ink-muted)] truncate mt-0.5">
                  {isPt
                    ? "+ 6 vozes extras de narradores no Estúdio"
                    : "+ 6 additional studio narrator voices"}
                </p>
              </div>
            </div>
            {m.installed && (
              <button
                type="button"
                onClick={() => switchStudioTab("playground")}
                className="btn-secondary self-start sm:self-auto px-3 py-1.5 rounded-xl text-xs font-bold text-[var(--cobalt-ink)] inline-flex items-center gap-1 shrink-0"
              >
                <span>{isPt ? "Ouvir elenco" : "Audition cast"}</span>
                <ChevronRightIcon size={12} />
              </button>
            )}
          </div>
        )}

        {/* Languages & Voice Count */}
        <div className="flex flex-wrap items-center gap-1.5">
          {m.languages.map((langCode) => {
            const hasFlag = isSupportedFlagCode(langCode);
            return (
              <span
                key={langCode}
                className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-[var(--surface-subtle)] border border-[var(--border)] text-xs font-bold uppercase text-[var(--ink)]"
              >
                {hasFlag && <FlagBadge code={langCode} size={16} />}
                <span>{langCode}</span>
              </span>
            );
          })}
          {m.voices.length > 0 && (
            <FlatBadge tone="accent">
              <VolumeIcon size={12} />
              <span>
                {m.voices.length} {isPt ? "vozes" : "voices"}
              </span>
            </FlatBadge>
          )}
        </div>

        {/* Download / Extraction Progress */}
        <AnimatePresence>
          {isDownloading && dl && (
            <motion.div
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col gap-1.5 p-3 rounded-xl bg-[var(--teal-soft)] border border-[var(--teal)]/25"
            >
              <div className="flex items-center justify-between gap-2 text-xs font-bold">
                <span className="inline-flex items-center gap-1.5 text-[var(--teal-ink)]">
                  <DownloadIcon size={14} animated />
                  {dl.stage === "extracting" ? t.speech.extracting : t.speech.downloading}
                </span>
                <span className="tabular-nums text-[var(--teal-ink)]">
                  {dl.total_bytes > 0
                    ? `${formatMb(dl.downloaded_bytes)} / ${formatMb(dl.total_bytes)} MB · `
                    : ""}
                  {Math.round(dl.percent)}%
                </span>
              </div>
              <ProgressBar
                value={Math.max(4, Math.min(100, dl.percent))}
                tone="brand"
                heightClass="h-3"
              />
            </motion.div>
          )}
        </AnimatePresence>

        {hasDownloadError && dl?.error && (
          <div className="flex items-center gap-2 p-2.5 rounded-xl bg-[var(--coral-soft)] border border-[var(--coral)]/30 text-xs font-semibold text-[var(--coral-ink)]">
            <AlertCircleIcon size={15} className="shrink-0" />
            <span className="break-words">{dl.error}</span>
          </div>
        )}

        {/* Action Row */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border)]">
          <div className="flex flex-wrap items-center gap-2">
            {!m.installed ? (
              <>
                <button
                  type="button"
                  disabled={isDownloading}
                  onClick={() => handleDownload(m.id)}
                  className="btn-tactile btn-primary inline-flex items-center gap-1.5 px-4 py-2 font-bold text-xs"
                >
                  <DownloadIcon size={15} animated={isDownloading} />
                  <span>
                    {isDownloading
                      ? dl?.stage === "extracting"
                        ? t.speech.extracting
                        : t.speech.downloading
                      : `${t.speech.download} (${m.size_mb} MB)`}
                  </span>
                </button>
                <button
                  type="button"
                  disabled={isDownloading}
                  onClick={() => handleImportLocal(m.id, false)}
                  className="btn-secondary inline-flex items-center gap-1.5 px-3 py-2 rounded-xl font-bold text-xs"
                >
                  <FolderOpenIcon size={14} />
                  <span>.tar.bz2</span>
                </button>
                <button
                  type="button"
                  disabled={isDownloading}
                  onClick={() => handleImportLocal(m.id, true)}
                  className="btn-secondary inline-flex items-center gap-1.5 px-3 py-2 rounded-xl font-bold text-xs"
                >
                  <FolderOpenIcon size={14} />
                  <span>{isPt ? "Pasta" : "Folder"}</span>
                </button>
              </>
            ) : (
              <>
                {!isActive ? (
                  <button
                    type="button"
                    onClick={() => handleSetActiveModel(m)}
                    className="btn-tactile btn-accent inline-flex items-center gap-1.5 px-4 py-2 font-bold text-xs"
                  >
                    <CheckIcon size={14} filled />
                    <span>{t.speech.setActive}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => switchStudioTab(isTts ? "playground" : "mic")}
                    className="btn-secondary inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-[var(--teal-ink)] border-[var(--teal)]/40 bg-[var(--teal-soft)] font-bold text-xs"
                  >
                    {isTts ? <VolumeIcon size={14} /> : <MicIcon size={14} />}
                    <span>
                      {isTts
                        ? isPt
                          ? "Testar no Estúdio"
                          : "Test in Playground"
                        : isPt
                        ? "Testar no Lab"
                        : "Test in Mic Lab"}
                    </span>
                    <ChevronRightIcon size={13} />
                  </button>
                )}
              </>
            )}
          </div>

          {m.installed && (
            <button
              type="button"
              onClick={() => {
                sfx.tap();
                setDeleteTarget(m);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-[var(--coral-ink)] hover:bg-[var(--coral-soft)] border border-transparent hover:border-[var(--coral)]/25 font-bold text-xs transition-colors cursor-pointer"
            >
              <TrashIcon size={14} />
              <span>{t.speech.delete}</span>
            </button>
          )}
        </div>
      </motion.div>
    );
  };

  const studioTabs: SegmentedTabItem<StudioTab>[] = [
    {
      id: "models",
      label: t.speech.tabModels,
      badge:
        activeDownloadsCount > 0
          ? `${activeDownloadsCount}`
          : `${totalInstalledCount}/${models.length}`,
      badgeTone: activeDownloadsCount > 0 ? "brand" : "neutral",
      icon: (active) =>
        activeDownloadsCount > 0 ? (
          <DownloadIcon size={16} animated className="text-[var(--teal)]" />
        ) : (
          <HardDriveIcon
            size={16}
            filled={active}
            className={active ? "text-[var(--teal)]" : ""}
          />
        ),
    },
    {
      id: "playground",
      label: t.speech.tabPlayground,
      icon: (active) => (
        <VolumeIcon
          size={16}
          filled={active}
          animated={synthesizing}
          className={active ? "text-[var(--cobalt)]" : ""}
        />
      ),
    },
    {
      id: "mic",
      label: t.speech.tabMic,
      icon: (active) => (
        <MicIcon
          size={16}
          filled={active}
          animated={recording}
          className={
            recording
              ? "text-[var(--coral)]"
              : active
              ? "text-[var(--teal)]"
              : ""
          }
        />
      ),
    },
  ];

  const activeVoices = activeTtsModel?.voices ?? [];
  const castVoices = activeVoices.filter((v) => v.featured_cast);
  const studioVoices = activeVoices.filter((v) => !v.featured_cast);
  const activeVoicePreset =
    activeVoices.find((v) => v.id === profile.preferred_tts_voice) ?? activeVoices[0] ?? null;

  return (
    <div className="flex flex-col gap-5">
      {/* Studio Header & Local ONNX Status Strip */}
      <PageHeader
        title={t.speech.title}
        subtitle={t.speech.subtitle}
        leading={
          <div className="icon-plinth p-1.5 rounded-2xl bg-[var(--teal-soft)] border-[var(--teal)]/25 flex items-center justify-center">
            <PicoMascot
              mood="headphones"
              accessory={profile.mascot_accessory}
              size="sm"
            />
          </div>
        }
        action={
          <span className="self-start sm:self-center inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[var(--surface)] border border-[var(--border)] shadow-xs text-xs font-bold text-[var(--teal-ink)]">
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full bg-[var(--teal)] shrink-0"
            />
            <span>{isPt ? "ONNX Local · 100% Offline" : "Local ONNX · 100% Offline"}</span>
          </span>
        }
      />

      <section className="card-surface p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => switchStudioTab(anyTtsInstalled ? "playground" : "models")}
            className="group inline-flex items-center gap-2.5 px-3 py-2 rounded-xl bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--teal)] shadow-xs active:translate-y-[1px] transition-all text-xs font-bold cursor-pointer"
          >
            <span
              className={`icon-plinth w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                anyTtsInstalled
                  ? "bg-[var(--teal-soft)] border-[var(--teal)]/30 text-[var(--teal-ink)]"
                  : "bg-[var(--mango-soft)] border-[var(--mango)]/35 text-[var(--mango-ink)]"
              }`}
            >
              <VolumeIcon
                size={14}
                filled={anyTtsInstalled}
                animated={synthesizing}
              />
            </span>
            <span
              aria-hidden="true"
              className={`inline-flex rounded-full h-2 w-2 shrink-0 ${
                anyTtsInstalled ? "bg-[var(--success)]" : "bg-[var(--mango)]"
              }`}
            />
            <span className="text-[var(--ink-muted)]">TTS:</span>
            <span className="text-[var(--ink)] truncate max-w-[180px]">
              {installedTtsModel
                ? installedTtsModel.name
                : isPt
                ? "Fallback OS"
                : "OS Fallback"}
            </span>
            <ChevronRightIcon
              size={13}
              className="text-[var(--ink-muted)] group-hover:translate-x-0.5 transition-transform shrink-0"
            />
          </button>

          <button
            type="button"
            onClick={() => switchStudioTab(anyAsrInstalled ? "mic" : "models")}
            className="group inline-flex items-center gap-2.5 px-3 py-2 rounded-xl bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--cobalt)] shadow-xs active:translate-y-[1px] transition-all text-xs font-bold cursor-pointer"
          >
            <span
              className={`icon-plinth w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                anyAsrInstalled
                  ? "bg-[var(--cobalt-soft)] border-[var(--cobalt)]/30 text-[var(--cobalt-ink)]"
                  : "bg-[var(--mango-soft)] border-[var(--mango)]/35 text-[var(--mango-ink)]"
              }`}
            >
              <MicIcon
                size={14}
                filled={anyAsrInstalled}
                animated={recording}
              />
            </span>
            <span
              aria-hidden="true"
              className={`inline-flex rounded-full h-2 w-2 shrink-0 ${
                anyAsrInstalled ? "bg-[var(--success)]" : "bg-[var(--mango)]"
              }`}
            />
            <span className="text-[var(--ink-muted)]">ASR:</span>
            <span className="text-[var(--ink)] truncate max-w-[180px]">
              {installedAsrModel
                ? installedAsrModel.name
                : isPt
                ? "Não instalado"
                : "Not installed"}
            </span>
            <ChevronRightIcon
              size={13}
              className="text-[var(--ink-muted)] group-hover:translate-x-0.5 transition-transform shrink-0"
            />
          </button>
        </div>

        {activeVoicePreset && (
          <button
            type="button"
            onClick={() => switchStudioTab("playground")}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--teal)] shadow-xs active:translate-y-[1px] transition-all text-xs font-bold cursor-pointer"
          >
            {activeVoicePreset.avatar ? (
              <CharacterAvatar
                id={activeVoicePreset.avatar}
                size={24}
                ring
                speaking={synthesizing}
                alt={activeVoicePreset.name}
              />
            ) : (
              <span className="icon-plinth w-6 h-6 rounded-lg bg-[var(--cobalt-soft)] border-[var(--cobalt)]/25 text-[var(--cobalt-ink)] flex items-center justify-center shrink-0">
                <VolumeIcon size={12} filled />
              </span>
            )}
            <span className="text-[var(--ink-muted)]">
              {isPt ? "Voz:" : "Voice:"}
            </span>
            <span className="text-[var(--ink)]">{activeVoicePreset.name}</span>
          </button>
        )}
      </section>

      {/* Fluid Segmented Tab Bar */}
      <SegmentedTabs<StudioTab>
        items={studioTabs}
        value={tab}
        onChange={switchStudioTab}
        ariaLabel={t.speech.title}
        columnsClass="grid grid-cols-3"
      />

      {/* Animated Tab Panels */}
      <AnimatePresence mode="wait">
        {tab === "models" && (
          <motion.div
            key="studio-models"
            variants={TAB_TRANSITION}
            initial="initial"
            animate="animate"
            exit="exit"
            className="flex flex-col gap-6"
          >
            {/* Model Pack Readiness Overview */}
            <section className="card-surface p-4 flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-2.5">
                  <div className="icon-plinth w-9 h-9 rounded-xl bg-[var(--teal-soft)] border-[var(--teal)]/25 text-[var(--teal-ink)] flex items-center justify-center shrink-0">
                    <HardDriveIcon size={17} filled />
                  </div>
                  <div>
                    <p className="font-display text-sm font-bold text-[var(--ink)] leading-tight">
                      {isPt ? "Pacote de Voz & Escuta Offline" : "Offline Speech & Listening Suite"}
                    </p>
                    <p className="text-xs font-medium text-[var(--ink-muted)]">
                      {totalInstalledCount}/{models.length}{" "}
                      {isPt ? "modelos instalados localmente" : "models installed locally"}
                    </p>
                  </div>
                </div>
                <FlatBadge
                  tone={totalInstalledCount === models.length && models.length > 0 ? "success" : "brand"}
                  className="tabular-nums"
                >
                  {Math.round((totalInstalledCount / Math.max(1, models.length)) * 100)}%
                </FlatBadge>
              </div>
              <ProgressBar
                value={(totalInstalledCount / Math.max(1, models.length)) * 100}
                tone={totalInstalledCount === models.length && models.length > 0 ? "success" : "brand"}
                heightClass="h-2.5"
              />
            </section>

            {/* TTS Models Section */}
            <section className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-2.5">
                  <div className="icon-plinth w-11 h-11 rounded-xl bg-[var(--cobalt-soft)] border-[var(--cobalt)]/25 flex items-center justify-center shrink-0">
                    <EmblemIcon name="speaker_studio" size={28} />
                  </div>
                  <div>
                    <h3 className="font-display text-xl font-bold leading-tight">
                      {t.speech.ttsSection}
                    </h3>
                    <p className="text-xs font-medium text-[var(--ink-muted)]">
                      {isPt
                        ? "Síntese neural humana ultra-rápida direto na CPU"
                        : "Ultra-fast natural neural speech synthesis on CPU"}
                    </p>
                  </div>
                </div>
                <FlatBadge tone="neutral" className="tabular-nums">
                  {installedTtsCount}/{ttsModels.length} {t.speech.installed}
                </FlatBadge>
              </div>

              <motion.div
                variants={STAGGER_CONTAINER}
                initial="initial"
                animate="animate"
                className="flex flex-col gap-3"
              >
                {ttsModels.map(renderModelCard)}
              </motion.div>
            </section>

            {/* ASR Models Section */}
            <section className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-2.5">
                  <div className="icon-plinth w-11 h-11 rounded-xl bg-[var(--teal-soft)] border-[var(--teal)]/25 flex items-center justify-center shrink-0">
                    <EmblemIcon name="mic_studio" size={28} />
                  </div>
                  <div>
                    <h3 className="font-display text-xl font-bold leading-tight">
                      {t.speech.asrSection}
                    </h3>
                    <p className="text-xs font-medium text-[var(--ink-muted)]">
                      {isPt
                        ? "Reconhecimento local para avaliação de pronúncia palavra a palavra"
                        : "Local speech recognition for word-by-word pronunciation scoring"}
                    </p>
                  </div>
                </div>
                <FlatBadge tone="neutral" className="tabular-nums">
                  {installedAsrCount}/{asrModels.length} {t.speech.installed}
                </FlatBadge>
              </div>

              <motion.div
                variants={STAGGER_CONTAINER}
                initial="initial"
                animate="animate"
                className="flex flex-col gap-3"
              >
                {asrModels.map(renderModelCard)}
              </motion.div>
            </section>

            {/* Disk Audio Cache Diagnostics */}
            <section className="card-subtle p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="icon-plinth w-11 h-11 rounded-2xl bg-[var(--teal-soft)] border-[var(--teal)]/25 text-[var(--teal)] flex items-center justify-center shrink-0">
                  <HardDriveIcon size={22} filled />
                </div>
                <div>
                  <p className="font-display font-bold text-base leading-tight">
                    {t.speech.cacheTitle}
                  </p>
                  <p className="text-xs font-medium text-[var(--ink-muted)] mt-0.5 tabular-nums">
                    <span className="text-[var(--ink)] font-bold">
                      {cache_stats.file_count}
                    </span>{" "}
                    {isPt ? "áudios em disco" : "cached clips"} ·{" "}
                    <span className="text-[var(--teal-ink)] font-bold">
                      {(cache_stats.total_bytes / 1048576).toFixed(2)} MB
                    </span>
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled={clearingCache || cache_stats.file_count === 0}
                onClick={handleClearCache}
                className="btn-secondary self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold"
              >
                <TrashIcon size={14} className="text-[var(--coral)]" />
                <span>{t.speech.clearCache}</span>
              </button>
            </section>
          </motion.div>
        )}

        {tab === "playground" && (
          <motion.div
            key="studio-playground"
            variants={TAB_TRANSITION}
            initial="initial"
            animate="animate"
            exit="exit"
            className="flex flex-col gap-5"
          >
            {/* Missing Neural TTS Warning Callout */}
            {!anyTtsInstalled && (
              <div className="p-4 rounded-2xl bg-[var(--mango-soft)] border-2 border-[var(--mango)]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-2.5 text-xs font-semibold text-[var(--mango-ink)]">
                  <AlertCircleIcon
                    size={18}
                    filled
                    className="text-[var(--mango)] shrink-0 mt-0.5"
                  />
                  <span className="leading-relaxed">{t.speech.noTtsInstalled}</span>
                </div>
                <button
                  type="button"
                  onClick={() => switchStudioTab("models")}
                  className="btn-tactile btn-gold self-start sm:self-auto shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 font-bold text-xs"
                >
                  <DownloadIcon size={14} />
                  <span>{t.speech.tabModels}</span>
                </button>
              </div>
            )}

            <div className="card-surface p-5 sm:p-6 flex flex-col gap-5">
              {/* Language Selector Pills + One-Click Samples */}
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <label className="text-xs font-bold text-[var(--ink-muted)]">
                    {t.speech.langLabel}
                  </label>
                  <span className="text-xs font-medium text-[var(--ink-muted)]">
                    {isPt
                      ? "Escolha o idioma e toque em um exemplo rápido"
                      : "Pick a language or load a quick sample"}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {STUDIO_LANGS.map((item) => {
                    const selected = pgLang === item.code;
                    return (
                      <button
                        key={item.code}
                        type="button"
                        onClick={() => handleSelectPgLang(item.code)}
                        style={
                          selected
                            ? ({ "--tile-lip": "var(--teal-lip)" } as React.CSSProperties)
                            : undefined
                        }
                        className={`tile-tactile inline-flex items-center gap-2 px-3 py-2 text-xs font-bold ${
                          selected
                            ? "border-[var(--teal)] bg-[var(--teal-soft)] text-[var(--teal-ink)]"
                            : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                        }`}
                      >
                        <FlagBadge code={item.code} size={18} />
                        <span>{item.label}</span>
                        <span className="text-[11px] font-bold uppercase opacity-75">
                          {item.code}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* One-click Sample Sentences */}
                <div className="flex flex-wrap gap-2 pt-0.5">
                  {PLAYGROUND_SAMPLES[pgLang].map((sample, idx) => {
                    const isCurrent = pgText.trim() === sample;
                    return (
                      <button
                        key={sample}
                        type="button"
                        onClick={() => {
                          sfx.tap();
                          setPgText(sample);
                        }}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer max-w-full text-left ${
                          isCurrent
                            ? "bg-[var(--cobalt-soft)] border-[var(--cobalt)]/45 text-[var(--cobalt-ink)]"
                            : "bg-[var(--surface-subtle)] border-[var(--border)] text-[var(--ink-muted)] hover:text-[var(--ink)] hover:border-[var(--teal)]/50"
                        }`}
                      >
                        <VolumeIcon
                          size={12}
                          filled={isCurrent}
                          className="shrink-0 text-[var(--cobalt)]"
                        />
                        <span className="truncate max-w-[260px] sm:max-w-[320px]">
                          {isPt ? `Exemplo ${idx + 1}: ` : `Sample ${idx + 1}: `}
                          {sample}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Voice Persona Gallery */}
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div>
                    <label className="text-xs font-bold text-[var(--ink-muted)]">
                      {isPt ? "Elenco do OpenLingo" : "OpenLingo Cast"}
                    </label>
                    <p className="text-xs font-medium text-[var(--ink-muted)] mt-0.5">
                      {isPt
                        ? "Vozes oficiais das histórias e diálogos — toque no play para ouvir na hora"
                        : "Official story & dialogue voices — press play to audition immediately"}
                    </p>
                  </div>
                  {activeTtsModel && (
                    <FlatBadge tone="neutral">{activeTtsModel.name}</FlatBadge>
                  )}
                </div>

                {castVoices.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {castVoices.map((v) => {
                      const isSelected = profile.preferred_tts_voice === v.id;
                      const isVoicePlaying = synthesizing && playingVoiceId === v.id;
                      return (
                        <div
                          key={v.id}
                          style={
                            isSelected
                              ? ({ "--tile-lip": "var(--cobalt-lip)" } as React.CSSProperties)
                              : undefined
                          }
                          className={`tile-tactile p-2.5 sm:p-3 flex items-center justify-between gap-2.5 cursor-default ${
                            isSelected
                              ? "border-[var(--cobalt)] bg-[var(--cobalt-soft)]"
                              : ""
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              sfx.tap();
                              if (synthesizing) {
                                pgSeqRef.current += 1;
                                stopSpeaking();
                                setSynthesizing(false);
                                setPlayingVoiceId(null);
                              }
                              updateSettings({ preferred_tts_voice: v.id });
                            }}
                            className="flex items-center gap-3 min-w-0 flex-1 text-left rounded-xl p-1 hover:bg-black/[0.03] dark:hover:bg-white/[0.04] transition-colors cursor-pointer"
                          >
                            <CharacterAvatar
                              id={v.avatar}
                              size={54}
                              ring={!isVoicePlaying}
                              speaking={isVoicePlaying}
                              alt={v.name}
                            />
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="font-display font-bold text-base text-[var(--ink)] truncate">
                                  {v.name}
                                </span>
                                <span className="px-1.5 py-0.5 rounded-md bg-[var(--surface)] border border-[var(--border)] text-[11px] font-bold uppercase text-[var(--ink-muted)]">
                                  {v.gender}
                                </span>
                                {isSelected && (
                                  <CheckCircleIcon
                                    size={15}
                                    filled
                                    className="text-[var(--cobalt)] shrink-0"
                                  />
                                )}
                              </div>
                              <p className="text-xs font-semibold text-[var(--ink-muted)] truncate mt-0.5">
                                {isPt ? v.tone_pt : v.tone_en}
                              </p>
                              <div className="flex items-center gap-2 mt-0.5">
                                <p className="text-xs font-medium text-[var(--teal-ink)] truncate">
                                  {isPt ? v.role_pt : v.role_en}
                                </p>
                                {isVoicePlaying && (
                                  <SoundWaveBars
                                    active
                                    bars={4}
                                    height={11}
                                    className="text-[var(--cobalt)] shrink-0"
                                  />
                                )}
                              </div>
                            </div>
                          </button>

                          <button
                            type="button"
                            aria-label={
                              isVoicePlaying
                                ? isPt
                                  ? `Parar voz ${v.name}`
                                  : `Stop ${v.name}`
                                : isPt
                                ? `Ouvir voz ${v.name}`
                                : `Preview ${v.name}`
                            }
                            onClick={() => handleAuditionVoice(v.id)}
                            className={`btn-tactile shrink-0 w-10 h-10 flex items-center justify-center ${
                              isVoicePlaying ? "btn-danger" : "btn-accent"
                            }`}
                          >
                            {isVoicePlaying ? (
                              <SoundWaveBars active bars={3} height={16} className="text-white" />
                            ) : (
                              <PlayIcon size={15} filled />
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}

                {studioVoices.length > 0 && (
                  <div className="flex flex-col gap-2.5 pt-1">
                    <label className="text-xs font-bold text-[var(--ink-muted)]">
                      {isPt ? "Vozes Adicionais do Estúdio" : "Additional Studio Voices"}
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                      {studioVoices.map((v) => {
                        const isSelected = profile.preferred_tts_voice === v.id;
                        const isVoicePlaying = synthesizing && playingVoiceId === v.id;
                        return (
                          <div
                            key={v.id}
                            style={
                              isSelected
                                ? ({ "--tile-lip": "var(--cobalt-lip)" } as React.CSSProperties)
                                : undefined
                            }
                            className={`tile-tactile p-2.5 flex items-center justify-between gap-2 cursor-default ${
                              isSelected
                                ? "border-[var(--cobalt)] bg-[var(--cobalt-soft)]"
                                : ""
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => {
                                sfx.tap();
                                if (synthesizing) {
                                  pgSeqRef.current += 1;
                                  stopSpeaking();
                                  setSynthesizing(false);
                                  setPlayingVoiceId(null);
                                }
                                updateSettings({ preferred_tts_voice: v.id });
                              }}
                              className="flex items-center gap-2.5 min-w-0 flex-1 text-left rounded-xl p-1 hover:bg-black/[0.03] dark:hover:bg-white/[0.04] transition-colors cursor-pointer"
                            >
                              {v.avatar ? (
                                <CharacterAvatar
                                  id={v.avatar}
                                  size={38}
                                  ring={!isVoicePlaying}
                                  speaking={isVoicePlaying}
                                  alt={v.name}
                                />
                              ) : (
                                <span
                                  className={`icon-plinth w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                                    isSelected
                                      ? "bg-[var(--surface)] border-[var(--cobalt)]/35 text-[var(--cobalt-ink)]"
                                      : "bg-[var(--surface-subtle)] border-[var(--border)] text-[var(--ink-muted)]"
                                  }`}
                                >
                                  <VolumeIcon
                                    size={17}
                                    filled={isSelected}
                                    animated={isVoicePlaying}
                                  />
                                </span>
                              )}
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-1.5">
                                  <span className="font-display font-bold text-sm text-[var(--ink)] truncate">
                                    {v.name}
                                  </span>
                                  {v.gender && (
                                    <span className="px-1.5 py-0.5 rounded-md bg-[var(--surface)] border border-[var(--border)] text-[11px] font-bold uppercase text-[var(--ink-muted)]">
                                      {v.gender}
                                    </span>
                                  )}
                                  {isSelected && (
                                    <CheckCircleIcon
                                      size={14}
                                      filled
                                      className="text-[var(--cobalt)] shrink-0"
                                    />
                                  )}
                                </div>
                                <p className="text-xs font-medium text-[var(--ink-muted)] truncate mt-0.5">
                                  {isPt ? v.tone_pt : v.tone_en}
                                </p>
                              </div>
                            </button>

                            <button
                              type="button"
                              aria-label={
                                isVoicePlaying
                                  ? isPt
                                    ? `Parar ${v.name}`
                                    : `Stop ${v.name}`
                                  : isPt
                                  ? `Ouvir ${v.name}`
                                  : `Preview ${v.name}`
                              }
                              onClick={() => handleAuditionVoice(v.id)}
                              className={`shrink-0 w-9 h-9 flex items-center justify-center ${
                                isVoicePlaying
                                  ? "btn-tactile btn-danger"
                                  : "btn-secondary rounded-xl text-[var(--cobalt-ink)]"
                              }`}
                            >
                              {isVoicePlaying ? (
                                <SoundWaveBars active bars={3} height={14} className="text-white" />
                              ) : (
                                <PlayIcon size={13} filled />
                              )}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {activeVoices.length === 0 && (
                  <div className="card-subtle p-3.5 flex items-center gap-3 text-xs font-semibold text-[var(--ink-muted)]">
                    <VolumeIcon size={16} className="text-[var(--cobalt)] shrink-0" />
                    <span>
                      {isPt
                        ? "Este modelo usa sua voz neural padrão integrada."
                        : "This model uses its built-in default neural voice."}
                    </span>
                  </div>
                )}
              </div>

              {/* Acoustic Controls */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Speed Control */}
                <div className="card-subtle p-4 flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="tts-speed-slider"
                      className="text-xs font-bold text-[var(--ink-muted)]"
                    >
                      {t.speech.speed}
                    </label>
                    <FlatBadge tone="brand" className="tabular-nums">
                      {profile.preferred_tts_speed.toFixed(2)}×
                    </FlatBadge>
                  </div>

                  <input
                    id="tts-speed-slider"
                    type="range"
                    min={0.65}
                    max={1.4}
                    step={0.05}
                    value={profile.preferred_tts_speed}
                    onChange={(e) =>
                      updateSettings({ preferred_tts_speed: Number(e.target.value) })
                    }
                    className="w-full accent-[var(--teal)] cursor-pointer"
                  />

                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      {SPEED_PRESETS.map((preset) => {
                        const isMatch =
                          Math.abs(profile.preferred_tts_speed - preset) < 0.025;
                        return (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => {
                              sfx.tap();
                              updateSettings({ preferred_tts_speed: preset });
                            }}
                            className={`px-2.5 py-1 rounded-lg text-xs font-bold tabular-nums transition-colors cursor-pointer border ${
                              isMatch
                                ? "bg-[var(--teal)] border-[var(--teal-lip)] text-white"
                                : "bg-[var(--surface)] border-[var(--border)] text-[var(--ink-muted)] hover:text-[var(--ink)]"
                            }`}
                          >
                            {preset === 0.75 ? "0.75×" : `${preset.toFixed(1)}×`}
                          </button>
                        );
                      })}
                    </div>
                    <span className="text-xs font-medium text-[var(--ink-muted)]">
                      0.65× – 1.40×
                    </span>
                  </div>
                </div>

                {/* Diffusion Quality Steps Control */}
                <div className="card-subtle p-4 flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="tts-steps-slider"
                      className="text-xs font-bold text-[var(--ink-muted)]"
                    >
                      {t.speech.qualitySteps}
                    </label>
                    <FlatBadge tone="accent" className="tabular-nums">
                      {profile.preferred_tts_steps}{" "}
                      {profile.preferred_tts_steps <= 5
                        ? isPt
                          ? "· Rápido"
                          : "· Fast"
                        : profile.preferred_tts_steps >= 8
                        ? isPt
                          ? "· Estúdio"
                          : "· Studio"
                        : isPt
                        ? "· Equilibrado"
                        : "· Balanced"}
                    </FlatBadge>
                  </div>

                  <input
                    id="tts-steps-slider"
                    type="range"
                    min={4}
                    max={10}
                    step={1}
                    value={profile.preferred_tts_steps}
                    onChange={(e) =>
                      updateSettings({ preferred_tts_steps: Number(e.target.value) })
                    }
                    className="w-full accent-[var(--cobalt)] cursor-pointer"
                  />

                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      {STEP_PRESETS.map((stepVal) => {
                        const isMatch = profile.preferred_tts_steps === stepVal;
                        return (
                          <button
                            key={stepVal}
                            type="button"
                            onClick={() => {
                              sfx.tap();
                              updateSettings({ preferred_tts_steps: stepVal });
                            }}
                            className={`px-2.5 py-1 rounded-lg text-xs font-bold tabular-nums transition-colors cursor-pointer border ${
                              isMatch
                                ? "bg-[var(--cobalt)] border-[var(--cobalt-lip)] text-white"
                                : "bg-[var(--surface)] border-[var(--border)] text-[var(--ink-muted)] hover:text-[var(--ink)]"
                            }`}
                          >
                            {stepVal}
                          </button>
                        );
                      })}
                    </div>
                    <span className="text-xs font-medium text-[var(--ink-muted)]">
                      {isPt ? "Rápido → Estúdio" : "Fast → Studio"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Synthesis Textarea */}
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="playground-textarea"
                    className="text-xs font-bold text-[var(--ink-muted)]"
                  >
                    {t.speech.playgroundText}
                  </label>
                  <span className="text-xs font-semibold tabular-nums text-[var(--ink-muted)]">
                    {pgText.length} {isPt ? "caracteres" : "chars"}
                  </span>
                </div>
                <textarea
                  id="playground-textarea"
                  rows={3}
                  value={pgText}
                  onChange={(e) => setPgText(e.target.value)}
                  placeholder={
                    isPt
                      ? "Digite qualquer frase para sintetizar localmente..."
                      : "Type any sentence to synthesize locally..."
                  }
                  className="w-full p-3.5 rounded-2xl border-2 border-[var(--border)] focus:border-[var(--cobalt)] focus:outline-none bg-[var(--surface)] font-medium text-sm leading-relaxed transition-colors resize-y"
                />
              </div>

              {/* Play / Stop Action & Telemetry Strip */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <button
                    type="button"
                    disabled={!synthesizing && !pgText.trim()}
                    onClick={handlePlaygroundPlayOrStop}
                    className={`btn-tactile inline-flex items-center justify-center gap-2.5 px-6 py-3 font-display font-bold text-sm ${
                      synthesizing ? "btn-danger" : "btn-accent"
                    }`}
                  >
                    {synthesizing ? (
                      <>
                        <SquareIcon size={14} filled />
                        <span>{isPt ? "Parar Reprodução" : "Stop Playback"}</span>
                        <SoundWaveBars active bars={4} height={15} className="text-white" />
                      </>
                    ) : (
                      <>
                        <PlayIcon size={16} filled />
                        <span>{t.speech.synthesizeBtn}</span>
                      </>
                    )}
                  </button>

                  <div
                    aria-hidden="true"
                    className="hidden sm:inline-flex items-center gap-2 px-3 py-2.5 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)]"
                  >
                    <SoundWaveBars
                      active={synthesizing}
                      bars={7}
                      height={18}
                      className={synthesizing ? "text-[var(--cobalt)]" : "text-[var(--ink-muted)]/60"}
                    />
                  </div>
                </div>

                <AnimatePresence mode="wait">
                  {pgMetrics && (
                    <motion.div
                      key={`${pgMetrics.neural}-${pgMetrics.synthesisMs}-${pgMetrics.cached}`}
                      initial={{ opacity: 0, y: 6, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -4, scale: 0.96 }}
                      transition={SPRING_SMOOTH}
                      className={`inline-flex items-center flex-wrap gap-2 px-3.5 py-2 rounded-xl border text-xs font-bold tabular-nums ${
                        pgMetrics.neural
                          ? "bg-[var(--teal-soft)] border-[var(--teal)]/30 text-[var(--teal-ink)]"
                          : "bg-[var(--mango-soft)] border-[var(--mango)]/35 text-[var(--mango-ink)]"
                      }`}
                    >
                      {pgMetrics.neural ? (
                        <>
                          <ZapIcon
                            size={14}
                            filled
                            className="text-[var(--teal)]"
                          />
                          <span>Sherpa-ONNX</span>
                          <span className="opacity-40">·</span>
                          <span>{pgMetrics.synthesisMs ?? 0}ms</span>
                          <span className="opacity-40">·</span>
                          <span>RTF {(pgMetrics.rtf ?? 0).toFixed(2)}</span>
                          {pgMetrics.cached && (
                            <FlatBadge tone="success">Cache</FlatBadge>
                          )}
                        </>
                      ) : (
                        <>
                          <AlertCircleIcon size={14} className="text-[var(--mango)]" />
                          <span>
                            {isPt
                              ? "Fallback OS SpeechSynthesis"
                              : "OS Fallback SpeechSynthesis"}
                          </span>
                        </>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        )}

        {tab === "mic" && (
          <motion.div
            key="studio-mic"
            variants={TAB_TRANSITION}
            initial="initial"
            animate="animate"
            exit="exit"
            className="flex flex-col gap-5"
          >
            {/* Missing ASR Warning Callout */}
            {!anyAsrInstalled && (
              <div className="p-4 rounded-2xl bg-[var(--mango-soft)] border-2 border-[var(--mango)]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-2.5 text-xs font-semibold text-[var(--mango-ink)]">
                  <AlertCircleIcon
                    size={18}
                    filled
                    className="text-[var(--mango)] shrink-0 mt-0.5"
                  />
                  <span className="leading-relaxed">{t.speech.noAsrInstalled}</span>
                </div>
                <button
                  type="button"
                  onClick={() => switchStudioTab("models")}
                  className="btn-tactile btn-gold self-start sm:self-auto shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 font-bold text-xs"
                >
                  <DownloadIcon size={14} />
                  <span>{t.speech.tabModels}</span>
                </button>
              </div>
            )}

            <div className="card-surface p-5 sm:p-6 flex flex-col gap-5">
              {/* Language Pills + Practice Phrase Chips */}
              <div className="flex flex-col gap-3">
                <label className="text-xs font-bold text-[var(--ink-muted)]">
                  {t.speech.langLabel}
                </label>

                <div className="flex flex-wrap gap-2">
                  {STUDIO_LANGS.map((item) => {
                    const selected = micLang === item.code;
                    return (
                      <button
                        key={item.code}
                        type="button"
                        onClick={() => handleSelectMicLang(item.code)}
                        style={
                          selected
                            ? ({ "--tile-lip": "var(--teal-lip)" } as React.CSSProperties)
                            : undefined
                        }
                        className={`tile-tactile inline-flex items-center gap-2 px-3 py-2 text-xs font-bold ${
                          selected
                            ? "border-[var(--teal)] bg-[var(--teal-soft)] text-[var(--teal-ink)]"
                            : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                        }`}
                      >
                        <FlagBadge code={item.code} size={18} />
                        <span>{item.label}</span>
                        <span className="text-[11px] font-bold uppercase opacity-75">
                          {item.code}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Practice Phrase Chips */}
                <div className="flex flex-wrap gap-2">
                  {MIC_SAMPLES[micLang].map((phrase) => {
                    const selected = micPhrase.trim() === phrase;
                    return (
                      <button
                        key={phrase}
                        type="button"
                        onClick={() => {
                          sfx.tap();
                          setMicPhrase(phrase);
                          setEvalRes(null);
                          setMicErr(null);
                        }}
                        className={`px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer text-left ${
                          selected
                            ? "bg-[var(--teal-soft)] border-[var(--teal)]/50 text-[var(--teal-ink)]"
                            : "bg-[var(--surface-subtle)] border-[var(--border)] text-[var(--ink-muted)] hover:text-[var(--ink)] hover:border-[var(--teal)]/50"
                        }`}
                      >
                        {phrase}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Editable Target Phrase */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="mic-target-phrase"
                  className="text-xs font-bold text-[var(--ink-muted)]"
                >
                  {isPt ? "Frase Alvo" : "Target Phrase"}
                </label>
                <input
                  id="mic-target-phrase"
                  value={micPhrase}
                  onChange={(e) => setMicPhrase(e.target.value)}
                  className="w-full p-3 rounded-2xl border-2 border-[var(--border)] focus:border-[var(--teal)] focus:outline-none bg-[var(--surface)] font-semibold text-sm transition-colors"
                />
              </div>

              {/* Recording Studio Deck */}
              <div
                className={`card-subtle p-5 sm:p-7 flex flex-col items-center gap-5 transition-colors ${
                  recording ? "border-[var(--teal)]/50" : ""
                }`}
              >
                {/* Deck Header Status Row */}
                <div className="w-full flex items-center justify-between gap-2 flex-wrap">
                  <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-xs font-bold text-[var(--ink)]">
                    <FlagBadge code={micLang} size={16} />
                    <span className="uppercase">{micLang}</span>
                  </div>
                  <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-xs font-bold text-[var(--ink-secondary)]">
                    <span
                      aria-hidden="true"
                      className={`h-2 w-2 rounded-full shrink-0 ${
                        recording
                          ? "bg-[var(--coral)]"
                          : anyAsrInstalled
                          ? "bg-[var(--success)]"
                          : "bg-[var(--mango)]"
                      }`}
                    />
                    <span className="truncate max-w-[200px]">
                      {installedAsrModel
                        ? installedAsrModel.name
                        : isPt
                        ? "ASR Offline não instalado"
                        : "Offline ASR missing"}
                    </span>
                  </div>
                </div>

                {/* Reference Playback Controls */}
                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    disabled={!micPhrase.trim() || recording}
                    onClick={() => handlePlayReference("normal")}
                    className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-bold ${
                      refPlaying === "normal"
                        ? "btn-tactile btn-accent"
                        : "btn-secondary rounded-xl text-[var(--cobalt-ink)]"
                    }`}
                  >
                    {refPlaying === "normal" ? (
                      <SoundWaveBars active bars={4} height={15} className="text-white" />
                    ) : (
                      <VolumeIcon size={16} />
                    )}
                    <span>
                      {isPt ? "Ouvir referência" : "Listen to reference"}
                    </span>
                  </button>

                  <button
                    type="button"
                    disabled={!micPhrase.trim() || recording}
                    onClick={() => handlePlayReference("slow")}
                    title={isPt ? "Ouvir devagar (0.72×)" : "Listen slowly (0.72×)"}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold ${
                      refPlaying === "slow"
                        ? "btn-tactile btn-primary"
                        : "btn-secondary rounded-xl text-[var(--teal-ink)]"
                    }`}
                  >
                    {refPlaying === "slow" ? (
                      <SoundWaveBars active bars={3} height={14} className="text-white" />
                    ) : (
                      <TurtleIcon size={16} />
                    )}
                    <span className="tabular-nums">0.72×</span>
                  </button>
                </div>

                {/* 16-bar Responsive Audio Visualizer */}
                <div
                  className={`w-full max-w-md rounded-2xl bg-[var(--surface)] border-2 px-4 py-3 h-20 flex items-center justify-center gap-1.5 transition-colors ${
                    recording
                      ? "border-[var(--teal)]/60"
                      : evaluating
                      ? "border-[var(--cobalt)]/50"
                      : "border-[var(--border)]"
                  }`}
                >
                  {levels.map((lv, idx) => {
                    const liveHeight = Math.max(8, Math.min(56, Math.round(lv * 58)));
                    const idleBase = IDLE_BAR_BASE_HEIGHTS[idx] ?? 14;
                    return (
                      <motion.div
                        key={idx}
                        className={`w-2 rounded-full ${
                          recording
                            ? "bg-[var(--teal)]"
                            : evaluating
                            ? "bg-[var(--cobalt)]"
                            : "bg-[var(--border-strong)]"
                        }`}
                        animate={
                          recording
                            ? { height: liveHeight, opacity: 1 }
                            : evaluating
                            ? {
                                height: [10, 34, 12],
                                opacity: [0.5, 1, 0.5],
                              }
                            : {
                                height: idleBase,
                                opacity: 0.55,
                              }
                        }
                        transition={
                          recording
                            ? { duration: 0.08, ease: "easeOut" }
                            : evaluating
                            ? {
                                duration: 0.85,
                                repeat: Infinity,
                                delay: idx * 0.045,
                                ease: "easeInOut",
                              }
                            : { duration: 0.2 }
                        }
                      />
                    );
                  })}
                </div>

                {/* Central Tactile Mic / Stop Button with Pulse Rings ONLY when Recording */}
                <div className="flex flex-col items-center gap-3">
                  <div className="relative flex items-center justify-center p-2 rounded-full bg-[var(--surface)] border border-[var(--border)] shadow-inner">
                    {recording && (
                      <>
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 -m-2 rounded-full border-2 border-[var(--coral)]/70 animate-pulse-ring"
                        />
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 -m-2 rounded-full border-2 border-[var(--coral)]/45 animate-pulse-ring"
                          style={{ animationDelay: "0.55s" }}
                        />
                      </>
                    )}

                    <button
                      type="button"
                      disabled={evaluating || (!recording && !micPhrase.trim())}
                      onClick={recording ? stopMicLab : () => startMicLab(stopAllAudio)}
                      aria-label={
                        recording ? t.lesson.stopRecording : t.lesson.tapToSpeak
                      }
                      className={`btn-tactile relative z-10 w-20 h-20 rounded-full flex items-center justify-center ${
                        recording ? "btn-danger" : "btn-primary"
                      }`}
                    >
                      {recording ? (
                        <SquareIcon size={24} filled />
                      ) : (
                        <MicIcon size={30} filled />
                      )}
                    </button>
                  </div>

                  {/* Status + Elapsed Recording Timer */}
                  <div className="flex flex-col items-center gap-1 min-h-[36px]">
                    {recording ? (
                      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--coral-soft)] border border-[var(--coral)]/35 text-[var(--coral-ink)] text-xs font-bold tabular-nums">
                        <span className="h-2 w-2 rounded-full bg-[var(--coral)]" />
                        <span>REC · {formatDuration(recordSecs)}</span>
                      </div>
                    ) : evaluating ? (
                      <span className="text-xs font-bold text-[var(--cobalt-ink)]">
                        {t.lesson.evaluating}
                      </span>
                    ) : (
                      <span className="text-xs font-medium text-[var(--ink-muted)]">
                        {t.lesson.tapToSpeak}
                      </span>
                    )}
                    {recording && (
                      <span className="text-xs font-medium text-[var(--ink-muted)]">
                        {t.lesson.stopRecording}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Error Banner */}
              <AnimatePresence>
                {micErr && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    className="p-3.5 rounded-2xl bg-[var(--coral-soft)] border-2 border-[var(--coral)]/35 flex items-start gap-2.5 text-xs font-semibold text-[var(--coral-ink)]"
                  >
                    <AlertCircleIcon size={16} filled className="shrink-0 mt-0.5" />
                    <span className="break-words">{micErr}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Evaluation Results Panel */}
              <AnimatePresence>
                {evalRes && (
                  <motion.div
                    key={`${evalRes.transcription.text}-${evalRes.transcription.inference_ms}`}
                    initial={{ opacity: 0, y: 12, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={SPRING_BOUNCY}
                    className="card-surface p-5 flex flex-col gap-5"
                  >
                    {/* Score Gauge + Telemetry Stats */}
                    <div className="flex flex-col sm:flex-row items-center gap-5">
                      <RadialScoreGauge
                        value={evalRes.feedback.accuracy}
                        size={112}
                        strokeWidth={10}
                        sublabel={t.lesson.accuracy}
                      />

                      <div className="flex-1 w-full flex flex-col gap-3">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <span
                            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-bold ${
                              getFeedbackMeta(evalRes.feedback.feedback_key).toneClass
                            }`}
                          >
                            {evalRes.feedback.passed ? (
                              <CheckCircleIcon size={14} filled />
                            ) : (
                              <AlertCircleIcon size={14} filled />
                            )}
                            <span>
                              {getFeedbackMeta(evalRes.feedback.feedback_key).title}
                            </span>
                          </span>

                          <button
                            type="button"
                            onClick={() => startMicLab(stopAllAudio)}
                            className="btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold"
                          >
                            <RotateCcwIcon size={13} />
                            <span>{t.lesson.retryMic}</span>
                          </button>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                          <div className="card-subtle p-3 flex flex-col gap-0.5">
                            <span className="text-xs font-bold text-[var(--ink-muted)]">
                              {isPt ? "Velocidade" : "Fluency"}
                            </span>
                            <div className="font-display text-lg font-bold tabular-nums text-[var(--ink)]">
                              <AnimatedCounter
                                value={Math.round(evalRes.feedback.wpm)}
                                suffix=" WPM"
                              />
                            </div>
                            <span className="text-xs font-semibold text-[var(--teal-ink)]">
                              {getFluencyLabel(evalRes.feedback.fluency_label)}
                            </span>
                          </div>

                          <div className="card-subtle p-3 flex flex-col gap-0.5">
                            <span className="text-xs font-bold text-[var(--ink-muted)]">
                              {isPt ? "Inferência Local" : "Offline Inference"}
                            </span>
                            <div className="font-display text-lg font-bold tabular-nums text-[var(--cobalt-ink)] inline-flex items-center gap-1">
                              <ZapIcon size={15} filled />
                              <AnimatedCounter
                                value={Math.round(evalRes.transcription.inference_ms)}
                                suffix=" ms"
                              />
                            </div>
                            <span className="text-xs font-medium text-[var(--ink-muted)] truncate">
                              {evalRes.transcription.model_id}
                            </span>
                          </div>

                          <div className="card-subtle p-3 col-span-2 sm:col-span-1 flex flex-col gap-0.5">
                            <span className="text-xs font-bold text-[var(--ink-muted)]">
                              {isPt ? "Duração" : "Audio Length"}
                            </span>
                            <div className="font-display text-lg font-bold tabular-nums text-[var(--ink)]">
                              {evalRes.transcription.audio_duration_sec.toFixed(1)}s
                            </div>
                            <span className="text-xs font-semibold text-[var(--ink-muted)] uppercase">
                              {evalRes.transcription.detected_lang || micLang}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Transcribed Quote Card */}
                    <div className="p-4 rounded-2xl bg-[var(--surface-subtle)] border-2 border-[var(--border)] flex flex-col gap-1">
                      <span className="text-xs font-bold text-[var(--ink-muted)]">
                        {t.lesson.youSaid}
                      </span>
                      <p className="font-display text-base sm:text-lg font-bold text-[var(--ink)] leading-snug">
                        “{evalRes.transcription.text || (isPt ? "(sem fala detectada)" : "(no speech detected)")}”
                      </p>
                    </div>

                    {/* Word-by-Word Alignment Chips */}
                    <div className="flex flex-col gap-2.5">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="text-xs font-bold text-[var(--ink-muted)]">
                          {isPt ? "Alinhamento Palavra a Palavra" : "Word-by-Word Alignment"}
                        </span>
                        <div className="flex items-center gap-3 text-xs font-semibold text-[var(--ink-muted)]">
                          <span className="inline-flex items-center gap-1 text-[var(--success-ink)]">
                            <CheckIcon size={12} filled />
                            {isPt ? "Exato" : "Exact"}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[var(--mango-ink)]">
                            <AlertCircleIcon size={12} />
                            {isPt ? "Próximo" : "Close"}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[var(--coral-ink)]">
                            <XIcon size={12} filled />
                            {isPt ? "Faltou / Extra" : "Missed / Extra"}
                          </span>
                        </div>
                      </div>

                      <motion.div
                        variants={STAGGER_CONTAINER}
                        initial="initial"
                        animate="animate"
                        className="flex flex-wrap gap-2"
                      >
                        {evalRes.feedback.words.map((w, idx) => {
                          const isExact = w.status === "exact";
                          const isClose = w.status === "close";
                          const isExtra = w.status === "extra";
                          const showComparison =
                            !isExact &&
                            !isExtra &&
                            Boolean(w.spoken) &&
                            w.spoken.toLowerCase() !== w.expected.toLowerCase();

                          return (
                            <motion.span
                              key={`${w.expected}-${w.spoken}-${idx}`}
                              variants={STAGGER_ITEM}
                              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border-2 ${
                                isExact
                                  ? "bg-[var(--success-soft)] border-[var(--success)]/45 text-[var(--success-ink)]"
                                  : isClose
                                  ? "bg-[var(--mango-soft)] border-[var(--mango)]/45 text-[var(--mango-ink)]"
                                  : "bg-[var(--coral-soft)] border-[var(--coral)]/45 text-[var(--coral-ink)]"
                              }`}
                            >
                              {isExact ? (
                                <CheckIcon size={12} filled className="shrink-0" />
                              ) : isClose ? (
                                <AlertCircleIcon size={12} className="shrink-0" />
                              ) : (
                                <XIcon size={12} filled className="shrink-0" />
                              )}

                              <span>{isExtra ? `+${w.spoken}` : w.expected || `+${w.spoken}`}</span>

                              {showComparison && (
                                <span className="inline-flex items-center gap-0.5 pl-1.5 ml-0.5 border-l border-current/25 opacity-85 text-[11px] font-semibold">
                                  <ChevronRightIcon size={11} className="opacity-75 shrink-0" />
                                  <span>{w.spoken}</span>
                                </span>
                              )}
                            </motion.span>
                          );
                        })}
                      </motion.div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Model Confirmation Modal */}
      <ModalShell
        open={Boolean(deleteTarget)}
        ariaLabel={isPt ? "Excluir modelo" : "Delete model"}
        onClose={() => {
          if (!deletingModel) setDeleteTarget(null);
        }}
        maxWidth="max-w-md"
      >
        {deleteTarget && (
          <div className="flex flex-col gap-4">
            <div className="flex items-start gap-3">
              <div className="icon-plinth w-11 h-11 rounded-2xl bg-[var(--coral-soft)] border-[var(--coral)]/35 text-[var(--coral)] flex items-center justify-center shrink-0">
                <TrashIcon size={20} filled />
              </div>
              <div>
                <h3 className="font-display text-xl font-bold leading-snug">
                  {isPt ? "Remover modelo do disco?" : "Remove model from disk?"}
                </h3>
                <p className="text-xs font-medium text-[var(--ink-muted)] mt-1 leading-relaxed">
                  {isPt
                    ? `Isso apagará os arquivos locais de ${deleteTarget.name} (${
                        deleteTarget.disk_bytes > 0
                          ? `${formatMb(deleteTarget.disk_bytes)} MB`
                          : `${deleteTarget.size_mb} MB`
                      }). Você poderá baixar ou importar novamente quando quiser.`
                    : `This will remove local files for ${deleteTarget.name} (${
                        deleteTarget.disk_bytes > 0
                          ? `${formatMb(deleteTarget.disk_bytes)} MB`
                          : `${deleteTarget.size_mb} MB`
                      }). You can download or import it again anytime.`}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={deletingModel}
                onClick={() => setDeleteTarget(null)}
                className="btn-secondary px-4 py-2 rounded-xl text-xs font-bold"
              >
                {isPt ? "Cancelar" : "Cancel"}
              </button>
              <button
                type="button"
                disabled={deletingModel}
                onClick={handleConfirmDelete}
                className="btn-tactile btn-danger inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold"
              >
                <TrashIcon size={14} filled />
                <span>
                  {deletingModel
                    ? isPt
                      ? "Removendo..."
                      : "Removing..."
                    : t.speech.delete}
                </span>
              </button>
            </div>
          </div>
        )}
      </ModalShell>
    </div>
  );
};
