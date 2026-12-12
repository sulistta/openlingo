import { ProviderSettings } from "../components/ProviderSettings";
import { useState } from "react";
import { PicoMascot } from "../components/PicoMascot";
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
      setError(String(e));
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
        {pt ? "Comece do zero com exemplos guiados ou faça um teste de 10 questões sem perder vidas. A trilha se adapta aos seus acertos e erros."
            : "Start from scratch with guided examples or take a 10-question test without losing hearts. Lessons adapt as you practice."}
      </p>
      {!ready && (tutor.configured ? (
        <details className="card-subtle rounded-xl p-4">
          <summary className="cursor-pointer font-bold break-all">
            {pt ? "Alterar provedor ou modelo" : "Change provider or model"} · {tutor.provider?.model}
          </summary>
          <div className="mt-4"><ProviderSettings /></div>
        </details>
      ) : <ProviderSettings />)}
      {!ready && <p className="text-sm text-[var(--ink-muted)]">
        {!tutor.configured
          ? pt ? "Salve o provedor e o modelo para gerar as questões." : "Save the provider and model to generate questions."
          : pt ? "Ao gerar, seu nível, vocabulário a revisar, tópicos e títulos recentes serão enviados ao modelo configurado. Evite dados pessoais."
            : "Generation sends your level, due vocabulary, review topics and recent titles to the configured model. Avoid personal details."}
      </p>}
      {error && <p role="alert" className="text-[var(--coral-ink)]">{pt ? "Falha na geração. " : "Generation failed. "}{error}</p>}
      <button className="btn-tactile btn-primary px-5 py-3 font-bold disabled:opacity-50"
        disabled={busy} onClick={() => prepare(true)}>
        {pt ? "Começar do zero" : "Start from scratch"}
      </button>
      <button className="btn-tactile btn-secondary px-5 py-3 font-bold disabled:opacity-50"
        disabled={busy || (!ready && !tutor.configured)}
        onClick={() => prepare()}>
        {busy ? (pt ? "Preparando questões…" : "Preparing questions…")
          : ready ? (pt ? "Começar" : "Start")
          : (pt ? "Gerar teste de nível" : "Generate placement test")}
      </button>
    </section>
  );
}
