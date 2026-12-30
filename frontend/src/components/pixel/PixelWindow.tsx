import React from "react";
import { PixelIcon, WindowOrnaments } from "./PixelIcon";

export type PixelWindowVariant = "blue" | "berry" | "emerald" | "gold" | "crimson";

const VARIANT_STYLES: Record<PixelWindowVariant, string> = {
  blue: "bg-[var(--color-retro-blue)] text-white",
  berry: "bg-[var(--color-retro-berry)] text-white",
  emerald: "bg-[var(--color-emerald)] text-white",
  gold: "bg-[var(--color-gold)] text-[var(--color-navy)]",
  crimson: "bg-[var(--color-crimson)] text-white",
};

interface PixelWindowProps {
  title: string;
  variant?: PixelWindowVariant;
  onClose?: () => void;
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
}

/**
 * Card Style #04 Pixel Window.
 * Solid non-pastel top bar filling flush into top stepped corners,
 * B612 Mono Bold uppercase title, 3 hollow pixel diamond ornaments (or close button when onClose is set),
 * 2px #2E2F6B divider, pure #FFFFFF body with 4px #C7D8EE bottom bevel.
 */
export const PixelWindow: React.FC<PixelWindowProps> = ({
  title,
  variant = "blue",
  onClose,
  children,
  className = "",
  bodyClassName = "p-4",
}) => {
  return (
    <section className={`pixel-frame ${className}`}>
      <div className="pixel-frame-inner flex flex-1 flex-col">
        <header
          className={`pixel-window-bar flex items-center justify-between gap-3 px-4 py-2.5 ${VARIANT_STYLES[variant]}`}
        >
          <span className="truncate">{title}</span>
          {onClose ? (
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup panel"
              className="-my-2.5 -mr-2 flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center hover:bg-black/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <PixelIcon name="x" size={16} />
            </button>
          ) : (
            <WindowOrnaments />
          )}
        </header>
        <div className={`pixel-bevel-bottom flex-1 bg-white ${bodyClassName}`}>
          {children}
        </div>
      </div>
    </section>
  );
};
