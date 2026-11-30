import { useEffect } from "react";
import { bootstrapSession } from "@/pages/shared/auth/api/auth";

export function useSessionBootstrap(): void {
  useEffect(() => {
    void bootstrapSession();
  }, []);
}
