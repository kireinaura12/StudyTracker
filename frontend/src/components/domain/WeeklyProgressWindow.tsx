import React from "react";
import { Link } from "react-router-dom";
import type { WeeklyProgress } from "../../api/plans";
import { formatWeekRangeId } from "../../lib/wib";
import { PixelButton } from "../pixel/PixelButton";
import { PixelMascot, type MascotMood } from "../pixel/PixelMascot";
import { PixelWindow } from "../pixel/PixelWindow";
import { SegmentedBar } from "../pixel/SegmentedBar";

interface WeeklyProgressWindowProps {
  weekStart: string;
  progress: WeeklyProgress;
}

function resolveMascotMood(progress: WeeklyProgress): MascotMood {
  if (progress.empty_week) return "calm";
  if (progress.is_complete) return "celebrating";
  if (progress.waiting_weight > 0 && progress.approved_weight === 0) return "waiting";
  return "studying";
}

/**
 * Student Home block #3: Weekly Progress Window.
 * Displays weighted percentage (or "—" if empty, NEVER "0%"),
 * 10-block segmented bar, mood-matched pixel mascot, and Lihat detail CTA.
 */
export const WeeklyProgressWindow: React.FC<WeeklyProgressWindowProps> = ({
  weekStart,
  progress,
}) => {
  const mood = resolveMascotMood(progress);
  const counts = progress.counts;
  const summaryText = progress.empty_week
    ? "Belum ada rencana minggu ini"
    : progress.is_complete
      ? "100% Tuntas minggu ini!"
      : counts
        ? `${counts.approved} disetujui · ${counts.submitted} menunggu review`
        : `${progress.approved_weight}/${progress.total_weight} bobot disetujui`;

  return (
    <PixelWindow
      title={`PROGRES MINGGU INI · ${formatWeekRangeId(weekStart).toUpperCase()}`}
      variant={progress.is_complete ? "berry" : "blue"}
      bodyClassName="p-4 sm:p-5 space-y-4"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-baseline gap-3">
            <span className="font-mono-num text-[32px] font-bold leading-none text-[var(--color-indigo)] sm:text-[36px]">
              {progress.empty_week || progress.approved_pct === null
                ? "—"
                : `${progress.approved_pct}%`}
            </span>
            <span className="text-[13px] font-bold text-[var(--color-navy-muted)]">
              {summaryText}
            </span>
          </div>
          {!progress.empty_week && progress.waiting_weight > 0 && (
            <p className="text-xs text-[var(--color-navy-muted)]">
              Bobot disetujui{" "}
              <span className="font-mono-num font-bold text-[var(--color-navy)]">
                {progress.approved_weight}/{progress.total_weight}
              </span>{" "}
              (+{progress.waiting_pct}% jika tugas menunggu disetujui)
            </p>
          )}
        </div>
        <PixelMascot mood={mood} size={72} className="shrink-0" />
      </div>

      <SegmentedBar
        approvedBlocks={progress.approved_blocks}
        waitingBlocks={progress.waiting_blocks}
        isComplete={progress.is_complete}
        emptyWeek={progress.empty_week}
        approvedPct={progress.approved_pct}
        summaryText={summaryText}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link to={`/student/week/${weekStart}`}>
          <PixelButton variant="gold">Lihat Detail</PixelButton>
        </Link>
        <Link
          to="/student/plan"
          className="text-xs font-bold text-[var(--color-indigo)] underline hover:text-[var(--color-indigo-hover)]"
        >
          Buka Rencana Mingguan →
        </Link>
      </div>
    </PixelWindow>
  );
};
