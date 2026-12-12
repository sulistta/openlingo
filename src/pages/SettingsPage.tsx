import { ProviderSettings } from "../components/ProviderSettings";
import { BackupRestoreButton } from "../components/BackupRestoreButton";
import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  DownloadIcon,
  FileJsonIcon,
  FlagBadge,
  InfinityIcon,
  KeyboardIcon,
  MoonIcon,
  SettingsIcon,
  SunIcon,
  UploadIcon,
  UserIcon,
  VolumeIcon,
  VolumeOffIcon,
} from "../components/icons";
import { FlatBadge, PageHeader, SegmentedTabs } from "../components/ui/Primitives";
import {
  downloadCourseTemplateToFile,
  exportBackupToFile,
} from "../lib/backup";
import { getTranslations } from "../lib/i18n";
import { SPRING_SNAPPY } from "../lib/motion";
import { sfx } from "../lib/sfx";
import { api } from "../lib/tauri";
import { useAppStore } from "../store/useAppStore";

interface SpringToggleSwitchProps {
  checked: boolean;
  label: string;
  onToggle: () => void;
  activeToneClass?: string;
}

const SpringToggleSwitch: React.FC<SpringToggleSwitchProps> = ({
  checked,
  label,
  onToggle,
  activeToneClass = "bg-[var(--teal)] border-[var(--teal-lip)]",
}) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    onClick={onToggle}
    className={`relative inline-flex w-14 h-8 shrink-0 items-center rounded-full p-0.5 border-2 transition-colors cursor-pointer ${
      checked
        ? `${activeToneClass} justify-end shadow-[inset_0_1px_0_rgba(255,255,255,0.22)]`
        : "bg-[var(--surface-subtle)] border-[var(--border-strong)] justify-start shadow-[inset_0_1px_2px_rgba(15,23,42,0.08)]"
    }`}
  >
    <motion.span
      layout
      transition={SPRING_SNAPPY}
      className="w-6 h-6 rounded-full bg-white border border-black/10 shadow-[0_1px_3px_rgba(15,23,42,0.2)] block"
    />
  </button>
);

export const SettingsPage: React.FC = () => {
  const { boot, refresh, updateSettings, showToast } = useAppStore();
  const profile = boot?.profile;
  const [name, setName] = useState(
    profile?.display_name || (profile?.ui_lang === "en" ? "Explorer" : "Explorador")
  );
  const courseInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (profile?.display_name) {
      setName(profile.display_name);
    }
  }, [profile?.display_name]);

  if (!profile) return null;
  const t = getTranslations(profile.ui_lang);
  const isPt = profile.ui_lang !== "en";

  const handleSaveName = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim() || (isPt ? "Explorador" : "Explorer");
    setName(trimmed);
    try {
      if (!(await updateSettings({ display_name: trimmed }))) return;
      sfx.correct(1);
      showToast(t.settings.savedToast);
    } catch (err) {
      showToast(String(err));
    }
  };

  const handleExportBackup = async () => {
    try {
      const saved = await exportBackupToFile();
      if (saved) {
        sfx.chest();
        showToast(isPt ? "Backup exportado!" : "Backup exported!");
      }
    } catch (e) {
      showToast(String(e));
    }
  };

  const handleDownloadTemplate = async () => {
    try {
      const saved = await downloadCourseTemplateToFile();
      if (saved) {
        sfx.chest();
        showToast(
          isPt
            ? "Modelo de curso JSON salvo!"
            : "Course JSON template saved!"
        );
      }
    } catch (e) {
      showToast(String(e));
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t.settings.title}
        leading={
          <div className="icon-plinth w-11 h-11 rounded-xl bg-[var(--teal-soft)] border-[var(--teal)]/30 flex items-center justify-center shrink-0">
            <SettingsIcon size={24} filled className="text-[var(--teal)]" />
          </div>
        }
      />

      {boot && <form key={boot.active_course.id} className="card-surface p-5 flex flex-col gap-3" onSubmit={async e => {
        e.preventDefault();
        const goal = String(new FormData(e.currentTarget).get("goal") ?? "").trim();
        if (!goal) return;
        try {
          await api.setLearningGoal(boot.active_course.id, goal);
          await refresh();
          showToast(t.settings.savedToast, "success");
        } catch (error) { showToast(String(error), "warn"); }
      }}>
        <label className="font-display text-lg font-bold" htmlFor="learning-goal">
          {isPt ? "Objetivo de aprendizagem" : "Learning goal"} · {isPt ? boot.active_course.title_pt : boot.active_course.title_en}
        </label>
        <textarea id="learning-goal" required maxLength={150} rows={2} name="goal" defaultValue={boot.tutor.goal}
          className="rounded-xl border-2 border-[var(--border)] p-3 bg-[var(--surface)]" />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-[var(--ink-muted)]">{isPt ? "Vale para as próximas gerações." : "Applies to newly generated content."}</p>
          <button type="submit" className="btn-tactile btn-primary px-5 py-2 text-sm font-bold">{t.settings.save}</button>
        </div>
      </form>}
      <section className="card-surface p-5"><ProviderSettings /></section>

      {/* Profile & Preferences Card */}
      <div className="card-surface p-5 flex flex-col">
        <div className="flex items-center gap-3 pb-4 border-b border-[var(--border)]">
          <div className="icon-plinth w-9 h-9 rounded-xl bg-[var(--teal-soft)] border-[var(--teal)]/30 text-[var(--teal)] flex items-center justify-center shrink-0">
            <UserIcon size={18} filled />
          </div>
          <h3 className="font-display text-lg font-bold">
            {isPt ? "Perfil & Preferências" : "Profile & Preferences"}
          </h3>
        </div>

        <div className="flex flex-col divide-y divide-[var(--border)]">
          {/* Display Name */}
          <form onSubmit={handleSaveName} className="flex flex-col gap-1.5 py-4">
            <label
              htmlFor="settings-display-name"
              className="text-xs font-bold text-[var(--ink-muted)]"
            >
              {t.settings.displayName}
            </label>
            <div className="flex gap-2">
              <input
                id="settings-display-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="flex-1 p-3 rounded-xl border-2 border-[var(--border)] bg-[var(--surface)] font-semibold text-sm focus:outline-none focus:border-[var(--teal)]"
              />
              <button
                type="submit"
                className="btn-tactile btn-primary px-5 py-2.5 font-bold text-sm"
              >
                {t.settings.save}
              </button>
            </div>
          </form>

          {/* UI Language */}
          <div className="flex items-center justify-between gap-4 py-4 flex-wrap">
            <span className="font-bold text-sm">
              {t.settings.uiLanguage}
            </span>
            <div className="flex gap-2">
              {[
                { code: "pt-BR", label: "Português" },
                { code: "en", label: "English" },
              ].map((lang) => {
                const active = profile.ui_lang === lang.code;
                return (
                  <button
                    type="button"
                    key={lang.code}
                    onClick={() => {
                      sfx.tap();
                      updateSettings({ ui_lang: lang.code });
                    }}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl font-bold text-xs ${
                      active
                        ? "btn-tactile btn-primary"
                        : "btn-secondary text-[var(--ink)]"
                    }`}
                  >
                    <FlagBadge code={lang.code} size={22} />
                    <span>{lang.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Daily Goal Segmented Pill Selector */}
          <div className="flex items-center justify-between gap-4 py-4 flex-wrap">
            <div>
              <span className="font-bold text-sm block">
                {t.settings.dailyGoal}
              </span>
              <span className="text-xs font-medium text-[var(--ink-muted)] tabular-nums">
                {profile.daily_goal_xp} {t.settings.goalLabel}
              </span>
            </div>

            <SegmentedTabs<"20" | "50" | "100" | "150">
              items={[
                { id: "20", label: "20 XP" },
                { id: "50", label: "50 XP" },
                { id: "100", label: "100 XP" },
                { id: "150", label: "150 XP" },
              ]}
              value={String(profile.daily_goal_xp) as "20" | "50" | "100" | "150"}
              onChange={(val) => {
                sfx.tap();
                updateSettings({ daily_goal_xp: Number(val) });
              }}
              ariaLabel={t.settings.dailyGoal}
              columnsClass="grid grid-cols-4"
              className="w-full sm:w-auto sm:min-w-[310px]"
            />
          </div>

          {/* Theme Spring Toggle (Light / Dark) */}
          <div className="flex items-center justify-between gap-4 pt-4">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`icon-plinth w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  profile.dark_mode
                    ? "bg-[var(--cobalt-soft)] border-[var(--cobalt)]/35 text-[var(--cobalt-ink)]"
                    : "bg-[var(--mango-soft)] border-[var(--mango)]/35 text-[var(--mango)]"
                }`}
              >
                {profile.dark_mode ? (
                  <MoonIcon size={20} filled />
                ) : (
                  <SunIcon size={20} filled />
                )}
              </div>
              <div className="min-w-0">
                <span className="font-bold text-sm block">
                  {t.settings.theme}
                </span>
                <span className="text-xs font-medium text-[var(--ink-muted)]">
                  {profile.dark_mode
                    ? t.settings.darkTheme
                    : t.settings.lightTheme}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <SunIcon
                size={16}
                filled={!profile.dark_mode}
                className={
                  !profile.dark_mode
                    ? "text-[var(--mango)]"
                    : "text-[var(--ink-muted)]/50"
                }
              />
              <SpringToggleSwitch
                checked={profile.dark_mode}
                label={t.settings.theme}
                activeToneClass="bg-[var(--cobalt)] border-[var(--cobalt-lip)]"
                onToggle={() => {
                  sfx.tap();
                  updateSettings({ dark_mode: !profile.dark_mode });
                }}
              />
              <MoonIcon
                size={16}
                filled={profile.dark_mode}
                className={
                  profile.dark_mode
                    ? "text-[var(--cobalt)]"
                    : "text-[var(--ink-muted)]/50"
                }
              />
            </div>
          </div>
        </div>
      </div>

      {/* Audio & Study Experience Card */}
      <div className="card-surface p-5 flex flex-col">
        <div className="flex items-center gap-3 pb-4 border-b border-[var(--border)]">
          <div className="icon-plinth w-9 h-9 rounded-xl bg-[var(--cobalt-soft)] border-[var(--cobalt)]/30 text-[var(--cobalt)] flex items-center justify-center shrink-0">
            <VolumeIcon size={18} filled />
          </div>
          <h3 className="font-display text-lg font-bold">
            {isPt ? "Áudio & Experiência" : "Audio & Study Mode"}
          </h3>
        </div>

        <div className="flex flex-col divide-y divide-[var(--border)]">
          {/* Sound FX Spring Toggle + Sound Test Button */}
          <div className="flex items-center justify-between gap-4 py-4 flex-wrap">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`icon-plinth w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  profile.sound_effects
                    ? "bg-[var(--teal-soft)] border-[var(--teal)]/35 text-[var(--teal)]"
                    : "text-[var(--ink-muted)]"
                }`}
              >
                {profile.sound_effects ? (
                  <VolumeIcon size={20} filled />
                ) : (
                  <VolumeOffIcon size={20} filled />
                )}
              </div>
              <span className="font-bold text-sm">
                {t.settings.sfxToggle}
              </span>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => {
                  if (!profile.sound_effects) {
                    showToast(
                      isPt
                        ? "Ative os efeitos sonoros para testar o som."
                        : "Enable sound effects to hear the test chime."
                    );
                    return;
                  }
                  sfx.correct(1);
                }}
                className="btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold"
              >
                <VolumeIcon size={14} filled className="text-[var(--teal)]" />
                <span>{t.settings.testSound}</span>
              </button>

              <SpringToggleSwitch
                checked={profile.sound_effects}
                label={t.settings.sfxToggle}
                onToggle={async () => {
                  const nextVal = !profile.sound_effects;
                  if (await updateSettings({ sound_effects: nextVal })) sfx.tap();
                }}
              />
            </div>
          </div>

          {/* Auto-play Speech Spring Toggle */}
          <div className="flex items-center justify-between gap-4 py-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="icon-plinth w-10 h-10 rounded-xl bg-[var(--cobalt-soft)] border-[var(--cobalt)]/30 text-[var(--cobalt)] flex items-center justify-center shrink-0">
                <VolumeIcon size={20} filled />
              </div>
              <span className="font-bold text-sm">
                {t.settings.autoplayToggle}
              </span>
            </div>

            <SpringToggleSwitch
              checked={profile.auto_play_audio}
              label={t.settings.autoplayToggle}
              onToggle={() => {
                sfx.tap();
                updateSettings({ auto_play_audio: !profile.auto_play_audio });
              }}
            />
          </div>

          {/* Unlimited Hearts (Zen Mode) Spring Toggle — strictly --teal everywhere */}
          <div className="flex items-center justify-between gap-4 pt-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="icon-plinth w-10 h-10 rounded-xl bg-[var(--teal-soft)] border-[var(--teal)]/35 text-[var(--teal)] flex items-center justify-center shrink-0">
                <InfinityIcon size={22} filled />
              </div>
              <div className="flex items-center gap-2 flex-wrap min-w-0">
                <span className="font-bold text-sm">
                  {t.settings.zenToggle}
                </span>
                {profile.zen_mode && (
                  <FlatBadge tone="brand">
                    {isPt ? "Ativo" : "Active"}
                  </FlatBadge>
                )}
              </div>
            </div>

            <SpringToggleSwitch
              checked={profile.zen_mode}
              label={t.settings.zenToggle}
              activeToneClass="bg-[var(--teal)] border-[var(--teal-lip)]"
              onToggle={() => {
                sfx.tap();
                updateSettings({ zen_mode: !profile.zen_mode });
              }}
            />
          </div>
        </div>
      </div>

      {/* Custom Course JSON & Full Backup Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="card-surface p-5 flex flex-col justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="icon-plinth w-11 h-11 rounded-xl bg-[var(--cobalt-soft)] border-[var(--cobalt)]/30 text-[var(--cobalt)] flex items-center justify-center shrink-0">
              <FileJsonIcon size={22} filled />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold leading-tight">
                {isPt ? "Cursos Personalizados (.json)" : "Custom Course JSON"}
              </h3>
              <p className="text-xs font-medium text-[var(--ink-muted)] mt-1">
                {isPt
                  ? "Importe o idioma de um curso. A IA gera as atividades para o seu nível."
                  : "Import the course language. AI generates activities for your level."}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => courseInputRef.current?.click()}
              className="btn-tactile btn-accent inline-flex items-center gap-2 px-3.5 py-2 font-bold text-xs"
            >
              <UploadIcon size={15} />
              <span>{t.profile.importCourse}</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadTemplate}
              className="btn-secondary inline-flex items-center gap-2 px-3.5 py-2 rounded-xl font-bold text-xs"
            >
              <DownloadIcon size={15} />
              <span>{t.profile.downloadTemplate}</span>
            </button>
          </div>
        </div>

        <div className="card-surface p-5 flex flex-col justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="icon-plinth w-11 h-11 rounded-xl bg-[var(--teal-soft)] border-[var(--teal)]/30 text-[var(--teal)] flex items-center justify-center shrink-0">
              <DownloadIcon size={22} filled />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold leading-tight">
                {isPt ? "Backup Local Completo" : "Full Local Backup"}
              </h3>
              <p className="text-xs font-medium text-[var(--ink-muted)] mt-1">
                {isPt
                  ? "Exporte ou restaure todo o seu progresso, FSRS e conquistas."
                  : "Export or restore your full progress, FSRS cards, and achievements."}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleExportBackup}
              className="btn-tactile btn-primary inline-flex items-center gap-2 px-3.5 py-2 font-bold text-xs"
            >
              <DownloadIcon size={15} />
              <span>{t.profile.exportBackup}</span>
            </button>
            <BackupRestoreButton isPt={isPt} />
          </div>
        </div>

        <input
          ref={courseInputRef}
          type="file"
          accept=".json"
          className="hidden"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (!file) return;
            try {
              const text = await file.text();
              const summary = await api.importCustomCourse(text);
              sfx.chest();
              await refresh();
              showToast(
                isPt
                  ? `Curso importado: ${summary.title_pt}`
                  : `Course imported: ${summary.title_en}`
              );
            } catch (err) {
              showToast(String(err));
            }
          }}
        />
      </div>

      {/* Keyboard Shortcuts Reference Card */}
      <div className="card-surface p-5 flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <div className="icon-plinth w-9 h-9 rounded-xl bg-[var(--cobalt-soft)] border-[var(--cobalt)]/30 text-[var(--cobalt)] flex items-center justify-center shrink-0">
            <KeyboardIcon size={19} filled />
          </div>
          <h3 className="font-display text-lg font-bold">
            {t.settings.shortcutsTitle}
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Lesson Shortcuts */}
          <div className="card-subtle p-3.5 flex flex-col gap-2.5">
            <span className="text-xs font-bold text-[var(--teal-ink)]">
              {isPt ? "Lições" : "Lesson"}
            </span>
            <div className="flex items-center justify-between gap-2 text-xs font-semibold">
              <span className="text-[var(--ink-muted)]">
                {isPt ? "Opções" : "Select option"}
              </span>
              <kbd className="kbd-cap min-w-[1.75rem] shrink-0">1-4</kbd>
            </div>
            <div className="flex items-center justify-between gap-2 text-xs font-semibold">
              <span className="text-[var(--ink-muted)]">
                {isPt ? "Verificar / Avançar" : "Check / Next"}
              </span>
              <kbd className="kbd-cap shrink-0">Enter</kbd>
            </div>
            <div className="flex items-center justify-between gap-2 text-xs font-semibold">
              <span className="text-[var(--ink-muted)]">
                {isPt ? "Ouvir novamente" : "Replay audio"}
              </span>
              <kbd className="kbd-cap min-w-[1.75rem] shrink-0">R</kbd>
            </div>
          </div>

          {/* Flashcards Shortcuts */}
          <div className="card-subtle p-3.5 flex flex-col gap-2.5">
            <span className="text-xs font-bold text-[var(--mango-ink)]">
              {isPt ? "Flashcards (FSRS)" : "Flashcards"}
            </span>
            <div className="flex items-center justify-between gap-2 text-xs font-semibold">
              <span className="text-[var(--ink-muted)]">
                {isPt ? "Virar cartão" : "Flip card"}
              </span>
              <kbd className="kbd-cap shrink-0">Space</kbd>
            </div>
            <div className="flex items-center justify-between gap-2 text-xs font-semibold">
              <span className="text-[var(--ink-muted)]">
                {isPt ? "Avaliar memória" : "Rate recall"}
              </span>
              <kbd className="kbd-cap min-w-[1.75rem] shrink-0">1-4</kbd>
            </div>
          </div>

          {/* Stories Shortcuts */}
          <div className="card-subtle p-3.5 flex flex-col gap-2.5">
            <span className="text-xs font-bold text-[var(--cobalt-ink)]">
              {isPt ? "Histórias" : "Stories"}
            </span>
            <div className="flex items-center justify-between gap-2 text-xs font-semibold">
              <span className="text-[var(--ink-muted)]">
                {isPt ? "Próxima fala" : "Next line"}
              </span>
              <kbd className="kbd-cap shrink-0">Enter</kbd>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
