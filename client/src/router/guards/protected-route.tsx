import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { PageLoader } from "@/components/page-loader";
import { routes } from "@/config/routes";
import { useAuthStore } from "@/pages/shared/auth/auth.store";

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);
  const bootStatus = useAuthStore((s) => s.bootStatus);
  const location = useLocation();

  if (bootStatus === "loading") return <PageLoader />;
  if (!isAuthenticated || user?.role !== "admin") {
    return <Navigate to={routes.login} state={{ from: location }} replace />;
  }
  return <>{children}</>;
}
