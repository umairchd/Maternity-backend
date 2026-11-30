import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { axiosInstance } from "@/config/axios";
import { endpoints } from "@/config/endpoints";
import type { ApiResponse } from "@/types";
import type { LegalDocId } from "@shared/constants";
import type { SupportContact } from "@shared/validators/content";
import type {
  AdminLegalDoc,
  AdminSettings,
  UpdateLegalDocInput,
  UpdateSupportInput,
} from "@shared/validators/settings";

const SETTINGS_KEY = ["admin-settings"] as const;

export function useSettings() {
  return useQuery({
    queryKey: SETTINGS_KEY,
    queryFn: async () => {
      const { data } = await axiosInstance.get<ApiResponse<AdminSettings>>(
        endpoints.settings.base
      );
      return data.data;
    },
  });
}

export function useSaveLegalDoc() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      input,
    }: {
      id: LegalDocId;
      input: UpdateLegalDocInput;
    }) => {
      const { data } = await axiosInstance.put<ApiResponse<AdminLegalDoc>>(
        endpoints.settings.legal(id),
        input
      );
      return data.data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: SETTINGS_KEY }),
  });
}

export function useSaveSupport() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: UpdateSupportInput) => {
      const { data } = await axiosInstance.put<ApiResponse<SupportContact>>(
        endpoints.settings.support,
        input
      );
      return data.data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: SETTINGS_KEY }),
  });
}
