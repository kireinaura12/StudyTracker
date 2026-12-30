import React from "react";

interface BaseFieldProps {
  label?: string;
  helperText?: string;
  error?: string;
  id?: string;
}

interface PixelInputProps
  extends BaseFieldProps,
    React.InputHTMLAttributes<HTMLInputElement> {}

export const PixelInput: React.FC<PixelInputProps> = ({
  label,
  helperText,
  error,
  id,
  className = "",
  ...props
}) => {
  const inputId = id ?? props.name;
  return (
    <div className="flex w-full flex-col gap-1">
      {label && (
        <label
          htmlFor={inputId}
          className={`text-[12.5px] font-bold ${
            props.disabled ? "text-[var(--color-navy-muted)]" : "text-[var(--color-navy)]"
          }`}
        >
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={`min-h-[44px] w-full border-2 bg-white px-3 py-2 text-[15px] text-[var(--color-navy)] placeholder:text-[var(--color-navy-muted)] focus:outline-none ${
          error
            ? "border-[var(--color-crimson)] focus:border-[var(--color-crimson)]"
            : "border-[var(--color-navy)] focus:border-[var(--color-indigo)]"
        } disabled:cursor-not-allowed disabled:border-[var(--color-bevel)] disabled:bg-[var(--color-canvas)] disabled:text-[var(--color-navy-muted)] ${className}`}
        {...props}
      />
      {error ? (
        <p className="text-[12px] font-bold text-[var(--color-crimson)]">{error}</p>
      ) : helperText ? (
        <p className="text-[12px] text-[var(--color-navy-muted)]">{helperText}</p>
      ) : null}
    </div>
  );
};

interface PixelTextareaProps
  extends BaseFieldProps,
    React.TextareaHTMLAttributes<HTMLTextAreaElement> {}

export const PixelTextarea: React.FC<PixelTextareaProps> = ({
  label,
  helperText,
  error,
  id,
  className = "",
  ...props
}) => {
  const inputId = id ?? props.name;
  return (
    <div className="flex w-full flex-col gap-1">
      {label && (
        <label
          htmlFor={inputId}
          className={`text-[12.5px] font-bold ${
            props.disabled ? "text-[var(--color-navy-muted)]" : "text-[var(--color-navy)]"
          }`}
        >
          {label}
        </label>
      )}
      <textarea
        id={inputId}
        className={`min-h-[96px] w-full border-2 bg-white px-3 py-2 text-[15px] text-[var(--color-navy)] placeholder:text-[var(--color-navy-muted)] focus:outline-none ${
          error
            ? "border-[var(--color-crimson)] focus:border-[var(--color-crimson)]"
            : "border-[var(--color-navy)] focus:border-[var(--color-indigo)]"
        } disabled:cursor-not-allowed disabled:border-[var(--color-bevel)] disabled:bg-[var(--color-canvas)] disabled:text-[var(--color-navy-muted)] ${className}`}
        {...props}
      />
      {error ? (
        <p className="text-[12px] font-bold text-[var(--color-crimson)]">{error}</p>
      ) : helperText ? (
        <p className="text-[12px] text-[var(--color-navy-muted)]">{helperText}</p>
      ) : null}
    </div>
  );
};

interface PixelSelectProps
  extends BaseFieldProps,
    React.SelectHTMLAttributes<HTMLSelectElement> {
  children: React.ReactNode;
}

export const PixelSelect: React.FC<PixelSelectProps> = ({
  label,
  helperText,
  error,
  id,
  className = "",
  children,
  ...props
}) => {
  const inputId = id ?? props.name;
  return (
    <div className="flex w-full flex-col gap-1">
      {label && (
        <label
          htmlFor={inputId}
          className={`text-[12.5px] font-bold ${
            props.disabled ? "text-[var(--color-navy-muted)]" : "text-[var(--color-navy)]"
          }`}
        >
          {label}
        </label>
      )}
      <select
        id={inputId}
        className={`min-h-[44px] w-full border-2 bg-white px-3 py-2 text-[15px] text-[var(--color-navy)] focus:outline-none ${
          error
            ? "border-[var(--color-crimson)]"
            : "border-[var(--color-navy)] focus:border-[var(--color-indigo)]"
        } disabled:cursor-not-allowed disabled:border-[var(--color-bevel)] disabled:bg-[var(--color-canvas)] disabled:text-[var(--color-navy-muted)] ${className}`}
        {...props}
      >
        {children}
      </select>
      {error ? (
        <p className="text-[12px] font-bold text-[var(--color-crimson)]">{error}</p>
      ) : helperText ? (
        <p className="text-[12px] text-[var(--color-navy-muted)]">{helperText}</p>
      ) : null}
    </div>
  );
};
