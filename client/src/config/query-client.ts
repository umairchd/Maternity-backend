import { QueryCache, QueryClient } from "@tanstack/react-query";
import i18n from "i18next";
import { toast } from "@/hooks/use-toast";
import { getApiErrorStatus } from "@/lib/apiError";

export const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error, query) => {
      if (query.state.data !== undefined) return;
      if (query.meta?.errorToast === false) return;
      const status = getApiErrorStatus(error);
      if (status !== undefined && status < 500) return;
      toast({ title: i18n.t("common.loadFailed"), variant: "destructive" });
    },
  }),
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      gcTime: 5 * 60_000,
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
      retry: (failureCount, error) => {
        const status = getApiErrorStatus(error);
        if (status !== undefined && status >= 400 && status < 500) return false;
        return failureCount < 2;
      },
      retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 15_000),
    },
    mutations: { retry: 0 },
  },
});
