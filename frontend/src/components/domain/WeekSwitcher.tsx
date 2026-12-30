import React from "react";
import { formatWeekRangeId, shiftWeekISO } from "../../lib/wib";
import { PixelIcon } from "../pixel/PixelIcon";

interface WeekSwitcherProps {
  weekStart: string;
  onChange: (nextWeekStart: string) => void;
  className?: string;
}

/** Monday–Sunday WIB week switcher bar (min 44×44px arrows). */
export const WeekSwitcher: React.FC<WeekSwitcherProps> = ({
  weekStart,
  onChange,
  className = "",
}) => {
  return (
    <div
      className={`inline-flex items-center justify-between gap-2 border-2 border-[var(--color-navy)] bg-white px-1 py-0.5 ${className}`}
    >
      <button
        type="button"
        aria-label="Minggu sebelumnya"
        onClick={() => onChange(shiftWeekISO(weekStart, -1))}
        className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center border-2 border-transparent text-[var(--color-navy)] hover:border-[var(--color-navy)] hover:bg-[var(--color-canvas)]"
      >
        <PixelIcon name="chevronLeft" size={16} />
      </button>

      <span className="whitespace-nowrap px-2 font-mono-num text-[12.5px] font-bold text-[var(--color-navy)] sm:text-sm">
        {formatWeekRangeId(weekStart)} (WIB)
      </span>

      <button
        type="button"
        aria-label="Minggu berikutnya"
        onClick={() => onChange(shiftWeekISO(weekStart, 1))}
        className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center border-2 border-transparent text-[var(--color-navy)] hover:border-[var(--color-navy)] hover:bg-[var(--color-canvas)]"
      >
        <PixelIcon name="chevronRight" size={16} />
      </button>
    </div>
  );
};
