import React from "react";
import {
  BrowserRouter,
  Link,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { ResponsiveShell } from "./components/nav/ResponsiveShell";
import { PixelButton } from "./components/pixel/PixelButton";
import { PixelWindow } from "./components/pixel/PixelWindow";
import { SystemState } from "./components/pixel/SystemState";
import { ActivatePage } from "./pages/ActivatePage";
import { DesignSystemPage } from "./pages/DesignSystemPage";
import { LoginPage } from "./pages/LoginPage";
import { MentorStudentsM1Panel } from "./pages/mentor/MentorStudentsM1Panel";
import { AuthProvider, useAuth } from "./stores/AuthContext";
import type { UserRole } from "./api/auth";

const STUDENT_ROUTE_MAP: Record<string, string> = {
  home: "/student",
  plan: "/student/plan",
  progress: "/student/progress",
  utbk: "/student/utbk",
  goals: "/student/goals",
};

const MENTOR_ROUTE_MAP: Record<string, string> = {
  dashboard: "/mentor",
  review: "/mentor/review",
  plans: "/mentor/plans",
  scores: "/mentor/scores",
  settings: "/mentor/settings",
};

function resolveActiveNav(pathname: string, role: UserRole): string {
  if (role === "mentor") {
    if (pathname.startsWith("/mentor/review")) return "review";
    if (pathname.startsWith("/mentor/plans")) return "plans";
    if (pathname.startsWith("/mentor/scores")) return "scores";
    if (pathname.startsWith("/mentor/settings")) return "settings";
    return "dashboard";
  }
  if (pathname.startsWith("/student/plan") || pathname.startsWith("/student/tasks")) {
    return "plan";
  }
  if (pathname.startsWith("/student/progress")) return "progress";
  if (pathname.startsWith("/student/utbk")) return "utbk";
  if (pathname.startsWith("/student/goals")) return "goals";
  return "home";
}

const RequireAuth: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="pixel-sky-canvas flex min-h-screen items-center justify-center p-4">
        <div className="w-full max-w-md">
          <SystemState state="loading" />
        </div>
      </div>
    );
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
};

const RequireRole: React.FC<{ role: UserRole; children: React.ReactNode }> = ({
  role,
  children,
}) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) {
    return <Navigate to={user.role === "mentor" ? "/mentor" : "/student"} replace />;
  }
  return <>{children}</>;
};

const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, driveConnected, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  if (!user) return null;

  const handleSelect = (id: string) => {
    const map = user.role === "mentor" ? MENTOR_ROUTE_MAP : STUDENT_ROUTE_MAP;
    const target = map[id];
    if (target) navigate(target);
  };

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <ResponsiveShell
      role={user.role}
      activeId={resolveActiveNav(location.pathname, user.role)}
      onSelect={handleSelect}
      onLogout={() => void handleLogout()}
      userName={user.full_name}
      userSubtitle={
        user.role === "mentor" ? "Pembimbing & Admin" : "Siswa · UTBK 2027"
      }
      userInitials={user.initials}
      avatarColor={user.avatar_color}
      driveConnected={driveConnected}
    >
      {children}
    </ResponsiveShell>
  );
};

const PlaceholderView: React.FC<{
  title: string;
  milestone: string;
  description: string;
}> = ({ title, milestone, description }) => {
  const { user } = useAuth();
  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold text-[var(--color-navy)]">
            {title}
          </h1>
          <p className="mt-1 text-sm text-[var(--color-navy-muted)]">
            Masuk sebagai <strong className="text-[var(--color-navy)]">{user?.full_name}</strong>{" "}
            ({user?.role === "mentor" ? "Pembimbing" : "Siswa"}) · Autentikasi HttpOnly JWT aktif.
          </p>
        </div>
        <Link to="/design-system">
          <PixelButton variant="gold">Lihat Komponen M1</PixelButton>
        </Link>
      </header>

      <PixelWindow title={`ROADMAP · ${milestone}`} variant="blue">
        <p className="text-sm text-[var(--color-navy)]">{description}</p>
        {user?.role === "mentor" && (
          <div className="mt-4">
            <Link to="/mentor/settings">
              <PixelButton variant="indigo">Kelola &amp; Undang Akun Siswa</PixelButton>
            </Link>
          </div>
        )}
      </PixelWindow>
    </div>
  );
};

const MentorSettingsPage: React.FC = () => (
  <div className="space-y-5">
    <header className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="font-display text-3xl font-bold text-[var(--color-navy)]">
          Pengaturan &amp; Akun Siswa
        </h1>
        <p className="mt-1 text-sm text-[var(--color-navy-muted)]">
          Kelola undangan akun siswa (M1). Pengaturan Google Drive, subtes UTBK, &amp; ambang
          Latih lagi menyusul di M3 &amp; M5.
        </p>
      </div>
      <Link to="/design-system">
        <PixelButton variant="outline">Audit Desain M1</PixelButton>
      </Link>
    </header>
    <MentorStudentsM1Panel />
  </div>
);

const RootRedirect: React.FC = () => {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="pixel-sky-canvas flex min-h-screen items-center justify-center p-4">
        <div className="w-full max-w-md">
          <SystemState state="loading" />
        </div>
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === "mentor" ? "/mentor" : "/student"} replace />;
};

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<RootRedirect />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/activate" element={<ActivatePage />} />

          {/* Student routes */}
          <Route
            path="/student"
            element={
              <RequireAuth>
                <RequireRole role="student">
                  <AppShell>
                    <PlaceholderView
                      title="Beranda Siswa"
                      milestone="MILESTONE 2"
                      description="Target PTN → Countdown UTBK 2027 → Progres Mingguan → Hari Ini & Pengingat akan dibangun pada Milestone 2."
                    />
                  </AppShell>
                </RequireRole>
              </RequireAuth>
            }
          />
          <Route
            path="/student/plan"
            element={
              <RequireAuth>
                <RequireRole role="student">
                  <AppShell>
                    <PlaceholderView
                      title="Rencana Mingguan"
                      milestone="MILESTONE 2"
                      description="Pemilih minggu (Sen–Min WIB), Day Tiles, daftar tugas harian, dan tombol Catatan bebas."
                    />
                  </AppShell>
                </RequireRole>
              </RequireAuth>
            }
          />
          <Route
            path="/student/week/:weekStart"
            element={
              <RequireAuth>
                <RequireRole role="student">
                  <AppShell>
                    <PlaceholderView
                      title="Detail Minggu"
                      milestone="MILESTONE 2"
                      description="Tugas dikelompokkan berdasarkan status: Perlu revisi, Menunggu review, Belum dikerjakan, Disetujui."
                    />
                  </AppShell>
                </RequireRole>
              </RequireAuth>
            }
          />
          <Route
            path="/student/tasks/:taskId"
            element={
              <RequireAuth>
                <RequireRole role="student">
                  <AppShell>
                    <PlaceholderView
                      title="Detail Tugas & Kirim"
                      milestone="MILESTONE 3"
                      description="Unggah berkas langsung ke Google Drive (maks 5 berkas, 20 MB per berkas) dengan progres per berkas."
                    />
                  </AppShell>
                </RequireRole>
              </RequireAuth>
            }
          />
          <Route
            path="/student/progress"
            element={
              <RequireAuth>
                <RequireRole role="student">
                  <AppShell>
                    <PlaceholderView
                      title="Progres Belajar"
                      milestone="MILESTONE 4"
                      description="Grafik Tryout lintas platform & capaian Latihan Bab (tag Latih lagi < 60%)."
                    />
                  </AppShell>
                </RequireRole>
              </RequireAuth>
            }
          />
          <Route
            path="/student/utbk"
            element={
              <RequireAuth>
                <RequireRole role="student">
                  <AppShell>
                    <PlaceholderView
                      title="Panduan UTBK-SNBT 2027"
                      milestone="MILESTONE 5"
                      description="7 subtes resmi tanpa singkatan (TPS & Literasi, 160 soal / 195 menit) beserta jadwal penting SNPMB."
                    />
                  </AppShell>
                </RequireRole>
              </RequireAuth>
            }
          />
          <Route
            path="/student/goals"
            element={
              <RequireAuth>
                <RequireRole role="student">
                  <AppShell>
                    <PlaceholderView
                      title="Target PTN & Jurusan"
                      milestone="MILESTONE 5"
                      description="Peringkat 1–4 pilihan PTN/prodi dengan pencarian PTN, input manual, dan target skor tryout."
                    />
                  </AppShell>
                </RequireRole>
              </RequireAuth>
            }
          />

          {/* Mentor routes */}
          <Route
            path="/mentor"
            element={
              <RequireAuth>
                <RequireRole role="mentor">
                  <AppShell>
                    <PlaceholderView
                      title="Dasbor Pembimbing"
                      milestone="MILESTONE 3"
                      description="Kartu ringkasan semua siswa, antrean tinjauan tugas, status Google Drive, dan jadwal UTBK 2027."
                    />
                  </AppShell>
                </RequireRole>
              </RequireAuth>
            }
          />
          <Route
            path="/mentor/review"
            element={
              <RequireAuth>
                <RequireRole role="mentor">
                  <AppShell>
                    <PlaceholderView
                      title="Tinjau Tugas Siswa"
                      milestone="MILESTONE 3"
                      description="Antrean review 3-pane dengan pratinjau berkas Drive, komentar, Setujui, dan Minta Revisi."
                    />
                  </AppShell>
                </RequireRole>
              </RequireAuth>
            }
          />
          <Route
            path="/mentor/plans"
            element={
              <RequireAuth>
                <RequireRole role="mentor">
                  <AppShell>
                    <PlaceholderView
                      title="Penyusun Rencana Mingguan"
                      milestone="MILESTONE 2"
                      description="Buat tugas per siswa, salin ke siswa lain, duplikat minggu lalu, dan pindahkan tugas belum selesai."
                    />
                  </AppShell>
                </RequireRole>
              </RequireAuth>
            }
          />
          <Route
            path="/mentor/scores"
            element={
              <RequireAuth>
                <RequireRole role="mentor">
                  <AppShell>
                    <PlaceholderView
                      title="Input Skor"
                      milestone="MILESTONE 4"
                      description="Formulir nilai Latihan Bab dan koreksi/input skor Tryout siswa."
                    />
                  </AppShell>
                </RequireRole>
              </RequireAuth>
            }
          />
          <Route
            path="/mentor/settings"
            element={
              <RequireAuth>
                <RequireRole role="mentor">
                  <AppShell>
                    <MentorSettingsPage />
                  </AppShell>
                </RequireRole>
              </RequireAuth>
            }
          />

          {/* M1 Design System QA page (authenticated users) */}
          <Route
            path="/design-system"
            element={
              <RequireAuth>
                <AppShell>
                  <DesignSystemPage />
                </AppShell>
              </RequireAuth>
            }
          />

          <Route path="*" element={<RootRedirect />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
