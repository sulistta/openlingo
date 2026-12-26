import { GoogleKeySettings } from "../components/GoogleKeySettings";
import { useState } from "react";
import { PicoMascot } from "../components/PicoMascot";
import { googleErrorMessage } from "../lib/googleErrors";
import { api } from "../lib/tauri";
import { useAppStore } from "../store/useAppStore";

export function TutorPage() {
  const { boot, refresh, startLesson } = useAppStore();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  if (!boot) return null;
  const { tutor, profile } = boot;
  const pt = profile.ui_lang !== "en";
  const ready = tutor.lesson;
  const prepare = async (beginner = false) => {
    if (ready && !beginner) return startLesson(ready);
    setBusy(true);
    setError("");
    try {
      if (beginner) await api.startBeginner(boot.active_course.id);
      else await api.prepareLesson(boot.active_course.id, "smart");
      await refresh();
    } catch (e) {
      setError(googleErrorMessage(e, pt));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="card-surface w-full max-w-2xl mx-auto p-5 sm:p-8 flex flex-col gap-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-[var(--teal-ink)]">
            {pt ? boot.active_course.title_pt : boot.active_course.title_en}

          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold mt-1">
            {pt ? "Descubra seu ponto de partida" : "Find your starting point"}
          </h1>
        </div>
        <PicoMascot mood={busy ? "thinking" : "happy"} size="md" />
      </div>
      <p className="text-[var(--ink-muted)]">
        {pt ? "Comece do zero com exemplos guiados ou faça um teste rápido, de até 12 questões, sem perder vidas. As perguntas ficam mais fáceis ou difíceis conforme você responde. Se não souber, toque em “Não sei”: chutar só atrapalha."
            : "Start from scratch with guided examples or take a quick test of up to 12 questions without losing hearts. Questions get easier or harder as you answer. If you are unsure, tap “I don't know”: guessing only gets in the way."}
      </p>
      {!ready && !tutor.configured && <GoogleKeySettings />}
      {error && <p role="alert" className="text-[var(--coral-ink)]">{error}</p>}
      <button className="btn-tactile btn-primary px-5 py-3 font-bold disabled:opacity-50"
        disabled={busy} onClick={() => prepare(true)}>
        {pt ? "Começar do zero" : "Start from scratch"}
      </button>
      <button className="btn-tactile btn-secondary px-5 py-3 font-bold disabled:opacity-50"
        disabled={busy || (!ready && !tutor.configured)}
        onClick={() => prepare()}>
        {busy ? (pt ? "Preparando questões…" : "Preparing questions…")
          : ready ? (tutor.placement?.answered ? (pt ? "Continuar teste" : "Continue test") : (pt ? "Começar" : "Start"))
          : (pt ? "Gerar teste de nível" : "Generate placement test")}
      </button>
    </section>
  );
}
