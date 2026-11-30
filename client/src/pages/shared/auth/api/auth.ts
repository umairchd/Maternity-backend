import axios from "axios";
import { useMutation } from "@tanstack/react-query";
import { axiosInstance, requestAccessTokenRefresh } from "@/config/axios";
import { apiBaseURL, endpoints } from "@/config/endpoints";
import type { ApiResponse } from "@/types";
import type {
  AdminAuth,
  ForgotPasswordInput,
  LoginInput,
  ResetPasswordInput,
  SessionUser,
} from "@shared/validators/auth";
import { useAuthStore } from "../auth.store";

export const authApi = {
  login: async (input: LoginInput): Promise<AdminAuth> => {
    const { data } = await axiosInstance.post<ApiResponse<AdminAuth>>(
      endpoints.auth.adminLogin,
      input
    );
    return data.data;
  },
  session: async (token: string): Promise<SessionUser> => {
    const { data } = await axios.get<ApiResponse<SessionUser>>(
      `${apiBaseURL}${endpoints.auth.session}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return data.data;
  },
  logout: async (): Promise<void> => {
    await axiosInstance.post(endpoints.auth.logout, {});
  },
  forgotPassword: async (input: ForgotPasswordInput): Promise<string> => {
    const { data } = await axiosInstance.post<ApiResponse<null>>(
      endpoints.auth.forgotPassword,
      input
    );
    return data.message;
  },
  resetPassword: async (input: ResetPasswordInput): Promise<string> => {
    const { data } = await axiosInstance.post<ApiResponse<null>>(
      endpoints.auth.resetPassword,
      input
    );
    return data.message;
  },
};

let bootstrapping: Promise<void> | null = null;

export function bootstrapSession(): Promise<void> {
  bootstrapping ??= (async () => {
    const store = useAuthStore.getState();
    try {
      const token = await requestAccessTokenRefresh();
      const user = await authApi.session(token);
      store.setAuth(token, user);
    } catch {
      store.logout();
    } finally {
      bootstrapping = null;
    }
  })();
  return bootstrapping;
}

export function useLogin() {
  const setAuth = useAuthStore((s) => s.setAuth);
  return useMutation({
    mutationFn: authApi.login,
    onSuccess: ({ token, user }) => setAuth(token, user),
  });
}

export function useLogout() {
  const logout = useAuthStore((s) => s.logout);
  return useMutation({
    mutationFn: authApi.logout,
    onSettled: () => logout(),
  });
}

export function useForgotPassword() {
  return useMutation({ mutationFn: authApi.forgotPassword });
}

export function useResetPassword() {
  return useMutation({ mutationFn: authApi.resetPassword });
}
