import React from "react";

interface PixelCardProps {
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
}

/**
 * Card Style #04 — Clean 45° Stepped Pixel Card.
 * Always pure #FFFFFF interior, 2px #2E2F6B stepped outer border,
 * 4px cool-slate #C7D8EE inner bottom bevel, ZERO external drop shadow.
 */
export const PixelCard: React.FC<PixelCardProps> = ({
  children,
  className = "",
  bodyClassName = "p-4",
}) => {
  return (
    <div className={`pixel-frame ${className}`}>
      <div className={`pixel-frame-inner pixel-bevel-bottom flex-1 ${bodyClassName}`}>
        {children}
      </div>
    </div>
  );
};
