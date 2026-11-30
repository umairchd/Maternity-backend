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
  AdminDoctor,
  DoctorInput,
  ListDoctorsQuery,
} from "@shared/validators/doctors";

const DOCTORS_KEY = ["admin-doctors"] as const;

export const doctorsApi = {
  list: async (query: Partial<ListDoctorsQuery>) => {
    const { data } = await axiosInstance.get<ApiResponse<AdminDoctor[]>>(
      endpoints.doctors.base,
      {
        params: query,
      }
    );
    return {
      items: data.data,
      pagination: data.pagination as PaginationMeta | undefined,
    };
  },
  save: async ({
    id,
    input,
  }: {
    id?: string;
    input: DoctorInput;
  }): Promise<AdminDoctor> => {
    const { data } = id
      ? await axiosInstance.patch<ApiResponse<AdminDoctor>>(
          endpoints.doctors.byId(id),
          input
        )
      : await axiosInstance.post<ApiResponse<AdminDoctor>>(
          endpoints.doctors.base,
          input
        );
    return data.data;
  },
  setActive: async ({
    id,
    active,
  }: {
    id: string;
    active: boolean;
  }): Promise<AdminDoctor> => {
    const { data } = await axiosInstance.patch<ApiResponse<AdminDoctor>>(
      endpoints.doctors.status(id),
      {
        active,
      }
    );
    return data.data;
  },
};

export function useDoctors(query: Partial<ListDoctorsQuery>) {
  return useQuery({
    queryKey: [...DOCTORS_KEY, "list", query],
    queryFn: () => doctorsApi.list(query),
    placeholderData: keepPreviousData,
  });
}

export function useSaveDoctor() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: doctorsApi.save,
    onSuccess: () => qc.invalidateQueries({ queryKey: DOCTORS_KEY }),
  });
}

export function useSetDoctorActive() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: doctorsApi.setActive,
    onSuccess: () => qc.invalidateQueries({ queryKey: DOCTORS_KEY }),
  });
}
