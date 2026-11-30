import { useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "@/hooks/use-toast";
import { useApiErrorHandler } from "@/hooks/useApiErrorHandler";

export function useListActions<T>() {
  const { t } = useTranslation();
  const handleApiError = useApiErrorHandler();
  const [editing, setEditing] = useState<T | "new" | null>(null);
  const [deleting, setDeleting] = useState<T | null>(null);

  const run = async (
    action: () => Promise<unknown>,
    message = t("common.saved")
  ) => {
    try {
      await action();
      toast({ title: message });
      return true;
    } catch (error) {
      handleApiError(error);
      return false;
    }
  };

  return { editing, setEditing, deleting, setDeleting, run, handleApiError };
}
