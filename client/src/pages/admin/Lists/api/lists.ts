import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryKey,
} from "@tanstack/react-query";
import { axiosInstance } from "@/config/axios";
import { endpoints } from "@/config/endpoints";
import type { ApiResponse } from "@/types";
import type { WarningStage } from "@shared/constants";
import type {
  AdminChecklist,
  AdminFaq,
  AdminSymptom,
  AdminTip,
  AdminWarningSign,
  ChecklistInput,
  FaqInput,
  SymptomInput,
  TipInput,
  WarningSignInput,
} from "@shared/validators/lists";

const FAQS_KEY = ["admin-faqs"] as const;
const TIPS_KEY = ["admin-tips"] as const;
const CHECKLISTS_KEY = ["admin-checklists"] as const;
const SYMPTOMS_KEY = ["admin-symptoms"] as const;
const SIGNS_KEY = ["admin-warning-signs"] as const;

async function get<T>(url: string, params?: object): Promise<T> {
  const { data } = await axiosInstance.get<ApiResponse<T>>(url, { params });
  return data.data;
}

async function send<T>(
  method: "post" | "patch" | "put",
  url: string,
  body: unknown
): Promise<T> {
  const { data } = await axiosInstance[method]<ApiResponse<T>>(url, body);
  return data.data;
}

async function remove(url: string): Promise<void> {
  await axiosInstance.delete(url);
}

function useInvalidating<TArgs, TResult>(
  key: QueryKey,
  fn: (args: TArgs) => Promise<TResult>
) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => qc.invalidateQueries({ queryKey: key }),
  });
}

export const useFaqs = () =>
  useQuery({
    queryKey: FAQS_KEY,
    queryFn: () => get<AdminFaq[]>(endpoints.faqs.base),
  });
export const useSaveFaq = () =>
  useInvalidating(
    FAQS_KEY,
    ({ id, input }: { id?: string; input: FaqInput }) =>
      id
        ? send<AdminFaq>("patch", endpoints.faqs.byId(id), input)
        : send<AdminFaq>("post", endpoints.faqs.base, input)
  );
export const useDeleteFaq = () =>
  useInvalidating(FAQS_KEY, (id: string) => remove(endpoints.faqs.byId(id)));
export const useReorderFaqs = () =>
  useInvalidating(FAQS_KEY, (ids: string[]) =>
    send<AdminFaq[]>("put", endpoints.faqs.order, { ids })
  );

export const useTips = () =>
  useQuery({
    queryKey: TIPS_KEY,
    queryFn: () => get<AdminTip[]>(endpoints.tips.base),
  });
export const useSaveTip = () =>
  useInvalidating(
    TIPS_KEY,
    ({ id, input }: { id?: string; input: TipInput }) =>
      id
        ? send<AdminTip>("patch", endpoints.tips.byId(id), input)
        : send<AdminTip>("post", endpoints.tips.base, input)
  );
export const useDeleteTip = () =>
  useInvalidating(TIPS_KEY, (id: string) => remove(endpoints.tips.byId(id)));

export const useChecklists = () =>
  useQuery({
    queryKey: CHECKLISTS_KEY,
    queryFn: () => get<AdminChecklist[]>(endpoints.checklists.base),
  });
export const useSaveChecklist = () =>
  useInvalidating(
    CHECKLISTS_KEY,
    ({ id, input }: { id?: string; input: ChecklistInput }) =>
      id
        ? send<AdminChecklist>("patch", endpoints.checklists.byId(id), input)
        : send<AdminChecklist>("post", endpoints.checklists.base, input)
  );
export const useDeleteChecklist = () =>
  useInvalidating(CHECKLISTS_KEY, (id: string) =>
    remove(endpoints.checklists.byId(id))
  );

export const useSymptoms = () =>
  useQuery({
    queryKey: SYMPTOMS_KEY,
    queryFn: () => get<AdminSymptom[]>(endpoints.symptoms.base),
  });
export const useSaveSymptom = () =>
  useInvalidating(
    SYMPTOMS_KEY,
    ({ id, input }: { id?: string; input: SymptomInput }) =>
      id
        ? send<AdminSymptom>("patch", endpoints.symptoms.byId(id), input)
        : send<AdminSymptom>("post", endpoints.symptoms.base, input)
  );
export const useDeleteSymptom = () =>
  useInvalidating(SYMPTOMS_KEY, (id: string) =>
    remove(endpoints.symptoms.byId(id))
  );
export const useReorderSymptoms = () =>
  useInvalidating(SYMPTOMS_KEY, (ids: string[]) =>
    send<AdminSymptom[]>("put", endpoints.symptoms.order, { ids })
  );

export const useWarningSigns = () =>
  useQuery({
    queryKey: SIGNS_KEY,
    queryFn: () => get<AdminWarningSign[]>(endpoints.warningSigns.base),
  });
export const useSaveWarningSign = () =>
  useInvalidating(
    SIGNS_KEY,
    ({ id, input }: { id?: string; input: WarningSignInput }) =>
      id
        ? send<AdminWarningSign>(
            "patch",
            endpoints.warningSigns.byId(id),
            input
          )
        : send<AdminWarningSign>("post", endpoints.warningSigns.base, input)
  );
export const useDeleteWarningSign = () =>
  useInvalidating(SIGNS_KEY, (id: string) =>
    remove(endpoints.warningSigns.byId(id))
  );
export const useReorderWarningSigns = () =>
  useInvalidating(SIGNS_KEY, (input: { stage: WarningStage; ids: string[] }) =>
    send<AdminWarningSign[]>("put", endpoints.warningSigns.order, input)
  );
