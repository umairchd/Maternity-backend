import { useId, type ReactNode } from "react";
import { Controller, useFormContext } from "react-hook-form";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

interface RHFSwitchProps {
  name: string;
  label: ReactNode;
  description?: ReactNode;
  className?: string;
}

export function RHFSwitch({
  name,
  label,
  description,
  className,
}: RHFSwitchProps) {
  const id = useId();
  const { control } = useFormContext();
  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <div
          className={cn("flex items-center justify-between gap-4", className)}
        >
          <label htmlFor={id} className="cursor-pointer">
            <span className="block text-sm font-medium text-ink">{label}</span>
            {description && (
              <span className="mt-0.5 block text-xs text-muted">
                {description}
              </span>
            )}
          </label>
          <Switch
            id={id}
            checked={Boolean(field.value)}
            onCheckedChange={field.onChange}
          />
        </div>
      )}
    />
  );
}
