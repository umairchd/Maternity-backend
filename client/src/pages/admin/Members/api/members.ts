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
  ListMembersQuery,
  MemberDetail,
  MemberSummary,
  UpdateMemberStatusInput,
} from "@shared/validators/adminMembers";

const MEMBERS_KEY = ["admin-members"] as const;

export interface MembersPage {
  items: MemberSummary[];
  pagination: PaginationMeta | undefined;
}

export const membersApi = {
  list: async (query: Partial<ListMembersQuery>): Promise<MembersPage> => {
    const { data } = await axiosInstance.get<ApiResponse<MemberSummary[]>>(
      endpoints.members.base,
      {
        params: query,
      }
    );
    return { items: data.data, pagination: data.pagination };
  },
  get: async (id: string): Promise<MemberDetail> => {
    const { data } = await axiosInstance.get<ApiResponse<MemberDetail>>(
      endpoints.members.byId(id)
    );
    return data.data;
  },
  setStatus: async ({
    id,
    ...input
  }: UpdateMemberStatusInput & { id: string }) => {
    const { data } = await axiosInstance.patch<ApiResponse<MemberDetail>>(
      endpoints.members.status(id),
      input
    );
    return data.data;
  },
  remove: async (id: string): Promise<void> => {
    await axiosInstance.delete(endpoints.members.byId(id));
  },
};

export function useMembers(query: Partial<ListMembersQuery>) {
  return useQuery({
    queryKey: [...MEMBERS_KEY, "list", query],
    queryFn: () => membersApi.list(query),
    placeholderData: keepPreviousData,
  });
}

export function useMember(id: string | null) {
  return useQuery({
    queryKey: [...MEMBERS_KEY, "detail", id],
    queryFn: () => membersApi.get(id ?? ""),
    enabled: Boolean(id),
  });
}

function useInvalidateMembers() {
  const qc = useQueryClient();
  return () =>
    Promise.all([
      qc.invalidateQueries({ queryKey: MEMBERS_KEY }),
      qc.invalidateQueries({ queryKey: ["admin-dashboard"] }),
    ]);
}

export function useSetMemberStatus() {
  const invalidate = useInvalidateMembers();
  return useMutation({
    mutationFn: membersApi.setStatus,
    onSuccess: invalidate,
  });
}

export function useDeleteMember() {
  const invalidate = useInvalidateMembers();
  return useMutation({ mutationFn: membersApi.remove, onSuccess: invalidate });
}
