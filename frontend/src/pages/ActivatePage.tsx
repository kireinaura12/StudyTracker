import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ApiError } from "../api/client";
import { PixelButton } from "../components/pixel/PixelButton";
import { PixelInput } from "../components/pixel/PixelInput";
import { PixelMascot } from "../components/pixel/PixelMascot";
import { PixelToast } from "../components/pixel/PixelOverlay";
import { PixelWindow } from "../components/pixel/PixelWindow";
import { useAuth } from "../stores/AuthContext";

/** Invite-only account activation page: reads ?token= and lets student set password. */
export const ActivatePage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { activateInvite } = useAuth();

  const [token, setToken] = useState(searchParams.get("token") ?? "");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!token.trim()) {
      setError("Token undangan wajib diisi.");
      return;
    }
    if (password.length < 8) {
      setError("Kata sandi minimal 8 karakter.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Konfirmasi kata sandi tidak cocok.");
      return;
    }

    setSubmitting(true);
    try {
      const user = await activateInvite(token.trim(), password);
      navigate(user.role === "mentor" ? "/mentor" : "/student", { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("Gagal mengaktifkan akun. Coba lagi nanti.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="pixel-sky-canvas flex min-h-screen w-full items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="mb-4 flex flex-col items-center text-center">
          <PixelMascot mood="waiting" size={72} className="mb-2" />
          <h1 className="font-display text-2xl font-bold text-[var(--color-navy)]">
            Aktivasi Akun Siswa
          </h1>
          <p className="mt-1 text-sm text-[var(--color-navy-muted)]">
            Atur kata sandimu untuk mulai belajar di Study Tracker.
          </p>
        </div>

        <PixelWindow title="UNDANGAN STUDY TRACKER" variant="berry" bodyClassName="p-5">
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {error && <PixelToast variant="error" message={error} />}

            <PixelInput
              label="Token Undangan"
              name="token"
              placeholder="Tempel token undangan dari pembimbing"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              disabled={submitting}
            />

            <PixelInput
              label="Kata Sandi Baru"
              name="password"
              type="password"
              autoComplete="new-password"
              placeholder="Minimal 8 karakter"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={submitting}
            />

            <PixelInput
              label="Konfirmasi Kata Sandi"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              placeholder="Ulangi kata sandi baru"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              disabled={submitting}
            />

            <PixelButton
              type="submit"
              variant="emerald"
              fullWidth
              disabled={submitting}
            >
              {submitting ? "MENGAKTIFKAN..." : "AKTIFKAN AKUN & MASUK"}
            </PixelButton>

            <div className="text-center">
              <Link
                to="/login"
                className="text-xs font-bold text-[var(--color-indigo)] underline hover:text-[var(--color-indigo-hover)]"
              >
                Sudah aktif? Kembali ke halaman Masuk
              </Link>
            </div>
          </form>
        </PixelWindow>
      </div>
    </div>
  );
};
