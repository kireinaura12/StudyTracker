import React from "react";

export interface SegmentOption<T extends string> {
  value: T;
  label: string;
}

interface SegmentedControlProps<T extends string> {
  options: SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel?: string;
  className?: string;
}

/** Pixel segmented toggle (e.g. Tryout / Latihan Bab), >= 44px height. */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel = "Pilihan segmen",
  className = "",
}: SegmentedControlProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`inline-flex w-full border-2 border-[var(--color-navy)] bg-white p-1 ${className}`}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.value)}
            className={`min-h-[44px] flex-1 cursor-pointer border-2 px-3 py-1.5 text-sm font-bold transition-colors ${
              active
                ? "border-[var(--color-navy)] bg-[var(--color-indigo)] text-white"
                : "border-transparent bg-white text-[var(--color-navy)] hover:bg-[var(--color-canvas)]"
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

interface FilterChipProps {
  label: string;
  active: boolean;
  onClick: () => void;
  className?: string;
}

/** Platform / PTN filter chip (>= 44px touch target). */
export const FilterChip: React.FC<FilterChipProps> = ({
  label,
  active,
  onClick,
  className = "",
}) => (
  <button
    type="button"
    aria-pressed={active}
    onClick={onClick}
    className={`inline-flex min-h-[44px] cursor-pointer items-center justify-center whitespace-nowrap border-2 border-[var(--color-navy)] px-4 py-1.5 text-sm font-bold transition-colors ${
      active
        ? "bg-[var(--color-indigo)] text-white"
        : "bg-white text-[var(--color-navy)] hover:bg-[var(--color-canvas)]"
    } ${className}`}
  >
    {label}
  </button>
);
