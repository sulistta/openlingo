import { ProviderSettings } from "../components/ProviderSettings";
import { useState } from "react";
import { PicoMascot } from "../components/PicoMascot";
import { api } from "../lib/tauri";
import { useAppStore } from "../store/useAppStore";

export function TutorPage() {
  const { boot, refresh, startLesson } = useAppStore();
  const [goal, setGoal] = useState(boot?.tutor.goal ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  if (!boot) return null;
  const { tutor, profile } = boot;
  const pt = profile.ui_lang !== "en";
  const placement = tutor.completed === 0;
  const ready = tutor.lesson;
  const prepare = async () => {
    if (ready) return startLesson(ready);
    setBusy(true);
    setError("");
    try {
      await api.prepareLesson(boot.active_course.id, goal.trim(), "smart");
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
            {!placement && (pt ? ` · Nível estimado ${tutor.level}` : ` · Estimated level ${tutor.level}`)}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold mt-1">
            {placement ? (pt ? "Descubra seu ponto de partida" : "Find your starting point")
              : ready?.title_pt ?? (pt ? `Lição ${tutor.completed}` : `Lesson ${tutor.completed}`)}
          </h1>
        </div>
        <PicoMascot mood={busy ? "thinking" : "happy"} size="md" />
      </div>
      <p className="text-[var(--ink-muted)]">
        {placement
          ? pt ? "Responda a 10 questões de leitura e uso do idioma. Os erros não custam vidas. A estimativa inicial muda conforme você pratica."
            : "Answer 10 questions about reading and language use. Mistakes cost no hearts. Your estimate changes as you practice."
          : pt ? "Seis questões por lição. Seus erros orientam a próxima prática."
            : "Six questions per lesson. Your mistakes guide the next practice."}
      </p>
      {tutor.review.length > 0 && (
        <div className="card-subtle p-4 rounded-xl">
          <h2 className="font-bold">{pt ? "Para revisar" : "Review next"}</h2>
          <p>{tutor.review.join(" · ")}</p>
        </div>
      )}
      <label className="font-bold flex flex-col gap-2">
        {pt ? "Onde você quer usar este idioma?" : "Where do you want to use this language?"}
        <textarea
          className="rounded-xl border-2 border-[var(--border)] bg-[var(--surface)] p-3 font-medium"
          rows={3} maxLength={150} disabled={busy || !!ready}
          value={ready ? tutor.goal : goal} onChange={e => setGoal(e.target.value)}
          placeholder={pt ? "Ex. Participar de reuniões e apresentar minhas ideias" : "Join meetings and present my ideas"}
        />
      </label>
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
          : pt ? "Ao gerar, seu objetivo, nível, vocabulário a revisar, tópicos e títulos recentes serão enviados ao modelo configurado. Evite dados pessoais."
            : "Generation sends your goal, level, due vocabulary, review topics and recent titles to the configured model. Avoid personal details."}
      </p>}
      {error && <p role="alert" className="text-[var(--coral-ink)]">{pt ? "Falha na geração. " : "Generation failed. "}{error}</p>}
      <button className="btn-tactile btn-primary px-5 py-3 font-bold disabled:opacity-50"
        disabled={busy || (!ready && (!tutor.configured || !goal.trim()))}
        onClick={prepare}>
        {busy ? (pt ? "Preparando questões…" : "Preparing questions…")
          : ready ? (pt ? "Começar" : "Start")
          : placement ? (pt ? "Gerar teste de nível" : "Generate placement test")
          : (pt ? "Gerar próxima lição" : "Generate next lesson")}
      </button>
    </section>
  );
}
