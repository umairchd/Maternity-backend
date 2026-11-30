import { useMutation } from "@tanstack/react-query";
import { axiosInstance } from "@/config/axios";
import { endpoints } from "@/config/endpoints";
import type { ApiResponse } from "@/types";
import type { UploadFolder } from "@shared/constants";
import type { UploadResult } from "@shared/validators/common";

export function useUploadImage(folder: UploadFolder) {
  return useMutation({
    mutationFn: async (file: File): Promise<string> => {
      const body = new FormData();
      body.append("file", file);
      const { data } = await axiosInstance.post<ApiResponse<UploadResult>>(
        endpoints.uploads,
        body,
        {
          params: { folder },
        }
      );
      return data.data.url;
    },
  });
}
