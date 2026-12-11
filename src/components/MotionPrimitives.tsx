import { useDialogLayer } from "./DialogLayer";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  EASE_OUT_EXPO,
  MODAL_BACKDROP,
  MODAL_PANEL,
  SPRING_BOUNCY,
} from "../lib/motion";
import { hashSeed } from "../lib/utils";
import { AlertCircleIcon, CheckCircleIcon } from "./icons";

const CONFETTI_COLORS = [
  "var(--teal)",
  "var(--mango)",
  "var(--cobalt)",
  "var(--gold)",
  "var(--coral)",
] as const;

type ConfettiShape = "ribbon" | "circle" | "diamond" | "star";

interface ConfettiParticle {
  id: number;
  dx: number;
  dy: number;
  rotate: number;
  scale: number;
  delay: number;
  duration: number;
  color: string;
  shape: ConfettiShape;
}

function nextRand(state: { s: number }): number {
  state.s = (Math.imul(state.s, 1664525) + 1013904223) >>> 0;
  return state.s / 4294967296;
}

export function ConfettiBurst({
  triggerKey,
  count = 28,
}: {
  triggerKey: string | number;
  count?: number;
}) {
  const prefersReducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(
    () => Boolean(triggerKey) && !prefersReducedMotion
  );

  useEffect(() => {
    if (!triggerKey || prefersReducedMotion) {
      setVisible(false);
      return;
    }
    setVisible(true);
    const timer = window.setTimeout(() => {
      setVisible(false);
    }, 1650);
    return () => window.clearTimeout(timer);
  }, [triggerKey, prefersReducedMotion]);

  const active = visible && Boolean(triggerKey) && !prefersReducedMotion;

  const particles = useMemo<ConfettiParticle[]>(() => {
    if (!active) return [];
    const shapes: ConfettiShape[] = ["ribbon", "circle", "diamond", "star"];
    const rng = { s: hashSeed(String(triggerKey)) || 1337 };
    const list: ConfettiParticle[] = [];

    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (nextRand(rng) - 0.5) * 0.45;
      const distance = 90 + nextRand(rng) * 210;
      const dx = Math.cos(angle) * distance;
      const dy = Math.sin(angle) * distance * 0.85 - 45 + nextRand(rng) * 80;
      list.push({
        id: i,
        dx,
        dy,
        rotate: (nextRand(rng) - 0.5) * 540,
        scale: 0.75 + nextRand(rng) * 0.65,
        delay: nextRand(rng) * 0.1,
        duration: 0.95 + nextRand(rng) * 0.5,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        shape: shapes[i % shapes.length],
      });
    }
    return list;
  }, [active, triggerKey, count]);

  const content = (
    <AnimatePresence>
      {active && (
        <div
          key={String(triggerKey)}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[70] overflow-hidden"
        >
          {particles.map((p) => (
            <motion.span
              key={p.id}
              className="absolute left-1/2 top-[42%] block"
              initial={{
                x: 0,
                y: 0,
                scale: 0.2,
                rotate: 0,
                opacity: 1,
              }}
              animate={{
                x: p.dx,
                y: [0, p.dy - 24, p.dy + 95],
                scale: [0.2, p.scale, p.scale * 0.85],
                rotate: p.rotate,
                opacity: [1, 1, 0],
              }}
              transition={{
                duration: p.duration,
                delay: p.delay,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              {p.shape === "ribbon" && (
                <span
                  className="block w-2 h-4 rounded-sm"
                  style={{ backgroundColor: p.color }}
                />
              )}
              {p.shape === "circle" && (
                <span
                  className="block w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: p.color }}
                />
              )}
              {p.shape === "diamond" && (
                <span
                  className="block w-2.5 h-2.5 rotate-45 rounded-[2px]"
                  style={{ backgroundColor: p.color }}
                />
              )}
              {p.shape === "star" && (
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 16 16"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M8 0L10.1 5.9L16 8L10.1 10.1L8 16L5.9 10.1L0 8L5.9 5.9L8 0Z"
                    fill={p.color}
                  />
                </svg>
              )}
            </motion.span>
          ))}
        </div>
      )}
    </AnimatePresence>
  );
  return typeof document === "undefined" ? content : createPortal(content, document.body);
}

export function AnimatedCounter({
  value,
  duration = 0.65,
  suffix = "",
  className = "",
}: {
  value: number;
  duration?: number;
  suffix?: string;
  className?: string;
}) {
  const prefersReducedMotion = useReducedMotion();
  const target = Math.round(value);
  const [display, setDisplay] = useState(() =>
    prefersReducedMotion ? target : 0
  );
  const currentRef = useRef(prefersReducedMotion ? target : 0);

  useEffect(() => {
    const startVal = currentRef.current;
    const delta = target - startVal;

    if (prefersReducedMotion || duration <= 0 || delta === 0) {
      currentRef.current = target;
      setDisplay(target);
      return;
    }

    let rafId = 0;
    let startTime: number | null = null;
    const durationMs = duration * 1000;
    const minBound = Math.min(startVal, target);
    const maxBound = Math.max(startVal, target);

    const tick = (now: number) => {
      if (startTime === null) startTime = now;
      const elapsed = Math.max(0, now - startTime);
      const progress = Math.max(0, Math.min(1, elapsed / durationMs));
      const eased = 1 - Math.pow(1 - progress, 3);
      const rawNext = Math.round(startVal + delta * eased);
      const next = Math.max(minBound, Math.min(maxBound, rawNext));

      if (next !== currentRef.current) {
        currentRef.current = next;
        setDisplay(next);
      }

      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        currentRef.current = target;
        setDisplay(target);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [target, duration, prefersReducedMotion]);

  return (
    <span className={className}>
      {prefersReducedMotion || duration <= 0 ? target : display}
      {suffix}
    </span>
  );
}

export function SoundWaveBars({
  active = true,
  bars = 5,
  className = "text-[var(--teal)]",
  height = 18,
}: {
  active?: boolean;
  bars?: number;
  className?: string;
  height?: number;
}) {
  const prefersReducedMotion = useReducedMotion();
  const isAnimated = active && !prefersReducedMotion;
  const barIndices = useMemo(
    () => Array.from({ length: Math.max(1, bars) }, (_, i) => i),
    [bars]
  );

  const mid = (barIndices.length - 1) / 2;

  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-center gap-[3px] ${className}`}
      style={{ height }}
    >
      {barIndices.map((idx) => {
        const dist = mid > 0 ? Math.abs(idx - mid) / mid : 0;
        const restHeight = Math.max(4, Math.round(height * (0.48 - dist * 0.2)));
        const peakHigh = Math.max(
          restHeight + 2,
          Math.round(height * (1 - dist * 0.18))
        );
        const peakLow = Math.max(4, Math.round(height * 0.26));

        return (
          <motion.span
            key={idx}
            className="w-[3px] rounded-full bg-current"
            style={{ height: peakHigh }}
            initial={false}
            animate={
              isAnimated
                ? {
                    scaleY: [
                      restHeight / peakHigh,
                      1,
                      peakLow / peakHigh,
                      0.85,
                      restHeight / peakHigh,
                    ],
                    opacity: [0.8, 1, 0.75, 1, 0.8],
                  }
                : {
                    height: active ? peakHigh * 0.82 : restHeight,
                    opacity: active ? 0.95 : 0.65,
                  }
            }
            transition={
              isAnimated
                ? {
                    duration: 0.78 + (idx % 3) * 0.14,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: idx * 0.09,
                  }
                : { duration: 0.2, ease: "easeOut" }
            }
          />
        );
      })}
    </span>
  );
}

const GAUGE_TONES = {
  teal: "var(--teal)",
  mango: "var(--mango)",
  coral: "var(--coral)",
  cobalt: "var(--cobalt)",
} as const;

export function RadialScoreGauge({
  value,
  max = 100,
  size = 104,
  strokeWidth = 9,
  label,
  sublabel,
  tone,
  animateFromZero = true,
}: {
  value: number;
  max?: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
  sublabel?: string;
  tone?: "teal" | "mango" | "coral" | "cobalt";
  animateFromZero?: boolean;
}) {
  const ratio = Math.max(0, Math.min(1, max > 0 ? value / max : 0));
  const percent = Math.round(ratio * 100);
  const resolvedTone =
    tone ?? (percent >= 80 ? "teal" : percent >= 55 ? "mango" : "coral");
  const strokeColor = GAUGE_TONES[resolvedTone];

  const center = size / 2;
  const radius = Math.max(4, (size - strokeWidth) / 2);
  const labelSizeClass =
    size <= 80 ? "text-sm" : size <= 96 ? "text-base" : "text-xl";

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        aria-hidden="true"
      >
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="var(--surface-subtle)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="var(--border)"
          strokeWidth={strokeWidth}
          strokeOpacity={0.75}
        />
        <circle
          cx={center}
          cy={center}
          r={Math.max(2, radius - strokeWidth / 2 + 0.75)}
          fill="none"
          stroke="currentColor"
          strokeWidth={1}
          className="text-black/[0.06] dark:text-black/25"
        />
        <circle
          cx={center}
          cy={center}
          r={radius + strokeWidth / 2 - 0.75}
          fill="none"
          stroke="currentColor"
          strokeWidth={1}
          className="text-black/[0.08] dark:text-white/[0.06]"
        />
        <motion.circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeOpacity={ratio > 0 ? 1 : 0}
          initial={animateFromZero ? { pathLength: 0 } : false}
          animate={{ pathLength: ratio }}
          transition={
            animateFromZero
              ? { duration: 0.75, ease: EASE_OUT_EXPO }
              : { duration: 0.3, ease: "easeOut" }
          }
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center leading-tight px-2">
        <span
          className={`font-display font-bold ${labelSizeClass} text-[var(--ink)]`}
        >
          {label !== undefined ? (
            label
          ) : (
            <AnimatedCounter
              value={percent}
              suffix="%"
              duration={animateFromZero ? 0.7 : 0}
            />
          )}
        </span>
        {sublabel && (
          <span className="text-[11px] font-bold text-[var(--ink-muted)] mt-0.5">
            {sublabel}
          </span>
        )}
      </div>
    </div>
  );
}

export function ModalShell({
  open,
  onClose,
  maxWidth = "max-w-md",
  ariaLabel,
  children,
}: {
  open: boolean;
  onClose: () => void;
  maxWidth?: string;
  ariaLabel?: string;
  children: ReactNode;
}) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  useDialogLayer(panelRef, open, onClose);

  const modalContent = (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={ariaLabel}
          variants={MODAL_BACKDROP}
          initial="initial"
          animate="animate"
          exit="exit"
          onClick={onClose}
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/55"
        >
          <motion.div
            ref={panelRef}
            tabIndex={-1}
            variants={MODAL_PANEL}
            initial="initial"
            animate="animate"
            exit="exit"
            onClick={(e) => e.stopPropagation()}
            className={`card-surface relative w-full ${maxWidth} p-6 shadow-2xl border-2 border-[var(--border-strong)] max-h-[90vh] overflow-y-auto overscroll-contain focus:outline-none`}
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  if (typeof document === "undefined") {
    return modalContent;
  }
  return createPortal(modalContent, document.body);
}

const TOAST_ICON_COLORS = {
  info: "text-[var(--teal)]",
  success: "text-[var(--success)]",
  warn: "text-[var(--mango)]",
} as const;

const TOAST_STRIPE_COLORS = {
  info: "bg-[var(--teal)]",
  success: "bg-[var(--success)]",
  warn: "bg-[var(--mango)]",
} as const;

export function ToastBanner({
  message,
  tone = "info",
  toastId,
}: {
  message: string | null;
  tone?: "info" | "success" | "warn";
  toastId?: number;
}) {
  const content = (
    <div data-dialog-status
      className="fixed bottom-20 md:bottom-6 inset-x-0 z-[85] flex justify-center px-4 pointer-events-none">
      <AnimatePresence mode="wait">
        {message && (
          <motion.div
            key={toastId ?? message}
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{
              opacity: 0,
              y: 8,
              scale: 0.97,
              transition: { duration: 0.12 },
            }}
            transition={SPRING_BOUNCY}
            role="status"
            aria-live="polite"
            className="relative overflow-hidden inline-flex items-center gap-2.5 pl-5 pr-4 py-2.5 rounded-xl bg-[var(--ink)] text-[var(--bg)] border border-white/15 dark:border-black/15 shadow-[0_10px_28px_rgba(0,0,0,0.28),0_3px_0_rgba(0,0,0,0.22)] font-bold text-sm"
          >
            <span
              aria-hidden="true"
              className={`absolute left-0 top-0 bottom-0 w-1.5 ${TOAST_STRIPE_COLORS[tone]}`}
            />
            {tone === "warn" ? (
              <AlertCircleIcon
                size={16}
                filled
                className={`shrink-0 ${TOAST_ICON_COLORS.warn}`}
              />
            ) : tone === "success" ? (
              <CheckCircleIcon
                size={16}
                filled
                className={`shrink-0 ${TOAST_ICON_COLORS.success}`}
              />
            ) : (
              <span
                aria-hidden="true"
                className="w-2 h-2 rounded-full bg-[var(--teal)] shrink-0"
              />
            )}
            <span>{message}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
  return typeof document === "undefined" ? content : createPortal(content, document.body);
}
