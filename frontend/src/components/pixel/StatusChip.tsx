import React from "react";
import { PixelIcon, type PixelIconName } from "./PixelIcon";

export type StatusChipType =
  | "approved"
  | "submitted"
  | "revision_needed"
  | "todo"
  | "due_soon"
  | "overdue"
  | "practice_again";

const CHIP_CONFIG: Record<
  StatusChipType,
  { label: string; icon: PixelIconName; classes: string }
> = {
  approved: {
    label: "Disetujui",
    icon: "check",
    classes: "bg-[var(--color-emerald)] text-white",
  },
  submitted: {
    label: "Menunggu review",
    icon: "clock",
    classes: "bg-[var(--color-gold)] text-[var(--color-navy)]",
  },
  revision_needed: {
    label: "Perlu revisi",
    icon: "alert",
    classes: "bg-[var(--color-crimson)] text-white",
  },
  todo: {
    label: "Belum dikerjakan",
    icon: "circle",
    classes: "bg-white text-[var(--color-navy)]",
  },
  due_soon: {
    label: "Tenggat dekat",
    icon: "clock",
    classes: "bg-[var(--color-gold)] text-[var(--color-navy)]",
  },
  overdue: {
    label: "Terlambat",
    icon: "alert",
    classes: "bg-[var(--color-crimson)] text-white",
  },
  practice_again: {
    label: "Latih lagi",
    icon: "alert",
    classes: "bg-[var(--color-gold)] text-[var(--color-navy)]",
  },
};

interface StatusChipProps {
  status: StatusChipType;
  labelOverride?: string;
  className?: string;
}

/**
 * Status Chip pairing a 16x16 pixel icon + Indonesian text label (never color alone).
 */
export const StatusChip: React.FC<StatusChipProps> = ({
  status,
  labelOverride,
  className = "",
}) => {
  const cfg = CHIP_CONFIG[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap border-2 border-[var(--color-navy)] px-2.5 py-1 text-[12.5px] font-bold leading-[16px] ${cfg.classes} ${className}`}
    >
      <PixelIcon name={cfg.icon} size={16} />
      <span>{labelOverride ?? cfg.label}</span>
    </span>
  );
};
