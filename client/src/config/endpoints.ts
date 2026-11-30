export const apiBaseURL: string = import.meta.env.VITE_API_BASE_URL || "/api";

export const endpoints = {
  auth: {
    adminLogin: "/auth/admin/login",
    refresh: "/auth/refresh",
    logout: "/auth/logout",
    session: "/auth/session",
    forgotPassword: "/auth/forgot-password",
    resetPassword: "/auth/reset-password",
  },
  dashboard: "/admin/dashboard",
  members: {
    base: "/admin/members",
    byId: (id: string) => `/admin/members/${id}`,
    status: (id: string) => `/admin/members/${id}/status`,
  },
  weeks: {
    base: "/admin/weeks",
    byWeek: (week: number) => `/admin/weeks/${week}`,
  },
  categories: {
    base: "/admin/article-categories",
    order: "/admin/article-categories/order",
    byId: (id: string) => `/admin/article-categories/${id}`,
  },
  articles: {
    base: "/admin/articles",
    byId: (id: string) => `/admin/articles/${id}`,
    status: (id: string) => `/admin/articles/${id}/status`,
  },
  faqs: {
    base: "/admin/faqs",
    order: "/admin/faqs/order",
    byId: (id: string) => `/admin/faqs/${id}`,
  },
  tips: {
    base: "/admin/tips",
    byId: (id: string) => `/admin/tips/${id}`,
  },
  checklists: {
    base: "/admin/checklists",
    byId: (id: string) => `/admin/checklists/${id}`,
  },
  symptoms: {
    base: "/admin/symptoms",
    order: "/admin/symptoms/order",
    byId: (id: string) => `/admin/symptoms/${id}`,
  },
  warningSigns: {
    base: "/admin/warning-signs",
    order: "/admin/warning-signs/order",
    byId: (id: string) => `/admin/warning-signs/${id}`,
  },
  doctors: {
    base: "/admin/doctors",
    byId: (id: string) => `/admin/doctors/${id}`,
    status: (id: string) => `/admin/doctors/${id}/status`,
  },
  announcements: {
    base: "/admin/announcements",
    audience: "/admin/announcements/audience",
  },
  settings: {
    base: "/admin/settings",
    legal: (id: string) => `/admin/settings/legal/${id}`,
    support: "/admin/settings/support",
  },
  uploads: "/admin/uploads",
} as const;
