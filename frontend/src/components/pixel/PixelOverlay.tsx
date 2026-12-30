import React, { useEffect } from "react";
import { PixelIcon } from "./PixelIcon";
import { PixelWindow, type PixelWindowVariant } from "./PixelWindow";

interface PixelDialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  variant?: PixelWindowVariant;
  children: React.ReactNode;
}

/** Centered PixelWindow confirmation/form modal dialog with Escape key close. */
export const PixelDialog: React.FC<PixelDialogProps> = ({
  open,
  onClose,
  title,
  variant = "blue",
  children,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2E2F6B]/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md">
        <PixelWindow title={title} variant={variant} bodyClassName="p-5">
          {children}
        </PixelWindow>
      </div>
    </div>
  );
};

interface PixelSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  variant?: PixelWindowVariant;
  children: React.ReactNode;
}

/**
 * Responsive overlay matching Figma Sec 09 (49:79):
 * Bottom Sheet on portrait (< 1024px), right Side Panel on desktop (>= 1024px).
 */
export const PixelSheet: React.FC<PixelSheetProps> = ({
  open,
  onClose,
  title,
  variant = "blue",
  children,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#2E2F6B]/55 lg:items-stretch lg:justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[85vh] w-full overflow-y-auto p-3 pb-[calc(12px+env(safe-area-inset-bottom))] lg:max-h-screen lg:max-w-md lg:p-4">
        <PixelWindow title={title} variant={variant} bodyClassName="p-4 space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup panel"
              className="flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center border-2 border-[var(--color-navy)] bg-white text-[var(--color-navy)] hover:bg-[var(--color-canvas)]"
            >
              <PixelIcon name="x" size={16} />
            </button>
          </div>
          {children}
        </PixelWindow>
      </div>
    </div>
  );
};

export type ToastVariant = "success" | "warning" | "error";

const TOAST_CONFIG: Record<ToastVariant, { classes: string; icon: "check" | "clock" | "alert" }> = {
  success: {
    classes: "bg-[var(--color-emerald)] text-white",
    icon: "check",
  },
  warning: {
    classes: "bg-[var(--color-gold)] text-[var(--color-navy)]",
    icon: "clock",
  },
  error: {
    classes: "bg-[var(--color-crimson)] text-white",
    icon: "alert",
  },
};

interface PixelToastProps {
  variant: ToastVariant;
  message: string;
  onDismiss?: () => void;
  className?: string;
}

/** Crisp 2px bordered notification toast banner. */
export const PixelToast: React.FC<PixelToastProps> = ({
  variant,
  message,
  onDismiss,
  className = "",
}) => {
  const cfg = TOAST_CONFIG[variant];
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex min-h-[44px] items-center justify-between gap-3 border-2 border-[var(--color-navy)] px-3.5 py-2 text-sm font-bold ${cfg.classes} ${className}`}
    >
      <div className="flex items-center gap-2">
        <PixelIcon name={cfg.icon} size={16} className="shrink-0" />
        <span>{message}</span>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Tutup notifikasi"
          className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center border border-current/40 hover:bg-black/10"
        >
          <PixelIcon name="x" size={16} />
        </button>
      )}
    </div>
  );
};
