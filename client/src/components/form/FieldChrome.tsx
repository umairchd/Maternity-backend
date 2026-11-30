import type { ReactNode } from "react";
import { useFormContext } from "react-hook-form";
import { cn } from "@/lib/utils";

export function useRHFField(name: string) {
  const { register, getFieldState, formState } = useFormContext();
  const { error } = getFieldState(name, formState);
  return {
    register,
    errorMessage: error?.message ? String(error.message) : undefined,
  };
}

interface FieldChromeProps {
  htmlFor: string;
  label?: string;
  hint?: string;
  error?: string;
  errorId: string;
  className?: string;
  children: ReactNode;
}

export function FieldChrome({
  htmlFor,
  label,
  hint,
  error,
  errorId,
  className,
  children,
}: FieldChromeProps) {
  return (
    <div className={cn("w-full", className)}>
      {label && (
        <label
          htmlFor={htmlFor}
          className="mb-1.5 block text-[13px] font-medium text-ink-2"
        >
          {label}
        </label>
      )}
      {children}
      {error ? (
        <p id={errorId} className="mt-1.5 text-xs text-danger">
          {error}
        </p>
      ) : (
        hint && <p className="mt-1.5 text-xs text-muted">{hint}</p>
      )}
    </div>
  );
}
