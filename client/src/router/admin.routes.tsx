import { Navigate, type RouteObject } from "react-router-dom";
import { routes } from "@/config/routes";
import { lazyWithRetry } from "@/lib/lazy-with-retry";
import { AdminShell } from "@/components/AdminShell";
import { ProtectedRoute } from "./guards/protected-route";

const Dashboard = lazyWithRetry(() => import("@/pages/admin/Dashboard"));
const Members = lazyWithRetry(() => import("@/pages/admin/Members"));
const WeeklyContent = lazyWithRetry(
  () => import("@/pages/admin/WeeklyContent")
);
const Articles = lazyWithRetry(() => import("@/pages/admin/Articles"));
const ArticleEditor = lazyWithRetry(
  () => import("@/pages/admin/ArticleEditor")
);
const Lists = lazyWithRetry(() => import("@/pages/admin/Lists"));
const Postpartum = lazyWithRetry(() => import("@/pages/admin/Postpartum"));
const Doctors = lazyWithRetry(() => import("@/pages/admin/Doctors"));
const Notifications = lazyWithRetry(
  () => import("@/pages/admin/Notifications")
);
const Settings = lazyWithRetry(() => import("@/pages/admin/Settings"));

export const adminRoutes: RouteObject[] = [
  {
    path: routes.home,
    element: <Navigate to={routes.adminDashboard} replace />,
  },
  { path: "/admin", element: <Navigate to={routes.adminDashboard} replace /> },
  {
    element: (
      <ProtectedRoute>
        <AdminShell />
      </ProtectedRoute>
    ),
    children: [
      { path: routes.adminDashboard, element: <Dashboard /> },
      { path: routes.adminMembers, element: <Members /> },
      {
        path: routes.adminWeeks,
        element: <Navigate to={routes.adminWeek(1)} replace />,
      },
      { path: routes.adminWeek(), element: <WeeklyContent /> },
      { path: routes.adminArticles, element: <Articles /> },
      { path: routes.adminArticleNew, element: <ArticleEditor /> },
      { path: routes.adminArticle(), element: <ArticleEditor /> },
      { path: routes.adminLists, element: <Lists /> },
      { path: routes.adminPostpartum, element: <Postpartum /> },
      { path: routes.adminDoctors, element: <Doctors /> },
      { path: routes.adminNotifications, element: <Notifications /> },
      { path: routes.adminSettings, element: <Settings /> },
    ],
  },
];
