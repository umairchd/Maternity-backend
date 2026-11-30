import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { SessionUser } from "@shared/validators/auth";
import { queryClient } from "@/config/query-client";

interface AuthState {
  token: string | null;
  user: SessionUser | null;
  isAuthenticated: boolean;
  bootStatus: "loading" | "ready";
  setToken: (token: string) => void;
  setAuth: (token: string, user: SessionUser) => void;
  setBootReady: () => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      isAuthenticated: false,
      bootStatus: "loading",
      setToken: (token) => set({ token, isAuthenticated: true }),
      setAuth: (token, user) =>
        set({ token, user, isAuthenticated: true, bootStatus: "ready" }),
      setBootReady: () => set({ bootStatus: "ready" }),
      logout: () => {
        queryClient.clear();
        set({
          token: null,
          user: null,
          isAuthenticated: false,
          bootStatus: "ready",
        });
      },
    }),
    {
      name: "maternity-admin-auth",
      storage: createJSONStorage(() => localStorage),
      version: 1,
      partialize: (state) => ({ user: state.user }),
    }
  )
);
