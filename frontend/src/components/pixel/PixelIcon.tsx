import React from "react";

export type PixelIconName =
  | "home"
  | "calendar"
  | "chart"
  | "book"
  | "target"
  | "review"
  | "settings"
  | "drive"
  | "check"
  | "clock"
  | "alert"
  | "circle"
  | "logout"
  | "upload"
  | "plus"
  | "search"
  | "chevronLeft"
  | "chevronRight"
  | "arrowUp"
  | "arrowDown"
  | "x";

interface PixelIconProps {
  name: PixelIconName;
  size?: 16 | 20 | 24;
  className?: string;
}

/** Crisp 16x16 SVG icons aligned to a 2px integer grid (shape-rendering="crispEdges"). */
export const PixelIcon: React.FC<PixelIconProps> = ({
  name,
  size = 16,
  className = "",
}) => {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 16 16",
    fill: "currentColor",
    shapeRendering: "crispEdges" as const,
    className,
    "aria-hidden": true,
  };

  switch (name) {
    case "home":
      return (
        <svg {...common}>
          <rect x="7" y="1" width="2" height="2" />
          <rect x="5" y="3" width="6" height="2" />
          <rect x="3" y="5" width="10" height="2" />
          <rect x="1" y="7" width="14" height="2" />
          <rect x="3" y="9" width="10" height="6" />
          <rect x="7" y="11" width="2" height="4" fill="var(--color-white)" />
        </svg>
      );
    case "calendar":
      return (
        <svg {...common}>
          <rect x="4" y="1" width="2" height="2" />
          <rect x="10" y="1" width="2" height="2" />
          <rect x="2" y="3" width="12" height="12" />
          <rect x="4" y="7" width="8" height="6" fill="var(--color-white)" />
          <rect x="5" y="8" width="2" height="2" />
          <rect x="9" y="8" width="2" height="2" />
          <rect x="5" y="11" width="2" height="2" />
        </svg>
      );
    case "chart":
      return (
        <svg {...common}>
          <rect x="2" y="2" width="2" height="12" />
          <rect x="2" y="12" width="12" height="2" />
          <rect x="5" y="8" width="2" height="4" />
          <rect x="8" y="4" width="2" height="8" />
          <rect x="11" y="6" width="2" height="6" />
        </svg>
      );
    case "book":
      return (
        <svg {...common}>
          <rect x="3" y="2" width="10" height="12" />
          <rect x="5" y="4" width="6" height="8" fill="var(--color-white)" />
          <rect x="6" y="5" width="4" height="2" />
          <rect x="6" y="8" width="4" height="1" />
          <rect x="6" y="10" width="3" height="1" />
        </svg>
      );
    case "target":
      return (
        <svg {...common}>
          <rect x="4" y="2" width="8" height="2" />
          <rect x="4" y="12" width="8" height="2" />
          <rect x="2" y="4" width="2" height="8" />
          <rect x="12" y="4" width="2" height="8" />
          <rect x="7" y="7" width="2" height="2" />
        </svg>
      );
    case "review":
      return (
        <svg {...common}>
          <rect x="2" y="2" width="12" height="12" />
          <rect x="4" y="4" width="8" height="8" fill="var(--color-white)" />
          <rect x="5" y="8" width="2" height="2" />
          <rect x="7" y="9" width="2" height="2" />
          <rect x="9" y="6" width="2" height="4" />
        </svg>
      );
    case "settings":
      return (
        <svg {...common}>
          <rect x="6" y="1" width="4" height="2" />
          <rect x="6" y="13" width="4" height="2" />
          <rect x="1" y="6" width="2" height="4" />
          <rect x="13" y="6" width="2" height="4" />
          <rect x="3" y="3" width="10" height="10" />
          <rect x="6" y="6" width="4" height="4" fill="var(--color-white)" />
        </svg>
      );
    case "drive":
      return (
        <svg {...common}>
          <rect x="5" y="2" width="6" height="2" />
          <rect x="4" y="4" width="8" height="2" />
          <rect x="3" y="6" width="10" height="2" />
          <rect x="2" y="8" width="12" height="2" />
          <rect x="2" y="11" width="12" height="2" />
        </svg>
      );
    case "check":
      return (
        <svg {...common}>
          <rect x="2" y="8" width="2" height="2" />
          <rect x="4" y="10" width="2" height="2" />
          <rect x="6" y="10" width="2" height="2" />
          <rect x="8" y="8" width="2" height="2" />
          <rect x="10" y="6" width="2" height="2" />
          <rect x="12" y="4" width="2" height="2" />
        </svg>
      );
    case "clock":
      return (
        <svg {...common}>
          <rect x="4" y="2" width="8" height="2" />
          <rect x="4" y="12" width="8" height="2" />
          <rect x="2" y="4" width="2" height="8" />
          <rect x="12" y="4" width="2" height="8" />
          <rect x="7" y="5" width="2" height="4" />
          <rect x="9" y="7" width="2" height="2" />
        </svg>
      );
    case "alert":
      return (
        <svg {...common}>
          <rect x="4" y="2" width="8" height="2" />
          <rect x="4" y="12" width="8" height="2" />
          <rect x="2" y="4" width="2" height="8" />
          <rect x="12" y="4" width="2" height="8" />
          <rect x="7" y="5" width="2" height="4" />
          <rect x="7" y="10" width="2" height="2" />
        </svg>
      );
    case "circle":
      return (
        <svg {...common}>
          <rect x="4" y="2" width="8" height="2" />
          <rect x="4" y="12" width="8" height="2" />
          <rect x="2" y="4" width="2" height="8" />
          <rect x="12" y="4" width="2" height="8" />
        </svg>
      );
    case "logout":
      return (
        <svg {...common}>
          <rect x="2" y="2" width="6" height="2" />
          <rect x="2" y="2" width="2" height="12" />
          <rect x="2" y="12" width="6" height="2" />
          <rect x="6" y="7" width="6" height="2" />
          <rect x="10" y="5" width="2" height="6" />
          <rect x="12" y="7" width="2" height="2" />
        </svg>
      );
    case "upload":
      return (
        <svg {...common}>
          <rect x="7" y="2" width="2" height="8" />
          <rect x="5" y="4" width="6" height="2" />
          <rect x="2" y="10" width="2" height="4" />
          <rect x="12" y="10" width="2" height="4" />
          <rect x="2" y="12" width="12" height="2" />
        </svg>
      );
    case "plus":
      return (
        <svg {...common}>
          <rect x="7" y="3" width="2" height="10" />
          <rect x="3" y="7" width="10" height="2" />
        </svg>
      );
    case "search":
      return (
        <svg {...common}>
          <rect x="4" y="2" width="6" height="2" />
          <rect x="4" y="8" width="6" height="2" />
          <rect x="2" y="4" width="2" height="4" />
          <rect x="10" y="4" width="2" height="4" />
          <rect x="10" y="10" width="2" height="2" />
          <rect x="12" y="12" width="2" height="2" />
        </svg>
      );
    case "chevronLeft":
      return (
        <svg {...common}>
          <rect x="9" y="3" width="2" height="2" />
          <rect x="7" y="5" width="2" height="2" />
          <rect x="5" y="7" width="2" height="2" />
          <rect x="7" y="9" width="2" height="2" />
          <rect x="9" y="11" width="2" height="2" />
        </svg>
      );
    case "chevronRight":
      return (
        <svg {...common}>
          <rect x="5" y="3" width="2" height="2" />
          <rect x="7" y="5" width="2" height="2" />
          <rect x="9" y="7" width="2" height="2" />
          <rect x="7" y="9" width="2" height="2" />
          <rect x="5" y="11" width="2" height="2" />
        </svg>
      );
    case "arrowUp":
      return (
        <svg {...common}>
          <rect x="7" y="3" width="2" height="10" />
          <rect x="5" y="5" width="2" height="2" />
          <rect x="9" y="5" width="2" height="2" />
          <rect x="3" y="7" width="2" height="2" />
          <rect x="11" y="7" width="2" height="2" />
        </svg>
      );
    case "arrowDown":
      return (
        <svg {...common}>
          <rect x="7" y="3" width="2" height="10" />
          <rect x="5" y="9" width="2" height="2" />
          <rect x="9" y="9" width="2" height="2" />
          <rect x="3" y="7" width="2" height="2" />
          <rect x="11" y="7" width="2" height="2" />
        </svg>
      );
    case "x":
      return (
        <svg {...common}>
          <rect x="3" y="3" width="2" height="2" />
          <rect x="11" y="3" width="2" height="2" />
          <rect x="5" y="5" width="2" height="2" />
          <rect x="9" y="5" width="2" height="2" />
          <rect x="7" y="7" width="2" height="2" />
          <rect x="5" y="9" width="2" height="2" />
          <rect x="9" y="9" width="2" height="2" />
          <rect x="3" y="11" width="2" height="2" />
          <rect x="11" y="11" width="2" height="2" />
        </svg>
      );
  }
};

/** 3 hollow pixel diamond (+) ornaments for the right side of PixelWindow title bars. */
export const WindowOrnaments: React.FC<{ color?: string }> = ({
  color = "currentColor",
}) => (
  <div className="flex items-center gap-1.5" aria-hidden="true">
    {[0, 1, 2].map((i) => (
      <svg
        key={i}
        width="10"
        height="10"
        viewBox="0 0 10 10"
        shapeRendering="crispEdges"
      >
        <rect x="4" y="0" width="2" height="2" fill={color} />
        <rect x="0" y="4" width="2" height="2" fill={color} />
        <rect x="8" y="4" width="2" height="2" fill={color} />
        <rect x="4" y="8" width="2" height="2" fill={color} />
      </svg>
    ))}
  </div>
);
