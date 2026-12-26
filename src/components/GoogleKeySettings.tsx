import { useState } from "react";
import { googleErrorMessage } from "../lib/googleErrors";
import { api } from "../lib/tauri";
import { useAppStore } from "../store/useAppStore";

export function GoogleKeySettings() {
  const { boot, refresh, showToast } = useAppStore();
  const saved = Boolean(boot?.tutor.configured);
  const pt = boot?.profile.ui_lang !== "en";
  const [key, setKey] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const save = async (value: string) => {
    setBusy(true);
    setError("");
    try {
      await api.saveGoogleKey(value);
      setKey("");
      await refresh();
      showToast(value
        ? pt ? "Chave verificada e salva." : "Key verified and saved."
        : pt ? "Chave removida." : "Key removed.", "success");
    } catch (e) {
      setError(googleErrorMessage(e, pt));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={e => { e.preventDefault(); void save(key.trim()); }}>
      <fieldset disabled={busy} className="flex flex-col gap-4 min-w-0">
        <legend className="font-display text-lg font-bold mb-3">{pt ? "Inteligência artificial" : "Artificial intelligence"}</legend>
        <label className="grid gap-1 text-sm font-bold">
          {pt ? "Chave do Google AI Studio" : "Google AI Studio key"}
          <input type="password" autoComplete="off" value={key} onChange={e => setKey(e.target.value)}
            className="w-full min-w-0 rounded-xl border-2 border-[var(--border)] bg-[var(--surface)] p-3 text-sm font-medium focus:border-[var(--teal)]"
            placeholder={saved ? (pt ? "Chave salva · digite para substituir" : "Saved · type to replace") : ""} />
        </label>
        <p className="text-xs text-[var(--ink-muted)] -mt-2">
          {pt
            ? "O Gemini cria suas lições e avalia sua fala. Crie uma chave gratuita em aistudio.google.com/apikey. O app envia ao Google seu nível, tópicos, vocabulário a revisar e gravações de voz. No plano gratuito, o Google pode usar esses dados para melhorar os produtos dele."
            : "Gemini creates your lessons and scores your speech. Create a free key at aistudio.google.com/apikey. The app sends Google your level, topics, vocabulary due for review and voice recordings. On the free tier, Google may use this data to improve its products."}{" "}
          {boot?.tutor.session_only
            ? pt ? "A chave vale apenas para esta sessão." : "The key is kept for this session only."
            : pt ? "A chave fica no cofre do sistema e não entra no backup." : "The key stays in the system credential store and is excluded from backups."}
        </p>
        {error && <p role="alert" className="text-sm text-[var(--coral-ink)]">{error}</p>}
        <div className="flex flex-wrap gap-2">
          <button type="submit" disabled={!key.trim()} className="btn-tactile btn-primary flex-1 px-5 py-3 font-bold text-sm disabled:opacity-50">
            {busy ? (pt ? "Verificando…" : "Checking…") : (pt ? "Salvar chave" : "Save key")}
          </button>
          {saved && <button type="button" onClick={() => void save("")} className="btn-secondary rounded-xl px-4 py-3 text-sm font-bold">
            {pt ? "Remover chave" : "Remove key"}
          </button>}
        </div>
      </fieldset>
    </form>
  );
}
