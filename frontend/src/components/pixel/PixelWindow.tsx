import React from "react";
import { WindowOrnaments } from "./PixelIcon";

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
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
}

/**
 * Card Style #04 Pixel Window.
 * Solid non-pastel top bar filling flush into top stepped corners,
 * B612 Mono Bold uppercase title, 3 hollow pixel diamond ornaments,
 * 2px #2E2F6B divider, pure #FFFFFF body with 4px #C7D8EE bottom bevel.
 */
export const PixelWindow: React.FC<PixelWindowProps> = ({
  title,
  variant = "blue",
  children,
  className = "",
  bodyClassName = "p-4",
}) => {
  return (
    <section className={`pixel-frame ${className}`}>
      <div className="pixel-frame-inner flex flex-col">
        <header
          className={`pixel-window-bar flex items-center justify-between gap-3 px-4 py-2.5 ${VARIANT_STYLES[variant]}`}
        >
          <span className="truncate">{title}</span>
          <WindowOrnaments />
        </header>
        <div className={`pixel-bevel-bottom bg-white ${bodyClassName}`}>
          {children}
        </div>
      </div>
    </section>
  );
};
