export interface PaginationMeta {
  page: number;
  limit: number;
  totalCount: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface ApiFieldError {
  field?: string;
  message: string;
}

export interface ApiEnvelope<T> {
  statusCode: number;
  data: T;
  message: string;
  success: boolean;
  pagination?: PaginationMeta;
}

export interface ApiErrorEnvelope {
  statusCode: number;
  data: null;
  message: string;
  success: false;
  errors: ApiFieldError[];
}
