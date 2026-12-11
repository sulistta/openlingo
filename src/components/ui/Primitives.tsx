import React, { useEffect, useState } from "react";

export type SemanticTone =
  | "neutral"
  | "brand"
  | "accent"
  | "gold"
  | "success"
  | "danger"
  | "gem";

const PROGRESS_FILL: Record<SemanticTone | "white", string> = {
  neutral: "bg-[var(--ink-muted)]",
  brand: "bg-[var(--teal)]",
  accent: "bg-[var(--cobalt)]",
  gold: "bg-[var(--mango)]",
  success: "bg-[var(--success)]",
  danger: "bg-[var(--coral)]",
  gem: "bg-[var(--gem)]",
  white: "bg-white",
};

export interface ProgressBarProps {
  value: number;
  ariaLabel?: string;
  tone?: SemanticTone | "white";
  heightClass?: string;
  trackClassName?: string;
  className?: string;
  animateFromZero?: boolean;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  ariaLabel,
  tone = "brand",
  heightClass = "h-2.5",
  trackClassName = "bg-[var(--surface-subtle)] border border-[var(--border)]",
  className = "",
  animateFromZero = false,
}) => {
  const pct = Math.max(0, Math.min(100, Math.round(value)));
  const [renderedPct, setRenderedPct] = useState(animateFromZero ? 0 : pct);

  useEffect(() => {
    if (!animateFromZero) {
      setRenderedPct(pct);
      return;
    }
    const frameId = window.requestAnimationFrame(() => {
      setRenderedPct(pct);
    });
    return () => window.cancelAnimationFrame(frameId);
  }, [pct, animateFromZero]);

  return (
    <div
      role="progressbar"
      aria-label={ariaLabel ?? (typeof document !== "undefined" && document.documentElement.lang.startsWith("pt") ? "Progresso" : "Progress")}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
      className={`w-full rounded-full overflow-hidden shadow-[inset_0_1px_2px_rgba(0,0,0,0.08)] ${heightClass} ${trackClassName} ${className}`.trim()}
    >
      <div
        className={`relative h-full rounded-full overflow-hidden transition-[width] duration-300 ease-out ${PROGRESS_FILL[tone]}`}
        style={{ width: `${renderedPct}%` }}
      >
        {renderedPct > 4 && tone !== "white" && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-1.5 top-[2px] h-[30%] min-h-[2px] rounded-full bg-white/30"
          />
        )}
      </div>
    </div>
  );
};

export interface SegmentedTabItem<T extends string> {
  id: T;
  label: string;
  sublabel?: string;
  badge?: string | number;
  badgeTone?: "neutral" | "brand" | "accent" | "gold" | "danger" | "success";
  indicator?: boolean;
  icon?: (active: boolean) => React.ReactNode;
}

const BADGE_STYLES: Record<
  NonNullable<SegmentedTabItem<string>["badgeTone"]>,
  string
> = {
  neutral:
    "bg-[var(--surface-subtle)] border border-[var(--border)] text-[var(--ink-muted)]",
  brand: "bg-[var(--teal-soft)] border border-current/15 text-[var(--teal-ink)]",
  accent:
    "bg-[var(--cobalt-soft)] border border-current/15 text-[var(--cobalt-ink)]",
  gold: "bg-[var(--mango-soft)] border border-current/15 text-[var(--mango-ink)]",
  danger: "bg-[var(--coral-soft)] border border-current/15 text-[var(--coral-ink)]",
  success:
    "bg-[var(--success-soft)] border border-current/15 text-[var(--success-ink)]",
};

export interface SegmentedTabsProps<T extends string> {
  items: readonly SegmentedTabItem<T>[];
  value: T;
  onChange: (next: T) => void;
  ariaLabel: string;
  columnsClass?: string;
  className?: string;
}

export function SegmentedTabs<T extends string>({
  items,
  value,
  onChange,
  ariaLabel,
  columnsClass,
  className = "",
}: SegmentedTabsProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      onKeyDown={(event) => {
        const tabs = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
        const index = tabs.findIndex((tab) => tab === document.activeElement);
        const offset = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
        const next = event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1 :
          offset ? (index + offset + tabs.length) % tabs.length : -1;
        if (next < 0 || !tabs[next]) return;
        event.preventDefault();
        tabs[next].focus();
        onChange(items[next].id);
      }}
      className={`${
        columnsClass ?? "inline-flex flex-wrap items-center"
      } gap-1 p-1 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)] shadow-[inset_0_1px_2px_rgba(15,23,42,0.06)] dark:shadow-[inset_0_1px_2px_rgba(0,0,0,0.25)] ${className}`.trim()}
    >
      {items.map((item, index) => {
        const active = item.id === value;
        const badgeStyle = BADGE_STYLES[item.badgeTone ?? "neutral"];
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={active}
            tabIndex={active || (index === 0 && !items.some((tab) => tab.id === value)) ? 0 : -1}
            onClick={() => onChange(item.id)}
            className={`relative flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs sm:text-sm font-bold transition-colors cursor-pointer min-w-0 border overflow-hidden ${
              active
                ? "bg-[var(--surface)] border-[var(--border-strong)]/75 text-[var(--ink)] shadow-[inset_0_1px_0_rgba(255,255,255,0.75),0_1px_2px_rgba(15,23,42,0.06)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_1px_3px_rgba(0,0,0,0.28)]"
                : "border-transparent text-[var(--ink-muted)] hover:text-[var(--ink)]"
            }`}
          >
            <span className="inline-flex items-center gap-1.5 min-w-0">
              {item.icon?.(active)}
              <span className="flex flex-col items-start text-left min-w-0 leading-tight">
                <span className="inline-flex items-center gap-1.5 truncate max-w-full">
                  {item.indicator && (
                    <span
                      aria-hidden="true"
                      className="w-1.5 h-1.5 rounded-full bg-[var(--teal)] shrink-0"
                    />
                  )}
                  <span className="truncate">{item.label}</span>
                </span>
                {item.sublabel && (
                  <span className="text-[11px] font-medium text-[var(--ink-muted)] truncate max-w-full mt-0.5">
                    {item.sublabel}
                  </span>
                )}
              </span>
              {item.badge !== undefined && (
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[11px] font-bold leading-none tabular-nums shrink-0 ${badgeStyle}`}
                >
                  {item.badge}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export interface PageHeaderProps {
  title: string;
  subtitle?: string;
  leading?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  subtitle,
  leading,
  action,
  className = "",
}) => (
  <div
    className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${className}`.trim()}
  >
    <div className="flex items-start gap-3 min-w-0">
      {leading && <div className="shrink-0 mt-0.5">{leading}</div>}
      <div className="min-w-0">
        <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--ink)] leading-tight">
          {title}
        </h2>
        {subtitle && (
          <p className="text-sm font-medium text-[var(--ink-muted)] mt-1 leading-relaxed max-w-2xl">
            {subtitle}
          </p>
        )}
      </div>
    </div>
    {action && <div className="shrink-0 self-start sm:self-center">{action}</div>}
  </div>
);

const FLAT_BADGE_TONES: Record<SemanticTone, string> = {
  neutral:
    "bg-[var(--surface-subtle)] border border-[var(--border)] text-[var(--ink-secondary)]",
  brand: "bg-[var(--teal-soft)] border border-current/15 text-[var(--teal-ink)]",
  accent:
    "bg-[var(--cobalt-soft)] border border-current/15 text-[var(--cobalt-ink)]",
  gold: "bg-[var(--mango-soft)] border border-current/15 text-[var(--mango-ink)]",
  success:
    "bg-[var(--success-soft)] border border-current/15 text-[var(--success-ink)]",
  danger:
    "bg-[var(--coral-soft)] border border-current/15 text-[var(--coral-ink)]",
  gem: "bg-[var(--gem-soft)] border border-current/15 text-[var(--gem-ink)]",
};

export interface FlatBadgeProps {
  tone?: SemanticTone;
  children: React.ReactNode;
  className?: string;
}

export const FlatBadge: React.FC<FlatBadgeProps> = ({
  tone = "neutral",
  children,
  className = "",
}) => (
  <span
    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold leading-none ${FLAT_BADGE_TONES[tone]} ${className}`.trim()}
  >
    {children}
  </span>
);
