import { Suspense } from "react";
import { BrowserRouter, useRoutes, type RouteObject } from "react-router-dom";
import { PageLoader } from "@/components/page-loader";
import { lazyWithRetry } from "@/lib/lazy-with-retry";
import { authRoutes } from "./auth.routes";
import { adminRoutes } from "./admin.routes";

const NotFound = lazyWithRetry(() => import("@/pages/shared/not-found"));

export const appRoutes: RouteObject[] = [
  ...authRoutes,
  ...adminRoutes,
  { path: "*", element: <NotFound /> },
];

function RoutedApp() {
  return useRoutes(appRoutes);
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoader />}>
        <RoutedApp />
      </Suspense>
    </BrowserRouter>
  );
}
