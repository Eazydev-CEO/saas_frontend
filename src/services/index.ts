import api from "@/lib/api-client";
import type {
  APISuccess,
  PaginatedResponse,
  User,
  Subscription,
  Plan,
  APIKey,
  IssuedAPIKey,
  DashboardOverview,
  UsageSummary,
  DailyChartPoint,
  MonthlyChartPoint,
  RecentRequest,
  SystemOverview,
} from "@/types";

// ─── Users ────────────────────────────────────────────────────────────────────

export const userService = {
  me: () => api.get<APISuccess<User>>("/users/me/"),

  updateProfile: (data: { first_name?: string; last_name?: string }) =>
    api.patch<APISuccess<User>>("/users/me/", data),

  changePassword: (data: {
    current_password: string;
    new_password: string;
  }) => api.post<APISuccess<null>>("/users/me/change-password/", data),

  listUsers: (params?: { page?: number; page_size?: number }) =>
    api.get<PaginatedResponse<User>>("/users/", { params }),
};

// ─── Subscriptions ────────────────────────────────────────────────────────────

export const subscriptionService = {
  getPlans: () => api.get<APISuccess<Plan[]>>("/subscriptions/plans/"),

  mySubscription: () =>
    api.get<APISuccess<Subscription>>("/subscriptions/me/"),

  subscribe: (plan_slug: string) =>
    api.post<APISuccess<Subscription>>("/subscriptions/subscribe/", {
      plan_slug,
    }),

  cancel: () =>
    api.post<APISuccess<Subscription>>("/subscriptions/cancel/"),
};

// ─── API Keys ─────────────────────────────────────────────────────────────────

export const apiKeyService = {
  list: () => api.get<APISuccess<APIKey[]>>("/api-keys/"),

  create: (name: string) =>
    api.post<APISuccess<IssuedAPIKey>>("/api-keys/", { name }),

  revoke: (id: string) =>
    api.post<APISuccess<APIKey>>(`/api-keys/${id}/revoke/`),

  rotate: (id: string) =>
    api.post<APISuccess<IssuedAPIKey>>(`/api-keys/${id}/rotate/`),
};

// ─── Dashboard ────────────────────────────────────────────────────────────────

export const dashboardService = {
  overview: () =>
    api.get<APISuccess<DashboardOverview>>("/dashboard/overview/"),

  usageSummary: (days = 30) =>
    api.get<APISuccess<UsageSummary>>("/dashboard/usage/summary/", {
      params: { days },
    }),

  dailyChart: (days = 30) =>
    api.get<APISuccess<DailyChartPoint[]>>("/dashboard/usage/daily/", {
      params: { days },
    }),

  monthlyChart: (months = 6) =>
    api.get<APISuccess<MonthlyChartPoint[]>>("/dashboard/usage/monthly/", {
      params: { months },
    }),

  recentRequests: (limit = 20) =>
    api.get<APISuccess<RecentRequest[]>>("/dashboard/requests/recent/", {
      params: { limit },
    }),

  // Staff only. These aggregate across every user; everything above is scoped
  // to the caller.
  systemOverview: () =>
    api.get<APISuccess<SystemOverview>>("/dashboard/system/overview/"),

  systemDailyChart: (days = 30) =>
    api.get<APISuccess<DailyChartPoint[]>>("/dashboard/system/usage/daily/", {
      params: { days },
    }),

  systemMonthlyChart: (months = 6) =>
    api.get<APISuccess<MonthlyChartPoint[]>>("/dashboard/system/usage/monthly/", {
      params: { months },
    }),
};
