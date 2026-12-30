import React, { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { ApiError } from "../api/client";
import { PixelButton } from "../components/pixel/PixelButton";
import { PixelIcon } from "../components/pixel/PixelIcon";
import { PixelInput } from "../components/pixel/PixelInput";
import { PixelMascot } from "../components/pixel/PixelMascot";
import { PixelToast } from "../components/pixel/PixelOverlay";
import { PixelWindow } from "../components/pixel/PixelWindow";
import { useAuth } from "../stores/AuthContext";

/**
 * Login page matching Figma 01 · Login across mobile (stacked) and desktop (2-column).
 * Invite-only email + password via HttpOnly JWT cookies.
 */
export const LoginPage: React.FC = () => {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (user) {
    return (
      <Navigate to={user.role === "mentor" ? "/mentor" : "/student"} replace />
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password) {
      setError("Email dan kata sandi wajib diisi.");
      return;
    }
    setSubmitting(true);
    try {
      const loggedIn = await login(email.trim(), password);
      navigate(loggedIn.role === "mentor" ? "/mentor" : "/student", {
        replace: true,
      });
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("Gagal masuk. Periksa koneksi internetmu.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="pixel-sky-canvas flex min-h-screen w-full items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-[420px] lg:max-w-[880px]">
        {/* Mobile Portrait Header (hidden on desktop) */}
        <div className="mb-5 flex flex-col items-center text-center lg:hidden">
          <PixelMascot mood="studying" size={76} className="mb-3" />
          <div className="mb-2 border-2 border-[var(--color-navy)] bg-[var(--color-indigo)] px-3 py-1 font-mono-num text-[11px] font-bold uppercase tracking-wider text-white">
            UTBK-SNBT 2027 · UNDANGAN KHUSUS
          </div>
          <h1 className="font-display text-2xl font-bold text-[var(--color-navy)]">
            Study Tracker
          </h1>
          <p className="mt-1 max-w-xs text-sm text-[var(--color-navy-muted)]">
            Ruang belajar pribadi untuk kelompok kecil &amp; 1 pembimbing.
          </p>
        </div>

        {/* Main Pixel Window */}
        <PixelWindow
          title="STUDY TRACKER · MASUK KE AKUN"
          variant="blue"
          bodyClassName="p-5 lg:p-7"
        >
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-center lg:gap-8">
            {/* Desktop Left Brand Panel */}
            <div className="hidden flex-col items-center justify-center border-2 border-[var(--color-navy)] bg-white p-6 text-center lg:flex">
              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center border-2 border-[var(--color-navy)] bg-[var(--color-emerald)] font-display text-base font-bold text-white">
                  ST
                </div>
                <span className="font-display text-2xl font-bold text-[var(--color-navy)]">
                  Study Tracker
                </span>
              </div>
              <PixelMascot mood="studying" size={96} className="mb-4" />
              <p className="font-display text-base font-bold leading-snug text-[var(--color-navy)]">
                Belajar UTBK-SNBT 2027 serasa naik level tiap minggu!
              </p>
              <div className="mt-4 w-full space-y-2 text-left text-xs text-[var(--color-navy-muted)]">
                <div className="flex items-start gap-2 border-2 border-[var(--color-navy)] bg-white p-2">
                  <PixelIcon
                    name="check"
                    size={16}
                    className="mt-0.5 shrink-0 text-[var(--color-emerald)]"
                  />
                  <span>
                    <strong className="text-[var(--color-navy)]">Privat &amp; tenang</strong> — progres dan skor hanya terlihat oleh kamu &amp; pembimbing.
                  </span>
                </div>
                <div className="flex items-start gap-2 border-2 border-[var(--color-navy)] bg-white p-2">
                  <PixelIcon
                    name="check"
                    size={16}
                    className="mt-0.5 shrink-0 text-[var(--color-emerald)]"
                  />
                  <span>
                    <strong className="text-[var(--color-navy)]">Arsip otomatis</strong> — PDF &amp; foto coretan langsung tersimpan di Google Drive.
                  </span>
                </div>
                <div className="flex items-start gap-2 border-2 border-[var(--color-navy)] bg-white p-2">
                  <PixelIcon
                    name="check"
                    size={16}
                    className="mt-0.5 shrink-0 text-[var(--color-emerald)]"
                  />
                  <span>
                    <strong className="text-[var(--color-navy)]">Lintas platform</strong> — catat tryout dari Pahamify, Ruangguru, Quipper, atau lainnya.
                  </span>
                </div>
              </div>
            </div>

            {/* Login Form */}
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div className="hidden lg:block">
                <h1 className="font-display text-2xl font-bold text-[var(--color-navy)]">
                  Masuk ke Akun Undangan
                </h1>
                <p className="mt-1 text-sm text-[var(--color-navy-muted)]">
                  Gunakan email dan kata sandi yang telah diaktifkan oleh pembimbing.
                </p>
              </div>

              {error && <PixelToast variant="error" message={error} />}

              <PixelInput
                label="Email Undangan"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="nama@domain.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={submitting}
              />

              <PixelInput
                label="Kata Sandi"
                name="password"
                type="password"
                autoComplete="current-password"
                placeholder="Masukkan kata sandi"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={submitting}
              />

              <PixelButton
                type="submit"
                variant="indigo"
                fullWidth
                disabled={submitting}
              >
                {submitting ? "MEMPROSES..." : "MASUK SEKARANG"}
              </PixelButton>

              <p className="text-center text-xs leading-relaxed text-[var(--color-navy-muted)]">
                Akun dibuat langsung oleh pembimbing (tanpa pendaftaran publik).
                Hubungi pembimbing jika lupa kata sandi atau butuh tautan undangan baru.
              </p>
            </form>
          </div>
        </PixelWindow>
      </div>
    </div>
  );
};
