import { useId, type TextareaHTMLAttributes } from "react";
import { Textarea } from "@/components/ui/textarea";
import { FieldChrome, useRHFField } from "./FieldChrome";

type RHFTextareaProps = {
  name: string;
  label?: string;
  hint?: string;
  className?: string;
  inputClassName?: string;
} & Omit<
  TextareaHTMLAttributes<HTMLTextAreaElement>,
  "className" | "name" | "value" | "defaultValue" | "onChange" | "onBlur"
>;

export function RHFTextarea({
  name,
  label,
  hint,
  className,
  inputClassName,
  ...rest
}: RHFTextareaProps) {
  const id = useId();
  const errorId = `${id}-error`;
  const { register, errorMessage } = useRHFField(name);
  return (
    <FieldChrome
      htmlFor={id}
      label={label}
      hint={hint}
      error={errorMessage}
      errorId={errorId}
      className={className}
    >
      <Textarea
        id={id}
        aria-invalid={errorMessage ? true : undefined}
        aria-describedby={errorMessage ? errorId : undefined}
        className={inputClassName}
        {...register(name)}
        {...rest}
      />
    </FieldChrome>
  );
}
