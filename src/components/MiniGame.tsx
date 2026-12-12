import { useRef, useState } from "react";
import { games, gameKinds, letters, playable, verdicts, type GameSession } from "../lib/games";
import { api } from "../lib/tauri";
import { sfx } from "../lib/sfx";
import { randomShuffle } from "../lib/utils";
import { useAppStore } from "../store/useAppStore";
import { ModalShell } from "./MotionPrimitives";
import { CheckCircleIcon, EmblemIcon, XIcon } from "./icons";
import { ProgressBar } from "./ui/Primitives";

const primary = "btn-tactile btn-primary px-4 py-3 rounded-xl text-sm font-bold disabled:opacity-50";
const tile = "tile-tactile p-3 text-sm font-bold break-words min-w-0";

export function MiniGame({ session, onClose }: { session: GameSession; onClose: () => void }) {
  const { boot, refresh } = useAppStore();
  const pt = boot?.profile.ui_lang !== "en";
  const { kind, source } = session;
  const info = games[kind];
  const [cards] = useState(() => randomShuffle(playable(session.cards, kind)).slice(0, kind === "memory" ? 6 : 8));
  const [questions] = useState(() => verdicts(cards));
  const [tiles] = useState(() => randomShuffle(cards.flatMap((card, id) =>
    [card.word, card.translation].map((text, side) => ({ text, id, side })))));
  const [banks] = useState(() => cards.map(c => randomShuffle(letters(c.word), true)));
  const [chosen, setChosen] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [missed, setMissed] = useState<string[]>([]);
  const [index, setIndex] = useState(0);
  const [correct, setCorrect] = useState<boolean | null>(null);
  const [hits, setHits] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [result, setResult] = useState<number | null>(null);
  const [error, setError] = useState(false);
  const [saving, setSaving] = useState(false);
  const [start] = useState(Date.now);
  const lock = useRef(false);
  if (!boot) return null;
  const courseId = boot.active_course.id;
  const current = questions[index];
  const done = kind === "memory" ? matched.length : index + Number(correct !== null);
  const score = Math.round(100 * hits / Math.max(1, attempts));
  const name = pt ? info.pt : info.en;
  const complete = done === cards.length;
  const answer = (ok: boolean, words: string[]) => {
    if (correct !== null) return;
    setCorrect(ok);
    setAttempts(n => n + 1);
    if (ok) {
      setHits(n => n + 1);
      sfx.correct(hits + 1);
    } else {
      setMissed(prev => [...new Set([...prev, ...words])]);
      sfx.wrong();
    }
  };
  const flip = (i: number) => {
    if (correct === false || chosen.includes(i) || matched.includes(tiles[i].id)) return;
    if (!chosen.length) {
      sfx.tap();
      setChosen([i]);
      return;
    }
    const a = tiles[chosen[0]].id;
    const b = tiles[i].id;
    answer(a === b, [cards[a].word, cards[b].word]);
    if (a === b) {
      setMatched(prev => [...prev, a]);
      setChosen([]);
      setCorrect(null);
    } else setChosen([...chosen, i]);
  };
  const next = async () => {
    if (lock.current) return;
    if (!complete) {
      setChosen([]);
      setCorrect(null);
      if (kind !== "memory") setIndex(i => i + 1);
      return;
    }
    lock.current = true;
    setSaving(true);
    try {
      const xp = await api.finishGame(courseId, source, kind, score, missed, Math.min(86400, Math.round((Date.now() - start) / 1000)));
      setResult(xp);
      sfx.complete();
      await refresh();
    } catch {
      setError(true);
    } finally {
      lock.current = false;
      setSaving(false);
    }
  };
  return (
    <ModalShell open onClose={onClose} maxWidth="max-w-lg" ariaLabel={name}>
      <div className="flex flex-col gap-4">
        <header className="flex gap-3 items-center">
          <EmblemIcon name={info.icon} size={34} />
          <h2 className="font-display text-xl font-bold flex-1">{name}</h2>
          <button className="btn-secondary p-2 rounded-xl" aria-label={pt ? "Fechar" : "Close"} onClick={onClose}><XIcon size={18} /></button>
        </header>
        {cards.length < 2 ? <p>{pt ? "Gere outro baralho para jogar." : "Generate another deck to play."}</p>
          : result !== null ? <>
            <div className="card-subtle rounded-2xl p-6 text-center">
              <EmblemIcon name="trophy" size={62} className="mx-auto" />
              <p className="font-display text-3xl font-bold mt-3">{score}% {result > 0 && `· +${result} XP`}</p>
              <p>{hits}/{attempts} {pt ? "acertos" : "correct"}</p>
            </div>
            {!!missed.length && <div><h3 className="font-bold">{pt ? "Para revisar" : "Review"}</h3>
              {cards.filter(c => missed.includes(c.word)).map(c => <p key={c.word}>{c.word} · {c.translation}</p>)}</div>}
            <button className={primary} onClick={onClose}>{pt ? "Concluir" : "Finish"}</button>
          </> : <>
            <div className="flex items-center gap-3"><div className="flex-1"><ProgressBar value={100 * done / cards.length} tone="brand" /></div>
              <span className="text-sm font-bold tabular-nums">{done}/{cards.length}</span></div>
            <p className="text-sm text-[var(--ink-muted)]">{pt ? info.tip : info.help}</p>
            {kind === "memory" ? (
              <div className="grid grid-cols-3 gap-2">
                {tiles.map((t, i) => {
                  const found = matched.includes(t.id);
                  const open = chosen.includes(i);
                  return <button key={i} disabled={found || open || correct === false}
                    aria-label={!open && !found ? `${pt ? "Carta" : "Card"} ${i + 1}` : undefined}
                    onClick={() => flip(i)}
                    className={`${tile} min-h-20 !px-1 [overflow-wrap:anywhere] ${found ? "!bg-[var(--success-soft)] text-[var(--success-ink)]" : open ? "!border-[var(--teal)]" : "!bg-[var(--teal-soft)] text-[var(--teal-ink)]"}`}>
                    {found || open ? t.text : <span className="font-display text-2xl">?</span>}
                  </button>;
                })}
              </div>
            ) : kind === "letters" ? <>
              <p className="font-display font-bold text-center text-xl">{current.translation}</p>
              <div className="flex flex-wrap justify-center gap-1 card-subtle p-3 rounded-xl min-h-16">
                {chosen.map((id, pos) => <button key={id} className={tile} disabled={correct !== null} onClick={() => setChosen(chosen.filter((_, i) => i !== pos))}>{banks[index][id]}</button>)}
              </div>
              <div className="flex flex-wrap justify-center gap-2">
                {banks[index].map((letter, id) => <button key={id} disabled={chosen.includes(id) || correct !== null}
                  className={tile + " min-w-10 disabled:opacity-25"} onClick={() => setChosen([...chosen, id])}>{letter}</button>)}
              </div>
              {correct === null && <button disabled={chosen.length !== banks[index].length} className={primary}
                onClick={() => answer(chosen.map(id => banks[index][id]).join("") === letters(current.word).join(""), [current.word])}>
                {pt ? "Verificar" : "Check"}</button>}
            </> : <>
              <div className="card-subtle p-6 rounded-2xl text-center font-display font-bold text-2xl break-words">
                {current.word}<div className="text-[var(--teal-ink)] mt-2">{current.shown}</div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {[true, false].map(value => <button key={String(value)} disabled={correct !== null}
                  className={tile} onClick={() => answer(value === current.correct, [current.word])}>
                  {value ? (pt ? "Verdadeiro" : "True") : (pt ? "Falso" : "False")}</button>)}
              </div>
            </>}
            {correct !== null && <p role="status" className={`font-bold ${correct ? "text-[var(--success-ink)]" : "text-[var(--coral-ink)]"}`}>
              {kind === "memory" ? (pt ? "Tente outro par" : "Try another pair")
                : `${correct ? "✓" : "✗"} ${current.word} · ${current.translation}`}</p>}
            {error && <p role="alert">{pt ? "Não foi possível salvar. Tente de novo." : "Could not save. Try again."}</p>}
            {(complete || correct !== null) && <button className={primary} disabled={saving} onClick={next}>
              {complete ? (pt ? "Ver resultado" : "See results") : (pt ? "Continuar" : "Continue")}</button>}
          </>}
      </div>
    </ModalShell>
  );
}

export function GameShelf({ onPlay, disabled }: { onPlay: (session: GameSession) => void; disabled: boolean }) {
  const { boot, refresh, showToast } = useAppStore();
  const [busy, setBusy] = useState(false);
  if (!boot?.tutor.completed) return null;
  const { tutor, active_course: course } = boot;
  const pt = boot.profile.ui_lang !== "en";
  const latest = course.units.flatMap(u => u.lessons).filter(l => l.vocab_items.length && l.id !== tutor.lesson?.id).at(-1);
  const cards = tutor.deck?.cards ?? latest?.vocab_items ?? [];
  const source = tutor.deck ? `deck_${tutor.deck_number}` : latest?.id ?? "";
  const generate = async () => {
    setBusy(true);
    try {
      await api.generateDeck(course.id);
      await refresh();
    } catch (e) {
      showToast(String(e), "warn");
    } finally {
      setBusy(false);
    }
  };
  return <section className="card-surface p-5 flex flex-col gap-4">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><h2 className="font-display text-lg font-bold">{pt ? "Minijogos" : "Mini-games"} · {tutor.level}</h2>
        <p className="text-sm text-[var(--ink-muted)]">{tutor.deck?.title ?? latest?.title_pt ?? (pt ? "Crie um baralho com seu objetivo e nível." : "Create a deck for your goal and level.")}</p>
      </div>
      <button className="btn-secondary px-4 py-2 rounded-xl font-bold text-sm" disabled={busy || disabled || !tutor.configured} onClick={generate}>
        {busy ? (pt ? "Gerando…" : "Generating…") : (pt ? "Novo baralho com IA" : "New AI deck")}</button>
    </div>
    {cards.length > 0 && <div className="grid sm:grid-cols-3 gap-3">
      {gameKinds.map(kind => {
        const info = games[kind];
        const best = tutor.games?.[`${source}_${kind}`];
        return <button key={kind} className={tile + " flex flex-col gap-2 items-center disabled:opacity-50"}
          disabled={disabled || busy || playable(cards,kind).length < 2} onClick={() => onPlay({kind, cards, source})}>
          <EmblemIcon name={info.icon} size={32} />{pt ? info.pt : info.en}
          {best !== undefined && <span className="flex gap-1 text-xs text-[var(--success-ink)]"><CheckCircleIcon size={14} />{best}%</span>}
        </button>;
      })}
    </div>}
  </section>;
}
