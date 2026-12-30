import React, { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { fetchTasks, type TaskItem, type TaskListResponse } from "../../api/plans";
import { ApiError } from "../../api/client";
import { TaskCardRow } from "../../components/domain/TaskCardRow";
import { WeekSwitcher } from "../../components/domain/WeekSwitcher";
import { PixelButton } from "../../components/pixel/PixelButton";
import { PixelIcon } from "../../components/pixel/PixelIcon";
import { PixelWindow, type PixelWindowVariant } from "../../components/pixel/PixelWindow";
import { SegmentedBar } from "../../components/pixel/SegmentedBar";
import { SystemState } from "../../components/pixel/SystemState";
import { formatWeekRangeId, getCurrentWibMondayISO } from "../../lib/wib";

const GROUPS: Array<{
  key: TaskItem["status"];
  title: string;
  variant: PixelWindowVariant;
  emptyText: string;
}> = [
  {
    key: "revision_needed",
    title: "PERLU REVISI",
    variant: "crimson",
    emptyText: "Tidak ada tugas yang perlu revisi.",
  },
  {
    key: "submitted",
    title: "MENUNGGU REVIEW",
    variant: "gold",
    emptyText: "Tidak ada tugas yang menunggu review.",
  },
  {
    key: "todo",
    title: "BELUM DIKERJAKAN",
    variant: "blue",
    emptyText: "Semua tugas sudah dikirim atau disetujui.",
  },
  {
    key: "approved",
    title: "DISETUJUI",
    variant: "emerald",
    emptyText: "Belum ada tugas yang disetujui minggu ini.",
  },
];

/**
 * Weekly Detail screen matching Figma 03 · Weekly Detail.
 * Groups all tasks for the week into 4 status panels.
 */
export const WeeklyDetailPage: React.FC = () => {
  const { weekStart: routeWeek } = useParams();
  const navigate = useNavigate();
  const weekStart = routeWeek ?? getCurrentWibMondayISO();

  const [data, setData] = useState<TaskListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchTasks({ weekStart });
      setData(res);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Gagal memuat detail minggu.");
    } finally {
      setLoading(false);
    }
  }, [weekStart]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleWeekChange = (nextWeek: string) => {
    navigate(`/student/week/${nextWeek}`);
  };

  const pctText =
    !data || data.progress.empty_week || data.progress.approved_pct === null
      ? "—"
      : `${data.progress.approved_pct}%`;

  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <Link to="/student">
            <PixelButton variant="outline">
              <PixelIcon name="chevronLeft" size={16} />
              <span>Beranda</span>
            </PixelButton>
          </Link>
          <div>
            <h1 className="font-display text-2xl font-bold text-[var(--color-navy)] sm:text-3xl">
              Detail Progres ({pctText})
            </h1>
            <p className="text-xs text-[var(--color-navy-muted)]">
              {formatWeekRangeId(weekStart)} (WIB) · Dikelompokkan berdasarkan status tugas
            </p>
          </div>
        </div>

        <WeekSwitcher
          weekStart={weekStart}
          onChange={handleWeekChange}
          className="ml-auto shrink-0"
        />
      </header>

      {loading ? (
        <SystemState state="loading" />
      ) : error || !data ? (
        <SystemState
          state="error"
          description={error ?? "Gagal memuat detail minggu."}
          onAction={() => void loadData()}
        />
      ) : data.progress.empty_week ? (
        <SystemState state="empty" />
      ) : (
        <>
          <PixelWindow
            title={`RINGKASAN PROGRES · ${formatWeekRangeId(weekStart).toUpperCase()}`}
            variant={data.progress.is_complete ? "berry" : "blue"}
            bodyClassName="p-4 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-baseline gap-2.5">
                <span className="font-mono-num text-xl font-bold text-[var(--color-navy)]">
                  {pctText}
                </span>
                <span className="text-[12.5px] text-[var(--color-navy-muted)]">
                  {data.counts.approved} disetujui · {data.counts.submitted} menunggu review
                </span>
              </div>
              <span className="border-2 border-[var(--color-navy)] bg-[var(--color-emerald)] px-3 py-1 font-mono-num text-xs font-bold text-white">
                Bobot {data.progress.approved_weight} / {data.progress.total_weight} Disetujui
              </span>
            </div>

            <SegmentedBar
              approvedBlocks={data.progress.approved_blocks}
              waitingBlocks={data.progress.waiting_blocks}
              isComplete={data.progress.is_complete}
              emptyWeek={data.progress.empty_week}
              approvedPct={data.progress.approved_pct}
            />

            <div className="grid grid-cols-4 gap-2 pt-1 text-center">
              <div className="border-2 border-[var(--color-navy)] bg-[var(--color-emerald)] p-2 text-white">
                <div className="font-mono-num text-lg font-bold leading-tight">
                  {data.counts.approved}
                </div>
                <div className="text-[11px] font-bold">Disetujui</div>
              </div>
              <div className="border-2 border-[var(--color-navy)] bg-[var(--color-gold)] p-2 text-[var(--color-navy)]">
                <div className="font-mono-num text-lg font-bold leading-tight">
                  {data.counts.submitted}
                </div>
                <div className="text-[11px] font-bold">Menunggu</div>
              </div>
              <div className="border-2 border-[var(--color-navy)] bg-[var(--color-crimson)] p-2 text-white">
                <div className="font-mono-num text-lg font-bold leading-tight">
                  {data.counts.revision_needed}
                </div>
                <div className="text-[11px] font-bold">Revisi</div>
              </div>
              <div className="border-2 border-[var(--color-navy)] bg-white p-2 text-[var(--color-navy)]">
                <div className="font-mono-num text-lg font-bold leading-tight">
                  {data.counts.todo}
                </div>
                <div className="text-[11px] font-bold">Belum</div>
              </div>
            </div>
          </PixelWindow>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {GROUPS.map((group) => {
              const items = data.tasks.filter((t) => t.status === group.key);
              return (
                <PixelWindow
                  key={group.key}
                  title={`${group.title} (${items.length})`}
                  variant={group.variant}
                  bodyClassName="p-4 space-y-2.5"
                >
                  {items.length === 0 ? (
                    <p className="text-xs text-[var(--color-navy-muted)]">
                      {group.emptyText}
                    </p>
                  ) : (
                    items.map((task) => (
                      <TaskCardRow
                        key={task.id}
                        task={task}
                        onClick={() => navigate(`/student/tasks/${task.id}`)}
                      />
                    ))
                  )}
                </PixelWindow>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};
