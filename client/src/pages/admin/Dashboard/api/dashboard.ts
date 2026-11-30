import { useQuery } from "@tanstack/react-query";
import { axiosInstance } from "@/config/axios";
import { endpoints } from "@/config/endpoints";
import type { ApiResponse } from "@/types";
import type { Dashboard } from "@shared/validators/adminMembers";

export const DASHBOARD_KEY = ["admin-dashboard"] as const;

export const dashboardApi = {
  get: async (): Promise<Dashboard> => {
    const { data } = await axiosInstance.get<ApiResponse<Dashboard>>(
      endpoints.dashboard
    );
    return data.data;
  },
};

export function useDashboard() {
  return useQuery({ queryKey: DASHBOARD_KEY, queryFn: dashboardApi.get });
}
