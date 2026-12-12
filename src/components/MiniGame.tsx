import { useRef, useState } from "react";
import { games, letters, verdicts, type GameSession } from "../lib/games";
import { sfx } from "../lib/sfx";
import { randomShuffle } from "../lib/utils";
import { ProgressBar } from "./ui/Primitives";

const primary = "btn-tactile btn-primary px-4 py-3 rounded-xl text-sm font-bold disabled:opacity-50";
const tile = "tile-tactile p-3 text-sm font-bold break-words min-w-0";

export function MiniGame({ session, pt, locked, onResult }: {
  session: GameSession;
  pt: boolean;
  locked: boolean;
  onResult: (correct: boolean, summary: string) => void;
}) {
  const { kind } = session;
  const info = games[kind];
  const [cards] = useState(() => randomShuffle(session.cards).slice(0, kind === "memory" ? 4 : kind === "letters" ? 2 : 4));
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
  const lock = useRef(false);
  const current = questions[index];
  const done = kind === "memory" ? matched.length : index + Number(correct !== null);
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
  const next = () => {
    if (lock.current) return;
    if (!complete) {
      setChosen([]);
      setCorrect(null);
      if (kind !== "memory") setIndex(i => i + 1);
      return;
    }
    lock.current = true;
    onResult(kind === "memory" ? attempts - hits <= cards.length : hits === cards.length,
      missed.length ? missed.join(" · ") : cards.map(c => c.word).join(" · "));
  };
  return (
    <fieldset disabled={locked} className="flex flex-col gap-4 min-w-0">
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
      {!locked && (complete || correct !== null) && <button className={primary} onClick={next}>
        {complete ? (pt ? "Concluir exercício" : "Finish exercise") : (pt ? "Continuar" : "Continue")}
      </button>}
    </fieldset>
  );
}
