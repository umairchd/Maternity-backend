import { useId } from "react";
import { Controller, useFormContext } from "react-hook-form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FieldChrome, useRHFField } from "./FieldChrome";

export interface SelectOption {
  value: string;
  label: string;
}

interface RHFSelectProps {
  name: string;
  label?: string;
  hint?: string;
  placeholder: string;
  options: ReadonlyArray<SelectOption>;
  className?: string;
}

export function RHFSelect({
  name,
  label,
  hint,
  placeholder,
  options,
  className,
}: RHFSelectProps) {
  const id = useId();
  const errorId = `${id}-error`;
  const { control } = useFormContext();
  const { errorMessage } = useRHFField(name);
  return (
    <FieldChrome
      htmlFor={id}
      label={label}
      hint={hint}
      error={errorMessage}
      errorId={errorId}
      className={className}
    >
      <Controller
        control={control}
        name={name}
        render={({ field }) => (
          <Select
            value={typeof field.value === "string" ? field.value : ""}
            onValueChange={field.onChange}
          >
            <SelectTrigger
              id={id}
              aria-invalid={errorMessage ? true : undefined}
              aria-describedby={errorMessage ? errorId : undefined}
              onBlur={field.onBlur}
            >
              <SelectValue placeholder={placeholder} />
            </SelectTrigger>
            <SelectContent>
              {options.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      />
    </FieldChrome>
  );
}
