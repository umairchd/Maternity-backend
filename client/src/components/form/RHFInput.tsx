import { useId, useState, type InputHTMLAttributes } from "react";
import { useTranslation } from "react-i18next";
import { Eye, EyeOff } from "lucide-react";
import { fieldClass } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { FieldChrome, useRHFField } from "./FieldChrome";

type RHFInputProps = {
  name: string;
  label?: string;
  hint?: string;
  isPassword?: boolean;
  numeric?: boolean;
  nullIfEmpty?: boolean;
  suffix?: string;
  className?: string;
} & Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "className" | "name" | "value" | "defaultValue" | "onChange" | "onBlur"
>;

const toNullableNumber = (value: unknown) => {
  if (value === "" || value === null || value === undefined) return null;
  const parsed = Number(value);
  return Number.isNaN(parsed) ? value : parsed;
};

function valueParser(numeric: boolean, nullIfEmpty: boolean) {
  if (numeric) return { setValueAs: toNullableNumber };
  if (nullIfEmpty)
    return { setValueAs: (value: unknown) => (value === "" ? null : value) };
  return undefined;
}

export function RHFInput({
  name,
  label,
  hint,
  isPassword = false,
  numeric = false,
  nullIfEmpty = false,
  suffix,
  className,
  type = "text",
  ...rest
}: RHFInputProps) {
  const { t } = useTranslation();
  const id = useId();
  const errorId = `${id}-error`;
  const { register, errorMessage } = useRHFField(name);
  const [show, setShow] = useState(false);
  const inputType = isPassword
    ? show
      ? "text"
      : "password"
    : numeric
      ? "number"
      : type;

  return (
    <FieldChrome
      htmlFor={id}
      label={label}
      hint={hint}
      error={errorMessage}
      errorId={errorId}
      className={className}
    >
      <div className="relative">
        <input
          id={id}
          type={inputType}
          inputMode={numeric ? "decimal" : undefined}
          step={numeric ? "any" : undefined}
          aria-invalid={errorMessage ? true : undefined}
          aria-describedby={errorMessage ? errorId : undefined}
          className={cn(fieldClass, "h-11", (isPassword || suffix) && "pe-12")}
          {...register(name, valueParser(numeric, nullIfEmpty))}
          {...rest}
        />
        {suffix && !isPassword && (
          <span className="pointer-events-none absolute end-4 top-1/2 -translate-y-1/2 text-sm text-muted">
            {suffix}
          </span>
        )}
        {isPassword && (
          <button
            type="button"
            tabIndex={-1}
            onClick={() => setShow((s) => !s)}
            className="absolute end-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted hover:text-ink"
            aria-label={show ? t("auth.hidePassword") : t("auth.showPassword")}
          >
            {show ? (
              <EyeOff className="size-[18px]" />
            ) : (
              <Eye className="size-[18px]" />
            )}
          </button>
        )}
      </div>
    </FieldChrome>
  );
}
