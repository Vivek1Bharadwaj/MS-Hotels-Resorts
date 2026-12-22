import React from "react";

/**
 * Original SVG border strip inspired by Kumaoni Aipan craft
 * (crisp geometric white motifs on geru red ochre).
 */
export function AipanBorderStrip({ className = "" }: { className?: string }) {
  const id = React.useId().replace(/:/g, "");
  return (
    <div
      aria-hidden="true"
      className={`w-full overflow-hidden bg-geru py-1.5 select-none ${className}`}
    >
      <svg
        className="h-5 w-full"
        viewBox="0 0 1200 24"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        <defs>
          <pattern id={`aipan-${id}`} width="48" height="24" patternUnits="userSpaceOnUse">
            <line x1="0" y1="2" x2="48" y2="2" stroke="#F5F8F9" strokeWidth="1" strokeOpacity="0.85" />
            <line x1="0" y1="22" x2="48" y2="22" stroke="#F5F8F9" strokeWidth="1" strokeOpacity="0.85" />
            <path
              d="M24 4 L32 12 L24 20 L16 12 Z"
              stroke="#FFFFFF"
              strokeWidth="1.2"
              fill="none"
            />
            <circle cx="24" cy="12" r="2" fill="#D9A441" />
            <circle cx="8" cy="12" r="1.4" fill="#FFFFFF" />
            <circle cx="40" cy="12" r="1.4" fill="#FFFFFF" />
            <path d="M0 12 Q6 6 12 12 Q6 18 0 12" stroke="#FFFFFF" strokeWidth="0.9" strokeOpacity="0.7" />
            <path d="M36 12 Q42 6 48 12 Q42 18 36 12" stroke="#FFFFFF" strokeWidth="0.9" strokeOpacity="0.7" />
          </pattern>
        </defs>
        <rect width="1200" height="24" fill={`url(#aipan-${id})`} />
      </svg>
    </div>
  );
}

/**
 * Small Kumaoni Aipan geometric crest used sparingly in editorial headings and receipts.
 */
export function AipanCornerCrest({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 40 40"
      className={className}
      fill="none"
    >
      <rect x="3" y="3" width="34" height="34" rx="2" stroke="#9A3B26" strokeWidth="1.5" />
      <path d="M20 7 L33 20 L20 33 L7 20 Z" stroke="#9A3B26" strokeWidth="1.4" />
      <path d="M20 12 L28 20 L20 28 L12 20 Z" stroke="#D9A441" strokeWidth="1.3" />
      <circle cx="20" cy="20" r="2.3" fill="#9A3B26" />
      <circle cx="9" cy="9" r="1.3" fill="#9A3B26" />
      <circle cx="31" cy="9" r="1.3" fill="#9A3B26" />
      <circle cx="9" cy="31" r="1.3" fill="#9A3B26" />
      <circle cx="31" cy="31" r="1.3" fill="#9A3B26" />
    </svg>
  );
}
