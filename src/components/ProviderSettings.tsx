import { useState } from "react";
import { api } from "../lib/tauri";
import { useAppStore } from "../store/useAppStore";

const presets = [
  ["OpenAI", "https://api.openai.com/v1"],
  ["OpenRouter", "https://openrouter.ai/api/v1"],
  ["LM Studio", "http://127.0.0.1:1234/v1"],
  ["Ollama", "http://127.0.0.1:11434/v1"],
];
const field = "w-full min-w-0 rounded-xl border-2 border-[var(--border)] bg-[var(--surface)] p-3 text-sm font-medium focus:border-[var(--teal)]";

export function ProviderSettings() {
  const { boot, refresh, showToast } = useAppStore();
  const saved = boot?.tutor.provider;
  const pt = boot?.profile.ui_lang !== "en";
  const [base, setBase] = useState(saved?.base_url || presets[0][1]);
  const [custom, setCustom] = useState(!presets.some(([, url]) => url === base));
  const [model, setModel] = useState(saved?.model ?? "");
  const [key, setKey] = useState("");
  const [remove, setRemove] = useState(false);
  const [models, setModels] = useState<string[]>([]);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const same = base.trim().replace(/\/+$/, "") === saved?.base_url;
  const retained = same && saved?.has_key && !remove;
  const input = { base_url: base.trim(), model: model.trim(), api_key: key.trim() || (retained ? null : "") };

  const changeProvider = (url: string) => {
    setBase(url);
    setKey("");
    setModel("");
    setModels([]);
    setRemove(false);
    setError("");
  };

  const run = async (action: "models" | "save") => {
    setBusy(action);
    setError("");
    try {
      if (action === "models") {
        setModels(await api.providerModels(input));
      } else {
        await api.saveProvider(input);
        setKey("");
        setRemove(false);
        await refresh();
        showToast(pt ? "Provedor e modelo salvos." : "Provider and model saved.", "success");
      }
    } catch (e) {
      const reason = String(e);
      const messages: Record<string, string> = {
        invalid_provider: pt ? "Use uma URL HTTPS ou HTTP local, sem credenciais ou parâmetros." : "Use HTTPS or loopback HTTP without credentials or query parameters.",
        invalid_key: pt ? "Verifique se a chave contém espaços ou caracteres inválidos." : "Check the key for spaces or invalid characters.",
        credential_store: pt ? "Não foi possível acessar o cofre do sistema. Desbloqueie-o e tente novamente." : "Unlock your system credential store and try again.",
      };
      setError(messages[reason] ?? (action === "models"
        ? (pt ? "Não foi possível listar os modelos. Confira a conexão e a chave ou digite o modelo manualmente." : "Could not list models. Check the connection and key or enter the model manually.") + (reason.startsWith("HTTP ") ? ` (${reason})` : "")
        : pt ? "Não foi possível salvar a configuração." : "Could not save settings."));
    } finally {
      setBusy("");
    }
  };

  return (
    <form onSubmit={e => { e.preventDefault(); void run("save"); }}>
      <fieldset disabled={!!busy} className="flex flex-col gap-4 min-w-0">
        <legend className="font-display text-lg font-bold mb-3">{pt ? "Provedor de IA" : "AI provider"}</legend>
        <label className="grid gap-1 text-sm font-bold">
          {pt ? "Serviço" : "Service"}
          <select className={field} value={custom ? "" : base} onChange={e => {
            setCustom(!e.target.value);
            changeProvider(e.target.value);
          }}>
            {presets.map(([name, url]) => <option key={url} value={url}>{name}</option>)}
            <option value="">{pt ? "Outro compatível com OpenAI" : "Other OpenAI-compatible service"}</option>
          </select>
        </label>
        {custom ? <label className="grid gap-1 text-sm font-bold">
          {pt ? "URL base da API" : "API base URL"}
          <input className={field} type="url" required placeholder="https://…/v1" value={base}
            onChange={e => changeProvider(e.target.value)} />
        </label> : <span className="text-xs text-[var(--ink-muted)] break-all -mt-2">{base}</span>}
        <label className="grid gap-1 text-sm font-bold">
          {pt ? "Chave da API" : "API key"}
          <input className={field} type="password" autoComplete="off" value={key}
            placeholder={retained ? (pt ? "Chave salva · digite para substituir" : "Saved · type to replace") : (pt ? "Se o provedor exigir" : "If required")}
            onChange={e => {setKey(e.target.value); setRemove(false); setModels([]);}} />
        </label>
        {same && saved?.has_key && !key && <label className="flex gap-2 items-center text-sm">
          <input type="checkbox" checked={remove} onChange={e => {setRemove(e.target.checked); setModels([]);}} />
          {pt ? "Remover chave ao salvar" : "Remove key on save"}
        </label>}
        <p className="text-xs text-[var(--ink-muted)] -mt-2">
          {boot?.tutor.session_only
            ? pt ? "A chave vale apenas para esta sessão." : "The key is kept for this session only."
            : pt ? "A chave fica no cofre do sistema e não entra no backup." : "The key stays in the system credential store and is excluded from backups."}
          {!same && saved?.has_key && (pt ? " Ao salvar outro endereço, a chave anterior será removida." : "Saving a different address removes the previous key.")}
        </p>
        <div className="flex flex-wrap gap-2 items-end">
          <label className="grid flex-1 min-w-40 gap-1 text-sm font-bold">
            {pt ? "Modelo" : "Model"}
            <input className={field} required value={model} placeholder={pt ? "Identificador do modelo" : "Model ID"} onChange={e => setModel(e.target.value)} />
          </label>
          <button type="button" className="btn-secondary rounded-xl px-4 py-3 text-sm font-bold" disabled={!base.trim()} onClick={() => run("models")}>
            {busy === "models" ? (pt ? "Buscando…" : "Loading…") : (pt ? "Listar modelos" : "List models")}
          </button>
        </div>
        {models.length > 0 && <select className={field} aria-label={pt ? "Modelos disponíveis" : "Available models"}
          value={models.includes(model) ? model : ""} onChange={e => setModel(e.target.value)}>
          <option value="" disabled>{pt ? "Escolha um modelo" : "Choose a model"}</option>
          {models.map(id => <option key={id} value={id}>{id}</option>)}
        </select>}
        {error && <p role="alert" className="text-sm text-[var(--coral-ink)]">{error}</p>}
        <button type="submit" disabled={!base.trim() || !model.trim()} className="btn-tactile btn-primary px-5 py-3 font-bold text-sm disabled:opacity-50">
          {busy === "save" ? (pt ? "Salvando…" : "Saving…") : (pt ? "Salvar configuração" : "Save settings")}
        </button>
      </fieldset>
    </form>
  );
}
