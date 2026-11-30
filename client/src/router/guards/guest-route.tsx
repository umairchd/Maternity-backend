import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { PageLoader } from "@/components/page-loader";
import { routes } from "@/config/routes";
import { useAuthStore } from "@/pages/shared/auth/auth.store";

export function GuestRoute({ children }: { children: ReactNode }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const bootStatus = useAuthStore((s) => s.bootStatus);

  if (bootStatus === "loading") return <PageLoader />;
  if (isAuthenticated) return <Navigate to={routes.adminDashboard} replace />;
  return <>{children}</>;
}
