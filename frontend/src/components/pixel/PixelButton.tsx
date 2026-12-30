import React from "react";

export type PixelButtonVariant =
  | "indigo"
  | "gold"
  | "emerald"
  | "crimson"
  | "outline";

const VARIANT_CLASSES: Record<PixelButtonVariant, string> = {
  indigo:
    "bg-[var(--color-indigo)] hover:bg-[var(--color-indigo-hover)] active:bg-[var(--color-indigo-pressed)] text-white",
  gold:
    "bg-[var(--color-gold)] hover:brightness-105 active:brightness-95 text-[var(--color-navy)]",
  emerald:
    "bg-[var(--color-emerald)] hover:brightness-110 active:brightness-95 text-white",
  crimson:
    "bg-[var(--color-crimson)] hover:brightness-110 active:brightness-95 text-white",
  outline:
    "bg-white hover:bg-[var(--color-canvas)] active:bg-[var(--color-bevel)] text-[var(--color-navy)]",
};

interface PixelButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: PixelButtonVariant;
  fullWidth?: boolean;
}

/** Bevelled Pixel Button (min 44×44px target, zero external drop shadow). */
export const PixelButton: React.FC<PixelButtonProps> = ({
  variant = "indigo",
  fullWidth = false,
  className = "",
  children,
  ...props
}) => {
  return (
    <span className={`pixel-btn-frame ${fullWidth ? "w-full" : ""} ${className}`}>
      <button
        type={props.type ?? "button"}
        className={`pixel-btn ${VARIANT_CLASSES[variant]}`}
        {...props}
      >
        {children}
      </button>
    </span>
  );
};
