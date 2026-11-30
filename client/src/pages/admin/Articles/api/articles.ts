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
  AdminArticle,
  AdminArticleSummary,
  AdminCategory,
  ArticleInput,
  ArticleStatusInput,
  CreateCategoryInput,
  ListArticlesQuery,
  UpdateCategoryInput,
} from "@shared/validators/articles";

const ARTICLES_KEY = ["admin-articles"] as const;
const CATEGORIES_KEY = ["admin-article-categories"] as const;

export interface ArticlesPage {
  items: AdminArticleSummary[];
  pagination: PaginationMeta | undefined;
}

export const articlesApi = {
  list: async (query: Partial<ListArticlesQuery>): Promise<ArticlesPage> => {
    const { data } = await axiosInstance.get<
      ApiResponse<AdminArticleSummary[]>
    >(endpoints.articles.base, { params: query });
    return { items: data.data, pagination: data.pagination };
  },
  get: async (id: string): Promise<AdminArticle> => {
    const { data } = await axiosInstance.get<ApiResponse<AdminArticle>>(
      endpoints.articles.byId(id)
    );
    return data.data;
  },
  create: async (input: ArticleInput): Promise<AdminArticle> => {
    const { data } = await axiosInstance.post<ApiResponse<AdminArticle>>(
      endpoints.articles.base,
      input
    );
    return data.data;
  },
  update: async ({
    id,
    input,
  }: {
    id: string;
    input: Partial<ArticleInput>;
  }): Promise<AdminArticle> => {
    const { data } = await axiosInstance.patch<ApiResponse<AdminArticle>>(
      endpoints.articles.byId(id),
      input
    );
    return data.data;
  },
  setStatus: async ({
    id,
    ...input
  }: ArticleStatusInput & { id: string }): Promise<AdminArticle> => {
    const { data } = await axiosInstance.patch<ApiResponse<AdminArticle>>(
      endpoints.articles.status(id),
      input
    );
    return data.data;
  },
  remove: async (id: string): Promise<void> => {
    await axiosInstance.delete(endpoints.articles.byId(id));
  },
  categories: async (): Promise<AdminCategory[]> => {
    const { data } = await axiosInstance.get<ApiResponse<AdminCategory[]>>(
      endpoints.categories.base
    );
    return data.data;
  },
  createCategory: async (
    input: CreateCategoryInput
  ): Promise<AdminCategory> => {
    const { data } = await axiosInstance.post<ApiResponse<AdminCategory>>(
      endpoints.categories.base,
      input
    );
    return data.data;
  },
  updateCategory: async ({
    id,
    input,
  }: {
    id: string;
    input: UpdateCategoryInput;
  }) => {
    const { data } = await axiosInstance.patch<ApiResponse<AdminCategory>>(
      endpoints.categories.byId(id),
      input
    );
    return data.data;
  },
  removeCategory: async (id: string): Promise<void> => {
    await axiosInstance.delete(endpoints.categories.byId(id));
  },
  reorderCategories: async (ids: string[]): Promise<AdminCategory[]> => {
    const { data } = await axiosInstance.put<ApiResponse<AdminCategory[]>>(
      endpoints.categories.order,
      {
        ids,
      }
    );
    return data.data;
  },
};

export function useArticles(query: Partial<ListArticlesQuery>) {
  return useQuery({
    queryKey: [...ARTICLES_KEY, "list", query],
    queryFn: () => articlesApi.list(query),
    placeholderData: keepPreviousData,
  });
}

export function useArticle(id: string | undefined) {
  return useQuery({
    queryKey: [...ARTICLES_KEY, "detail", id],
    queryFn: () => articlesApi.get(id ?? ""),
    enabled: Boolean(id),
  });
}

function useInvalidate(key: readonly string[]) {
  const qc = useQueryClient();
  return () => qc.invalidateQueries({ queryKey: key });
}

export function useCreateArticle() {
  const invalidate = useInvalidate(ARTICLES_KEY);
  return useMutation({ mutationFn: articlesApi.create, onSuccess: invalidate });
}

export function useUpdateArticle() {
  const invalidate = useInvalidate(ARTICLES_KEY);
  return useMutation({ mutationFn: articlesApi.update, onSuccess: invalidate });
}

export function useSetArticleStatus() {
  const invalidate = useInvalidate(ARTICLES_KEY);
  return useMutation({
    mutationFn: articlesApi.setStatus,
    onSuccess: invalidate,
  });
}

export function useDeleteArticle() {
  const invalidate = useInvalidate(ARTICLES_KEY);
  return useMutation({ mutationFn: articlesApi.remove, onSuccess: invalidate });
}

export function useCategories() {
  return useQuery({
    queryKey: CATEGORIES_KEY,
    queryFn: articlesApi.categories,
  });
}

export function useCreateCategory() {
  const invalidate = useInvalidate(CATEGORIES_KEY);
  return useMutation({
    mutationFn: articlesApi.createCategory,
    onSuccess: invalidate,
  });
}

export function useUpdateCategory() {
  const invalidate = useInvalidate(CATEGORIES_KEY);
  return useMutation({
    mutationFn: articlesApi.updateCategory,
    onSuccess: invalidate,
  });
}

export function useDeleteCategory() {
  const invalidate = useInvalidate(CATEGORIES_KEY);
  return useMutation({
    mutationFn: articlesApi.removeCategory,
    onSuccess: invalidate,
  });
}

export function useReorderCategories() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: articlesApi.reorderCategories,
    onSuccess: (categories) => qc.setQueryData(CATEGORIES_KEY, categories),
  });
}
