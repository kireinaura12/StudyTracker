import React from "react";
import { PixelIcon, type PixelIconName } from "../pixel/PixelIcon";

export type UserRole = "student" | "mentor";

export interface NavItem {
  id: string;
  label: string;
  shortLabel: string;
  icon: PixelIconName;
  badge?: number;
}

const STUDENT_NAV: NavItem[] = [
  { id: "home", label: "Beranda", shortLabel: "Beranda", icon: "home" },
  { id: "plan", label: "Rencana", shortLabel: "Rencana", icon: "calendar" },
  { id: "progress", label: "Progres", shortLabel: "Progres", icon: "chart" },
  { id: "utbk", label: "UTBK", shortLabel: "UTBK", icon: "book" },
  { id: "goals", label: "Target", shortLabel: "Target", icon: "target" },
];

const MENTOR_NAV: NavItem[] = [
  { id: "dashboard", label: "Dasbor", shortLabel: "Dasbor", icon: "home" },
  { id: "review", label: "Tinjau Tugas", shortLabel: "Tinjau", icon: "review", badge: 3 },
  { id: "plans", label: "Rencana Belajar", shortLabel: "Rencana", icon: "calendar" },
  { id: "scores", label: "Input Skor", shortLabel: "Skor", icon: "chart" },
  { id: "settings", label: "Pengaturan", shortLabel: "Atur", icon: "settings" },
];

interface ResponsiveShellProps {
  role: UserRole;
  activeId: string;
  onSelect: (id: string) => void;
  onLogout?: () => void;
  userName?: string;
  userSubtitle?: string;
  userInitials?: string;
  avatarColor?: string;
  driveConnected?: boolean;
  children: React.ReactNode;
}

/**
 * Responsive navigation shell matching all 5 Figma breakpoints:
 * - Phone Portrait (<640px) & Tablet Portrait (640-1023px): Floating Bottom Bar (5 tabs)
 * - Phone Landscape (max-height 480px, landscape): Narrow Left Rail (68px, icons)
 * - Tablet Landscape (1024-1279px): Left Rail (76px, icon + compact label)
 * - Desktop (>=1280px): Left Sidebar (240px, brand + 5 nav + Drive badge + profile card)
 */
export const ResponsiveShell: React.FC<ResponsiveShellProps> = ({
  role,
  activeId,
  onSelect,
  onLogout,
  userName = role === "mentor" ? "Kak Naura" : "Raka Pratama",
  userSubtitle = role === "mentor" ? "Pembimbing & Admin" : "STEI Komputasi — ITB",
  userInitials = role === "mentor" ? "KN" : "RP",
  avatarColor = role === "mentor" ? "#C93B87" : "#4B50B8",
  driveConnected = true,
  children,
}) => {
  const items = role === "mentor" ? MENTOR_NAV : STUDENT_NAV;

  return (
    <div className="pixel-sky-canvas flex min-h-screen w-full text-[var(--color-navy)]">
      {/* 1. Desktop Left Sidebar (>=1280px, 240px) */}
      <aside
        aria-label="Navigasi utama"
        className="shell-desktop-sidebar sticky top-0 h-screen w-[240px] shrink-0 flex-col border-r-2 border-[var(--color-navy)] bg-white p-4"
      >
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center border-2 border-[var(--color-navy)] bg-[var(--color-emerald)] font-display text-base font-bold text-white">
            ST
          </div>
          <div className="min-w-0">
            <div className="font-display text-lg font-bold leading-tight text-[var(--color-navy)]">
              Study Tracker
            </div>
            <div className="text-xs text-[var(--color-navy-muted)]">
              {role === "mentor" ? "Mode Pembimbing" : "Mode Siswa · UTBK 2027"}
            </div>
          </div>
        </div>

        <nav className="flex flex-1 flex-col gap-2">
          {items.map((item) => {
            const isActive = item.id === activeId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelect(item.id)}
                className={`flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-2 border-2 px-3 py-2 text-left text-sm font-bold transition-colors ${
                  isActive
                    ? "border-[var(--color-navy)] bg-[var(--color-indigo)] text-white"
                    : "border-transparent bg-transparent text-[var(--color-navy)] hover:bg-[var(--color-canvas)]"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <PixelIcon name={item.icon} size={16} />
                  <span>{item.label}</span>
                </span>
                {item.badge !== undefined && (
                  <span className="inline-flex min-w-[22px] items-center justify-center border-2 border-[var(--color-navy)] bg-[var(--color-gold)] px-1 font-mono-num text-[11px] font-bold text-[var(--color-navy)]">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="mt-4 flex flex-col gap-2.5">
          <div
            className={`flex min-h-[36px] items-center gap-2 border-2 border-[var(--color-navy)] px-3 py-1.5 text-xs font-bold ${
              driveConnected
                ? "bg-[var(--color-emerald)] text-white"
                : "bg-[var(--color-gold)] text-[var(--color-navy)]"
            }`}
          >
            <PixelIcon name="check" size={16} />
            <span>
              {role === "mentor"
                ? driveConnected
                  ? "Drive Terhubung"
                  : "Drive Terputus"
                : driveConnected
                  ? "Google Drive Siap"
                  : "Drive Terputus"}
            </span>
          </div>

          <div className="flex items-center gap-2.5 border-2 border-[var(--color-navy)] bg-white p-2.5">
            <div
              className="flex h-9 w-9 shrink-0 items-center justify-center border-2 border-[var(--color-navy)] font-mono-num text-xs font-bold text-white"
              style={{ backgroundColor: avatarColor }}
            >
              {userInitials}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-xs font-bold text-[var(--color-navy)]">
                {userName}
              </div>
              <div className="truncate text-[11px] text-[var(--color-navy-muted)]">
                {userSubtitle}
              </div>
            </div>
          </div>

          {onLogout && (
            <button
              type="button"
              onClick={onLogout}
              className="flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 border-2 border-[var(--color-navy)] bg-white px-3 py-2 text-xs font-bold text-[var(--color-crimson)] hover:bg-[var(--color-canvas)]"
            >
              <PixelIcon name="logout" size={16} />
              <span>Keluar</span>
            </button>
          )}
        </div>
      </aside>

      {/* 2. Tablet Landscape Left Rail (1024-1279px, 76px icon + label) */}
      <aside
        aria-label="Navigasi tablet"
        className="shell-tablet-rail sticky top-0 h-screen w-[76px] shrink-0 flex-col items-center border-r-2 border-[var(--color-navy)] bg-white px-1.5 py-3"
      >
        <div className="mb-4 flex h-11 w-11 items-center justify-center border-2 border-[var(--color-navy)] bg-[var(--color-emerald)] font-display text-sm font-bold text-white">
          ST
        </div>
        <nav className="flex flex-1 flex-col items-center gap-2">
          {items.map((item) => {
            const isActive = item.id === activeId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelect(item.id)}
                className={`relative flex min-h-[52px] w-[62px] cursor-pointer flex-col items-center justify-center gap-1 border-2 px-1 py-1.5 text-[10px] font-bold ${
                  isActive
                    ? "border-[var(--color-navy)] bg-[var(--color-indigo)] text-white"
                    : "border-transparent text-[var(--color-navy)] hover:bg-[var(--color-canvas)]"
                }`}
              >
                <PixelIcon name={item.icon} size={16} />
                <span className="truncate">{item.shortLabel}</span>
                {item.badge !== undefined && (
                  <span className="absolute -right-1 -top-1 inline-flex h-4 min-w-[16px] items-center justify-center border border-[var(--color-navy)] bg-[var(--color-gold)] px-0.5 font-mono-num text-[10px] font-bold text-[var(--color-navy)]">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
        <div
          className="mt-2 flex h-10 w-10 items-center justify-center border-2 border-[var(--color-navy)] font-mono-num text-xs font-bold text-white"
          style={{ backgroundColor: avatarColor }}
          title={userName}
        >
          {userInitials}
        </div>
        {onLogout && (
          <button
            type="button"
            onClick={onLogout}
            aria-label="Keluar"
            title="Keluar"
            className="mt-2 flex h-11 w-11 cursor-pointer items-center justify-center border-2 border-[var(--color-navy)] bg-white text-[var(--color-crimson)] hover:bg-[var(--color-canvas)]"
          >
            <PixelIcon name="logout" size={16} />
          </button>
        )}
      </aside>

      {/* 3. Phone Landscape Narrow Left Rail (max-height 480px & landscape, 68px icons only) */}
      <aside
        aria-label="Navigasi lanskap ponsel"
        className="shell-narrow-rail sticky top-0 h-screen w-[68px] shrink-0 flex-col items-center border-r-2 border-[var(--color-navy)] bg-white px-1 py-2"
      >
        <div className="mb-2 flex h-10 w-10 items-center justify-center border-2 border-[var(--color-navy)] bg-[var(--color-emerald)] font-display text-xs font-bold text-white">
          ST
        </div>
        <nav className="flex flex-1 flex-col items-center justify-center gap-1.5">
          {items.map((item) => {
            const isActive = item.id === activeId;
            return (
              <button
                key={item.id}
                type="button"
                aria-label={item.label}
                title={item.label}
                onClick={() => onSelect(item.id)}
                className={`relative flex h-11 w-11 cursor-pointer items-center justify-center border-2 ${
                  isActive
                    ? "border-[var(--color-navy)] bg-[var(--color-indigo)] text-white"
                    : "border-transparent text-[var(--color-navy)] hover:bg-[var(--color-canvas)]"
                }`}
              >
                <PixelIcon name={item.icon} size={16} />
                {item.badge !== undefined && (
                  <span className="absolute -right-1 -top-1 inline-flex h-4 min-w-[16px] items-center justify-center border border-[var(--color-navy)] bg-[var(--color-gold)] px-0.5 font-mono-num text-[9px] font-bold text-[var(--color-navy)]">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
        {onLogout && (
          <button
            type="button"
            onClick={onLogout}
            aria-label="Keluar"
            title="Keluar"
            className="mt-2 flex h-11 w-11 cursor-pointer items-center justify-center border-2 border-[var(--color-navy)] bg-white text-[var(--color-crimson)] hover:bg-[var(--color-canvas)]"
          >
            <PixelIcon name="logout" size={16} />
          </button>
        )}
      </aside>

      {/* Main Content Area */}
      <main className="min-w-0 flex-1 px-4 pb-28 pt-5 sm:px-6 lg:pb-8 xl:px-8">
        <div className="mx-auto w-full max-w-[1200px]">
          {onLogout && (
            <div className="mb-3 flex justify-end lg:hidden">
              <button
                type="button"
                onClick={onLogout}
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 border-2 border-[var(--color-navy)] bg-white px-3 py-1.5 text-xs font-bold text-[var(--color-crimson)] hover:bg-[var(--color-canvas)]"
              >
                <PixelIcon name="logout" size={16} />
                <span>Keluar</span>
              </button>
            </div>
          )}
          {children}
        </div>
      </main>

      {/* 4. Phone & Tablet Portrait Floating Bottom Bar (5 tabs, >=44px targets) */}
      <nav
        aria-label="Navigasi bawah"
        className="shell-bottom-bar fixed inset-x-3 bottom-3 z-40 border-2 border-[var(--color-navy)] bg-white p-1.5 pb-[calc(6px+env(safe-area-inset-bottom))]"
      >
        <div className="flex w-full items-center justify-between gap-1">
          {items.map((item) => {
            const isActive = item.id === activeId;
            return (
              <button
                key={item.id}
                type="button"
                aria-label={item.label}
                onClick={() => onSelect(item.id)}
                className={`relative flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 px-2.5 text-xs font-bold ${
                  isActive
                    ? "flex-[1.6] border-2 border-[var(--color-navy)] bg-[var(--color-indigo)] text-white"
                    : "flex-1 text-[var(--color-navy)] hover:bg-[var(--color-canvas)]"
                }`}
              >
                <PixelIcon name={item.icon} size={16} />
                {isActive && <span className="truncate">{item.shortLabel}</span>}
                {item.badge !== undefined && !isActive && (
                  <span className="absolute right-1 top-1 h-2.5 w-2.5 border border-[var(--color-navy)] bg-[var(--color-gold)]" />
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
