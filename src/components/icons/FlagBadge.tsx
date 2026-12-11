import React from "react";

export interface FlagBadgeProps {
  code: string;
  size?: number;
  className?: string;
}

type FlagVariant =
  | "en"
  | "en-gb"
  | "es"
  | "fr"
  | "ja"
  | "pt"
  | "it"
  | "de"
  | "globe";

function resolveFlagVariant(code: string): FlagVariant {
  const norm = code.trim().toLowerCase();
  if (!norm) return "globe";

  if (norm === "en-gb" || norm === "gb" || norm === "uk") return "en-gb";
  if (norm === "en" || norm === "us" || norm.startsWith("en-")) return "en";
  if (norm === "es" || norm.startsWith("es-")) return "es";
  if (norm === "fr" || norm.startsWith("fr-")) return "fr";
  if (norm === "ja" || norm === "jp" || norm.startsWith("ja-")) return "ja";
  if (norm === "pt" || norm === "br" || norm === "pt-br" || norm.startsWith("pt-")) {
    return "pt";
  }
  if (norm === "it" || norm.startsWith("it-")) return "it";
  if (norm === "de" || norm.startsWith("de-")) return "de";

  return "globe";
}

function renderFlagArtwork(variant: FlagVariant): React.ReactNode {
  switch (variant) {
    case "en": {
      const stripeHeight = 30 / 7;
      return (
        <>
          <rect x={1} y={1} width={30} height={30} fill="#F8FAFC" />
          {[0, 2, 4, 6].map((idx) => (
            <rect
              key={idx}
              x={1}
              y={1 + idx * stripeHeight}
              width={30}
              height={stripeHeight + 0.15}
              fill="#E11D48"
            />
          ))}
          <rect
            x={1}
            y={1}
            width={15.5}
            height={stripeHeight * 4 + 0.15}
            fill="#1E3A8A"
          />
          <circle cx={5.1} cy={5.1} r={1.05} fill="#F8FAFC" />
          <circle cx={12.4} cy={5.1} r={1.05} fill="#F8FAFC" />
          <circle cx={8.75} cy={9.55} r={1.1} fill="#F8FAFC" />
          <circle cx={5.1} cy={14} r={1.05} fill="#F8FAFC" />
          <circle cx={12.4} cy={14} r={1.05} fill="#F8FAFC" />
        </>
      );
    }

    case "en-gb": {
      return (
        <>
          <rect x={1} y={1} width={30} height={30} fill="#1E3A8A" />
          <path d="M1 1 L31 31 M31 1 L1 31" stroke="#F8FAFC" strokeWidth={5.2} />
          <path d="M1 1 L31 31 M31 1 L1 31" stroke="#E11D48" strokeWidth={2.4} />
          <path d="M16 1 V31 M1 16 H31" stroke="#F8FAFC" strokeWidth={7} />
          <path d="M16 1 V31 M1 16 H31" stroke="#E11D48" strokeWidth={4} />
        </>
      );
    }

    case "es": {
      return (
        <>
          <rect x={1} y={1} width={30} height={8} fill="#DC2626" />
          <rect x={1} y={9} width={30} height={14} fill="#FACC15" />
          <rect x={1} y={23} width={30} height={8} fill="#DC2626" />
          <g transform="translate(10.5, 16)">
            <rect x={-3.8} y={-2.8} width={1.3} height={5.6} rx={0.6} fill="#B91C1C" />
            <rect x={2.5} y={-2.8} width={1.3} height={5.6} rx={0.6} fill="#B91C1C" />
            <path
              d="M-2.4 -2.8 H2.4 V0.8 C2.4 2.3 1.2 3.4 0 3.7 C-1.2 3.4 -2.4 2.3 -2.4 0.8 Z"
              fill="#DC2626"
            />
            <rect x={-1.4} y={-1.8} width={2.8} height={2.2} rx={0.4} fill="#F8FAFC" />
            <path d="M-2.2 -3.4 H2.2 L1.6 -4.9 H-1.6 Z" fill="#D97706" />
          </g>
        </>
      );
    }

    case "fr": {
      return (
        <>
          <rect x={1} y={1} width={10} height={30} fill="#2563EB" />
          <rect x={11} y={1} width={10} height={30} fill="#F8FAFC" />
          <rect x={21} y={1} width={10} height={30} fill="#E11D48" />
        </>
      );
    }

    case "ja": {
      return (
        <>
          <rect x={1} y={1} width={30} height={30} fill="#F8FAFC" />
          <circle cx={16} cy={16} r={7.2} fill="#E11D48" />
        </>
      );
    }

    case "pt": {
      return (
        <>
          <rect x={1} y={1} width={30} height={30} fill="#16A34A" />
          <path d="M16 5.2 L27.6 16 L16 26.8 L4.4 16 Z" fill="#FACC15" />
          <circle cx={16} cy={16} r={5.4} fill="#1D4ED8" />
          <path
            d="M10.9 15.2 A7.5 7.5 0 0 1 21.1 17.5"
            fill="none"
            stroke="#F8FAFC"
            strokeWidth={1.65}
            strokeLinecap="round"
          />
        </>
      );
    }

    case "it": {
      return (
        <>
          <rect x={1} y={1} width={10} height={30} fill="#16A34A" />
          <rect x={11} y={1} width={10} height={30} fill="#F8FAFC" />
          <rect x={21} y={1} width={10} height={30} fill="#DC2626" />
        </>
      );
    }

    case "de": {
      return (
        <>
          <rect x={1} y={1} width={30} height={10} fill="#18181B" />
          <rect x={1} y={11} width={30} height={10} fill="#DC2626" />
          <rect x={1} y={21} width={30} height={10} fill="#FACC15" />
        </>
      );
    }

    case "globe":
    default: {
      return (
        <>
          <rect x={1} y={1} width={30} height={30} fill="#0D9488" />
          <circle
            cx={16}
            cy={16}
            r={8.2}
            fill="none"
            stroke="#F8FAFC"
            strokeWidth={1.6}
          />
          <ellipse
            cx={16}
            cy={16}
            rx={3.9}
            ry={8.2}
            fill="none"
            stroke="#F8FAFC"
            strokeWidth={1.5}
          />
          <path
            d="M8.1 16 H23.9 M9.6 11.8 H22.4 M9.6 20.2 H22.4"
            fill="none"
            stroke="#F8FAFC"
            strokeWidth={1.4}
            strokeLinecap="round"
          />
        </>
      );
    }
  }
}

export const FlagBadge: React.FC<FlagBadgeProps> = ({
  code,
  size = 28,
  className = "",
}) => {
  const variant = resolveFlagVariant(code);
  const radius = Math.max(3, Math.round(size * 0.24));
  const classes = [
    "relative inline-block shrink-0 overflow-hidden align-middle select-none",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <span
      role="img"
      aria-label={code ? `${code} flag` : "Language globe"}
      className={classes}
      style={{ width: size, height: size, borderRadius: radius }}
    >
      <svg
        width={size}
        height={size}
        viewBox="1 1 30 30"
        aria-hidden="true"
        className="block w-full h-full"
      >
        {renderFlagArtwork(variant)}
      </svg>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          borderRadius: "inherit",
          boxShadow:
            "inset 0 0 0 1px rgba(15,23,42,0.24), inset 0 1.5px 0 0 rgba(255,255,255,0.34), inset 0 -1.5px 0 0 rgba(15,23,42,0.16)",
        }}
      />
    </span>
  );
};
