import React from "react";
import { PixelButton, type PixelButtonVariant } from "./PixelButton";
import { PixelIcon, type PixelIconName } from "./PixelIcon";
import { PixelMascot } from "./PixelMascot";
import { PixelWindow, type PixelWindowVariant } from "./PixelWindow";
import { SegmentedBar } from "./SegmentedBar";

export type SystemStateKind =
  | "empty"
  | "loading"
  | "error"
  | "upload_failed"
  | "drive_disconnected"
  | "level_clear";

interface SystemStateProps {
  state: SystemStateKind;
  title?: string;
  heading?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

const DEFAULT_CONFIG: Record<
  SystemStateKind,
  {
    windowTitle: string;
    windowVariant: PixelWindowVariant;
    heading: string;
    description: string;
    actionLabel?: string;
    buttonVariant?: PixelButtonVariant;
    iconBox?: { icon: PixelIconName; classes: string };
  }
> = {
  empty: {
    windowTitle: "RENCANA KOSONG",
    windowVariant: "blue",
    heading: "Belum ada rencana minggu ini",
    description:
      "Pembimbing belum menambah tugas pekan ini. Santai sejenak atau ulas catatanmu!",
  },
  loading: {
    windowTitle: "MEMUAT DATA...",
    windowVariant: "blue",
    heading: "LOADING LEVEL...",
    description: "",
  },
  error: {
    windowTitle: "GALAT KONEKSI",
    windowVariant: "crimson",
    heading: "Gagal memuat data",
    description: "Periksa koneksi internetmu lalu muat ulang halaman ini.",
    actionLabel: "MUAT ULANG",
    buttonVariant: "indigo",
    iconBox: {
      icon: "alert",
      classes: "bg-[var(--color-crimson)] text-white",
    },
  },
  upload_failed: {
    windowTitle: "UNGGAH GAGAL",
    windowVariant: "crimson",
    heading: "Unggahan gagal · Belum dikirim",
    description:
      "Berkas gagal tersimpan ke Google Drive. Status tugas tetap Belum dikerjakan.",
    actionLabel: "COBA LAGI",
    buttonVariant: "crimson",
    iconBox: {
      icon: "upload",
      classes: "bg-[var(--color-crimson)] text-white",
    },
  },
  drive_disconnected: {
    windowTitle: "GOOGLE DRIVE TERPUTUS",
    windowVariant: "gold",
    heading: "Google Drive terputus",
    description:
      "Siswa sementara tidak bisa mengirim berkas. Hubungkan ulang folder tujuan di Pengaturan.",
    actionLabel: "HUBUNGKAN ULANG",
    buttonVariant: "gold",
    iconBox: {
      icon: "drive",
      classes: "bg-[var(--color-gold)] text-[var(--color-navy)]",
    },
  },
  level_clear: {
    windowTitle: "LEVEL CLEAR · 100%!",
    windowVariant: "berry",
    heading: "100% Tuntas minggu ini!",
    description: "Semua tugas minggu ini tuntas!",
  },
};

/** All 6 mandatory system states matching Figma Sec 10 (49:428). */
export const SystemState: React.FC<SystemStateProps> = ({
  state,
  title,
  heading,
  description,
  actionLabel,
  onAction,
  className = "",
}) => {
  const cfg = DEFAULT_CONFIG[state];
  const resolvedHeading = heading ?? cfg.heading;
  const resolvedDesc = description ?? cfg.description;
  const resolvedAction = actionLabel ?? cfg.actionLabel;

  return (
    <PixelWindow
      title={title ?? cfg.windowTitle}
      variant={cfg.windowVariant}
      className={className}
      bodyClassName="p-5"
    >
      {state === "loading" ? (
        <div className="space-y-3" aria-busy="true" aria-live="polite">
          <div className="font-mono-num text-sm font-bold tracking-wider text-[var(--color-navy)]">
            {resolvedHeading}
          </div>
          <div className="pixel-skeleton h-5 w-full border-2 border-[var(--color-bevel)] bg-[var(--color-canvas)]" />
          <div className="pixel-skeleton h-5 w-11/12 border-2 border-[var(--color-bevel)] bg-[var(--color-canvas)]" />
          <div className="pixel-skeleton h-5 w-2/3 border-2 border-[var(--color-bevel)] bg-[var(--color-canvas)]" />
          <div className="pixel-skeleton h-5 w-4/5 border-2 border-[var(--color-bevel)] bg-[var(--color-canvas)]" />
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3 text-center">
          {(state === "empty" || state === "level_clear") && (
            <PixelMascot
              mood={state === "level_clear" ? "celebrating" : "calm"}
              size={64}
            />
          )}

          {cfg.iconBox && (
            <div
              className={`flex h-12 w-12 items-center justify-center border-2 border-[var(--color-navy)] ${cfg.iconBox.classes}`}
            >
              <PixelIcon name={cfg.iconBox.icon} size={24} />
            </div>
          )}

          <h3 className="font-display text-lg font-bold text-[var(--color-navy)]">
            {resolvedHeading}
          </h3>

          {state === "level_clear" ? (
            <SegmentedBar
              approvedBlocks={10}
              isComplete={true}
              approvedPct={100}
              summaryText={resolvedDesc}
              showHeader={true}
            />
          ) : (
            resolvedDesc && (
              <p className="max-w-sm text-[13.5px] leading-relaxed text-[var(--color-navy-muted)]">
                {resolvedDesc}
              </p>
            )
          )}

          {onAction && resolvedAction && (
            <div className="mt-1">
              <PixelButton
                variant={cfg.buttonVariant ?? "indigo"}
                onClick={onAction}
              >
                {resolvedAction}
              </PixelButton>
            </div>
          )}
        </div>
      )}
    </PixelWindow>
  );
};
