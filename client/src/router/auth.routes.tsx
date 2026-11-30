import type { RouteObject } from "react-router-dom";
import { routes } from "@/config/routes";
import { lazyWithRetry } from "@/lib/lazy-with-retry";
import { GuestRoute } from "./guards/guest-route";

const Login = lazyWithRetry(() => import("@/pages/shared/auth/Login"));
const ForgotPassword = lazyWithRetry(
  () => import("@/pages/shared/auth/ForgotPassword")
);
const ResetPassword = lazyWithRetry(
  () => import("@/pages/shared/auth/ResetPassword")
);

export const authRoutes: RouteObject[] = [
  {
    path: routes.login,
    element: (
      <GuestRoute>
        <Login />
      </GuestRoute>
    ),
  },
  {
    path: routes.forgotPassword,
    element: (
      <GuestRoute>
        <ForgotPassword />
      </GuestRoute>
    ),
  },
  { path: routes.resetPassword, element: <ResetPassword /> },
];
