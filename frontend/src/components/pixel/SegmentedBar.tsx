import React from "react";

interface SegmentedBarProps {
  approvedBlocks: number;
  waitingBlocks?: number;
  isComplete?: boolean;
  emptyWeek?: boolean;
  approvedPct?: number | null;
  summaryText?: string;
  showHeader?: boolean;
  className?: string;
}

/**
 * 10-block segmented pixel progress bar matching Figma Sec 06 (47:185).
 * - emptyWeek: displays "—" (NEVER "0%") and "Belum ada rencana minggu ini"
 * - isComplete (100%): all 10 blocks Pixel Emerald #168054
 * - default: approvedBlocks Indigo #4B50B8, waitingBlocks Arcade Gold #F5B82E, rest white
 * - 60ms stagger reveal animation (disabled under prefers-reduced-motion)
 */
export const SegmentedBar: React.FC<SegmentedBarProps> = ({
  approvedBlocks,
  waitingBlocks = 0,
  isComplete = false,
  emptyWeek = false,
  approvedPct,
  summaryText,
  showHeader = false,
  className = "",
}) => {
  const safeApproved = emptyWeek ? 0 : Math.min(10, Math.max(0, approvedBlocks));
  const safeWaiting = emptyWeek
    ? 0
    : Math.min(10 - safeApproved, Math.max(0, waitingBlocks));

  const pctLabel = emptyWeek
    ? "—"
    : `${approvedPct !== undefined && approvedPct !== null ? approvedPct : safeApproved * 10}%`;

  const resolvedSummary = emptyWeek
    ? summaryText ?? "Belum ada rencana minggu ini"
    : isComplete
      ? summaryText ?? "Semua tugas minggu ini tuntas!"
      : summaryText;

  return (
    <div className={`w-full ${className}`}>
      {showHeader && (
        <div className="mb-1.5 flex items-baseline justify-between gap-2">
          <span className="font-mono-num text-xl font-bold text-[var(--color-navy)]">
            {pctLabel}
          </span>
          {resolvedSummary && (
            <span className="text-right text-[12.5px] text-[var(--color-navy-muted)]">
              {resolvedSummary}
            </span>
          )}
        </div>
      )}

      <div
        role="progressbar"
        aria-valuenow={emptyWeek ? undefined : approvedPct ?? safeApproved * 10}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={resolvedSummary ?? "Progres mingguan"}
        className="grid grid-cols-10 gap-1 border-2 border-[var(--color-navy)] bg-white p-1"
      >
        {Array.from({ length: 10 }, (_, idx) => {
          let bgClass = "bg-white";
          if (!emptyWeek) {
            if (isComplete) {
              bgClass = "bg-[var(--color-emerald)]";
            } else if (idx < safeApproved) {
              bgClass = "bg-[var(--color-indigo)]";
            } else if (idx < safeApproved + safeWaiting) {
              bgClass = "bg-[var(--color-gold)]";
            }
          }
          return (
            <div
              key={idx}
              className={`pixel-block-animate h-4 border-2 border-[var(--color-navy)] ${bgClass}`}
              style={{ animationDelay: `${idx * 60}ms` }}
            />
          );
        })}
      </div>
    </div>
  );
};
