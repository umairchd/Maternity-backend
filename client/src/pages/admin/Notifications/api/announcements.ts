import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { axiosInstance } from "@/config/axios";
import { endpoints } from "@/config/endpoints";
import type { ApiResponse, PaginationMeta } from "@/types";
import type {
  Announcement,
  AnnouncementAudience,
  CreateAnnouncementInput,
} from "@shared/validators/announcements";

const ANNOUNCEMENTS_KEY = ["admin-announcements"] as const;
const POLL_MS = 3000;

export function useAnnouncements(page: number) {
  return useQuery({
    queryKey: [...ANNOUNCEMENTS_KEY, "list", page],
    queryFn: async () => {
      const { data } = await axiosInstance.get<ApiResponse<Announcement[]>>(
        endpoints.announcements.base,
        { params: { page, limit: 10 } }
      );
      return {
        items: data.data,
        pagination: data.pagination as PaginationMeta | undefined,
      };
    },
    placeholderData: keepPreviousData,
    refetchInterval: (query) =>
      query.state.data?.items.some(
        (item) => item.status === "queued" || item.status === "sending"
      )
        ? POLL_MS
        : false,
  });
}

export function useAudience() {
  return useQuery({
    queryKey: [...ANNOUNCEMENTS_KEY, "audience"],
    queryFn: async () => {
      const { data } = await axiosInstance.get<
        ApiResponse<AnnouncementAudience>
      >(endpoints.announcements.audience);
      return data.data;
    },
  });
}

export function useSendAnnouncement() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (
      input: CreateAnnouncementInput
    ): Promise<Announcement> => {
      const { data } = await axiosInstance.post<ApiResponse<Announcement>>(
        endpoints.announcements.base,
        input
      );
      return data.data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ANNOUNCEMENTS_KEY }),
  });
}
