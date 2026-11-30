import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { axiosInstance } from "@/config/axios";
import { endpoints } from "@/config/endpoints";
import type { ApiResponse } from "@/types";
import type {
  AdminWeek,
  AdminWeekSummary,
  PublishWeekInput,
} from "@shared/validators/weeks";

const WEEKS_KEY = ["admin-weeks"] as const;

export const weeksApi = {
  list: async (): Promise<AdminWeekSummary[]> => {
    const { data } = await axiosInstance.get<ApiResponse<AdminWeekSummary[]>>(
      endpoints.weeks.base
    );
    return data.data;
  },
  get: async (week: number): Promise<AdminWeek> => {
    const { data } = await axiosInstance.get<ApiResponse<AdminWeek>>(
      endpoints.weeks.byWeek(week)
    );
    return data.data;
  },
  publish: async ({
    week,
    input,
  }: {
    week: number;
    input: PublishWeekInput;
  }): Promise<AdminWeek> => {
    const { data } = await axiosInstance.put<ApiResponse<AdminWeek>>(
      endpoints.weeks.byWeek(week),
      input
    );
    return data.data;
  },
};

export function useWeeks() {
  return useQuery({ queryKey: [...WEEKS_KEY, "list"], queryFn: weeksApi.list });
}

export function useWeek(week: number) {
  return useQuery({
    queryKey: [...WEEKS_KEY, "detail", week],
    queryFn: () => weeksApi.get(week),
  });
}

export function usePublishWeek() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: weeksApi.publish,
    onSuccess: () => qc.invalidateQueries({ queryKey: WEEKS_KEY }),
  });
}
