import React from "react";
import avatarMaya from "../../assets/avatars/avatar-maya.png";
import avatarLeo from "../../assets/avatars/avatar-leo.png";
import avatarClaire from "../../assets/avatars/avatar-claire.png";
import avatarTom from "../../assets/avatars/avatar-tom.png";
import rivalFox from "../../assets/avatars/rival-fox.png";
import rivalOwl from "../../assets/avatars/rival-owl.png";
import rivalLion from "../../assets/avatars/rival-lion.png";
import rivalWolf from "../../assets/avatars/rival-wolf.png";
import picoHappy from "../../assets/pico-happy.png";

export type AvatarId =
  | "avatar_maya"
  | "avatar_leo"
  | "avatar_claire"
  | "avatar_tom"
  | "rival_fox"
  | "rival_owl"
  | "rival_lion"
  | "rival_wolf"
  | "pico";

interface AvatarMeta {
  src: string;
  label: string;
  backdropClass: string;
}

const AVATAR_META: Record<AvatarId, AvatarMeta> = {
  avatar_maya: {
    src: avatarMaya,
    label: "Maya",
    backdropClass: "bg-[#DFF5F0] dark:bg-[#163332]",
  },
  avatar_leo: {
    src: avatarLeo,
    label: "Leo",
    backdropClass: "bg-[#E3EEFC] dark:bg-[#1B2A42]",
  },
  avatar_claire: {
    src: avatarClaire,
    label: "Claire",
    backdropClass: "bg-[#FDEEE8] dark:bg-[#3A2424]",
  },
  avatar_tom: {
    src: avatarTom,
    label: "Tom",
    backdropClass: "bg-[#FEF4DC] dark:bg-[#382D1B]",
  },
  rival_fox: {
    src: rivalFox,
    label: "Rival Fox",
    backdropClass: "bg-[#FDECD9] dark:bg-[#3B281B]",
  },
  rival_owl: {
    src: rivalOwl,
    label: "Rival Owl",
    backdropClass: "bg-[#E6EBFA] dark:bg-[#222742]",
  },
  rival_lion: {
    src: rivalLion,
    label: "Rival Lion",
    backdropClass: "bg-[#FEF5D4] dark:bg-[#3A2F18]",
  },
  rival_wolf: {
    src: rivalWolf,
    label: "Rival Wolf",
    backdropClass: "bg-[#E8EEF5] dark:bg-[#232B38]",
  },
  pico: {
    src: picoHappy,
    label: "Pico",
    backdropClass: "bg-[#DFF5F0] dark:bg-[#163332]",
  },
};

export interface CharacterAvatarProps {
  id?: string | null;
  size?: number;
  className?: string;
  ring?: boolean;
  speaking?: boolean;
  alt?: string;
}

export const CharacterAvatar: React.FC<CharacterAvatarProps> = ({
  id,
  size = 44,
  className = "",
  ring = false,
  speaking = false,
  alt,
}) => {
  const key: AvatarId = id && id in AVATAR_META ? (id as AvatarId) : "pico";
  const meta = AVATAR_META[key];

  return (
    <div
      className={`relative inline-flex shrink-0 items-center justify-center rounded-full ${className}`.trim()}
      style={{ width: size, height: size }}
    >
      {speaking && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-1 rounded-full border-2 border-[var(--teal)] animate-pulse-ring"
        />
      )}
      <div
        className={`relative h-full w-full overflow-hidden rounded-full ${meta.backdropClass} ${
          speaking
            ? "ring-2 ring-[var(--teal)] ring-offset-2 ring-offset-[var(--surface)]"
            : ring
            ? "ring-2 ring-[var(--border-strong)] ring-offset-1 ring-offset-[var(--surface)]"
            : "border border-[var(--border-strong)]"
        }`}
      >
        <img
          src={meta.src}
          alt={alt ?? meta.label}
          draggable={false}
          className="h-full w-full object-cover select-none"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full shadow-[inset_0_1px_0_rgba(255,255,255,0.4),inset_0_-1px_2px_rgba(0,0,0,0.12)]"
        />
      </div>
    </div>
  );
};
