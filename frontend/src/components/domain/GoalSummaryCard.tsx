import React from "react";
import { Link } from "react-router-dom";
import type { GoalPreview } from "../../api/plans";
import { PixelButton } from "../pixel/PixelButton";
import { PixelCard } from "../pixel/PixelCard";
import { PixelIcon } from "../pixel/PixelIcon";

interface GoalSummaryCardProps {
  goals: GoalPreview[];
}

/**
 * Student Home block #1: University & Major Goals Card.
 * Shows PILIHAN 1 prominently with #2–#4 below, or empty state with CTA.
 */
export const GoalSummaryCard: React.FC<GoalSummaryCardProps> = ({ goals }) => {
  const primary = goals.find((g) => g.rank === 1) ?? goals[0];
  const secondary = goals.filter((g) => g.id !== primary?.id).slice(0, 3);

  return (
    <PixelCard bodyClassName="p-4 sm:p-5">
      {primary ? (
        <div className="space-y-2.5">
          <div className="flex items-start justify-between gap-2">
            <span className="inline-block border-2 border-[var(--color-navy)] bg-[var(--color-retro-berry)] px-2.5 py-0.5 font-mono-num text-[11px] font-bold uppercase tracking-wider text-white">
              PILIHAN 1 · TARGET UTAMA
            </span>
            <Link
              to="/student/goals"
              aria-label="Atur target PTN"
              className="flex h-9 w-9 shrink-0 items-center justify-center text-[var(--color-navy)] hover:bg-[var(--color-canvas)]"
            >
              <PixelIcon name="target" size={16} />
            </Link>
          </div>

          <h2 className="font-display text-[22px] font-bold leading-snug text-[var(--color-navy)] sm:text-[25px]">
            {primary.program_name} — {primary.university_name}
          </h2>

          {secondary.length > 0 && (
            <p className="text-[13px] font-bold text-[var(--color-navy-muted)]">
              {secondary
                .map(
                  (g) => `#${g.rank} ${g.program_name} — ${g.university_name}`
                )
                .join("  ·  ")}
            </p>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <span className="inline-block border-2 border-[var(--color-navy)] bg-[var(--color-retro-berry)] px-2.5 py-0.5 font-mono-num text-[11px] font-bold uppercase tracking-wider text-white">
              TARGET PTN
            </span>
            <h2 className="font-display text-xl font-bold text-[var(--color-navy)]">
              Belum ada target PTN
            </h2>
            <p className="text-[13px] text-[var(--color-navy-muted)]">
              Tentukan hingga 4 pilihan PTN &amp; prodi impianmu untuk UTBK-SNBT 2027.
            </p>
          </div>
          <Link to="/student/goals" className="shrink-0">
            <PixelButton variant="indigo">Tambah Target</PixelButton>
          </Link>
        </div>
      )}
    </PixelCard>
  );
};
