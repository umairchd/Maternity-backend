import type { PageQuery } from "../../shared/validators/common";
import type { PaginationMeta } from "../../shared/types";

export function pageArgs({ page, limit }: PageQuery): {
  skip: number;
  take: number;
} {
  return { skip: (page - 1) * limit, take: limit };
}

export function paginationMeta(
  { page, limit }: PageQuery,
  totalCount: number
): PaginationMeta {
  const totalPages = Math.max(1, Math.ceil(totalCount / limit));
  return {
    page,
    limit,
    totalCount,
    totalPages,
    hasNextPage: page < totalPages,
    hasPreviousPage: page > 1,
  };
}

export interface Paginated<T> {
  items: T[];
  pagination: PaginationMeta;
}
