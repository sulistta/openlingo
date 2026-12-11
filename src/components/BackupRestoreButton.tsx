import { useRef, useState } from "react";
import { UploadIcon } from "./icons/UiIcons";
import { ModalShell } from "./MotionPrimitives";
import { getTranslations } from "../lib/i18n";
import { sfx } from "../lib/sfx";
import { api } from "../lib/tauri";
import { useAppStore } from "../store/useAppStore";

interface PendingBackup {
  json: string;
  filename: string;
  name: string;
  xp: number;
  lessons: number;
  cards: number;
}

let restoringBackup = false;

export function BackupRestoreButton({ isPt }: { isPt: boolean }) {
  const t = getTranslations(isPt ? "pt-BR" : "en");
  const refresh = useAppStore((state) => state.refresh);
  const showToast = useAppStore((state) => state.showToast);
  const inputRef = useRef<HTMLInputElement>(null);
  const readingRef = useRef(0);
  const [pending, setPending] = useState<PendingBackup | null>(null);
  const [restoring, setRestoring] = useState(false);
  const title = isPt ? "Restaurar backup" : "Restore backup";

  async function readBackup(file: File) {
    const sequence = ++readingRef.current;
    try {
      if (file.size > 64 * 1024 * 1024) throw new Error();
      const json = await file.text();
      const data = JSON.parse(json);
      if (
        ![1, 2].includes(data?.version) ||
        typeof data.profile?.display_name !== "string" ||
        !Number.isSafeInteger(data.profile.xp) ||
        data.profile.xp < 0 ||
        !Array.isArray(data.lesson_progress) ||
        !Array.isArray(data.fsrs_cards)
      ) throw new Error();

      if (sequence === readingRef.current) {
        setPending({
          json,
          filename: file.name,
          name: data.profile.display_name,
          xp: data.profile.xp,
          lessons: data.lesson_progress.length,
          cards: data.fsrs_cards.length,
        });
      }
    } catch {
      if (sequence === readingRef.current) {
        showToast(isPt ? "Arquivo de backup inválido ou acima de 64 MB." : "Invalid backup file or file larger than 64 MB.");
      }
    }
  }

  async function restoreBackup() {
    if (!pending || restoringBackup) return;
    restoringBackup = true;
    setRestoring(true);
    try {
      await api.importFullBackup(pending.json);
      setPending(null);
      await refresh();
      sfx.chest();
      showToast(isPt ? "Backup restaurado!" : "Backup restored!");
    } catch (error) {
      showToast(String(error));
    } finally {
      restoringBackup = false;
      setRestoring(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="btn-secondary inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs"
      >
        <UploadIcon size={16} />
        <span>{t.profile.importBackup}</span>
      </button>
      <input ref={inputRef} type="file" accept=".json" className="hidden"
        onChange={(event) => {
          const file = event.currentTarget.files?.[0];
          event.currentTarget.value = "";
          if (file) void readBackup(file);
        }}
      />
      <ModalShell open={Boolean(pending)} ariaLabel={title}
        onClose={() => { if (!restoringBackup) setPending(null); }}
      >
        {pending && (
          <>
            <h2 className="font-display text-xl font-bold">{title}</h2>
            <p className="mt-2 text-sm text-[var(--ink-muted)]">
              {isPt ? "A restauração substitui o progresso e os cursos personalizados deste dispositivo." : "Restoring replaces the progress and custom courses on this device."}
            </p>
            <p className="mt-4 font-bold break-all">{pending.filename}</p>
            <p className="mt-1 text-sm text-[var(--ink-muted)]">
              {pending.name} · {pending.xp} XP · {pending.lessons} {isPt ? "lições" : "lessons"} · {pending.cards} {isPt ? "cartões" : "cards"}
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" disabled={restoring} onClick={() => setPending(null)}
                className="btn-secondary px-4 py-2">
                {isPt ? "Cancelar" : "Cancel"}
              </button>
              <button type="button" disabled={restoring} onClick={() => void restoreBackup()}
                className="btn-tactile btn-danger px-4 py-2">
                {restoring ? (isPt ? "Restaurando…" : "Restoring…") : title}
              </button>
            </div>
          </>
        )}
      </ModalShell>
    </>
  );
}
