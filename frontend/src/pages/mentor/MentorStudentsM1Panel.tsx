import React, { useCallback, useEffect, useState } from "react";
import {
  createStudent,
  listStudents,
  updateStudent,
  type StudentAdminItem,
} from "../../api/auth";
import { ApiError } from "../../api/client";
import { PixelButton } from "../../components/pixel/PixelButton";
import { PixelInput } from "../../components/pixel/PixelInput";
import { PixelToast } from "../../components/pixel/PixelOverlay";
import { PixelWindow } from "../../components/pixel/PixelWindow";
import { SystemState } from "../../components/pixel/SystemState";

const AVATAR_COLORS = ["#4B50B8", "#C93B87", "#168054", "#F5B82E", "#DC3E55", "#3D6CE8"];

/**
 * Working M1 mentor student-invitation panel wired to /api/v1/admin/students/.
 * Allows creating students, copying /activate?token=... links, regenerating invites,
 * and toggling account active status.
 */
export const MentorStudentsM1Panel: React.FC = () => {
  const [students, setStudents] = useState<StudentAdminItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [avatarColor, setAvatarColor] = useState(AVATAR_COLORS[0]);
  const [creating, setCreating] = useState(false);

  const [toast, setToast] = useState<{
    variant: "success" | "warning" | "error";
    message: string;
  } | null>(null);
  const [latestInviteUrl, setLatestInviteUrl] = useState<string | null>(null);
  const [latestInviteFor, setLatestInviteFor] = useState<string | null>(null);

  const loadStudents = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await listStudents();
      setStudents(data);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Gagal memuat daftar siswa.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadStudents();
  }, [loadStudents]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setToast(null);
    if (!fullName.trim() || !email.trim()) {
      setToast({ variant: "error", message: "Nama lengkap dan email wajib diisi." });
      return;
    }

    setCreating(true);
    try {
      const res = await createStudent({
        full_name: fullName.trim(),
        email: email.trim(),
        avatar_color: avatarColor,
      });
      setStudents((prev) =>
        [...prev, res.student].sort((a, b) => a.full_name.localeCompare(b.full_name))
      );
      setLatestInviteUrl(res.invite_url);
      setLatestInviteFor(res.student.full_name);
      setFullName("");
      setEmail("");
      setToast({
        variant: "success",
        message: `Akun ${res.student.full_name} berhasil dibuat! Salin tautan aktivasi di bawah.`,
      });
    } catch (err) {
      setToast({
        variant: "error",
        message: err instanceof ApiError ? err.message : "Gagal membuat akun siswa.",
      });
    } finally {
      setCreating(false);
    }
  };

  const handleToggleActive = async (student: StudentAdminItem) => {
    setToast(null);
    try {
      const res = await updateStudent(student.id, { is_active: !student.is_active });
      setStudents((prev) => prev.map((s) => (s.id === student.id ? res.student : s)));
      setToast({
        variant: "success",
        message: `${res.student.full_name} sekarang ${res.student.is_active ? "aktif" : "nonaktif"}.`,
      });
    } catch (err) {
      setToast({
        variant: "error",
        message: err instanceof ApiError ? err.message : "Gagal memperbarui status siswa.",
      });
    }
  };

  const handleRegenerateInvite = async (student: StudentAdminItem) => {
    setToast(null);
    try {
      const res = await updateStudent(student.id, { regenerate_invite: true });
      setStudents((prev) => prev.map((s) => (s.id === student.id ? res.student : s)));
      if (res.invite_url) {
        setLatestInviteUrl(res.invite_url);
        setLatestInviteFor(res.student.full_name);
      }
      setToast({
        variant: "success",
        message: `Tautan undangan baru dibuat untuk ${res.student.full_name}.`,
      });
    } catch (err) {
      setToast({
        variant: "error",
        message: err instanceof ApiError ? err.message : "Gagal membuat ulang undangan.",
      });
    }
  };

  const handleCopyInvite = async () => {
    if (!latestInviteUrl) return;
    try {
      await navigator.clipboard.writeText(latestInviteUrl);
      setToast({ variant: "success", message: "Tautan aktivasi disalin ke papan klip!" });
    } catch {
      setToast({ variant: "warning", message: "Salin tautan secara manual dari kotak di bawah." });
    }
  };

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-7">
        {loading ? (
          <SystemState state="loading" />
        ) : error ? (
          <SystemState state="error" description={error} onAction={() => void loadStudents()} />
        ) : (
          <PixelWindow
            title={`KELOLA AKUN SISWA (${students.length})`}
            variant="blue"
            bodyClassName="p-4 space-y-3"
          >
            {students.length === 0 ? (
              <p className="text-sm text-[var(--color-navy-muted)]">
                Belum ada akun siswa terdaftar. Tambahkan siswa melalui formulir undangan.
              </p>
            ) : (
              students.map((student) => (
                <div
                  key={student.id}
                  className="flex flex-wrap items-center justify-between gap-3 border-2 border-[var(--color-navy)] bg-white p-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div
                      className="flex h-10 w-10 shrink-0 items-center justify-center border-2 border-[var(--color-navy)] font-mono-num text-xs font-bold text-white"
                      style={{ backgroundColor: student.avatar_color }}
                    >
                      {student.initials}
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-bold text-[var(--color-navy)]">
                        {student.full_name}
                      </div>
                      <div className="truncate font-mono-num text-xs text-[var(--color-navy-muted)]">
                        {student.email}
                      </div>
                      <div className="mt-1 flex flex-wrap gap-1.5">
                        <span
                          className={`border border-[var(--color-navy)] px-1.5 py-0.5 text-[11px] font-bold ${
                            student.is_active
                              ? "bg-[var(--color-emerald)] text-white"
                              : "bg-[var(--color-crimson)] text-white"
                          }`}
                        >
                          {student.is_active ? "Aktif" : "Nonaktif"}
                        </span>
                        {student.has_pending_invite && (
                          <span className="border border-[var(--color-navy)] bg-[var(--color-gold)] px-1.5 py-0.5 text-[11px] font-bold text-[var(--color-navy)]">
                            Menunggu aktivasi
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <PixelButton
                      variant="outline"
                      onClick={() => void handleRegenerateInvite(student)}
                    >
                      Undangan Baru
                    </PixelButton>
                    <PixelButton
                      variant={student.is_active ? "crimson" : "emerald"}
                      onClick={() => void handleToggleActive(student)}
                    >
                      {student.is_active ? "Nonaktifkan" : "Aktifkan"}
                    </PixelButton>
                  </div>
                </div>
              ))
            )}
          </PixelWindow>
        )}
      </div>

      <div className="space-y-4 lg:col-span-5">
        {toast && (
          <PixelToast
            variant={toast.variant}
            message={toast.message}
            onDismiss={() => setToast(null)}
          />
        )}

        {latestInviteUrl && (
          <PixelWindow
            title={`TAUTAN AKTIVASI · ${latestInviteFor ?? "SISWA"}`}
            variant="emerald"
            bodyClassName="p-4 space-y-3"
          >
            <p className="text-xs text-[var(--color-navy-muted)]">
              Bagikan tautan ini secara pribadi kepada siswa (berlaku 7 hari, sekali pakai):
            </p>
            <input
              type="text"
              readOnly
              value={latestInviteUrl}
              className="min-h-[44px] w-full border-2 border-[var(--color-navy)] bg-[var(--color-canvas)] px-2.5 font-mono-num text-xs text-[var(--color-navy)]"
              onFocus={(e) => e.currentTarget.select()}
            />
            <PixelButton variant="indigo" fullWidth onClick={() => void handleCopyInvite()}>
              Salin Tautan Aktivasi
            </PixelButton>
          </PixelWindow>
        )}

        <PixelWindow
          title="+ UNDANG SISWA BARU"
          variant="berry"
          bodyClassName="p-4"
        >
          <form onSubmit={handleCreate} className="space-y-3" noValidate>
            <PixelInput
              label="Nama Lengkap"
              name="full_name"
              placeholder="Contoh: Dinda Maharani"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              disabled={creating}
            />
            <PixelInput
              label="Email Siswa"
              name="invite_email"
              type="email"
              placeholder="dinda@domain.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={creating}
            />
            <div>
              <div className="mb-1.5 text-[12.5px] font-bold text-[var(--color-navy)]">
                Warna Avatar
              </div>
              <div className="flex flex-wrap gap-2">
                {AVATAR_COLORS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    aria-label={`Pilih warna ${color}`}
                    onClick={() => setAvatarColor(color)}
                    className={`h-11 w-11 cursor-pointer border-2 border-[var(--color-navy)] ${
                      avatarColor === color ? "ring-2 ring-[var(--color-navy)] ring-offset-2" : ""
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>
            <PixelButton type="submit" variant="indigo" fullWidth disabled={creating}>
              {creating ? "MEMBUAT..." : "BUAT & HASILKAN UNDANGAN"}
            </PixelButton>
          </form>
        </PixelWindow>
      </div>
    </div>
  );
};
