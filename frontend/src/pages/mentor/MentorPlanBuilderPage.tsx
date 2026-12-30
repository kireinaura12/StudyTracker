import React, { useCallback, useEffect, useState } from "react";
import { listStudents, type StudentAdminItem } from "../../api/auth";
import {
  copyTask,
  createTask,
  deleteTask,
  duplicateWeek,
  fetchSubtests,
  fetchTasks,
  moveTaskForward,
  updateTask,
  type SubtestItem,
  type TaskItem,
  type TaskListResponse,
} from "../../api/plans";
import { ApiError } from "../../api/client";
import { TaskCardRow } from "../../components/domain/TaskCardRow";
import { WeekSwitcher } from "../../components/domain/WeekSwitcher";
import { PixelButton } from "../../components/pixel/PixelButton";
import { PixelIcon } from "../../components/pixel/PixelIcon";
import {
  PixelInput,
  PixelSelect,
  PixelTextarea,
} from "../../components/pixel/PixelInput";
import { PixelDialog, PixelToast } from "../../components/pixel/PixelOverlay";
import { FilterChip } from "../../components/pixel/SegmentedControl";
import { SegmentedBar } from "../../components/pixel/SegmentedBar";
import { PixelWindow } from "../../components/pixel/PixelWindow";
import { SystemState } from "../../components/pixel/SystemState";
import {
  buildWibIsoDateTime,
  formatWeekRangeId,
  getCurrentWibMondayISO,
  shiftWeekISO,
  toWibDateTimeInputs,
} from "../../lib/wib";

/**
 * Mentor Plan Builder matching Figma 03 · Teacher Plan Builder.
 * Supports create (+ copy to other students), edit, copy, duplicate last week,
 * move unfinished task forward, and delete.
 */
export const MentorPlanBuilderPage: React.FC = () => {
  const [students, setStudents] = useState<StudentAdminItem[]>([]);
  const [subtests, setSubtests] = useState<SubtestItem[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState<string>("");
  const [weekStart, setWeekStart] = useState<string>(getCurrentWibMondayISO);
  const [planData, setPlanData] = useState<TaskListResponse | null>(null);
  const [loadingInit, setLoadingInit] = useState(true);
  const [loadingPlan, setLoadingPlan] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{
    variant: "success" | "warning" | "error";
    message: string;
  } | null>(null);

  // Create form state
  const [subtestId, setSubtestId] = useState("pu");
  const [title, setTitle] = useState("");
  const [instructions, setInstructions] = useState("");
  const [dueDateStr, setDueDateStr] = useState(weekStart);
  const [dueTimeStr, setDueTimeStr] = useState("21:00");
  const [weight, setWeight] = useState("1");
  const [copyStudentIds, setCopyStudentIds] = useState<string[]>([]);
  const [creating, setCreating] = useState(false);

  // Dialog states
  const [editTarget, setEditTarget] = useState<TaskItem | null>(null);
  const [editForm, setEditForm] = useState({
    subtestId: "pu",
    title: "",
    instructions: "",
    dueDateStr: "",
    dueTimeStr: "21:00",
    weight: "1",
  });
  const [copyTarget, setCopyTarget] = useState<TaskItem | null>(null);
  const [modalCopyIds, setModalCopyIds] = useState<string[]>([]);
  const [moveTarget, setMoveTarget] = useState<TaskItem | null>(null);
  const [moveTargetWeek, setMoveTargetWeek] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<TaskItem | null>(null);
  const [dupDialogOpen, setDupDialogOpen] = useState(false);
  const [busyAction, setBusyAction] = useState(false);

  useEffect(() => {
    setDueDateStr(weekStart);
  }, [weekStart]);

  useEffect(() => {
    const loadInit = async () => {
      setLoadingInit(true);
      setError(null);
      try {
        const [studentList, subtestList] = await Promise.all([
          listStudents(),
          fetchSubtests(),
        ]);
        setStudents(studentList);
        setSubtests(subtestList);
        if (studentList.length > 0) {
          setSelectedStudentId(studentList[0].id);
        }
        if (subtestList.length > 0) {
          setSubtestId(subtestList[0].id);
        }
      } catch (err) {
        setError(err instanceof ApiError ? err.message : "Gagal memuat data awal.");
      } finally {
        setLoadingInit(false);
      }
    };
    void loadInit();
  }, []);

  const loadPlan = useCallback(async () => {
    if (!selectedStudentId) return;
    setLoadingPlan(true);
    setError(null);
    try {
      const res = await fetchTasks({
        studentId: selectedStudentId,
        weekStart,
      });
      setPlanData(res);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Gagal memuat rencana siswa.");
    } finally {
      setLoadingPlan(false);
    }
  }, [selectedStudentId, weekStart]);

  useEffect(() => {
    void loadPlan();
  }, [loadPlan]);

  const selectedStudent = students.find((s) => s.id === selectedStudentId);
  const otherStudents = students.filter((s) => s.id !== selectedStudentId);

  const toggleId = (list: string[], id: string, setter: (v: string[]) => void) => {
    setter(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setToast(null);
    if (!selectedStudentId) return;
    if (!title.trim()) {
      setToast({ variant: "error", message: "Judul tugas wajib diisi." });
      return;
    }
    const parsedWeight = Math.max(1, parseInt(weight, 10) || 1);
    setCreating(true);
    try {
      const res = await createTask({
        student_id: selectedStudentId,
        subtest_id: subtestId,
        week_start: weekStart,
        due_date: buildWibIsoDateTime(dueDateStr || weekStart, dueTimeStr),
        title: title.trim(),
        instructions: instructions.trim(),
        weight: parsedWeight,
        copy_to_student_ids: copyStudentIds,
      });
      setTitle("");
      setInstructions("");
      setWeight("1");
      setCopyStudentIds([]);
      setToast({
        variant: "success",
        message:
          res.copied_count > 0
            ? `Tugas disimpan & disalin ke ${res.copied_count} siswa lain!`
            : "Tugas berhasil ditambahkan ke rencana!",
      });
      await loadPlan();
    } catch (err) {
      setToast({
        variant: "error",
        message: err instanceof ApiError ? err.message : "Gagal menyimpan tugas.",
      });
    } finally {
      setCreating(false);
    }
  };

  const openEdit = (task: TaskItem) => {
    const dt = toWibDateTimeInputs(task.due_date_wib);
    setEditTarget(task);
    setEditForm({
      subtestId: task.subtest_id,
      title: task.title,
      instructions: task.instructions,
      dueDateStr: dt.date,
      dueTimeStr: dt.time,
      weight: String(task.weight),
    });
  };

  const handleSaveEdit = async () => {
    if (!editTarget || !editForm.title.trim()) return;
    setBusyAction(true);
    try {
      await updateTask(editTarget.id, {
        subtest_id: editForm.subtestId,
        title: editForm.title.trim(),
        instructions: editForm.instructions.trim(),
        due_date: buildWibIsoDateTime(editForm.dueDateStr, editForm.dueTimeStr),
        weight: Math.max(1, parseInt(editForm.weight, 10) || 1),
      });
      setEditTarget(null);
      setToast({ variant: "success", message: "Perubahan tugas berhasil disimpan." });
      await loadPlan();
    } catch (err) {
      setToast({
        variant: "error",
        message: err instanceof ApiError ? err.message : "Gagal memperbarui tugas.",
      });
    } finally {
      setBusyAction(false);
    }
  };

  const handleConfirmCopy = async () => {
    if (!copyTarget || modalCopyIds.length === 0) return;
    setBusyAction(true);
    try {
      const res = await copyTask(copyTarget.id, modalCopyIds);
      setCopyTarget(null);
      setModalCopyIds([]);
      setToast({
        variant: "success",
        message: `Tugas disalin ke ${res.copied_count} siswa!`,
      });
    } catch (err) {
      setToast({
        variant: "error",
        message: err instanceof ApiError ? err.message : "Gagal menyalin tugas.",
      });
    } finally {
      setBusyAction(false);
    }
  };

  const handleConfirmMove = async () => {
    if (!moveTarget) return;
    setBusyAction(true);
    try {
      await moveTaskForward(moveTarget.id, moveTargetWeek || undefined);
      setMoveTarget(null);
      setToast({
        variant: "success",
        message: `Tugas dipindahkan ke minggu ${formatWeekRangeId(moveTargetWeek)}.`,
      });
      await loadPlan();
    } catch (err) {
      setToast({
        variant: "error",
        message: err instanceof ApiError ? err.message : "Gagal memindahkan tugas.",
      });
    } finally {
      setBusyAction(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setBusyAction(true);
    try {
      await deleteTask(deleteTarget.id);
      setDeleteTarget(null);
      setToast({ variant: "success", message: "Tugas dihapus dari rencana." });
      await loadPlan();
    } catch (err) {
      setToast({
        variant: "error",
        message: err instanceof ApiError ? err.message : "Gagal menghapus tugas.",
      });
    } finally {
      setBusyAction(false);
    }
  };

  const handleDuplicateLastWeek = async () => {
    if (!selectedStudentId) return;
    setBusyAction(true);
    try {
      const prevWeek = shiftWeekISO(weekStart, -1);
      const res = await duplicateWeek({
        student_id: selectedStudentId,
        source_week: prevWeek,
        target_week: weekStart,
      });
      setDupDialogOpen(false);
      setToast({
        variant: "success",
        message: `${res.duplicated_count} tugas diduplikasi dari minggu ${formatWeekRangeId(prevWeek)}!`,
      });
      await loadPlan();
    } catch (err) {
      setDupDialogOpen(false);
      setToast({
        variant: "error",
        message:
          err instanceof ApiError ? err.message : "Gagal menduplikasi minggu lalu.",
      });
    } finally {
      setBusyAction(false);
    }
  };

  if (loadingInit) {
    return <SystemState state="loading" />;
  }

  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-[var(--color-navy)] sm:text-3xl">
            Penyusun Rencana Mingguan
          </h1>
          <p className="mt-0.5 text-sm text-[var(--color-navy-muted)]">
            Pilih siswa, susun tugas per minggu, salin ke siswa lain, atau duplikat minggu lalu.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <PixelButton
            variant="gold"
            disabled={!selectedStudentId}
            onClick={() => setDupDialogOpen(true)}
          >
            Duplikat Minggu Lalu
          </PixelButton>
          <WeekSwitcher weekStart={weekStart} onChange={setWeekStart} />
        </div>
      </header>

      {/* Student Picker Chips */}
      <div className="flex flex-wrap gap-2">
        {students.map((s) => (
          <FilterChip
            key={s.id}
            label={s.full_name}
            active={selectedStudentId === s.id}
            onClick={() => {
              setSelectedStudentId(s.id);
              setCopyStudentIds([]);
            }}
          />
        ))}
      </div>

      {toast && (
        <PixelToast
          variant={toast.variant}
          message={toast.message}
          onDismiss={() => setToast(null)}
        />
      )}

      {students.length === 0 ? (
        <SystemState
          state="empty"
          title="BELUM ADA SISWA"
          heading="Belum ada akun siswa terdaftar"
          description="Tambahkan siswa melalui menu Pengaturan terlebih dahulu untuk menyusun rencana belajar."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Left: Student's Active Week Plan */}
          <div className="lg:col-span-7">
            {loadingPlan ? (
              <SystemState state="loading" />
            ) : error || !planData ? (
              <SystemState
                state="error"
                description={error ?? "Gagal memuat rencana."}
                onAction={() => void loadPlan()}
              />
            ) : (
              <PixelWindow
                title={`RENCANA ${(selectedStudent?.full_name ?? "SISWA").toUpperCase()} · ${planData.tasks.length} TUGAS [BOBOT ${planData.progress.total_weight}]`}
                variant="blue"
                bodyClassName="p-4 space-y-3"
              >
                <SegmentedBar
                  approvedBlocks={planData.progress.approved_blocks}
                  waitingBlocks={planData.progress.waiting_blocks}
                  isComplete={planData.progress.is_complete}
                  emptyWeek={planData.progress.empty_week}
                  approvedPct={planData.progress.approved_pct}
                  summaryText={
                    planData.progress.empty_week
                      ? "Belum ada rencana minggu ini"
                      : `${planData.counts.approved} disetujui · ${planData.counts.submitted} menunggu review`
                  }
                  showHeader
                />

                {planData.tasks.length === 0 ? (
                  <div className="border-2 border-[var(--color-navy)] bg-white p-4 text-center text-sm text-[var(--color-navy-muted)]">
                    Belum ada tugas pada minggu ini. Tambahkan tugas di kanan atau klik{" "}
                    <strong>Duplikat Minggu Lalu</strong>.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {planData.tasks.map((task) => (
                      <TaskCardRow
                        key={task.id}
                        task={task}
                        rightSlot={
                          <>
                            <PixelButton
                              variant="outline"
                              onClick={() => openEdit(task)}
                            >
                              Edit
                            </PixelButton>
                            {otherStudents.length > 0 && (
                              <PixelButton
                                variant="outline"
                                onClick={() => {
                                  setCopyTarget(task);
                                  setModalCopyIds([]);
                                }}
                              >
                                Salin
                              </PixelButton>
                            )}
                            {task.status !== "approved" && (
                              <PixelButton
                                variant="gold"
                                onClick={() => {
                                  setMoveTarget(task);
                                  setMoveTargetWeek(shiftWeekISO(task.week_start, 1));
                                }}
                              >
                                Pindah
                              </PixelButton>
                            )}
                            <PixelButton
                              variant="crimson"
                              onClick={() => setDeleteTarget(task)}
                            >
                              Hapus
                            </PixelButton>
                          </>
                        }
                      />
                    ))}
                  </div>
                )}
              </PixelWindow>
            )}
          </div>

          {/* Right: Create New Task Form */}
          <div className="lg:col-span-5">
            <PixelWindow
              title="+ TAMBAH TUGAS BARU"
              variant="berry"
              bodyClassName="p-4"
            >
              <form onSubmit={handleCreate} className="space-y-3" noValidate>
                <PixelSelect
                  label="Subtes UTBK"
                  value={subtestId}
                  onChange={(e) => setSubtestId(e.target.value)}
                  disabled={creating}
                >
                  {subtests.map((s) => (
                    <option key={s.id} value={s.id}>
                      [{s.group_name}] {s.name}
                    </option>
                  ))}
                </PixelSelect>

                <PixelInput
                  label="Judul Tugas"
                  placeholder="Contoh: Latihan Sinonim & Makna (20 soal)"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  disabled={creating}
                />

                <PixelTextarea
                  label="Instruksi"
                  placeholder="Kerjakan dalam 20 menit lalu unggah foto/PDF coretan."
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  disabled={creating}
                />

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <PixelInput
                    label="Tanggal Tenggat"
                    type="date"
                    value={dueDateStr}
                    onChange={(e) => setDueDateStr(e.target.value)}
                    disabled={creating}
                  />
                  <PixelInput
                    label="Jam (WIB)"
                    type="time"
                    value={dueTimeStr}
                    onChange={(e) => setDueTimeStr(e.target.value)}
                    disabled={creating}
                  />
                  <PixelInput
                    label="Bobot (min 1)"
                    type="number"
                    min={1}
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    disabled={creating}
                  />
                </div>

                {otherStudents.length > 0 && (
                  <div className="border-2 border-[var(--color-navy)] bg-[var(--color-canvas)] p-3">
                    <div className="mb-2 text-xs font-bold text-[var(--color-navy)]">
                      Salin tugas ini ke siswa lain:
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {otherStudents.map((s) => (
                        <label
                          key={s.id}
                          className="flex min-h-[36px] cursor-pointer items-center gap-2 border-2 border-[var(--color-navy)] bg-white px-2.5 py-1 text-xs font-bold text-[var(--color-navy)]"
                        >
                          <input
                            type="checkbox"
                            checked={copyStudentIds.includes(s.id)}
                            onChange={() =>
                              toggleId(copyStudentIds, s.id, setCopyStudentIds)
                            }
                          />
                          <span>{s.full_name}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                <PixelButton
                  type="submit"
                  variant="indigo"
                  fullWidth
                  disabled={creating}
                >
                  <PixelIcon name="plus" size={16} />
                  <span>{creating ? "MENYIMPAN..." : "SIMPAN KE RENCANA"}</span>
                </PixelButton>
              </form>
            </PixelWindow>
          </div>
        </div>
      )}

      {/* Edit Task Dialog */}
      <PixelDialog
        open={Boolean(editTarget)}
        onClose={() => setEditTarget(null)}
        title="EDIT TUGAS"
        variant="blue"
      >
        <div className="space-y-3">
          <PixelSelect
            label="Subtes UTBK"
            value={editForm.subtestId}
            onChange={(e) =>
              setEditForm((f) => ({ ...f, subtestId: e.target.value }))
            }
          >
            {subtests.map((s) => (
              <option key={s.id} value={s.id}>
                [{s.group_name}] {s.name}
              </option>
            ))}
          </PixelSelect>
          <PixelInput
            label="Judul Tugas"
            value={editForm.title}
            onChange={(e) =>
              setEditForm((f) => ({ ...f, title: e.target.value }))
            }
          />
          <PixelTextarea
            label="Instruksi"
            value={editForm.instructions}
            onChange={(e) =>
              setEditForm((f) => ({ ...f, instructions: e.target.value }))
            }
          />
          <div className="grid grid-cols-3 gap-2">
            <PixelInput
              label="Tanggal"
              type="date"
              value={editForm.dueDateStr}
              onChange={(e) =>
                setEditForm((f) => ({ ...f, dueDateStr: e.target.value }))
              }
            />
            <PixelInput
              label="Jam WIB"
              type="time"
              value={editForm.dueTimeStr}
              onChange={(e) =>
                setEditForm((f) => ({ ...f, dueTimeStr: e.target.value }))
              }
            />
            <PixelInput
              label="Bobot"
              type="number"
              min={1}
              value={editForm.weight}
              onChange={(e) =>
                setEditForm((f) => ({ ...f, weight: e.target.value }))
              }
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <PixelButton variant="outline" onClick={() => setEditTarget(null)}>
              Batal
            </PixelButton>
            <PixelButton
              variant="indigo"
              disabled={busyAction}
              onClick={() => void handleSaveEdit()}
            >
              Simpan
            </PixelButton>
          </div>
        </div>
      </PixelDialog>

      {/* Copy Task Dialog */}
      <PixelDialog
        open={Boolean(copyTarget)}
        onClose={() => setCopyTarget(null)}
        title="SALIN TUGAS KE SISWA LAIN"
        variant="blue"
      >
        <div className="space-y-4">
          <p className="text-sm text-[var(--color-navy)]">
            Buat salinan mandiri untuk <strong>{copyTarget?.title}</strong>:
          </p>
          <div className="space-y-2">
            {otherStudents.map((s) => (
              <label
                key={s.id}
                className="flex min-h-[44px] cursor-pointer items-center gap-2.5 border-2 border-[var(--color-navy)] bg-white px-3 py-2 text-sm font-bold text-[var(--color-navy)]"
              >
                <input
                  type="checkbox"
                  checked={modalCopyIds.includes(s.id)}
                  onChange={() =>
                    toggleId(modalCopyIds, s.id, setModalCopyIds)
                  }
                />
                <span>{s.full_name}</span>
              </label>
            ))}
          </div>
          <div className="flex justify-end gap-2">
            <PixelButton variant="outline" onClick={() => setCopyTarget(null)}>
              Batal
            </PixelButton>
            <PixelButton
              variant="indigo"
              disabled={busyAction || modalCopyIds.length === 0}
              onClick={() => void handleConfirmCopy()}
            >
              Salin Sekarang
            </PixelButton>
          </div>
        </div>
      </PixelDialog>

      {/* Move Forward Dialog */}
      <PixelDialog
        open={Boolean(moveTarget)}
        onClose={() => setMoveTarget(null)}
        title="PINDAHKAN TUGAS"
        variant="gold"
      >
        <div className="space-y-4">
          <p className="text-sm text-[var(--color-navy)]">
            Pindahkan <strong>{moveTarget?.title}</strong> ke minggu tujuan (otomatis
            dinormalisasi ke hari Senin WIB):
          </p>
          <PixelInput
            label="Tanggal Senin Minggu Tujuan"
            type="date"
            value={moveTargetWeek}
            onChange={(e) => setMoveTargetWeek(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <PixelButton variant="outline" onClick={() => setMoveTarget(null)}>
              Batal
            </PixelButton>
            <PixelButton
              variant="gold"
              disabled={busyAction}
              onClick={() => void handleConfirmMove()}
            >
              Pindahkan
            </PixelButton>
          </div>
        </div>
      </PixelDialog>

      {/* Delete Confirm Dialog */}
      <PixelDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="HAPUS TUGAS?"
        variant="crimson"
      >
        <div className="space-y-4">
          <p className="text-sm text-[var(--color-navy)]">
            Yakin ingin menghapus tugas <strong>{deleteTarget?.title}</strong>?
          </p>
          <div className="flex justify-end gap-2">
            <PixelButton variant="outline" onClick={() => setDeleteTarget(null)}>
              Batal
            </PixelButton>
            <PixelButton
              variant="crimson"
              disabled={busyAction}
              onClick={() => void handleConfirmDelete()}
            >
              Ya, Hapus
            </PixelButton>
          </div>
        </div>
      </PixelDialog>

      {/* Duplicate Last Week Dialog */}
      <PixelDialog
        open={dupDialogOpen}
        onClose={() => setDupDialogOpen(false)}
        title="DUPLIKAT MINGGU LALU?"
        variant="gold"
      >
        <div className="space-y-4">
          <p className="text-sm text-[var(--color-navy)]">
            Semua tugas milik <strong>{selectedStudent?.full_name}</strong> dari minggu{" "}
            <strong>{formatWeekRangeId(shiftWeekISO(weekStart, -1))}</strong> akan disalin
            ke minggu <strong>{formatWeekRangeId(weekStart)}</strong> dengan status{" "}
            <em>Belum dikerjakan</em>.
          </p>
          <div className="flex justify-end gap-2">
            <PixelButton variant="outline" onClick={() => setDupDialogOpen(false)}>
              Batal
            </PixelButton>
            <PixelButton
              variant="gold"
              disabled={busyAction}
              onClick={() => void handleDuplicateLastWeek()}
            >
              Duplikat Sekarang
            </PixelButton>
          </div>
        </div>
      </PixelDialog>
    </div>
  );
};
