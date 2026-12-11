import React from "react";
import picoHappy from "../assets/pico-happy.png";
import picoCelebrate from "../assets/pico-celebrate.png";
import picoHeadphones from "../assets/pico-headphones.png";
import picoThinking from "../assets/pico-thinking.png";
import picoSleepy from "../assets/pico-sleepy.png";
import { EmblemIcon } from "./icons/EmblemIcons";

export type PicoMood =
  | "happy"
  | "celebrate"
  | "headphones"
  | "thinking"
  | "sleepy";

const VALID_ACCESSORIES = new Set(["crown", "glasses", "headphones", "scarf"]);

const MOOD_ARTWORK: Record<PicoMood, string> = {
  happy: picoHappy,
  celebrate: picoCelebrate,
  headphones: picoHeadphones,
  thinking: picoThinking,
  sleepy: picoSleepy,
};

export interface PicoMascotProps {
  mood?: PicoMood;
  accessory?: string | null;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  className?: string;
}

const SIZES: Record<NonNullable<PicoMascotProps["size"]>, string> = {
  xs: "w-11 h-11",
  sm: "w-16 h-16",
  md: "w-24 h-24",
  lg: "w-32 h-32",
  xl: "w-44 h-44",
};

const MEDALLION_SPECS: Record<
  NonNullable<PicoMascotProps["size"]>,
  { box: string; icon: number }
> = {
  xs: { box: "w-5 h-5 -bottom-0.5 -right-0.5", icon: 13 },
  sm: { box: "w-6 h-6 -bottom-0.5 -right-0.5", icon: 16 },
  md: { box: "w-8 h-8 bottom-0 right-0", icon: 22 },
  lg: { box: "w-10 h-10 bottom-0.5 right-0.5", icon: 28 },
  xl: { box: "w-12 h-12 bottom-1 right-1", icon: 34 },
};

export const PicoMascot: React.FC<PicoMascotProps> = ({
  mood = "happy",
  accessory,
  size = "md",
  className = "",
}) => {
  const normalizedAcc = accessory ? accessory.replace(/^accessory_/, "") : "";
  const activeAcc = VALID_ACCESSORIES.has(normalizedAcc) ? normalizedAcc : "";
  const displayMood: PicoMood =
    mood === "happy" && activeAcc === "headphones" ? "headphones" : mood;
  const src = MOOD_ARTWORK[displayMood] ?? picoHappy;
  const showMedallion =
    Boolean(activeAcc) &&
    activeAcc !== "scarf" &&
    !(activeAcc === "headphones" && displayMood === "headphones");
  const medallion = MEDALLION_SPECS[size];

  return (
    <div
      role="img"
      aria-label={`Pico (${displayMood})`}
      className={`relative inline-flex shrink-0 select-none items-center justify-center ${SIZES[size]} ${className}`.trim()}
    >
      <img
        src={src}
        alt=""
        aria-hidden="true"
        draggable={false}
        className="h-full w-full object-contain select-none"
      />

      {showMedallion && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute flex items-center justify-center rounded-full bg-[var(--surface)] border-2 border-[var(--border-strong)] shadow-md ${medallion.box}`}
        >
          <EmblemIcon name={`accessory_${activeAcc}`} size={medallion.icon} />
        </span>
      )}
    </div>
  );
};
