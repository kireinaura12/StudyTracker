import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { fetchTasks, type TaskItem, type TaskListResponse } from "../../api/plans";
import { ApiError } from "../../api/client";
import { TaskCardRow } from "../../components/domain/TaskCardRow";
import { WeekSwitcher } from "../../components/domain/WeekSwitcher";
import { DayTile, type DayTileState } from "../../components/pixel/DayTile";
import { PixelButton } from "../../components/pixel/PixelButton";
import { PixelIcon } from "../../components/pixel/PixelIcon";
import { PixelToast } from "../../components/pixel/PixelOverlay";
import { PixelWindow } from "../../components/pixel/PixelWindow";
import { StatusChip } from "../../components/pixel/StatusChip";
import { SystemState } from "../../components/pixel/SystemState";
import {
  formatDueTimeWib,
  getCurrentWibMondayISO,
  getTodayWibISO,
  getWeekDays,
} from "../../lib/wib";

/**
 * Weekly Plan screen matching Figma 04 · Weekly Plan.
 * Week switcher, 7 Mon–Sun Day Tiles, day tasks list, master-detail panel on desktop.
 */
export const WeeklyPlanPage: React.FC = () => {
  const navigate = useNavigate();
  const [weekStart, setWeekStart] = useState(getCurrentWibMondayISO);
  const [selectedDayIso, setSelectedDayIso] = useState(getTodayWibISO);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [data, setData] = useState<TaskListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [freeNoteToast, setFreeNoteToast] = useState(false);

  const weekDays = useMemo(() => getWeekDays(weekStart), [weekStart]);

  useEffect(() => {
    const inWeek = weekDays.some((d) => d.isoDate === selectedDayIso);
    if (!inWeek) {
      setSelectedDayIso(weekDays[0].isoDate);
    }
  }, [weekDays, selectedDayIso]);

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchTasks({ weekStart });
      setData(res);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Gagal memuat rencana mingguan.");
    } finally {
      setLoading(false);
    }
  }, [weekStart]);

  useEffect(() => {
    void loadTasks();
  }, [loadTasks]);

  const tasksByDay = useMemo(() => {
    const map: Record<string, TaskItem[]> = {};
    for (const day of weekDays) map[day.isoDate] = [];
    for (const task of data?.tasks ?? []) {
      const key = task.due_day_wib;
      if (!map[key]) map[key] = [];
      map[key].push(task);
    }
    return map;
  }, [data, weekDays]);

  const activeDay =
    weekDays.find((d) => d.isoDate === selectedDayIso) ?? weekDays[0];
  const dayTasks = tasksByDay[activeDay.isoDate] ?? [];

  const activeTask =
    dayTasks.find((t) => t.id === selectedTaskId) ?? dayTasks[0] ?? null;

  const getDayState = (isoDate: string): DayTileState => {
    if (isoDate === activeDay.isoDate) return "selected";
    const items = tasksByDay[isoDate] ?? [];
    if (items.length === 0) return "default";
    if (items.some((t) => t.status === "revision_needed" || t.is_overdue)) {
      return "alert";
    }
    if (items.every((t) => t.status === "approved")) {
      return "complete";
    }
    return "default";
  };

  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-[var(--color-navy)] sm:text-3xl">
            Rencana Belajar Mingguan
          </h1>
          <p className="mt-0.5 text-sm text-[var(--color-navy-muted)]">
            Pilih hari untuk melihat daftar tugas &amp; membuka halaman pengumpulan.
          </p>
        </div>
        <WeekSwitcher weekStart={weekStart} onChange={setWeekStart} />
      </header>

      {/* 7 Mon–Sun Day Tiles */}
      <div className="grid grid-cols-7 gap-1.5 sm:gap-2.5">
        {weekDays.map((day) => (
          <DayTile
            key={day.isoDate}
            dayShort={day.dayShort}
            dayNumber={day.dayNumber}
            state={getDayState(day.isoDate)}
            hasDot={(tasksByDay[day.isoDate]?.length ?? 0) > 0}
            ariaLabel={day.fullLabel}
            onClick={() => {
              setSelectedDayIso(day.isoDate);
              setSelectedTaskId(null);
            }}
          />
        ))}
      </div>

      {freeNoteToast && (
        <PixelToast
          variant="warning"
          message="Fitur + Catatan bebas & sinkronisasi Google Drive akan aktif di Milestone 3."
          onDismiss={() => setFreeNoteToast(false)}
        />
      )}

      {loading ? (
        <SystemState state="loading" />
      ) : error || !data ? (
        <SystemState
          state="error"
          description={error ?? "Gagal memuat tugas minggu ini."}
          onAction={() => void loadTasks()}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Left: Day's Task List */}
          <div className="space-y-3 lg:col-span-6">
            <PixelWindow
              title={`TUGAS ${activeDay.fullLabel.toUpperCase()} (${dayTasks.length})`}
              variant="blue"
              bodyClassName="p-4 space-y-2.5"
            >
              {data.progress.empty_week ? (
                <p className="text-sm text-[var(--color-navy-muted)]">
                  Belum ada rencana minggu ini dari pembimbing.
                </p>
              ) : dayTasks.length === 0 ? (
                <p className="text-sm text-[var(--color-navy-muted)]">
                  Tidak ada tugas dengan tenggat pada {activeDay.fullLabel}.
                </p>
              ) : (
                dayTasks.map((task) => (
                  <TaskCardRow
                    key={task.id}
                    task={task}
                    selected={activeTask?.id === task.id}
                    includeDayInDue={false}
                    onClick={() => {
                      setSelectedTaskId(task.id);
                      if (window.innerWidth < 1024) {
                        navigate(`/student/tasks/${task.id}`);
                      }
                    }}
                  />
                ))
              )}
            </PixelWindow>

            <PixelButton
              variant="gold"
              fullWidth
              onClick={() => setFreeNoteToast(true)}
            >
              <PixelIcon name="plus" size={16} />
              <span>Catatan Bebas</span>
            </PixelButton>
          </div>

          {/* Right: Master-Detail preview on Desktop / Tablet Landscape */}
          <div className="hidden lg:col-span-6 lg:block">
            {activeTask ? (
              <PixelWindow
                title={`DETAIL TUGAS · ${activeTask.subtest_name.toUpperCase()}`}
                variant="berry"
                bodyClassName="p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <StatusChip status={activeTask.status} />
                  <span className="border-2 border-[var(--color-navy)] bg-white px-2.5 py-0.5 font-mono-num text-xs font-bold text-[var(--color-navy)]">
                    Bobot {activeTask.weight}
                  </span>
                </div>

                <div>
                  <h2 className="font-display text-xl font-bold text-[var(--color-navy)]">
                    {activeTask.title}
                  </h2>
                  <p className="mt-1 font-mono-num text-xs text-[var(--color-navy-muted)]">
                    Tenggat: {formatDueTimeWib(activeTask.due_date_wib, true)}
                  </p>
                </div>

                <div className="border-2 border-[var(--color-navy)] bg-[var(--color-canvas)] p-3.5 text-sm leading-relaxed text-[var(--color-navy)]">
                  {activeTask.instructions || "Tidak ada instruksi tambahan."}
                </div>

                <PixelButton
                  variant="indigo"
                  fullWidth
                  onClick={() => navigate(`/student/tasks/${activeTask.id}`)}
                >
                  Buka Halaman Kirim Tugas
                </PixelButton>
              </PixelWindow>
            ) : (
              <SystemState
                state="empty"
                title="PILIH TUGAS"
                heading="Belum ada tugas dipilih"
                description="Klik salah satu tugas di sebelah kiri untuk melihat instruksi dan membukanya."
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
};
