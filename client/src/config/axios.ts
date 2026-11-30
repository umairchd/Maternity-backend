import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";
import { apiBaseURL, endpoints } from "./endpoints";
import { useAuthStore } from "@/pages/shared/auth/auth.store";
import type { ApiResponse } from "@/types";

type RetriableConfig = InternalAxiosRequestConfig & { _retry?: boolean };

export const axiosInstance = axios.create({
  baseURL: apiBaseURL,
  withCredentials: true,
  headers: { "Content-Type": "application/json", Accept: "application/json" },
});

const REFRESH_LOCK = "maternity-admin-auth-refresh";

async function postRefresh(): Promise<string> {
  const response = await axios.post<ApiResponse<{ token: string }>>(
    `${apiBaseURL}${endpoints.auth.refresh}`,
    {},
    { withCredentials: true }
  );
  return response.data.data.token;
}

let refreshPromise: Promise<string> | null = null;

export function requestAccessTokenRefresh(): Promise<string> {
  refreshPromise ??= (async () => {
    try {
      if (typeof navigator !== "undefined" && navigator.locks) {
        return (await navigator.locks.request(REFRESH_LOCK, () =>
          postRefresh()
        )) as string;
      }
      return await postRefresh();
    } finally {
      refreshPromise = null;
    }
  })();
  return refreshPromise;
}

const REFRESH_EXEMPT_PATHS: string[] = [
  endpoints.auth.adminLogin,
  endpoints.auth.refresh,
  endpoints.auth.forgotPassword,
  endpoints.auth.resetPassword,
];

const isRefreshExempt = (url: string | undefined): boolean =>
  Boolean(url && REFRESH_EXEMPT_PATHS.some((path) => url.includes(path)));

axiosInstance.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  if (config.data instanceof FormData) delete config.headers["Content-Type"];
  return config;
});

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (!(error instanceof AxiosError)) return Promise.reject(error);
    const original = error.config as RetriableConfig | undefined;
    if (
      !original ||
      error.response?.status !== 401 ||
      original._retry ||
      isRefreshExempt(original.url)
    ) {
      return Promise.reject(error);
    }
    original._retry = true;
    try {
      const token = await requestAccessTokenRefresh();
      useAuthStore.getState().setToken(token);
      original.headers.Authorization = `Bearer ${token}`;
      return axiosInstance(original);
    } catch (refreshError) {
      useAuthStore.getState().logout();
      return Promise.reject(refreshError);
    }
  }
);

export default axiosInstance;
