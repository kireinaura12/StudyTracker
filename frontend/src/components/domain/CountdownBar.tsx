import React from "react";
import { Link } from "react-router-dom";
import { PixelCard } from "../pixel/PixelCard";

interface CountdownBarProps {
  daysRemaining: number;
  examWindow?: string;
}

/**
 * Student Home block #2: UTBK-SNBT 2027 Countdown Bar directly underneath Goals.
 */
export const CountdownBar: React.FC<CountdownBarProps> = ({
  daysRemaining,
  examWindow = "20–29 Apr 2027",
}) => {
  return (
    <PixelCard bodyClassName="px-4 py-3.5 sm:px-5">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="font-mono-num text-[11.5px] font-bold uppercase tracking-wider text-[var(--color-navy)]">
            MENUJU HARI H UTBK-SNBT 2027
          </div>
          <p className="mt-0.5 text-[13px] text-[var(--color-navy-muted)]">
            Ujian {examWindow} ·{" "}
            <Link
              to="/student/utbk"
              className="font-bold text-[var(--color-indigo)] underline hover:text-[var(--color-indigo-hover)]"
            >
              Cek jadwal SNPMB
            </Link>
          </p>
        </div>

        <div className="shrink-0 border-2 border-[var(--color-navy)] bg-white px-3 py-2 text-center">
          <span className="font-mono-num text-xl font-bold text-[var(--color-indigo)] sm:text-2xl">
            {daysRemaining}
          </span>{" "}
          <span className="font-mono-num text-[11.5px] font-bold uppercase text-[var(--color-navy)]">
            HARI
          </span>
        </div>
      </div>
    </PixelCard>
  );
};
