import React, { useState } from "react";
import { DayTile } from "../components/pixel/DayTile";
import { PixelButton } from "../components/pixel/PixelButton";
import {
  PixelInput,
  PixelSelect,
  PixelTextarea,
} from "../components/pixel/PixelInput";
import { PixelMascot, type MascotMood } from "../components/pixel/PixelMascot";
import {
  PixelDialog,
  PixelSheet,
  PixelToast,
} from "../components/pixel/PixelOverlay";
import { PixelWindow } from "../components/pixel/PixelWindow";
import { SegmentedBar } from "../components/pixel/SegmentedBar";
import {
  FilterChip,
  SegmentedControl,
} from "../components/pixel/SegmentedControl";
import { StatusChip, type StatusChipType } from "../components/pixel/StatusChip";
import {
  SystemState,
  type SystemStateKind,
} from "../components/pixel/SystemState";

const ALL_MOODS: MascotMood[] = ["calm", "studying", "waiting", "celebrating"];
const ALL_STATUSES: StatusChipType[] = [
  "approved",
  "submitted",
  "revision_needed",
  "todo",
  "due_soon",
  "overdue",
  "practice_again",
];
const ALL_STATES: SystemStateKind[] = [
  "empty",
  "loading",
  "error",
  "upload_failed",
  "drive_disconnected",
  "level_clear",
];

/** Visual QA showcase for all M1 components/pixel/* primitives matching Figma 02 Components. */
export const DesignSystemPage: React.FC = () => {
  const [segment, setSegment] = useState<"tryout" | "drill">("tryout");
  const [platform, setPlatform] = useState("Pahamify");
  const [selectedDay, setSelectedDay] = useState(29);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [showToast, setShowToast] = useState(false);

  return (
    <div className="space-y-5">
      <header>
        <h1 className="font-display text-3xl font-bold text-[var(--color-navy)]">
          Komponen Sistem Desain Piksel (M1)
        </h1>
        <p className="mt-1 text-sm text-[var(--color-navy-muted)]">
          Audit visual seluruh primitif <code className="font-mono-num font-bold">components/pixel/*</code>{" "}
          terhadap Figma <code className="font-mono-num font-bold">02 Components</code>.
        </p>
      </header>

      {/* Sec 02: Mascot */}
      <PixelWindow title="SEC 02 · MASKOT SISWA (4 SUASANA)" variant="blue">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {ALL_MOODS.map((mood) => (
            <div
              key={mood}
              className="flex flex-col items-center gap-2 border-2 border-[var(--color-navy)] bg-white p-3"
            >
              <PixelMascot mood={mood} size={72} />
              <span className="font-mono-num text-xs font-bold uppercase text-[var(--color-navy)]">
                {mood}
              </span>
            </div>
          ))}
        </div>
      </PixelWindow>

      {/* Sec 04: Status Chips & Day Tiles */}
      <PixelWindow title="SEC 04 · STATUS CHIP & DAY TILE" variant="blue" bodyClassName="p-4 space-y-4">
        <div className="flex flex-wrap gap-2">
          {ALL_STATUSES.map((s) => (
            <StatusChip key={s} status={s} />
          ))}
        </div>
        <div className="flex flex-wrap gap-2 border-t-2 border-[var(--color-bevel)] pt-4">
          {[
            { d: "Sen", n: 28, state: "default" as const },
            { d: "Sel", n: 29, state: "selected" as const },
            { d: "Rab", n: 30, state: "complete" as const },
            { d: "Kam", n: 31, state: "alert" as const },
            { d: "Jum", n: 1, state: "default" as const },
            { d: "Sab", n: 2, state: "default" as const },
            { d: "Min", n: 3, state: "default" as const },
          ].map((tile) => (
            <DayTile
              key={tile.d}
              dayShort={tile.d}
              dayNumber={tile.n}
              state={selectedDay === tile.n ? "selected" : tile.state === "selected" ? "default" : tile.state}
              onClick={() => setSelectedDay(tile.n)}
            />
          ))}
        </div>
      </PixelWindow>

      {/* Sec 05: Inputs, Segmented Control & Filter Chips */}
      <PixelWindow title="SEC 05 · INPUT, SEGMEN & FILTER PLATFORM" variant="blue" bodyClassName="p-4 space-y-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
          <PixelInput
            label="Nama Tryout"
            placeholder="Contoh: TO UTBK #06"
            helperText="Masukkan nama sesuai laporan."
          />
          <PixelInput
            label="Dengan Error"
            defaultValue="abc"
            error="Skor harus berupa angka positif."
          />
          <PixelInput
            label="Nonaktif"
            defaultValue="Minggu 1 (28 Des – 3 Jan)"
            disabled
          />
          <PixelSelect label="Subtes UTBK" defaultValue="pu">
            <option value="pu">Penalaran Umum</option>
            <option value="ppu">Pengetahuan dan Pemahaman Umum</option>
            <option value="lip">Literasi Ilmu Pengetahuan</option>
          </PixelSelect>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <SegmentedControl
            value={segment}
            onChange={setSegment}
            options={[
              { value: "tryout", label: "Tryout" },
              { value: "drill", label: "Latihan Bab" },
            ]}
          />
          <div className="flex flex-wrap gap-2">
            {["Semua", "Pahamify", "Ruangguru", "Quipper", "Lainnya"].map((p) => (
              <FilterChip
                key={p}
                label={p}
                active={platform === p}
                onClick={() => setPlatform(p)}
              />
            ))}
          </div>
        </div>
      </PixelWindow>

      {/* Sec 06: Segmented Progress Bar */}
      <PixelWindow title="SEC 06 · SEGMENTED PROGRESS BAR (10 BLOK)" variant="blue" bodyClassName="p-4 space-y-5">
        <SegmentedBar
          approvedBlocks={6}
          waitingBlocks={2}
          approvedPct={60}
          summaryText="3 disetujui · 1 menunggu review"
          showHeader
        />
        <SegmentedBar
          approvedBlocks={10}
          isComplete
          approvedPct={100}
          summaryText="Semua tugas minggu ini tuntas!"
          showHeader
        />
        <SegmentedBar
          approvedBlocks={0}
          waitingBlocks={3}
          approvedPct={0}
          summaryText="2 tugas menunggu review pembimbing"
          showHeader
        />
        <SegmentedBar
          approvedBlocks={0}
          emptyWeek
          showHeader
        />
      </PixelWindow>

      {/* Sec 09: Overlays */}
      <PixelWindow title="SEC 09 · OVERLAY (SHEET, DIALOG, TOAST)" variant="blue" bodyClassName="p-4 space-y-4">
        <div className="flex flex-wrap gap-3">
          <PixelButton variant="indigo" onClick={() => setSheetOpen(true)}>
            Buka Sheet / Side Panel
          </PixelButton>
          <PixelButton variant="crimson" onClick={() => setDialogOpen(true)}>
            Buka Dialog Revisi
          </PixelButton>
          <PixelButton variant="emerald" onClick={() => setShowToast(true)}>
            Tampilkan Toast
          </PixelButton>
        </div>
        {showToast && (
          <div className="space-y-2">
            <PixelToast
              variant="success"
              message="Tugas terkirim otomatis ke Google Drive!"
              onDismiss={() => setShowToast(false)}
            />
            <PixelToast
              variant="warning"
              message="2 tugas jatuh tempo dalam 48 jam."
            />
            <PixelToast
              variant="error"
              message="Gagal mengunggah berkas. Coba lagi."
            />
          </div>
        )}
      </PixelWindow>

      {/* Sec 10: 6 Mandatory System States */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {ALL_STATES.map((kind) => (
          <SystemState
            key={kind}
            state={kind}
            onAction={
              kind === "error" ||
              kind === "upload_failed" ||
              kind === "drive_disconnected"
                ? () => setShowToast(true)
                : undefined
            }
          />
        ))}
      </div>

      <PixelSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title="CARI PTN & PROGRAM STUDI"
      >
        <PixelInput label="Cari Kampus" placeholder="Institut Teknologi Bandung" />
        <div className="space-y-2">
          {["STEI — Komputasi", "STEI — Rekayasa", "SBM — Manajemen"].map((p) => (
            <div
              key={p}
              className="border-2 border-[var(--color-navy)] bg-white p-3"
            >
              <div className="text-sm font-bold text-[var(--color-navy)]">{p}</div>
              <div className="text-xs text-[var(--color-navy-muted)]">
                Institut Teknologi Bandung
              </div>
            </div>
          ))}
        </div>
      </PixelSheet>

      <PixelDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title="MINTA REVISI TUGAS?"
        variant="crimson"
      >
        <div className="space-y-4">
          <p className="text-sm text-[var(--color-navy)]">
            Tuliskan catatan singkat agar siswa tahu bagian mana yang perlu diperbaiki.
          </p>
          <PixelTextarea placeholder="Langkah pembuktian no. 7 & 12 masih lompat..." />
          <div className="flex justify-end gap-2">
            <PixelButton variant="outline" onClick={() => setDialogOpen(false)}>
              Batal
            </PixelButton>
            <PixelButton variant="crimson" onClick={() => setDialogOpen(false)}>
              Kirim Revisi
            </PixelButton>
          </div>
        </div>
      </PixelDialog>
    </div>
  );
};
