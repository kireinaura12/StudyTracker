import React, { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { fetchTaskDetail, type TaskItem } from "../../api/plans";
import { ApiError } from "../../api/client";
import { PixelButton } from "../../components/pixel/PixelButton";
import { PixelIcon } from "../../components/pixel/PixelIcon";
import { PixelWindow } from "../../components/pixel/PixelWindow";
import { StatusChip } from "../../components/pixel/StatusChip";
import { SystemState } from "../../components/pixel/SystemState";
import { formatDueTimeWib } from "../../lib/wib";

/**
 * M2 Task Detail page displaying real task metadata & instructions from GET /api/v1/tasks/:id/.
 * Google Drive resumable upload zone & submission form will be mounted here in Milestone 3.
 */
export const TaskDetailPlaceholderPage: React.FC = () => {
  const { taskId } = useParams();
  const [task, setTask] = useState<TaskItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadTask = useCallback(async () => {
    if (!taskId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetchTaskDetail(taskId);
      setTask(res);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Gagal memuat detail tugas.");
    } finally {
      setLoading(false);
    }
  }, [taskId]);

  useEffect(() => {
    void loadTask();
  }, [loadTask]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Link to="/student">
          <PixelButton variant="outline">
            <PixelIcon name="chevronLeft" size={16} />
            <span>Beranda</span>
          </PixelButton>
        </Link>
        {task && (
          <Link to={`/student/week/${task.week_start}`}>
            <PixelButton variant="outline">Detail Minggu</PixelButton>
          </Link>
        )}
      </div>

      {loading ? (
        <SystemState state="loading" />
      ) : error || !task ? (
        <SystemState
          state="error"
          description={error ?? "Tugas tidak ditemukan."}
          onAction={() => void loadTask()}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <PixelWindow
              title={`DETAIL TUGAS · ${task.subtest_group}`}
              variant="blue"
              bodyClassName="p-5 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-2">
                  <StatusChip status={task.status} />
                  {task.is_overdue && <StatusChip status="overdue" />}
                  {!task.is_overdue && task.is_due_soon && (
                    <StatusChip status="due_soon" />
                  )}
                </div>
                <span className="border-2 border-[var(--color-navy)] bg-white px-2.5 py-0.5 font-mono-num text-xs font-bold text-[var(--color-navy)]">
                  Bobot {task.weight}
                </span>
              </div>

              <div>
                <div className="text-xs font-bold text-[var(--color-navy-muted)]">
                  {task.subtest_name}
                </div>
                <h1 className="mt-1 font-display text-2xl font-bold text-[var(--color-navy)]">
                  {task.title}
                </h1>
                <p className="mt-1 font-mono-num text-xs text-[var(--color-navy-muted)]">
                  Tenggat: {formatDueTimeWib(task.due_date_wib, true)}
                </p>
              </div>

              <div className="border-2 border-[var(--color-navy)] bg-white p-4">
                <div className="mb-1.5 text-xs font-bold uppercase text-[var(--color-navy-muted)]">
                  Instruksi Pembimbing
                </div>
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-[var(--color-navy)]">
                  {task.instructions || "Tidak ada instruksi tambahan."}
                </p>
              </div>
            </PixelWindow>
          </div>

          <div className="lg:col-span-5">
            <PixelWindow
              title="UNGGAH & KIRIM TUGAS (M3)"
              variant="gold"
              bodyClassName="p-5 space-y-3"
            >
              <p className="text-sm text-[var(--color-navy)]">
                Formulir catatan siswa, unggahan berkas langsung ke Google Drive
                (maks 5 berkas, 20 MB per berkas), dan tombol <strong>Kirim Tugas</strong>{" "}
                akan diaktifkan pada <strong>Milestone 3</strong>.
              </p>
              <p className="text-xs text-[var(--color-navy-muted)]">
                Aturan keamanan: status tugas hanya berubah ke <em>Menunggu review</em>{" "}
                setelah seluruh berkas terkonfirmasi tersimpan di Google Drive.
              </p>
            </PixelWindow>
          </div>
        </div>
      )}
    </div>
  );
};
