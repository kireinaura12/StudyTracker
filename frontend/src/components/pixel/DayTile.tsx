import React from "react";

export type DayTileState = "default" | "selected" | "complete" | "alert";

const TILE_CLASSES: Record<DayTileState, { box: string; dot: string }> = {
  default: {
    box: "bg-white text-[var(--color-navy)] hover:bg-[var(--color-canvas)]",
    dot: "bg-white border-[var(--color-navy)]",
  },
  selected: {
    box: "bg-[var(--color-indigo)] text-white",
    dot: "bg-[var(--color-gold)] border-[var(--color-navy)]",
  },
  complete: {
    box: "bg-[var(--color-emerald)] text-white",
    dot: "bg-white border-[var(--color-navy)]",
  },
  alert: {
    box: "bg-[var(--color-crimson)] text-white",
    dot: "bg-white border-[var(--color-navy)]",
  },
};

interface DayTileProps {
  dayShort: string;
  dayNumber: number | string;
  state?: DayTileState;
  hasDot?: boolean;
  onClick?: () => void;
  ariaLabel?: string;
}

/** Mon–Sun pixel day selector tile (min 44×56px touch target). */
export const DayTile: React.FC<DayTileProps> = ({
  dayShort,
  dayNumber,
  state = "default",
  hasDot = true,
  onClick,
  ariaLabel,
}) => {
  const styles = TILE_CLASSES[state];
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel ?? `${dayShort} ${dayNumber}`}
      aria-pressed={state === "selected"}
      className={`flex min-h-[60px] min-w-[46px] cursor-pointer flex-col items-center justify-center gap-0.5 border-2 border-[var(--color-navy)] px-2 py-1.5 transition-colors ${styles.box}`}
    >
      {hasDot && <span className={`h-2 w-2 border ${styles.dot}`} />}
      <span className="text-[11px] font-bold leading-tight">{dayShort}</span>
      <span className="font-mono-num text-base font-bold leading-tight">
        {dayNumber}
      </span>
    </button>
  );
};
