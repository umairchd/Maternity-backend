export const routes = {
  home: "/",
  login: "/login",
  forgotPassword: "/forgot-password",
  resetPassword: "/reset-password",
  adminDashboard: "/admin/dashboard",
  adminMembers: "/admin/members",
  adminWeeks: "/admin/weekly-content",
  adminWeek: (week: number | string = ":week") =>
    `/admin/weekly-content/${week}`,
  adminArticles: "/admin/articles",
  adminArticleNew: "/admin/articles/new",
  adminArticle: (id = ":id") => `/admin/articles/${id}`,
  adminLists: "/admin/lists",
  adminPostpartum: "/admin/postpartum",
  adminDoctors: "/admin/doctors",
  adminNotifications: "/admin/push-notifications",
  adminSettings: "/admin/settings",
} as const;
