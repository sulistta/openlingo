import React, { useId } from "react";
import { motion, type TargetAndTransition, type Transition } from "framer-motion";

export interface IconProps {
  size?: number;
  className?: string;
  filled?: boolean;
  animated?: boolean;
}

const DEFAULT_ANIMATE: TargetAndTransition = {
  scale: [1, 1.06, 1],
};

const DEFAULT_TRANSITION: Transition = {
  duration: 1.8,
  repeat: Infinity,
  ease: "easeInOut",
};

function mergeClassName(className?: string): string {
  return ["inline-block shrink-0", className].filter(Boolean).join(" ");
}

function useSanitizedId(prefix: string): string {
  const raw = useId();
  return `${prefix}-${raw.replace(/[^a-zA-Z0-9_-]/g, "")}`;
}

interface SvgFrameProps {
  size?: number;
  className?: string;
  animated?: boolean;
  animate?: TargetAndTransition;
  transition?: Transition;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

const SvgFrame: React.FC<SvgFrameProps> = ({
  size = 24,
  className,
  animated = false,
  animate = DEFAULT_ANIMATE,
  transition = DEFAULT_TRANSITION,
  style,
  children,
}) => {
  const sharedProps = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className: mergeClassName(className),
    "aria-hidden": true as const,
  };

  if (!animated) {
    return (
      <svg {...sharedProps} style={style}>
        {children}
      </svg>
    );
  }

  return (
    <motion.svg
      {...sharedProps}
      style={style}
      animate={animate}
      transition={transition}
    >
      {children}
    </motion.svg>
  );
};

// -----------------------------------------------------------------------------
// Navigation & App Shell Icons
// -----------------------------------------------------------------------------

export const CompassIcon: React.FC<IconProps> = ({
  size,
  className,
  filled = false,
}) => {
  const maskId = useSanitizedId("compass");
  const clipId = useSanitizedId("compass-clip");
  const needle = <path d="M15.8 8.2 L13.5 13.5 L8.2 15.8 L10.5 10.5 Z" />;

  return (
    <SvgFrame size={size} className={className}>
      {filled && (
        <defs>
          <mask id={maskId}>
            <rect x={0} y={0} width={24} height={24} fill="white" />
            <path
              d="M15.8 8.2 L13.5 13.5 L8.2 15.8 L10.5 10.5 Z"
              fill="black"
              stroke="black"
              strokeWidth={1.15}
              strokeLinejoin="round"
            />
            <circle cx={12} cy={12} r={0.9} fill="white" />
          </mask>
          <clipPath id={clipId}>
            <circle cx={12} cy={12} r={10.2} />
          </clipPath>
        </defs>
      )}
      <circle
        cx={12}
        cy={12}
        r={filled ? 10.2 : 9.5}
        fill={filled ? "currentColor" : "none"}
        stroke={filled ? "none" : "currentColor"}
        mask={filled ? `url(#${maskId})` : undefined}
      />
      {filled ? (
        <>
          <g clipPath={`url(#${clipId})`} mask={`url(#${maskId})`}>
            <path
              d="M23 5 V23 H5 C13.5 21.5 19.5 15.5 23 5 Z"
              fill="#000000"
              fillOpacity={0.16}
              stroke="none"
            />
          </g>
          <path
            d="M15.8 8.2 L13.5 13.5 L10.5 10.5 Z"
            fill="#FFFFFF"
            fillOpacity={0.34}
            stroke="none"
          />
          <path
            d="M5.6 7.4 A8.2 8.2 0 0 1 15 4.4"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity={0.48}
            strokeWidth={1.25}
          />
        </>
      ) : (
        <g>
          {needle}
          <circle cx={12} cy={12} r={0.9} fill="currentColor" stroke="none" />
        </g>
      )}
    </SvgFrame>
  );
};

export const BookOpenIcon: React.FC<IconProps> = ({
  size,
  className,
  filled = false,
}) => {
  const maskId = useSanitizedId("book");
  const pagesPath =
    "M12 6.2 C10.1 4.5 6.6 4.1 3.4 5.1 C2.9 5.2 2.6 5.6 2.6 6.1 V18.3 C2.6 19 3.2 19.4 3.9 19.2 C7 18.2 10.1 18.6 12 20.3 C13.9 18.6 17 18.2 20.1 19.2 C20.8 19.4 21.4 19 21.4 18.3 V6.1 C21.4 5.6 21.1 5.2 20.6 5.1 C17.4 4.1 13.9 4.5 12 6.2 Z";

  return (
    <SvgFrame size={size} className={className}>
      {filled && (
        <defs>
          <mask id={maskId}>
            <rect x={0} y={0} width={24} height={24} fill="white" />
            <path
              d="M12 6.2 V20.3 M6.1 9.4 H9.2 M6.1 13 H9.2 M14.8 9.4 H17.9 M14.8 13 H17.9"
              stroke="black"
              strokeWidth={1.7}
              strokeLinecap="round"
            />
          </mask>
        </defs>
      )}
      <path
        d={pagesPath}
        fill={filled ? "currentColor" : "none"}
        stroke={filled ? "none" : "currentColor"}
        mask={filled ? `url(#${maskId})` : undefined}
      />
      {filled ? (
        <>
          <path
            d="M12 6.2 C13.9 4.5 17.4 4.1 20.6 5.1 C21.1 5.2 21.4 5.6 21.4 6.1 V18.3 C21.4 19 20.8 19.4 20.1 19.2 C17 18.2 13.9 18.6 12 20.3 Z"
            fill="#000000"
            fillOpacity={0.14}
            stroke="none"
            mask={`url(#${maskId})`}
          />
          <path
            d="M4.6 6.5 C6.8 5.9 9.1 6.2 10.5 7.3"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity={0.48}
            strokeWidth={1.2}
          />
        </>
      ) : (
        <>
          <path d="M12 6.2 V20.3" />
          <path d="M6.1 9.4 H9.2 M6.1 13 H9.2" strokeWidth={1.75} />
          <path d="M14.8 9.4 H17.9 M14.8 13 H17.9" strokeWidth={1.75} />
        </>
      )}
    </SvgFrame>
  );
};

export const DumbbellIcon: React.FC<IconProps> = ({
  size,
  className,
  filled = false,
}) => {
  const clipId = useSanitizedId("dumbbell-clip");
  return (
    <SvgFrame size={size} className={className}>
      {filled && (
        <defs>
          <clipPath id={clipId}>
            <rect x={2.2} y={8} width={3.1} height={8} rx={1.4} />
            <rect x={5.6} y={5.6} width={3.4} height={12.8} rx={1.5} />
            <rect x={15} y={5.6} width={3.4} height={12.8} rx={1.5} />
            <rect x={18.7} y={8} width={3.1} height={8} rx={1.4} />
          </clipPath>
        </defs>
      )}
      <path d="M8.5 12 H15.5" strokeWidth={filled ? 2.6 : 2.2} />
      <rect
        x={2.2}
        y={8}
        width={3.1}
        height={8}
        rx={1.4}
        fill={filled ? "currentColor" : "none"}
        stroke={filled ? "none" : "currentColor"}
      />
      <rect
        x={5.6}
        y={5.6}
        width={3.4}
        height={12.8}
        rx={1.5}
        fill={filled ? "currentColor" : "none"}
        stroke={filled ? "none" : "currentColor"}
      />
      <rect
        x={15}
        y={5.6}
        width={3.4}
        height={12.8}
        rx={1.5}
        fill={filled ? "currentColor" : "none"}
        stroke={filled ? "none" : "currentColor"}
      />
      <rect
        x={18.7}
        y={8}
        width={3.1}
        height={8}
        rx={1.4}
        fill={filled ? "currentColor" : "none"}
        stroke={filled ? "none" : "currentColor"}
      />
      {filled && (
        <>
          <rect
            x={2.2}
            y={13}
            width={19.6}
            height={5.4}
            fill="#000000"
            fillOpacity={0.14}
            stroke="none"
            clipPath={`url(#${clipId})`}
          />
          <path
            d="M9.6 11.2 H14.4"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity={0.45}
            strokeWidth={1.05}
          />
          <path
            d="M7 7.2 V10.5 M16.4 7.2 V10.5"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity={0.5}
            strokeWidth={1.15}
          />
          <path
            d="M3.6 9.3 V11.4 M20 9.3 V11.4"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity={0.38}
            strokeWidth={1}
          />
        </>
      )}
    </SvgFrame>
  );
};

export const MicIcon: React.FC<IconProps> = ({
  size,
  className,
  filled = false,
  animated = false,
}) => {
  const maskId = useSanitizedId("mic");
  return (
    <SvgFrame
      size={size}
      className={className}
      animated={animated}
      animate={{ scale: [1, 1.07, 1] }}
      transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
    >
      {filled && (
        <defs>
          <mask id={maskId}>
            <rect x={0} y={0} width={24} height={24} fill="white" />
            <path
              d="M10.4 6.8 H13.6 M10.4 9.8 H13.6"
              stroke="black"
              strokeWidth={1.55}
              strokeLinecap="round"
            />
          </mask>
        </defs>
      )}
      <rect
        x={8.2}
        y={2.4}
        width={7.6}
        height={11.8}
        rx={3.8}
        fill={filled ? "currentColor" : "none"}
        stroke={filled ? "none" : "currentColor"}
        mask={filled ? `url(#${maskId})` : undefined}
      />
      {filled ? (
        <>
          <rect
            x={12.4}
            y={2.4}
            width={3.4}
            height={11.8}
            rx={1.7}
            fill="#000000"
            fillOpacity={0.14}
            stroke="none"
            mask={`url(#${maskId})`}
          />
          <path
            d="M9.7 5.8 V5.1 C9.7 4.4 10.4 3.8 11.4 3.8"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity={0.5}
            strokeWidth={1.15}
          />
        </>
      ) : (
        <path d="M10.4 6.8 H13.6 M10.4 9.8 H13.6" strokeWidth={1.6} />
      )}
      <path d="M5.4 11.5 A6.6 6.6 0 0 0 18.6 11.5" />
      <path d="M12 18.1 V21.2 M8.4 21.2 H15.6" />
    </SvgFrame>
  );
};

export const TrophyIcon: React.FC<IconProps> = ({
  size,
  className,
  filled = false,
}) => {
  const cupPath = "M6.8 3.6 H17.2 V9.4 C17.2 12.8 14.9 15.3 12 15.3 C9.1 15.3 6.8 12.8 6.8 9.4 Z";
  const basePath = "M8.3 18.5 H15.7 L16.8 21.3 H7.2 Z";

  return (
    <SvgFrame size={size} className={className}>
      <path d="M6.8 5.8 H4.6 C3.6 5.8 3 6.6 3.2 7.7 C3.5 9.6 4.9 10.8 6.8 11" />
      <path d="M17.2 5.8 H19.4 C20.4 5.8 21 6.6 20.8 7.7 C20.5 9.6 19.1 10.8 17.2 11" />
      <path
        d={cupPath}
        fill={filled ? "currentColor" : "none"}
        stroke={filled ? "none" : "currentColor"}
      />
      <path d="M12 15.3 V18.5" />
      <path
        d={basePath}
        fill={filled ? "currentColor" : "none"}
        stroke={filled ? "none" : "currentColor"}
      />
      {filled && (
        <>
          <path
            d="M14.2 3.6 H17.2 V9.4 C17.2 12.5 15.2 14.9 12.5 15.2 C13.7 13.7 14.2 11.7 14.2 9.4 Z"
            fill="#000000"
            fillOpacity={0.16}
            stroke="none"
          />
          <path
            d="M8.8 5.8 V9.4 C8.8 11 9.6 12.3 10.8 13"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity={0.52}
            strokeWidth={1.3}
          />
          <path
            d="M8 4.8 H15.6 M9.6 19.6 H14.4"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity={0.36}
            strokeWidth={1.05}
          />
        </>
      )}
    </SvgFrame>
  );
};

export const ShoppingBagIcon: React.FC<IconProps> = ({
  size,
  className,
  filled = false,
}) => {
  const maskId = useSanitizedId("bag");
  const bagPath =
    "M5 8.4 H19 L20.1 19.3 C20.2 20.4 19.3 21.3 18.2 21.3 H5.8 C4.7 21.3 3.8 20.4 3.9 19.3 Z";

  return (
    <SvgFrame size={size} className={className}>
      {filled && (
        <defs>
          <mask id={maskId}>
            <rect x={0} y={0} width={24} height={24} fill="white" />
            <path
              d="M9.4 12.2 A2.6 2.6 0 0 0 14.6 12.2"
              stroke="black"
              strokeWidth={1.9}
              strokeLinecap="round"
            />
          </mask>
        </defs>
      )}
      <path d="M8.4 8.4 V6.4 A3.6 3.6 0 0 1 15.6 6.4 V8.4" />
      <path
        d={bagPath}
        fill={filled ? "currentColor" : "none"}
        stroke={filled ? "none" : "currentColor"}
        mask={filled ? `url(#${maskId})` : undefined}
      />
      {filled ? (
        <>
          <path
            d="M15.4 8.4 H19 L20.1 19.3 C20.2 20.4 19.3 21.3 18.2 21.3 H13.8 C15 21.3 15.7 20.3 15.7 19 Z"
            fill="#000000"
            fillOpacity={0.14}
            stroke="none"
            mask={`url(#${maskId})`}
          />
          <path
            d="M6.6 9.8 H16.8 M6.1 11.4 L5.4 17.8"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity={0.44}
            strokeWidth={1.15}
          />
        </>
      ) : (
        <path d="M9.4 12.2 A2.6 2.6 0 0 0 14.6 12.2" />
      )}
    </SvgFrame>
  );
};

export const UserIcon: React.FC<IconProps> = ({
  size,
  className,
  filled = false,
}) => {
  const headClipId = useSanitizedId("user-head-clip");
  const headR = filled ? 4.2 : 3.8;
  const shoulders =
    "M3.9 20.4 C3.9 16.2 7.5 13.6 12 13.6 C16.5 13.6 20.1 16.2 20.1 20.4 C20.1 21 19.6 21.4 19 21.4 H5 C4.4 21.4 3.9 21 3.9 20.4 Z";

  return (
    <SvgFrame size={size} className={className}>
      {filled && (
        <defs>
          <clipPath id={headClipId}>
            <circle cx={12} cy={7.8} r={headR} />
          </clipPath>
        </defs>
      )}
      <circle
        cx={12}
        cy={7.8}
        r={headR}
        fill={filled ? "currentColor" : "none"}
        stroke={filled ? "none" : "currentColor"}
      />
      <path
        d={shoulders}
        fill={filled ? "currentColor" : "none"}
        stroke={filled ? "none" : "currentColor"}
      />
      {filled && (
        <>
          <g clipPath={`url(#${headClipId})`}>
            <path
              d="M16.5 4.8 V12.5 H7.8 C12.5 11.8 15 9.3 16.5 4.8 Z"
              fill="#000000"
              fillOpacity={0.15}
              stroke="none"
            />
          </g>
          <path
            d="M13.5 13.8 C17.1 14.3 20.1 16.7 20.1 20.4 C20.1 21 19.6 21.4 19 21.4 H13.8 C15 20.4 15.2 16.8 13.5 13.8 Z"
            fill="#000000"
            fillOpacity={0.14}
            stroke="none"
          />
          <path
            d="M9.6 5.9 A2.8 2.8 0 0 1 13 4.8 M6.4 17.4 C7.3 15.8 8.8 15 10.6 14.8"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity={0.48}
            strokeWidth={1.15}
          />
        </>
      )}
    </SvgFrame>
  );
};

export const SettingsIcon: React.FC<IconProps> = ({
  size,
  className,
  filled = false,
}) => {
  const maskId = useSanitizedId("settings");
  const gearPath =
    "M10.7 2.2 H13.3 L14.9 5 L18 4.2 L19.8 6 L19 9.1 L21.8 10.7 V13.3 L19 14.9 L19.8 18 L18 19.8 L14.9 19 L13.3 21.8 H10.7 L9.1 19 L6 19.8 L4.2 18 L5 14.9 L2.2 13.3 V10.7 L5 9.1 L4.2 6 L6 4.2 L9.1 5 Z";

  return (
    <SvgFrame size={size} className={className}>
      {filled && (
        <defs>
          <mask id={maskId}>
            <rect x={0} y={0} width={24} height={24} fill="white" />
            <circle cx={12} cy={12} r={3.2} fill="black" />
          </mask>
        </defs>
      )}
      <path
        d={gearPath}
        fill={filled ? "currentColor" : "none"}
        stroke={filled ? "none" : "currentColor"}
        mask={filled ? `url(#${maskId})` : undefined}
      />
      {filled ? (
        <>
          <path
            d="M19.8 6 L19 9.1 L21.8 10.7 V13.3 L19 14.9 L19.8 18 L18 19.8 L14.9 19 L13.3 21.8 H10.7 L14 14.5 Z"
            fill="#000000"
            fillOpacity={0.14}
            stroke="none"
            mask={`url(#${maskId})`}
          />
          <circle
            cx={12}
            cy={12}
            r={5.1}
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity={0.28}
            strokeWidth={1.15}
          />
        </>
      ) : (
        <circle cx={12} cy={12} r={3.1} />
      )}
    </SvgFrame>
  );
};

// -----------------------------------------------------------------------------
// Gamification & Status Accent Icons
// -----------------------------------------------------------------------------

export const FlameIcon: React.FC<IconProps> = ({
  size,
  className,
  filled = false,
}) => {
  const outerFlame =
    "M12.7 2 C12.7 2 18.8 6.9 19 12.8 C19.1 17.5 16 21.4 11.9 21.4 C7.5 21.4 4.8 18 5.2 13.4 C5.4 10.7 6.9 8.4 8.2 7.2 C8.2 9.2 9.1 10.4 10.2 10.7 C9.6 7.8 10.7 4.3 12.7 2 Z";
  const innerCore =
    "M12.2 12.6 C13.9 14.3 14.7 16 14.3 18 C14 19.5 13 20.4 11.9 20.4 C10.5 20.4 9.5 19.3 9.6 17.7 C9.7 15.8 10.8 14.1 12.2 12.6 Z";

  return (
    <SvgFrame size={size} className={className}>
      <path
        d={outerFlame}
        fill={filled ? "currentColor" : "none"}
        stroke={filled ? "none" : "currentColor"}
      />
      {filled ? (
        <>
          <path
            d="M15.4 6.1 C17.6 8.3 18.9 10.8 19 13.1 C19.1 17.6 16.2 21.2 12.4 21.4 C14.9 20.2 16.5 17.5 16.5 14 C16.5 11.1 16 8.6 15.4 6.1 Z"
            fill="#000000"
            fillOpacity={0.14}
            stroke="none"
          />
          <path
            d="M12.1 13 C13.6 14.4 14.3 16 13.9 17.8 C13.7 19 12.8 19.8 11.9 19.8 C10.8 19.8 10.1 18.9 10.1 17.7 C10.2 16 11 14.4 12.1 13 Z"
            fill="#FFFFFF"
            fillOpacity={0.54}
            stroke="none"
          />
          <path
            d="M12.1 5 C11.3 7.1 11.2 9.1 11.7 10.8"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity={0.58}
            strokeWidth={1.2}
          />
        </>
      ) : (
        <path d={innerCore} strokeWidth={1.65} />
      )}
    </SvgFrame>
  );
};

export const GemIcon: React.FC<IconProps> = ({
  size,
  className,
  filled = false,
}) => {
  const gemBody = "M6 3.5 H18 L21.8 9.4 L12 21.2 L2.2 9.4 Z";

  return (
    <SvgFrame size={size} className={className}>
      <path
        d={gemBody}
        fill={filled ? "currentColor" : "none"}
        stroke={filled ? "none" : "currentColor"}
      />
      {filled ? (
        <>
          {/* Right Crown & Right Pavilion Shading */}
          <path
            d="M15 9.4 L18 3.5 L21.8 9.4 Z"
            fill="#000000"
            fillOpacity={0.15}
            stroke="none"
          />
          <path
            d="M15 9.4 H21.8 L12 21.2 Z"
            fill="#000000"
            fillOpacity={0.26}
            stroke="none"
          />
          {/* Left Crown, Table, and Left Pavilion Highlights */}
          <path
            d="M2.2 9.4 L6 3.5 L9 9.4 Z"
            fill="#FFFFFF"
            fillOpacity={0.44}
            stroke="none"
          />
          <path
            d="M6 3.5 H18 L15 9.4 H9 Z"
            fill="#FFFFFF"
            fillOpacity={0.24}
            stroke="none"
          />
          <path
            d="M9 9.4 H12 V21.2 Z"
            fill="#FFFFFF"
            fillOpacity={0.14}
            stroke="none"
          />
          <path
            d="M7 5 H13.2"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity={0.65}
            strokeWidth={1.2}
          />
        </>
      ) : (
        <>
          <path d="M2.5 9.4 H21.5" strokeWidth={1.85} />
          <path
            d="M6 3.5 L9 9.4 L12 21.2 L15 9.4 L18 3.5"
            strokeWidth={1.75}
          />
        </>
      )}
    </SvgFrame>
  );
};

export const HeartIcon: React.FC<IconProps> = ({
  size,
  className,
  filled = false,
}) => {
  const heartPath =
    "M12 21 C12 21 2.7 15.1 2.7 8.5 C2.7 5.2 5.2 3 8.2 3 C10.1 3 11.4 4 12 5.2 C12.6 4 13.9 3 15.8 3 C18.8 3 21.3 5.2 21.3 8.5 C21.3 15.1 12 21 12 21 Z";

  return (
    <SvgFrame size={size} className={className}>
      <path
        d={heartPath}
        fill={filled ? "currentColor" : "none"}
        stroke={filled ? "none" : "currentColor"}
      />
      {filled ? (
        <>
          <path
            d="M16.2 3.3 C19 3.6 21.3 5.7 21.3 8.5 C21.3 14.3 13.8 19.7 12 21 C14.5 18 18.2 13.2 18.2 8.7 C18.2 6.2 17.4 4.4 16.2 3.3 Z"
            fill="#000000"
            fillOpacity={0.16}
            stroke="none"
          />
          <path
            d="M5.7 8.3 C5.8 6.4 7.1 5.2 8.9 5.1"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity={0.62}
            strokeWidth={1.6}
          />
          <circle
            cx={10.8}
            cy={6.1}
            r={0.75}
            fill="#FFFFFF"
            fillOpacity={0.55}
            stroke="none"
          />
        </>
      ) : (
        <path
          d="M6.4 7.7 C6.7 6.4 7.7 5.6 9 5.6"
          strokeWidth={1.65}
          strokeOpacity={0.7}
        />
      )}
    </SvgFrame>
  );
};

export const InfinityIcon: React.FC<IconProps> = ({
  size,
  className,
  filled = false,
}) => {
  const path =
    "M18.178 8 C20.289 8 22 9.79 22 12 C22 14.21 20.289 16 18.178 16 C16.067 16 14.5 14.5 12 12 C9.5 9.5 7.933 8 5.822 8 C3.711 8 2 9.79 2 12 C2 14.21 3.711 16 5.822 16 C7.933 16 9.5 14.5 12 12 C14.5 9.5 16.067 8 18.178 8 Z";

  return (
    <SvgFrame size={size} className={className}>
      <path d={path} fill="none" strokeWidth={filled ? 2.5 : 2.1} />
    </SvgFrame>
  );
};

export const CrownIcon: React.FC<IconProps> = ({
  size,
  className,
  filled = false,
}) => {
  const maskId = useSanitizedId("crown");
  const crownBody =
    "M3.1 17.8 L2.2 8 C2.1 7.1 3.1 6.6 3.8 7.2 L8.1 10.9 L11.1 4.9 C11.5 4.1 12.5 4.1 12.9 4.9 L15.9 10.9 L20.2 7.2 C20.9 6.6 21.9 7.1 21.8 8 L20.9 17.8 C20.8 18.8 20 19.5 19 19.5 H5 C4 19.5 3.2 18.8 3.1 17.8 Z";

  return (
    <SvgFrame size={size} className={className}>
      {filled && (
        <defs>
          <mask id={maskId}>
            <rect x={0} y={0} width={24} height={24} fill="white" />
            <path
              d="M4.8 16.2 H19.2"
              stroke="black"
              strokeWidth={1.6}
              strokeLinecap="round"
            />
          </mask>
        </defs>
      )}
      <path
        d={crownBody}
        fill={filled ? "currentColor" : "none"}
        stroke={filled ? "none" : "currentColor"}
        mask={filled ? `url(#${maskId})` : undefined}
      />
      {filled ? (
        <>
          <path
            d="M15.9 10.9 L20.2 7.2 C20.9 6.6 21.9 7.1 21.8 8 L20.9 17.8 C20.8 18.8 20 19.5 19 19.5 H14.5 Z"
            fill="#000000"
            fillOpacity={0.16}
            stroke="none"
            mask={`url(#${maskId})`}
          />
          <path
            d="M12 10.8 L13.5 12.5 L12 14.2 L10.5 12.5 Z"
            fill="#FFFFFF"
            fillOpacity={0.55}
            stroke="none"
          />
          <circle cx={7.2} cy={13.2} r={0.85} fill="#FFFFFF" fillOpacity={0.42} stroke="none" />
          <circle cx={16.8} cy={13.2} r={0.85} fill="#FFFFFF" fillOpacity={0.35} stroke="none" />
          <path
            d="M11.4 5.8 L9.6 10.4 M4.2 8.2 L7.3 11"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity={0.48}
            strokeWidth={1.15}
          />
        </>
      ) : (
        <>
          <path d="M5 16 H19" strokeWidth={1.75} />
          <path
            d="M12 11.2 L13.4 12.8 L12 14.4 L10.6 12.8 Z"
            fill="none"
            strokeWidth={1.4}
          />
        </>
      )}
    </SvgFrame>
  );
};

export const StarIcon: React.FC<IconProps> = ({
  size,
  className,
  filled = false,
}) => {
  const starPath =
    "M12 2.6 L14.9 8.5 L21.4 9.4 L16.7 14 L17.8 20.5 L12 17.4 L6.2 20.5 L7.3 14 L2.6 9.4 L9.1 8.5 Z";

  return (
    <SvgFrame size={size} className={className}>
      <path
        d={starPath}
        fill={filled ? "currentColor" : "none"}
        stroke={filled ? "none" : "currentColor"}
      />
      {filled && (
        <>
          <path
            d="M12 2.6 V12.3 L21.4 9.4 L14.9 8.5 Z"
            fill="#000000"
            fillOpacity={0.14}
            stroke="none"
          />
          <path
            d="M12 12.3 L16.7 14 L17.8 20.5 L12 17.4 Z"
            fill="#000000"
            fillOpacity={0.18}
            stroke="none"
          />
          <path
            d="M12 2.6 L9.1 8.5 L2.6 9.4 L12 12.3 Z"
            fill="#FFFFFF"
            fillOpacity={0.28}
            stroke="none"
          />
          <path
            d="M11.5 5.6 L10 8.9 L6.6 9.4"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity={0.58}
            strokeWidth={1.2}
          />
        </>
      )}
    </SvgFrame>
  );
};

// -----------------------------------------------------------------------------
// Audio, Speech & Playback Icons
// -----------------------------------------------------------------------------

export const VolumeIcon: React.FC<IconProps> = ({
  size,
  className,
  filled = false,
  animated = false,
}) => {
  const speaker =
    "M11.2 4.8 L6.6 8.8 H3.6 C2.9 8.8 2.4 9.3 2.4 10 V14 C2.4 14.7 2.9 15.2 3.6 15.2 H6.6 L11.2 19.2 C11.8 19.7 12.5 19.3 12.5 18.5 V5.5 C12.5 4.7 11.8 4.3 11.2 4.8 Z";

  return (
    <SvgFrame size={size} className={className}>
      <path
        d={speaker}
        fill={filled ? "currentColor" : "none"}
        stroke={filled ? "none" : "currentColor"}
      />
      {filled && (
        <>
          <path
            d="M2.4 12.2 H12.5 V18.5 C12.5 19.3 11.8 19.7 11.2 19.2 L6.6 15.2 H3.6 C2.9 15.2 2.4 14.7 2.4 14 Z"
            fill="#000000"
            fillOpacity={0.15}
            stroke="none"
          />
          <path
            d="M4.2 10.1 H6.8 L10.3 7.1"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity={0.46}
            strokeWidth={1.1}
          />
        </>
      )}
      {animated ? (
        <>
          <motion.path
            d="M15.4 9.2 A4 4 0 0 1 15.4 14.8"
            animate={{ opacity: [0.45, 1, 0.45] }}
            transition={{ duration: 1.1, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.path
            d="M18.2 6.6 A7.6 7.6 0 0 1 18.2 17.4"
            animate={{ opacity: [0.3, 1, 0.3] }}
            transition={{
              duration: 1.1,
              repeat: Infinity,
              delay: 0.2,
              ease: "easeInOut",
            }}
          />
        </>
      ) : (
        <>
          <path d="M15.4 9.2 A4 4 0 0 1 15.4 14.8" />
          <path d="M18.2 6.6 A7.6 7.6 0 0 1 18.2 17.4" />
        </>
      )}
    </SvgFrame>
  );
};

export const VolumeOffIcon: React.FC<IconProps> = ({
  size,
  className,
  filled = false,
}) => {
  const speaker =
    "M11.2 4.8 L6.6 8.8 H3.6 C2.9 8.8 2.4 9.3 2.4 10 V14 C2.4 14.7 2.9 15.2 3.6 15.2 H6.6 L11.2 19.2 C11.8 19.7 12.5 19.3 12.5 18.5 V5.5 C12.5 4.7 11.8 4.3 11.2 4.8 Z";

  return (
    <SvgFrame size={size} className={className}>
      <path
        d={speaker}
        fill={filled ? "currentColor" : "none"}
        stroke={filled ? "none" : "currentColor"}
      />
      {filled && (
        <path
          d="M2.4 12.2 H12.5 V18.5 C12.5 19.3 11.8 19.7 11.2 19.2 L6.6 15.2 H3.6 C2.9 15.2 2.4 14.7 2.4 14 Z"
          fill="#000000"
          fillOpacity={0.15}
          stroke="none"
        />
      )}
      <path d="M16 9.5 L21 14.5 M21 9.5 L16 14.5" />
    </SvgFrame>
  );
};

export const TurtleIcon: React.FC<IconProps> = ({
  size,
  className,
  filled = false,
  animated = false,
}) => {
  const maskId = useSanitizedId("turtle");
  const shellPath =
    "M4.2 15.2 C4.2 10.1 7.5 6.6 11.8 6.6 C15.7 6.6 18.5 9.6 18.5 14 V15.2 H4.2 Z";

  return (
    <SvgFrame
      size={size}
      className={className}
      animated={animated}
      animate={{ x: [0, 1.2, 0] }}
      transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
    >
      {filled && (
        <defs>
          <mask id={maskId}>
            <rect x={0} y={0} width={24} height={24} fill="white" />
            <path
              d="M11.6 6.6 V11 M8 15.2 L9.7 11 H13.9 L15.6 15.2"
              stroke="black"
              strokeWidth={1.55}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </mask>
        </defs>
      )}
      <path
        d={shellPath}
        fill={filled ? "currentColor" : "none"}
        stroke={filled ? "none" : "currentColor"}
        mask={filled ? `url(#${maskId})` : undefined}
      />
      {filled ? (
        <path
          d="M6.4 11.8 C7.3 9.4 9.2 8.1 11.3 8"
          fill="none"
          stroke="#FFFFFF"
          strokeOpacity={0.45}
          strokeWidth={1.15}
        />
      ) : (
        <path
          d="M11.6 6.6 V11 M8 15.2 L9.7 11 H13.9 L15.6 15.2"
          strokeWidth={1.65}
        />
      )}
      <path
        d="M18.2 12.2 C19.4 11 21.5 11.3 21.9 12.9 C22.2 14.4 21 15.4 19.3 15.4 H18"
        fill={filled ? "currentColor" : "none"}
      />
      <circle cx={20.2} cy={13.1} r={0.6} fill="currentColor" stroke="none" />
      <path d="M7 15.2 V18 M15.4 15.2 V18 M4.2 14.6 L2.4 13.8" />
    </SvgFrame>
  );
};

export const PlayIcon: React.FC<IconProps> = ({
  size,
  className,
  filled = false,
}) => (
  <SvgFrame size={size} className={className}>
    <path
      d="M6.5 4.8 C6.5 3.8 7.6 3.2 8.5 3.8 L19.8 10.9 C20.6 11.4 20.6 12.6 19.8 13.1 L8.5 20.2 C7.6 20.8 6.5 20.2 6.5 19.2 Z"
      fill={filled ? "currentColor" : "none"}
      stroke={filled ? "none" : "currentColor"}
    />
    {filled && (
      <>
        <path
          d="M6.5 12 H20.4 C20.4 12.5 20.2 12.9 19.8 13.1 L8.5 20.2 C7.6 20.8 6.5 20.2 6.5 19.2 Z"
          fill="#000000"
          fillOpacity={0.14}
          stroke="none"
        />
        <path
          d="M8.1 6.4 V11.4 M9 5.9 L15.2 9.8"
          fill="none"
          stroke="#FFFFFF"
          strokeOpacity={0.48}
          strokeWidth={1.15}
        />
      </>
    )}
  </SvgFrame>
);

export const SquareIcon: React.FC<IconProps> = ({
  size,
  className,
  filled = false,
}) => (
  <SvgFrame size={size} className={className}>
    <rect
      x={4.5}
      y={4.5}
      width={15}
      height={15}
      rx={3.4}
      fill={filled ? "currentColor" : "none"}
      stroke={filled ? "none" : "currentColor"}
    />
    {filled && (
      <>
        <rect
          x={4.5}
          y={13}
          width={15}
          height={6.5}
          rx={2.5}
          fill="#000000"
          fillOpacity={0.14}
          stroke="none"
        />
        <path
          d="M7.2 6.6 H16.8"
          fill="none"
          stroke="#FFFFFF"
          strokeOpacity={0.42}
          strokeWidth={1.15}
        />
      </>
    )}
  </SvgFrame>
);

export const RotateCcwIcon: React.FC<IconProps> = ({
  size,
  className,
  filled = false,
}) => (
  <SvgFrame size={size} className={className}>
    <path
      d="M4.5 12 A7.5 7.5 0 1 0 6.8 6.6 L4 9.2"
      strokeWidth={filled ? 2.4 : 2}
    />
    <path d="M4 4.5 V9.2 H8.7" strokeWidth={filled ? 2.4 : 2} />
  </SvgFrame>
);

// -----------------------------------------------------------------------------
// Feedback, Status & Badges
// -----------------------------------------------------------------------------

export const CheckIcon: React.FC<IconProps> = ({
  size,
  className,
  filled = false,
}) => (
  <SvgFrame size={size} className={className}>
    <path
      d="M4.5 12.5 L9.5 17.5 L19.5 6.5"
      strokeWidth={filled ? 2.7 : 2.2}
    />
  </SvgFrame>
);

export const CheckCircleIcon: React.FC<IconProps> = ({
  size,
  className,
  filled = false,
}) => {
  const maskId = useSanitizedId("check-circle");
  const clipId = useSanitizedId("check-circle-clip");
  return (
    <SvgFrame size={size} className={className}>
      {filled && (
        <defs>
          <mask id={maskId}>
            <rect x={0} y={0} width={24} height={24} fill="white" />
            <path
              d="M8.1 12.3 L10.8 15 L16.2 9.4"
              stroke="black"
              strokeWidth={2.35}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </mask>
          <clipPath id={clipId}>
            <circle cx={12} cy={12} r={10.2} />
          </clipPath>
        </defs>
      )}
      <circle
        cx={12}
        cy={12}
        r={filled ? 10.2 : 9.5}
        fill={filled ? "currentColor" : "none"}
        stroke={filled ? "none" : "currentColor"}
        mask={filled ? `url(#${maskId})` : undefined}
      />
      {filled ? (
        <>
          <g clipPath={`url(#${clipId})`} mask={`url(#${maskId})`}>
            <path
              d="M23 5 V23 H5 C13.5 21.5 19.5 15.5 23 5 Z"
              fill="#000000"
              fillOpacity={0.15}
              stroke="none"
            />
          </g>
          <path
            d="M5.6 7.4 A8.2 8.2 0 0 1 15 4.4"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity={0.48}
            strokeWidth={1.25}
          />
        </>
      ) : (
        <path d="M8.2 12.3 L10.8 14.9 L16 9.5" strokeWidth={2.2} />
      )}
    </SvgFrame>
  );
};

export const XIcon: React.FC<IconProps> = ({
  size,
  className,
  filled = false,
}) => (
  <SvgFrame size={size} className={className}>
    <path d="M6 6 L18 18 M18 6 L6 18" strokeWidth={filled ? 2.6 : 2.2} />
  </SvgFrame>
);

export const XCircleIcon: React.FC<IconProps> = ({
  size,
  className,
  filled = false,
}) => {
  const maskId = useSanitizedId("x-circle");
  const clipId = useSanitizedId("x-circle-clip");
  return (
    <SvgFrame size={size} className={className}>
      {filled && (
        <defs>
          <mask id={maskId}>
            <rect x={0} y={0} width={24} height={24} fill="white" />
            <path
              d="M8.8 8.8 L15.2 15.2 M15.2 8.8 L8.8 15.2"
              stroke="black"
              strokeWidth={2.25}
              strokeLinecap="round"
            />
          </mask>
          <clipPath id={clipId}>
            <circle cx={12} cy={12} r={10.2} />
          </clipPath>
        </defs>
      )}
      <circle
        cx={12}
        cy={12}
        r={filled ? 10.2 : 9.5}
        fill={filled ? "currentColor" : "none"}
        stroke={filled ? "none" : "currentColor"}
        mask={filled ? `url(#${maskId})` : undefined}
      />
      {filled ? (
        <>
          <g clipPath={`url(#${clipId})`} mask={`url(#${maskId})`}>
            <path
              d="M23 5 V23 H5 C13.5 21.5 19.5 15.5 23 5 Z"
              fill="#000000"
              fillOpacity={0.15}
              stroke="none"
            />
          </g>
          <path
            d="M5.6 7.4 A8.2 8.2 0 0 1 15 4.4"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity={0.48}
            strokeWidth={1.25}
          />
        </>
      ) : (
        <path d="M9 9 L15 15 M15 9 L9 15" strokeWidth={2.1} />
      )}
    </SvgFrame>
  );
};

export const LockIcon: React.FC<IconProps> = ({
  size,
  className,
  filled = false,
}) => {
  const maskId = useSanitizedId("lock");
  return (
    <SvgFrame size={size} className={className}>
      {filled && (
        <defs>
          <mask id={maskId}>
            <rect x={0} y={0} width={24} height={24} fill="white" />
            <circle cx={12} cy={15} r={1.45} fill="black" />
            <path
              d="M12 16.1 V18.4"
              stroke="black"
              strokeWidth={1.75}
              strokeLinecap="round"
            />
          </mask>
        </defs>
      )}
      <path d="M7.8 10.2 V7.2 A4.2 4.2 0 0 1 16.2 7.2 V10.2" />
      <rect
        x={4}
        y={10.2}
        width={16}
        height={11.2}
        rx={3}
        fill={filled ? "currentColor" : "none"}
        stroke={filled ? "none" : "currentColor"}
        mask={filled ? `url(#${maskId})` : undefined}
      />
      {filled ? (
        <>
          <rect
            x={13.5}
            y={10.2}
            width={6.5}
            height={11.2}
            rx={2.5}
            fill="#000000"
            fillOpacity={0.14}
            stroke="none"
            mask={`url(#${maskId})`}
          />
          <path
            d="M6.2 11.6 H16.5"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity={0.44}
            strokeWidth={1.1}
          />
        </>
      ) : (
        <>
          <circle cx={12} cy={15.2} r={1.1} fill="currentColor" stroke="none" />
          <path d="M12 16 V18" strokeWidth={1.75} />
        </>
      )}
    </SvgFrame>
  );
};

export const ArrowUpCircleIcon: React.FC<IconProps> = ({
  size,
  className,
  filled = false,
}) => {
  const maskId = useSanitizedId("arrow-up-circle");
  const clipId = useSanitizedId("arrow-up-circle-clip");
  return (
    <SvgFrame size={size} className={className}>
      {filled && (
        <defs>
          <mask id={maskId}>
            <rect x={0} y={0} width={24} height={24} fill="white" />
            <path
              d="M12 16.2 V7.8 M8.4 11.4 L12 7.8 L15.6 11.4"
              stroke="black"
              strokeWidth={2.25}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </mask>
          <clipPath id={clipId}>
            <circle cx={12} cy={12} r={10.2} />
          </clipPath>
        </defs>
      )}
      <circle
        cx={12}
        cy={12}
        r={filled ? 10.2 : 9.5}
        fill={filled ? "currentColor" : "none"}
        stroke={filled ? "none" : "currentColor"}
        mask={filled ? `url(#${maskId})` : undefined}
      />
      {filled ? (
        <>
          <g clipPath={`url(#${clipId})`} mask={`url(#${maskId})`}>
            <path
              d="M23 5 V23 H5 C13.5 21.5 19.5 15.5 23 5 Z"
              fill="#000000"
              fillOpacity={0.15}
              stroke="none"
            />
          </g>
          <path
            d="M5.6 7.4 A8.2 8.2 0 0 1 15 4.4"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity={0.48}
            strokeWidth={1.25}
          />
        </>
      ) : (
        <path d="M12 16 V8 M8.5 11.5 L12 8 L15.5 11.5" />
      )}
    </SvgFrame>
  );
};

export const AlertCircleIcon: React.FC<IconProps> = ({
  size,
  className,
  filled = false,
}) => {
  const maskId = useSanitizedId("alert-circle");
  const clipId = useSanitizedId("alert-circle-clip");
  return (
    <SvgFrame size={size} className={className}>
      {filled && (
        <defs>
          <mask id={maskId}>
            <rect x={0} y={0} width={24} height={24} fill="white" />
            <path
              d="M12 7.2 V12.6"
              stroke="black"
              strokeWidth={2.3}
              strokeLinecap="round"
            />
            <circle cx={12} cy={16.2} r={1.25} fill="black" />
          </mask>
          <clipPath id={clipId}>
            <circle cx={12} cy={12} r={10.2} />
          </clipPath>
        </defs>
      )}
      <circle
        cx={12}
        cy={12}
        r={filled ? 10.2 : 9.5}
        fill={filled ? "currentColor" : "none"}
        stroke={filled ? "none" : "currentColor"}
        mask={filled ? `url(#${maskId})` : undefined}
      />
      {filled ? (
        <>
          <g clipPath={`url(#${clipId})`} mask={`url(#${maskId})`}>
            <path
              d="M23 5 V23 H5 C13.5 21.5 19.5 15.5 23 5 Z"
              fill="#000000"
              fillOpacity={0.15}
              stroke="none"
            />
          </g>
          <path
            d="M5.6 7.4 A8.2 8.2 0 0 1 15 4.4"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity={0.48}
            strokeWidth={1.25}
          />
        </>
      ) : (
        <>
          <path d="M12 7.5 V12.5" strokeWidth={2.1} />
          <circle cx={12} cy={16} r={1.05} fill="currentColor" stroke="none" />
        </>
      )}
    </SvgFrame>
  );
};

export const HelpCircleIcon: React.FC<IconProps> = ({
  size,
  className,
  filled = false,
}) => {
  const maskId = useSanitizedId("help-circle");
  const clipId = useSanitizedId("help-circle-clip");
  const questionCurve =
    "M9.4 9.2 C9.7 7.7 10.8 7 12.1 7 C13.7 7 14.8 8 14.8 9.3 C14.8 10.5 13.8 11.1 12.8 11.7 C12.2 12.1 12 12.5 12 13.3";

  return (
    <SvgFrame size={size} className={className}>
      {filled && (
        <defs>
          <mask id={maskId}>
            <rect x={0} y={0} width={24} height={24} fill="white" />
            <path
              d={questionCurve}
              stroke="black"
              strokeWidth={2.15}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx={12} cy={16.5} r={1.2} fill="black" />
          </mask>
          <clipPath id={clipId}>
            <circle cx={12} cy={12} r={10.2} />
          </clipPath>
        </defs>
      )}
      <circle
        cx={12}
        cy={12}
        r={filled ? 10.2 : 9.5}
        fill={filled ? "currentColor" : "none"}
        stroke={filled ? "none" : "currentColor"}
        mask={filled ? `url(#${maskId})` : undefined}
      />
      {filled ? (
        <>
          <g clipPath={`url(#${clipId})`} mask={`url(#${maskId})`}>
            <path
              d="M23 5 V23 H5 C13.5 21.5 19.5 15.5 23 5 Z"
              fill="#000000"
              fillOpacity={0.15}
              stroke="none"
            />
          </g>
          <path
            d="M5.6 7.4 A8.2 8.2 0 0 1 15 4.4"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity={0.48}
            strokeWidth={1.25}
          />
        </>
      ) : (
        <>
          <path d={questionCurve} />
          <circle cx={12} cy={16.3} r={1} fill="currentColor" stroke="none" />
        </>
      )}
    </SvgFrame>
  );
};

// -----------------------------------------------------------------------------
// Time, Study & Cognitive Icons
// -----------------------------------------------------------------------------

export const ClockIcon: React.FC<IconProps> = ({
  size,
  className,
  filled = false,
}) => {
  const maskId = useSanitizedId("clock");
  const clipId = useSanitizedId("clock-clip");
  return (
    <SvgFrame size={size} className={className}>
      {filled && (
        <defs>
          <mask id={maskId}>
            <rect x={0} y={0} width={24} height={24} fill="white" />
            <path
              d="M12 6.8 V12 L15.6 14.2"
              stroke="black"
              strokeWidth={2.15}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </mask>
          <clipPath id={clipId}>
            <circle cx={12} cy={12} r={10.2} />
          </clipPath>
        </defs>
      )}
      <circle
        cx={12}
        cy={12}
        r={filled ? 10.2 : 9.5}
        fill={filled ? "currentColor" : "none"}
        stroke={filled ? "none" : "currentColor"}
        mask={filled ? `url(#${maskId})` : undefined}
      />
      {filled ? (
        <>
          <g clipPath={`url(#${clipId})`} mask={`url(#${maskId})`}>
            <path
              d="M23 5 V23 H5 C13.5 21.5 19.5 15.5 23 5 Z"
              fill="#000000"
              fillOpacity={0.15}
              stroke="none"
            />
          </g>
          <path
            d="M5.6 7.4 A8.2 8.2 0 0 1 15 4.4"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity={0.48}
            strokeWidth={1.25}
          />
        </>
      ) : (
        <path d="M12 7 V12 L15.5 14" />
      )}
    </SvgFrame>
  );
};

export const TimerIcon: React.FC<IconProps> = ({
  size,
  className,
  filled = false,
}) => {
  const maskId = useSanitizedId("timer");
  const clipId = useSanitizedId("timer-clip");
  return (
    <SvgFrame size={size} className={className}>
      {filled && (
        <defs>
          <mask id={maskId}>
            <rect x={0} y={0} width={24} height={24} fill="white" />
            <path
              d="M12 13.4 L15.4 10"
              stroke="black"
              strokeWidth={2.15}
              strokeLinecap="round"
            />
            <circle cx={12} cy={13.4} r={1.15} fill="black" />
          </mask>
          <clipPath id={clipId}>
            <circle cx={12} cy={13.4} r={8.5} />
          </clipPath>
        </defs>
      )}
      <path d="M9.8 2.5 H14.2 M12 2.5 V4.9 M18.3 6.9 L20.1 5.1" />
      <circle
        cx={12}
        cy={13.4}
        r={filled ? 8.5 : 8}
        fill={filled ? "currentColor" : "none"}
        stroke={filled ? "none" : "currentColor"}
        mask={filled ? `url(#${maskId})` : undefined}
      />
      {filled ? (
        <>
          <g clipPath={`url(#${clipId})`} mask={`url(#${maskId})`}>
            <path
              d="M21.2 7.6 V22.5 H6.2 C13.3 21.2 18.3 16.2 21.2 7.6 Z"
              fill="#000000"
              fillOpacity={0.15}
              stroke="none"
            />
          </g>
          <path
            d="M6.6 9.6 A6.8 6.8 0 0 1 14.5 7.1"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity={0.48}
            strokeWidth={1.15}
          />
        </>
      ) : (
        <path d="M12 13.2 L15.2 10" />
      )}
    </SvgFrame>
  );
};

export const AwardIcon: React.FC<IconProps> = ({
  size,
  className,
  filled = false,
}) => {
  const maskId = useSanitizedId("award");
  const clipId = useSanitizedId("award-clip");
  return (
    <SvgFrame size={size} className={className}>
      {filled && (
        <defs>
          <mask id={maskId}>
            <rect x={0} y={0} width={24} height={24} fill="white" />
            <circle cx={12} cy={9.2} r={2.9} stroke="black" strokeWidth={1.6} />
          </mask>
          <clipPath id={clipId}>
            <circle cx={12} cy={9.2} r={6.7} />
          </clipPath>
        </defs>
      )}
      <path
        d="M8.3 14.4 L7 21.4 L12 18.8 L17 21.4 L15.7 14.4"
        fill={filled ? "currentColor" : "none"}
        fillOpacity={filled ? 0.78 : 0}
        stroke={filled ? "none" : "currentColor"}
      />
      <circle
        cx={12}
        cy={9.2}
        r={filled ? 6.7 : 6.2}
        fill={filled ? "currentColor" : "none"}
        stroke={filled ? "none" : "currentColor"}
        mask={filled ? `url(#${maskId})` : undefined}
      />
      {filled ? (
        <>
          <g clipPath={`url(#${clipId})`} mask={`url(#${maskId})`}>
            <path
              d="M19.2 4.6 V16.4 H7.4 C13 15.4 17 11.4 19.2 4.6 Z"
              fill="#000000"
              fillOpacity={0.16}
              stroke="none"
            />
          </g>
          <path
            d="M7.6 6.2 A5.2 5.2 0 0 1 14 4.4"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity={0.5}
            strokeWidth={1.15}
          />
        </>
      ) : (
        <circle cx={12} cy={9.2} r={2.9} strokeWidth={1.65} />
      )}
    </SvgFrame>
  );
};

export const BrainIcon: React.FC<IconProps> = ({
  size,
  className,
  filled = false,
}) => {
  const maskId = useSanitizedId("brain");
  const outer =
    "M12 4.8 C10.3 3.3 7.3 3.8 6.3 6 C4.1 6.6 3.1 8.8 3.7 10.9 C2.5 12.6 3.1 15.2 5.2 16.4 C5.4 18.8 7.5 20.4 10 20.1 C10.9 20 11.6 19.5 12 18.8 C12.4 19.5 13.1 20 14 20.1 C16.5 20.4 18.6 18.8 18.8 16.4 C20.9 15.2 21.5 12.6 20.3 10.9 C20.9 8.8 19.9 6.6 17.7 6 C16.7 3.8 13.7 3.3 12 4.8 Z";
  const folds =
    "M12 4.8 V18.8 M7.1 9.2 C8.4 9.2 9.2 10 9.2 11.2 M16.9 9.2 C15.6 9.2 14.8 10 14.8 11.2 M7.6 14.8 C8.9 14.8 9.7 14 9.9 13 M16.4 14.8 C15.1 14.8 14.3 14 14.1 13";

  return (
    <SvgFrame size={size} className={className}>
      {filled && (
        <defs>
          <mask id={maskId}>
            <rect x={0} y={0} width={24} height={24} fill="white" />
            <path
              d={folds}
              stroke="black"
              strokeWidth={1.65}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </mask>
        </defs>
      )}
      <path
        d={outer}
        fill={filled ? "currentColor" : "none"}
        stroke={filled ? "none" : "currentColor"}
        mask={filled ? `url(#${maskId})` : undefined}
      />
      {filled ? (
        <>
          <path
            d="M12 4.8 C13.7 3.3 16.7 3.8 17.7 6 C19.9 6.6 20.9 8.8 20.3 10.9 C21.5 12.6 20.9 15.2 18.8 16.4 C18.6 18.8 16.5 20.4 14 20.1 C13.1 20 12.4 19.5 12 18.8 Z"
            fill="#000000"
            fillOpacity={0.14}
            stroke="none"
            mask={`url(#${maskId})`}
          />
          <path
            d="M7.6 5.9 C8.7 5.2 10 5.3 10.7 6.1 M5.1 10 C5.2 8.7 6 7.8 7 7.5"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity={0.44}
            strokeWidth={1.15}
          />
        </>
      ) : (
        <path d={folds} strokeWidth={1.7} />
      )}
    </SvgFrame>
  );
};

export const ZapIcon: React.FC<IconProps> = ({
  size,
  className,
  filled = false,
}) => {
  return (
    <SvgFrame size={size} className={className}>
      <path
        d="M13.4 2.2 L4.4 13.4 H11.2 L9.9 21.8 L19.6 10.4 H12.8 Z"
        fill={filled ? "currentColor" : "none"}
        stroke={filled ? "none" : "currentColor"}
      />
      {filled && (
        <>
          <path
            d="M12.8 10.4 H19.6 L9.9 21.8 L11.2 13.4 Z"
            fill="#000000"
            fillOpacity={0.15}
            stroke="none"
          />
          <path
            d="M13.4 2.2 L12.8 10.4 H11.2 L4.4 13.4 Z"
            fill="#FFFFFF"
            fillOpacity={0.28}
            stroke="none"
          />
          <path
            d="M12 4.9 L7.1 11.4 H10.6"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity={0.55}
            strokeWidth={1.2}
          />
        </>
      )}
    </SvgFrame>
  );
};

export const LightbulbIcon: React.FC<IconProps> = ({
  size,
  className,
  filled = false,
}) => {
  const maskId = useSanitizedId("bulb");
  const bulb =
    "M8.8 14.6 C6.9 13.5 5.6 11.5 5.6 9.2 C5.6 5.5 8.5 2.6 12 2.6 C15.5 2.6 18.4 5.5 18.4 9.2 C18.4 11.5 17.1 13.5 15.2 14.6 C14.6 15 14.3 15.6 14.3 16.3 V17.2 H9.7 V16.3 C9.7 15.6 9.4 15 8.8 14.6 Z";

  return (
    <SvgFrame size={size} className={className}>
      {filled && (
        <defs>
          <mask id={maskId}>
            <rect x={0} y={0} width={24} height={24} fill="white" />
            <path
              d="M10.3 9.4 L12 11.5 L13.7 9.4 M12 11.5 V17"
              stroke="black"
              strokeWidth={1.6}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </mask>
        </defs>
      )}
      <path
        d={bulb}
        fill={filled ? "currentColor" : "none"}
        stroke={filled ? "none" : "currentColor"}
        mask={filled ? `url(#${maskId})` : undefined}
      />
      {filled ? (
        <>
          <path
            d="M15.8 4.4 C17.4 5.6 18.4 7.3 18.4 9.2 C18.4 11.5 17.1 13.5 15.2 14.6 C14.6 15 14.3 15.6 14.3 16.3 V17.2 H12.4 C12.8 15.4 15.6 12.7 15.6 9.2 C15.6 7.3 15.7 5.7 15.8 4.4 Z"
            fill="#000000"
            fillOpacity={0.14}
            stroke="none"
            mask={`url(#${maskId})`}
          />
          <path
            d="M7.8 7.5 C8.4 5.6 9.8 4.6 11.6 4.4"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity={0.5}
            strokeWidth={1.2}
          />
        </>
      ) : (
        <path
          d="M10.4 9.5 L12 11.5 L13.6 9.5 M12 11.5 V16.8"
          strokeWidth={1.65}
        />
      )}
      <path d="M9.6 19.3 H14.4 M10.6 21.3 H13.4" />
    </SvgFrame>
  );
};

// -----------------------------------------------------------------------------
// Files, Controls & Utility Icons
// -----------------------------------------------------------------------------

export const SearchIcon: React.FC<IconProps> = ({
  size,
  className,
  filled = false,
}) => (
  <SvgFrame size={size} className={className}>
    <circle
      cx={10.5}
      cy={10.5}
      r={6.8}
      fill={filled ? "currentColor" : "none"}
      fillOpacity={filled ? 0.2 : 0}
    />
    <path d="M15.6 15.6 L20.5 20.5" strokeWidth={2.3} />
  </SvgFrame>
);

export const DownloadIcon: React.FC<IconProps> = ({
  size,
  className,
  animated = false,
}) => (
  <SvgFrame
    size={size}
    className={className}
    animated={animated}
    animate={{ y: [0, 1.5, 0] }}
    transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
  >
    <path d="M4 15.5 V18.5 C4 19.6 4.9 20.5 6 20.5 H18 C19.1 20.5 20 19.6 20 18.5 V15.5" />
    <path d="M12 3.5 V15 M7.8 11 L12 15.2 L16.2 11" />
  </SvgFrame>
);

export const UploadIcon: React.FC<IconProps> = ({ size, className }) => (
  <SvgFrame size={size} className={className}>
    <path d="M4 15.5 V18.5 C4 19.6 4.9 20.5 6 20.5 H18 C19.1 20.5 20 19.6 20 18.5 V15.5" />
    <path d="M12 15 V3.5 M7.8 7.5 L12 3.3 L16.2 7.5" />
  </SvgFrame>
);

export const FolderOpenIcon: React.FC<IconProps> = ({
  size,
  className,
  filled = false,
}) => (
  <SvgFrame size={size} className={className}>
    <path d="M3 18.5 V7 C3 5.9 3.9 5 5 5 H9.1 C9.8 5 10.4 5.3 10.8 5.8 L12 7.4 H18.5 C19.6 7.4 20.5 8.3 20.5 9.4 V10.5" />
    <path
      d="M2.9 18.8 L5 11.6 C5.3 10.7 6.1 10 7.1 10 H20 C21.2 10 21.9 11.1 21.6 12.2 L19.6 18.8 C19.3 19.7 18.5 20.3 17.5 20.3 H4.3 C3.4 20.3 2.6 19.6 2.9 18.8 Z"
      fill={filled ? "currentColor" : "none"}
      stroke={filled ? "none" : "currentColor"}
    />
    {filled && (
      <>
        <path
          d="M15.4 10 H20 C21.2 10 21.9 11.1 21.6 12.2 L19.6 18.8 C19.3 19.7 18.5 20.3 17.5 20.3 H12.6 C14 19.2 14.9 14.5 15.4 10 Z"
          fill="#000000"
          fillOpacity={0.14}
          stroke="none"
        />
        <path
          d="M6.4 11.5 H17.2"
          fill="none"
          stroke="#FFFFFF"
          strokeOpacity={0.44}
          strokeWidth={1.1}
        />
      </>
    )}
  </SvgFrame>
);

export const TrashIcon: React.FC<IconProps> = ({
  size,
  className,
  filled = false,
}) => {
  const maskId = useSanitizedId("trash");
  const binPath =
    "M5.8 6.4 L6.9 19.3 C7 20.4 7.9 21.2 9 21.2 H15 C16.1 21.2 17 20.4 17.1 19.3 L18.2 6.4 Z";

  return (
    <SvgFrame size={size} className={className}>
      {filled && (
        <defs>
          <mask id={maskId}>
            <rect x={0} y={0} width={24} height={24} fill="white" />
            <path
              d="M10.1 10.4 V17.1 M13.9 10.4 V17.1"
              stroke="black"
              strokeWidth={1.75}
              strokeLinecap="round"
            />
          </mask>
        </defs>
      )}
      <path d="M4.5 6.4 H19.5 M9.5 6.4 V4.4 C9.5 3.8 10 3.4 10.6 3.4 H13.4 C14 3.4 14.5 3.8 14.5 4.4 V6.4" />
      <path
        d={binPath}
        fill={filled ? "currentColor" : "none"}
        stroke={filled ? "none" : "currentColor"}
        mask={filled ? `url(#${maskId})` : undefined}
      />
      {filled ? (
        <path
          d="M13.8 6.4 H18.2 L17.1 19.3 C17 20.4 16.1 21.2 15 21.2 H12.4 C13.3 20.2 13.7 13.5 13.8 6.4 Z"
          fill="#000000"
          fillOpacity={0.14}
          stroke="none"
          mask={`url(#${maskId})`}
        />
      ) : (
        <path d="M10.2 10.5 V16.8 M13.8 10.5 V16.8" strokeWidth={1.8} />
      )}
    </SvgFrame>
  );
};

export const HardDriveIcon: React.FC<IconProps> = ({
  size,
  className,
  filled = false,
}) => {
  const maskId = useSanitizedId("hard-drive");
  return (
    <SvgFrame size={size} className={className}>
      {filled && (
        <defs>
          <mask id={maskId}>
            <rect x={0} y={0} width={24} height={24} fill="white" />
            <path
              d="M6.4 16.4 H10.2"
              stroke="black"
              strokeWidth={1.8}
              strokeLinecap="round"
            />
            <circle cx={14} cy={16.4} r={0.95} fill="black" />
            <circle cx={17.3} cy={16.4} r={0.95} fill="black" />
          </mask>
        </defs>
      )}
      <path
        d="M3.5 13 L5.7 6.2 C6 5.2 6.9 4.5 8 4.5 H16 C17.1 4.5 18 5.2 18.3 6.2 L20.5 13"
        fill="none"
      />
      <rect
        x={2.8}
        y={12.8}
        width={18.4}
        height={7}
        rx={2.2}
        fill={filled ? "currentColor" : "none"}
        stroke={filled ? "none" : "currentColor"}
        mask={filled ? `url(#${maskId})` : undefined}
      />
      {filled ? (
        <path
          d="M4.8 14 H19.2"
          fill="none"
          stroke="#FFFFFF"
          strokeOpacity={0.42}
          strokeWidth={1.05}
        />
      ) : (
        <>
          <path d="M6.5 16.2 H10.2" strokeWidth={1.8} />
          <circle cx={14} cy={16.2} r={0.85} fill="currentColor" stroke="none" />
          <circle cx={17.2} cy={16.2} r={0.85} fill="currentColor" stroke="none" />
        </>
      )}
    </SvgFrame>
  );
};

export const FileJsonIcon: React.FC<IconProps> = ({
  size,
  className,
  filled = false,
}) => {
  const maskId = useSanitizedId("file-json");
  const docBody =
    "M6.2 2.8 H14.3 L19.4 7.9 V19.5 C19.4 20.5 18.6 21.3 17.6 21.3 H6.4 C5.4 21.3 4.6 20.5 4.6 19.5 V4.6 C4.6 3.6 5.4 2.8 6.2 2.8 Z";
  const braces =
    "M10.2 11.3 C9.3 11.3 9 11.9 9 12.6 C9 13.3 8.4 13.7 8 13.7 C8.4 13.7 9 14.1 9 14.8 C9 15.5 9.3 16.1 10.2 16.1 M13.8 11.3 C14.7 11.3 15 11.9 15 12.6 C15 13.3 15.6 13.7 16 13.7 C15.6 13.7 15 14.1 15 14.8 C15 15.5 14.7 16.1 13.8 16.1";

  return (
    <SvgFrame size={size} className={className}>
      {filled && (
        <defs>
          <mask id={maskId}>
            <rect x={0} y={0} width={24} height={24} fill="white" />
            <path
              d="M14.1 2.8 V8 H19.4"
              stroke="black"
              strokeWidth={1.6}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d={braces}
              stroke="black"
              strokeWidth={1.8}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </mask>
        </defs>
      )}
      <path
        d={docBody}
        fill={filled ? "currentColor" : "none"}
        stroke={filled ? "none" : "currentColor"}
        mask={filled ? `url(#${maskId})` : undefined}
      />
      {filled ? (
        <>
          <path
            d="M14.3 2.8 L19.4 7.9 H14.3 Z"
            fill="#FFFFFF"
            fillOpacity={0.34}
            stroke="none"
          />
          <path
            d="M6.6 4.4 H12.4"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity={0.44}
            strokeWidth={1.1}
          />
        </>
      ) : (
        <>
          <path d="M14 3.2 V8 H18.8" />
          <path d={braces} strokeWidth={1.75} />
        </>
      )}
    </SvgFrame>
  );
};

export const EyeIcon: React.FC<IconProps> = ({
  size,
  className,
  filled = false,
}) => {
  const maskId = useSanitizedId("eye");
  const almond =
    "M2.1 12 C4.5 7.2 8 5.1 12 5.1 C16 5.1 19.5 7.2 21.9 12 C19.5 16.8 16 18.9 12 18.9 C8 18.9 4.5 16.8 2.1 12 Z";

  return (
    <SvgFrame size={size} className={className}>
      {filled && (
        <defs>
          <mask id={maskId}>
            <rect x={0} y={0} width={24} height={24} fill="white" />
            <circle cx={12} cy={12} r={3.8} fill="black" />
            <circle cx={12} cy={12} r={1.7} fill="white" />
          </mask>
        </defs>
      )}
      <path
        d={almond}
        fill={filled ? "currentColor" : "none"}
        stroke={filled ? "none" : "currentColor"}
        mask={filled ? `url(#${maskId})` : undefined}
      />
      {filled ? (
        <path
          d="M5.6 9.3 C7.6 7.5 9.8 6.7 12.4 6.7"
          fill="none"
          stroke="#FFFFFF"
          strokeOpacity={0.45}
          strokeWidth={1.15}
        />
      ) : (
        <circle cx={12} cy={12} r={3} fill="none" />
      )}
    </SvgFrame>
  );
};

export const EyeOffIcon: React.FC<IconProps> = ({ size, className }) => (
  <SvgFrame size={size} className={className}>
    <path d="M9.9 5.8 C10.6 5.6 11.3 5.5 12 5.5 C15.9 5.5 19.2 7.5 21.5 12 C20.7 13.6 19.6 15 18.3 16" />
    <path d="M6.2 7.6 C4.6 8.8 3.4 10.3 2.5 12 C4.8 16.5 8.1 18.5 12 18.5 C13.4 18.5 14.8 18.2 16 17.7" />
    <path d="M9.8 9.9 A3 3 0 0 0 14.1 14.2" />
    <path d="M3.2 3.2 L20.8 20.8" />
  </SvgFrame>
);

export const KeyboardIcon: React.FC<IconProps> = ({
  size,
  className,
  filled = false,
}) => {
  const maskId = useSanitizedId("keyboard");
  const keys =
    "M6.5 10 H7.5 M10.2 10 H11.2 M13.8 10 H14.8 M17.5 10 H17.6 M7.5 14.2 H16.5";

  return (
    <SvgFrame size={size} className={className}>
      {filled && (
        <defs>
          <mask id={maskId}>
            <rect x={0} y={0} width={24} height={24} fill="white" />
            <path
              d={keys}
              stroke="black"
              strokeWidth={2}
              strokeLinecap="round"
            />
          </mask>
        </defs>
      )}
      <rect
        x={2.1}
        y={5.6}
        width={19.8}
        height={12.8}
        rx={3}
        fill={filled ? "currentColor" : "none"}
        stroke={filled ? "none" : "currentColor"}
        mask={filled ? `url(#${maskId})` : undefined}
      />
      {filled ? (
        <>
          <rect
            x={2.1}
            y={14.6}
            width={19.8}
            height={3.8}
            rx={2}
            fill="#000000"
            fillOpacity={0.14}
            stroke="none"
            mask={`url(#${maskId})`}
          />
          <path
            d="M4.5 7.2 H19.5"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity={0.42}
            strokeWidth={1.05}
          />
        </>
      ) : (
        <path d={keys} strokeWidth={2} />
      )}
    </SvgFrame>
  );
};

export const MoreHorizontalIcon: React.FC<IconProps> = ({
  size,
  className,
  filled = false,
}) => {
  const fillVal = filled ? "currentColor" : "none";
  return (
    <SvgFrame size={size} className={className}>
      <circle cx={5.5} cy={12} r={1.6} fill={fillVal} strokeWidth={1.8} />
      <circle cx={12} cy={12} r={1.6} fill={fillVal} strokeWidth={1.8} />
      <circle cx={18.5} cy={12} r={1.6} fill={fillVal} strokeWidth={1.8} />
    </SvgFrame>
  );
};

// -----------------------------------------------------------------------------
// Theme & Directional Icons
// -----------------------------------------------------------------------------

export const SunIcon: React.FC<IconProps> = ({
  size,
  className,
  filled = false,
}) => {
  const clipId = useSanitizedId("sun-clip");
  return (
    <SvgFrame size={size} className={className}>
      {filled && (
        <defs>
          <clipPath id={clipId}>
            <circle cx={12} cy={12} r={4.6} />
          </clipPath>
        </defs>
      )}
      <circle
        cx={12}
        cy={12}
        r={filled ? 4.6 : 4.2}
        fill={filled ? "currentColor" : "none"}
        stroke={filled ? "none" : "currentColor"}
      />
      {filled && (
        <>
          <g clipPath={`url(#${clipId})`}>
            <path
              d="M17 8.8 V17 H8.8 C12.7 16.3 15.4 13.6 17 8.8 Z"
              fill="#000000"
              fillOpacity={0.14}
              stroke="none"
            />
          </g>
          <path
            d="M9.6 10.3 A2.9 2.9 0 0 1 12.6 9.1"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity={0.55}
            strokeWidth={1.1}
          />
        </>
      )}
      <path d="M12 2.6 V4.8 M12 19.2 V21.4 M2.6 12 H4.8 M19.2 12 H21.4" />
      <path d="M5.4 5.4 L7 7 M17 17 L18.6 18.6 M18.6 5.4 L17 7 M7 17 L5.4 18.6" />
    </SvgFrame>
  );
};

export const MoonIcon: React.FC<IconProps> = ({
  size,
  className,
  filled = false,
}) => (
  <SvgFrame size={size} className={className}>
    <path
      d="M20.6 14.8 A8.8 8.8 0 0 1 9.2 3.4 A9 9 0 1 0 20.6 14.8 Z"
      fill={filled ? "currentColor" : "none"}
      stroke={filled ? "none" : "currentColor"}
    />
    {filled && (
      <>
        <path
          d="M19.8 15.3 A8.8 8.8 0 0 1 5.4 17.8 C9.4 21 15.9 20.3 19.8 15.3 Z"
          fill="#000000"
          fillOpacity={0.14}
          stroke="none"
        />
        <path
          d="M6.4 7 C5.1 8.8 4.8 11.2 5.3 13.4"
          fill="none"
          stroke="#FFFFFF"
          strokeOpacity={0.48}
          strokeWidth={1.15}
        />
      </>
    )}
  </SvgFrame>
);

export const ChevronRightIcon: React.FC<IconProps> = ({
  size,
  className,
  filled = false,
}) => (
  <SvgFrame size={size} className={className}>
    <path d="M9.5 6.5 L15 12 L9.5 17.5" strokeWidth={filled ? 2.6 : 2.2} />
  </SvgFrame>
);

export const ChevronDownIcon: React.FC<IconProps> = ({
  size,
  className,
  filled = false,
}) => (
  <SvgFrame size={size} className={className}>
    <path d="M6.5 9.5 L12 15 L17.5 9.5" strokeWidth={filled ? 2.6 : 2.2} />
  </SvgFrame>
);

export const ArrowLeftIcon: React.FC<IconProps> = ({
  size,
  className,
  filled = false,
}) => (
  <SvgFrame size={size} className={className}>
    <path
      d="M19 12 H5.5 M11 6.5 L5.5 12 L11 17.5"
      strokeWidth={filled ? 2.5 : 2.1}
    />
  </SvgFrame>
);
