"use client";

import { useId } from "react";

interface SDFlashLogoProps {
  className?: string;
  /** Show wordmark next to the mark */
  withWordmark?: boolean;
  size?: "sm" | "md" | "lg";
}

const SIZE_PX = {
  sm: 28,
  md: 40,
  lg: 72,
} as const;

export function SDFlashLogo({
  className = "",
  withWordmark = false,
  size = "md",
}: SDFlashLogoProps) {
  const uid = useId();
  const beamId = `${uid}-beam`;
  const bodyId = `${uid}-body`;
  const px = SIZE_PX[size];

  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg
        width={px}
        height={px}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden={withWordmark ? true : undefined}
        role={withWordmark ? undefined : "img"}
        aria-label={withWordmark ? undefined : "SDFlash"}
      >
        <defs>
          <linearGradient
            id={beamId}
            x1="32"
            y1="4"
            x2="32"
            y2="28"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#FDE047" stopOpacity="0.95" />
            <stop offset="1" stopColor="#FDE047" stopOpacity="0" />
          </linearGradient>
          <linearGradient
            id={bodyId}
            x1="24"
            y1="28"
            x2="40"
            y2="58"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#6366F1" />
            <stop offset="1" stopColor="#312E81" />
          </linearGradient>
        </defs>

        {/* Light cone */}
        <path d="M22 28L12 6C18 2 46 2 52 6L42 28H22Z" fill={`url(#${beamId})`} />
        {/* Soft glow disc */}
        <ellipse cx="32" cy="10" rx="10" ry="5" fill="#FEF08A" fillOpacity="0.55" />

        {/* Flashlight head / rim */}
        <rect x="20" y="26" width="24" height="7" rx="2" fill="#E0E7FF" />
        <rect x="22" y="27.5" width="20" height="4" rx="1" fill="#312E81" />

        {/* Barrel */}
        <path
          d="M24 33H40V50C40 53.3137 37.3137 56 34 56H30C26.6863 56 24 53.3137 24 50V33Z"
          fill={`url(#${bodyId})`}
        />
        {/* Grip rings */}
        <rect x="24" y="38" width="16" height="2" fill="#818CF8" fillOpacity="0.55" />
        <rect x="24" y="43" width="16" height="2" fill="#818CF8" fillOpacity="0.4" />

        {/* Switch */}
        <rect x="36" y="35" width="5" height="8" rx="1.5" fill="#EEF2FF" />
      </svg>

      {withWordmark && (
        <span className="font-semibold tracking-wide text-zinc-100">SDFlash</span>
      )}
    </span>
  );
}
