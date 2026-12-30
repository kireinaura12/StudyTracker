import React from "react";

export type MascotMood = "calm" | "studying" | "waiting" | "celebrating";

interface PixelMascotProps {
  mood: MascotMood;
  size?: number;
  className?: string;
}

/**
 * Original pixel-art student mascot matching Figma Sec 02 (45:487).
 * - calm: mint headband, relaxed eyes, holding yellow notebook (empty week)
 * - studying: green headband, focused bright eyes, indigo jacket + light-blue lapels
 * - waiting: gold headband, looking up with yellow thought bubble
 * - celebrating: pink headband, raised arms, confetti pixels, 4px hop (respects reduced motion)
 */
export const PixelMascot: React.FC<PixelMascotProps> = ({
  mood,
  size = 72,
  className = "",
}) => {
  const navy = "#2E2F6B";
  const skin = "#F9D8B8";
  const blush = "#F28BA8";
  const indigo = "#4B50B8";
  const skyLight = "#C7E4FA";
  const mint = "#8FE3B5";
  const gold = "#F5B82E";
  const pink = "#F2A7D2";
  const cream = "#FFE680";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      shapeRendering="crispEdges"
      role="img"
      aria-label={`Maskot siswa (${mood})`}
      className={`${mood === "celebrating" ? "pixel-mascot-celebrate" : ""} ${className}`}
    >
      {/* Celebrating confetti */}
      {mood === "celebrating" && (
        <>
          <rect x="2" y="2" width="2" height="2" fill={gold} />
          <rect x="20" y="2" width="2" height="2" fill={pink} />
        </>
      )}

      {/* Waiting thought bubble */}
      {mood === "waiting" && (
        <>
          <rect x="16" y="1" width="7" height="5" fill={navy} />
          <rect x="17" y="2" width="5" height="3" fill={cream} />
          <rect x="18" y="3" width="1" height="2" fill={navy} />
          <rect x="20" y="3" width="1" height="1" fill={navy} />
          <rect x="15" y="5" width="2" height="2" fill={navy} />
          <rect x="16" y="5" width="1" height="1" fill={cream} />
        </>
      )}

      {/* Hair top */}
      <rect x="6" y="2" width="10" height="3" fill={navy} />

      {/* Headband */}
      <rect
        x="5"
        y="5"
        width="12"
        height="2"
        fill={
          mood === "waiting"
            ? gold
            : mood === "celebrating"
              ? pink
              : mint
        }
      />

      {/* Head outline & face */}
      <rect x="5" y="7" width="12" height="7" fill={navy} />
      <rect x="6" y="7" width="10" height="6" fill={skin} />

      {/* Blush cheeks */}
      <rect x="6" y="10" width="1" height="1" fill={blush} />
      <rect x="15" y="10" width="1" height="1" fill={blush} />

      {/* Eyes & Mouth per mood */}
      {mood === "calm" && (
        <>
          <rect x="8" y="9" width="2" height="1" fill={navy} />
          <rect x="12" y="9" width="2" height="1" fill={navy} />
          <rect x="10" y="11" width="2" height="1" fill={navy} />
        </>
      )}

      {mood === "studying" && (
        <>
          <rect x="8" y="8" width="2" height="2" fill={navy} />
          <rect x="8" y="8" width="1" height="1" fill="#FFFFFF" />
          <rect x="12" y="8" width="2" height="2" fill={navy} />
          <rect x="12" y="8" width="1" height="1" fill="#FFFFFF" />
          <rect x="10" y="11" width="2" height="1" fill={navy} />
        </>
      )}

      {mood === "waiting" && (
        <>
          <rect x="8" y="8" width="2" height="2" fill={navy} />
          <rect x="9" y="8" width="1" height="1" fill="#FFFFFF" />
          <rect x="12" y="8" width="2" height="2" fill={navy} />
          <rect x="13" y="8" width="1" height="1" fill="#FFFFFF" />
          <rect x="10" y="11" width="1" height="1" fill={navy} />
        </>
      )}

      {mood === "celebrating" && (
        <>
          <rect x="8" y="9" width="2" height="1" fill={navy} />
          <rect x="12" y="9" width="2" height="1" fill={navy} />
          <rect x="9" y="10" width="4" height="2" fill={blush} />
        </>
      )}

      {/* Body outline */}
      <rect x="5" y="14" width="12" height="5" fill={navy} />

      {/* Outfit per mood */}
      {mood === "calm" && (
        <>
          <rect x="6" y="14" width="10" height="4" fill={skyLight} />
          {/* Yellow notebook */}
          <rect x="17" y="15" width="2" height="4" fill={cream} />
        </>
      )}

      {mood === "studying" && (
        <>
          <rect x="6" y="14" width="10" height="4" fill={indigo} />
          <rect x="9" y="14" width="4" height="4" fill="#FFFFFF" />
          <rect x="8" y="15" width="1" height="3" fill={skyLight} />
          <rect x="13" y="15" width="1" height="3" fill={skyLight} />
          {/* Jacket sleeves */}
          <rect x="4" y="15" width="2" height="3" fill={indigo} />
          <rect x="16" y="15" width="2" height="3" fill={indigo} />
        </>
      )}

      {mood === "waiting" && (
        <>
          <rect x="6" y="14" width="10" height="4" fill={indigo} />
        </>
      )}

      {mood === "celebrating" && (
        <>
          <rect x="6" y="14" width="10" height="4" fill={indigo} />
          <rect x="9" y="15" width="4" height="3" fill={cream} />
          {/* Raised arms */}
          <rect x="3" y="13" width="2" height="4" fill={indigo} />
          <rect x="17" y="13" width="2" height="4" fill={indigo} />
        </>
      )}

      {/* Feet */}
      <rect x="6" y="19" width="4" height="2" fill={navy} />
      <rect x="12" y="19" width="4" height="2" fill={navy} />
    </svg>
  );
};
