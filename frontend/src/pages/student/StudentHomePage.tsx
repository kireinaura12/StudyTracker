import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { fetchStudentHome, type StudentHomeResponse } from "../../api/plans";
import { ApiError } from "../../api/client";
import { CountdownBar } from "../../components/domain/CountdownBar";
import { GoalSummaryCard } from "../../components/domain/GoalSummaryCard";
import { TaskCardRow } from "../../components/domain/TaskCardRow";
import { WeeklyProgressWindow } from "../../components/domain/WeeklyProgressWindow";
import { PixelWindow } from "../../components/pixel/PixelWindow";
import { StatusChip } from "../../components/pixel/StatusChip";
import { SystemState } from "../../components/pixel/SystemState";
import { formatWeekRangeId } from "../../lib/wib";
import { useAuth } from "../../stores/AuthContext";

/**
 * Student Home (Beranda) matching PRD §3.1 exact order:
 * 1. University & Major Goals Card
 * 2. UTBK-SNBT 2027 Countdown Bar
 * 3. Weekly Progress Window (Lihat detail)
 * 4. Today's To-Do & Reminders
 */
export const StudentHomePage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState<StudentHomeResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadHome = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchStudentHome();
      setData(res);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Gagal memuat beranda.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadHome();
  }, [loadHome]);

  if (loading) {
    return <SystemState state="loading" />;
  }

  if (error || !data) {
    return (
      <SystemState
        state="error"
        description={error ?? "Gagal memuat data beranda."}
        onAction={() => void loadHome()}
      />
    );
  }

  const firstName = user?.full_name.split(" ")[0] ?? "Siswa";
  const rc = data.reminder_counts;

  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="font-display text-3xl font-bold leading-tight text-[var(--color-navy)] sm:text-[36px]">
            Halo, {firstName}!
          </h1>
          <p className="mt-0.5 text-sm text-[var(--color-navy-muted)]">
            {formatWeekRangeId(data.week_start)} (WIB) · Persiapan UTBK-SNBT 2027
          </p>
        </div>
      </header>

      {/* Mandatory order: Goals -> Countdown -> Weekly Progress -> Today & Reminders */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <GoalSummaryCard goals={data.goals} />
          <CountdownBar
            daysRemaining={data.countdown.days_remaining}
            examWindow={data.countdown.exam_window}
          />
          <WeeklyProgressWindow
            weekStart={data.week_start}
            progress={data.weekly_progress}
          />
        </div>

        <div className="lg:col-span-5">
          <PixelWindow
            title={`HARI INI & PENGINGAT (${data.reminders.length})`}
            variant="gold"
            bodyClassName="p-4 space-y-3"
          >
            {(rc.overdue > 0 || rc.revision_needed > 0 || rc.due_soon > 0) && (
              <div className="flex flex-wrap items-center gap-2 border-b-2 border-[var(--color-bevel)] pb-3">
                {rc.overdue > 0 && (
                  <StatusChip
                    status="overdue"
                    labelOverride={`${rc.overdue} Terlambat`}
                  />
                )}
                {rc.revision_needed > 0 && (
                  <StatusChip
                    status="revision_needed"
                    labelOverride={`${rc.revision_needed} Perlu revisi`}
                  />
                )}
                {rc.due_soon > 0 && (
                  <StatusChip
                    status="due_soon"
                    labelOverride={`${rc.due_soon} Tenggat dekat`}
                  />
                )}
              </div>
            )}

            {data.reminders.length === 0 ? (
              <div className="border-2 border-[var(--color-navy)] bg-white p-4 text-center">
                <p className="text-sm font-bold text-[var(--color-navy)]">
                  Tidak ada pengingat mendesak hari ini.
                </p>
                <p className="mt-1 text-xs text-[var(--color-navy-muted)]">
                  Semua tugas terdekat sudah aman terkendali!
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {data.reminders.map((task) => (
                  <TaskCardRow
                    key={task.id}
                    task={task}
                    showReminderBadges
                    onClick={() => navigate(`/student/tasks/${task.id}`)}
                  />
                ))}
              </div>
            )}
          </PixelWindow>
        </div>
      </div>
    </div>
  );
};
