import { useCallback } from "react";
import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import { useToast } from "@/hooks/use-toast";
import {
  getApiErrorMessage,
  getApiFieldErrors,
  isExpectedRefusal,
} from "@/lib/apiError";

interface HandleOptions<T extends FieldValues> {
  title?: string;
  setError?: UseFormSetError<T>;
  fields?: ReadonlyArray<Path<T>>;
}

export function useApiErrorHandler() {
  const { toast } = useToast();

  return useCallback(
    <T extends FieldValues>(error: unknown, options?: HandleOptions<T>) => {
      let appliedToForm = false;

      if (options?.setError) {
        for (const fieldError of getApiFieldErrors(error)) {
          const name = fieldError.field as Path<T> | undefined;
          if (!name) continue;
          if (options.fields && !options.fields.includes(name)) continue;
          options.setError(name, {
            type: "server",
            message: fieldError.message,
          });
          appliedToForm = true;
        }
      }

      if (appliedToForm) return;

      if (isExpectedRefusal(error)) {
        toast({ title: getApiErrorMessage(error) });
        return;
      }

      toast({
        variant: "destructive",
        title: options?.title,
        description: getApiErrorMessage(error),
      });
    },
    [toast]
  );
}
