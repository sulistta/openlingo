import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { speakText } from "../lib/audio";
import { sfx } from "../lib/sfx";
import {
  tokenizeForHints,
  type CourseGlossary,
  type WordToken,
} from "../lib/wordGlossary";
import { VolumeIcon } from "./icons";

export interface InteractiveTextProps {
  text: string;
  lang: string;
  glossary: CourseGlossary;
  isPt: boolean;
  blockedAnswers?: string[];
  className?: string;
  wordClassName?: string;
  voiceId?: number | null;
  onSpeakStart?: () => void;
}

export interface WordHintCueProps {
  isPt: boolean;
  className?: string;
}

interface ActiveWordState {
  token: WordToken;
  triggerEl: HTMLButtonElement;
  rect: DOMRect;
}

interface PopoverCoords {
  left: number;
  top?: number;
  bottom?: number;
  placement: "above" | "below";
  caretX: number;
}

const VIEWPORT_MARGIN = 12;
const POPOVER_GAP = 10;
const FALLBACK_POPOVER_WIDTH = 220;

function computePopoverCoords(
  rect: DOMRect,
  popoverWidth: number,
  popoverHeight = 100
): PopoverCoords {
  const vw = typeof window !== "undefined" ? window.innerWidth : 800;
  const vh = typeof window !== "undefined" ? window.innerHeight : 600;
  const roomAbove = rect.top - POPOVER_GAP - VIEWPORT_MARGIN;
  const roomBelow = vh - rect.bottom - POPOVER_GAP - VIEWPORT_MARGIN;
  const placement: "above" | "below" =
    roomAbove >= popoverHeight || roomAbove > roomBelow ? "above" : "below";
  const top = placement === "above" ? rect.top - POPOVER_GAP - popoverHeight : rect.bottom + POPOVER_GAP;
  const clampedTop = Math.max(VIEWPORT_MARGIN, Math.min(top, vh - popoverHeight - VIEWPORT_MARGIN));
  const anchorCenterX = rect.left + rect.width / 2;
  const maxLeft = Math.max(VIEWPORT_MARGIN, vw - popoverWidth - VIEWPORT_MARGIN);
  const left = Math.max(
    VIEWPORT_MARGIN,
    Math.min(anchorCenterX - popoverWidth / 2, maxLeft)
  );
  const caretX = Math.max(
    18,
    Math.min(anchorCenterX - left, Math.max(18, popoverWidth - 18))
  );

  if (placement === "above") {
    return {
      left,
      top: clampedTop,
      placement,
      caretX,
    };
  }
  return {
    left,
    top: clampedTop,
    placement,
    caretX,
  };
}

export const WordHintCue: React.FC<WordHintCueProps> = ({ isPt, className }) => {
  return (
    <span
      className={[
        "inline-flex items-center gap-1.5 text-[11px] font-semibold text-[var(--ink-muted)] select-none",
        className ?? "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <span
        aria-hidden="true"
        className="inline-flex items-center px-1.5 py-0.5 rounded-md bg-[var(--surface-subtle)] border border-[var(--border)] text-[10px] font-bold text-[var(--ink-secondary)] leading-none"
      >
        <span className="border-b-2 border-dotted border-[var(--teal)] pb-[1px]">
          Aa
        </span>
      </span>
      <span>
        {isPt
          ? "Toque em qualquer palavra para traduzir"
          : "Tap any word to translate"}
      </span>
    </span>
  );
};

export const InteractiveText: React.FC<InteractiveTextProps> = ({
  text,
  lang,
  glossary,
  isPt,
  blockedAnswers,
  className,
  wordClassName,
  voiceId,
  onSpeakStart,
}) => {
  const [active, setActive] = useState<ActiveWordState | null>(null);
  const [coords, setCoords] = useState<PopoverCoords | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const popoverRef = useRef<HTMLDivElement | null>(null);
  const speakSeqRef = useRef(0);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const blockedKey = blockedAnswers?.join("\u0001") ?? "";

  const tokens = useMemo(
    () =>
      tokenizeForHints(text, lang, glossary, {
        blockedAnswers: blockedKey ? blockedKey.split("\u0001") : undefined,
      }),
    [text, lang, glossary, blockedKey]
  );

  // Dismiss open popover whenever underlying sentence or language changes
  useEffect(() => {
    setActive(null);
    setCoords(null);
    setIsSpeaking(false);
  }, [text, lang, blockedKey]);

  useLayoutEffect(() => {
    if (!active) {
      setCoords(null);
      return;
    }
    const measuredWidth =
      popoverRef.current?.offsetWidth || FALLBACK_POPOVER_WIDTH;
    const measuredHeight = popoverRef.current?.offsetHeight;
    setCoords(computePopoverCoords(active.rect, measuredWidth, measuredHeight));
  }, [active]);

  useEffect(() => {
    if (!active) return;

    const dismiss = () => {
      setActive(null);
      setIsSpeaking(false);
    };

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (!target) return;
      if (popoverRef.current?.contains(target)) return;
      if (active.triggerEl.contains(target)) return;
      dismiss();
    };

    const onHintOpen = (event: Event) => {
      if (event.target !== active.triggerEl) dismiss();
    };

    const onScroll = () => {
      dismiss();
    };

    const onResize = () => {
      dismiss();
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        dismiss();
      }
    };

    document.addEventListener("openlingo:hint-open", onHintOpen);
    window.addEventListener("pointerdown", onPointerDown, true);
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", onResize);
    window.addEventListener("keydown", onKeyDown, true);

    return () => {
      document.removeEventListener("openlingo:hint-open", onHintOpen);
      window.removeEventListener("pointerdown", onPointerDown, true);
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("keydown", onKeyDown, true);
    };
  }, [active]);

  const handleWordClick = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>, token: WordToken) => {
      e.stopPropagation();
      sfx.tap();
      if (active?.token.id === token.id) {
        setActive(null);
        setIsSpeaking(false);
        return;
      }
      const el = e.currentTarget;
      el.dispatchEvent(new Event("openlingo:hint-open", { bubbles: true }));
      const rect = el.getBoundingClientRect();
      setIsSpeaking(false);
      setCoords(computePopoverCoords(rect, FALLBACK_POPOVER_WIDTH));
      setActive({ token, triggerEl: el, rect });
    },
    [active]
  );

  const handleSpeak = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      e.stopPropagation();
      if (!active) return;
      const seq = ++speakSeqRef.current;
      onSpeakStart?.();
      setIsSpeaking(true);
      void speakText(active.token.speakableText, lang, {
        voiceId: voiceId ?? undefined,
      }).finally(() => {
        if (mountedRef.current && speakSeqRef.current === seq) {
          setIsSpeaking(false);
        }
      });
    },
    [active, lang, onSpeakStart, voiceId]
  );

  if (!text) return null;

  const activeGloss = active?.token.gloss ?? null;
  const primaryTranslation = activeGloss
    ? isPt
      ? activeGloss.translationPt
      : activeGloss.translationEn || activeGloss.translationPt
    : "";
  const phraseNote = activeGloss?.phraseNote;
  const phraseTranslation = phraseNote
    ? isPt
      ? phraseNote.translationPt
      : phraseNote.translationEn || phraseNote.translationPt
    : "";

  return (
    <>
      <span className={className}>
        {tokens.map((token) => {
          if (!token.clickable || !token.gloss) {
            return <React.Fragment key={token.id}>{token.display}</React.Fragment>;
          }

          const isActive = active?.token.id === token.id;

          return (
            <button
              key={token.id}
              type="button"
              data-lesson-aux="true"
              data-enter-ignore="true"
              aria-expanded={isActive}
              aria-haspopup="dialog"
              onClick={(e) => handleWordClick(e, token)}
              className={[
                "inline align-baseline bg-transparent py-0 px-[1px] -mx-[1px] rounded-[4px] border-b-2 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--teal)]",
                isActive
                  ? "bg-[var(--teal-soft)] text-[var(--teal-ink)] border-b-[var(--teal)] border-solid"
                  : "border-dotted border-[var(--ink-muted)]/55 hover:border-[var(--teal)] hover:text-[var(--teal-ink)] hover:bg-[var(--teal-soft)]/70",
                wordClassName ?? "",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              {token.display}
            </button>
          );
        })}
      </span>

      {active &&
        activeGloss &&
        coords &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={popoverRef}
            role="dialog"
            aria-label={active.token.display}
            data-lesson-aux="true"
            data-enter-ignore="true"
            onClick={(e) => e.stopPropagation()}
            style={{
              position: "fixed",
              left: coords.left,
              top: coords.top,
              bottom: coords.bottom,
            }}
            className="z-[80] bg-[var(--surface)] border-2 border-[var(--border-strong)] rounded-2xl shadow-[0_12px_28px_rgba(15,23,42,0.18)] dark:shadow-[0_14px_32px_rgba(0,0,0,0.5)] px-3.5 py-2.5 max-w-[min(270px,calc(100vw-24px))] max-h-[calc(100vh-24px)] w-max text-left"
          >
            {/* Header Row: Word + Phonetic + Audio Button */}
            <div className="flex items-center gap-2">
              <span className="font-display font-bold text-sm text-[var(--teal-ink)] leading-snug break-words">
                {active.token.display}
              </span>
              {activeGloss.phonetic && (
                <span className="font-mono text-[11px] font-medium px-1.5 py-0.5 rounded-md bg-[var(--surface-subtle)] border border-[var(--border)] text-[var(--ink-secondary)] leading-none shrink-0">
                  {activeGloss.phonetic}
                </span>
              )}
              <button
                type="button"
                data-lesson-aux="true"
                data-enter-ignore="true"
                onClick={handleSpeak}
                aria-label={isPt ? "Ouvir pronúncia" : "Play pronunciation"}
                className="ml-auto shrink-0 w-7 h-7 rounded-lg bg-[var(--teal-soft)] border border-[var(--teal)]/25 text-[var(--teal-ink)] hover:brightness-95 active:translate-y-[1px] flex items-center justify-center transition cursor-pointer"
              >
                <VolumeIcon size={15} animated={isSpeaking} />
              </button>
            </div>

            {/* Bold Translation Line */}
            <p className="font-display font-bold text-sm text-[var(--ink)] mt-1 leading-snug">
              {primaryTranslation}
            </p>

            {/* Optional Phrase / Idiom Note */}
            {phraseNote && phraseTranslation && (
              <div className="mt-2 pt-2 border-t border-[var(--border)] flex flex-col gap-0.5">
                <span className="text-[11px] font-bold text-[var(--teal-ink)] leading-tight">
                  “{phraseNote.phrase}”
                </span>
                <span className="text-xs font-semibold text-[var(--ink-secondary)] leading-snug">
                  {phraseTranslation}
                </span>
              </div>
            )}

            {/* Caret Arrow */}
            {coords.placement === "above" ? (
              <svg
                width={16}
                height={9}
                viewBox="0 0 16 9"
                aria-hidden="true"
                style={{ left: coords.caretX - 8, bottom: -9 }}
                className="absolute pointer-events-none"
              >
                <path d="M0 0 H16 L8 8 Z" fill="var(--surface)" />
                <path
                  d="M1 0 L8 7.5 L15 0"
                  fill="none"
                  stroke="var(--border-strong)"
                  strokeWidth={2}
                  strokeLinejoin="round"
                />
                <path d="M0 0 H16" stroke="var(--surface)" strokeWidth={2} />
              </svg>
            ) : (
              <svg
                width={16}
                height={9}
                viewBox="0 0 16 9"
                aria-hidden="true"
                style={{ left: coords.caretX - 8, top: -9 }}
                className="absolute pointer-events-none"
              >
                <path d="M0 9 H16 L8 1 Z" fill="var(--surface)" />
                <path
                  d="M1 9 L8 1.5 L15 9"
                  fill="none"
                  stroke="var(--border-strong)"
                  strokeWidth={2}
                  strokeLinejoin="round"
                />
                <path d="M0 9 H16" stroke="var(--surface)" strokeWidth={2} />
              </svg>
            )}
          </div>,
          active.triggerEl.closest("[data-fullscreen-dialog]") ?? document.getElementById("root") ?? document.body
        )}
    </>
  );
};
