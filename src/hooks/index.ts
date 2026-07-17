import {
  useQuery,
  useMutation,
  useQueryClient,
  keepPreviousData,
} from "@tanstack/react-query";
import { toast } from "sonner";
import {
  userService,
  subscriptionService,
  apiKeyService,
  dashboardService,
} from "@/services";
import { authService } from "@/services/auth.service";
import { useAuthStore } from "@/store/auth.store";

// ─── Query keys ───────────────────────────────────────────────────────────────

export const queryKeys = {
  me: ["me"] as const,
  users: (params?: object) => ["users", params] as const,
  sessions: ["sessions"] as const,
  subscription: ["subscription"] as const,
  plans: ["plans"] as const,
  apiKeys: ["api-keys"] as const,
  overview: ["overview"] as const,
  usageSummary: (days: number) => ["usage-summary", days] as const,
  dailyChart: (days: number) => ["daily-chart", days] as const,
  monthlyChart: (months: number) => ["monthly-chart", months] as const,
  recentRequests: (limit: number) => ["recent-requests", limit] as const,
  systemOverview: ["system-overview"] as const,
  systemDailyChart: (days: number) => ["system-daily-chart", days] as const,
  systemMonthlyChart: (months: number) => ["system-monthly-chart", months] as const,
};

// ─── User hooks ───────────────────────────────────────────────────────────────

export function useMe() {
  return useQuery({
    queryKey: queryKeys.me,
    queryFn: () => userService.me().then((r) => r.data.data),
    staleTime: 60_000,
  });
}

export function useUpdateProfile() {
  const qc = useQueryClient();
  const setUser = useAuthStore((s) => s.setUser);
  return useMutation({
    mutationFn: (data: { first_name?: string; last_name?: string }) =>
      userService.updateProfile(data).then((r) => r.data.data),
    onSuccess: (user) => {
      setUser(user);
      qc.setQueryData(queryKeys.me, user);
      toast.success("Profile updated successfully");
    },
    onError: (e: { message: string }) => toast.error(e.message),
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: (data: { current_password: string; new_password: string }) =>
      userService.changePassword(data),
    onSuccess: () => toast.success("Password changed successfully"),
    onError: (e: { message: string }) => toast.error(e.message),
  });
}

export function useUsers(params?: { page?: number; page_size?: number }) {
  return useQuery({
    queryKey: queryKeys.users(params),
    queryFn: () => userService.listUsers(params).then((r) => r.data),
    placeholderData: keepPreviousData,
  });
}

// ─── Session hooks ────────────────────────────────────────────────────────────

export function useSessions() {
  return useQuery({
    queryKey: queryKeys.sessions,
    queryFn: () => authService.getSessions().then((r) => r.data.data),
  });
}

export function useRevokeSession() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (sessionId: string) => authService.revokeSession(sessionId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.sessions });
      toast.success("Session revoked");
    },
    onError: (e: { message: string }) => toast.error(e.message),
  });
}

// ─── Subscription hooks ───────────────────────────────────────────────────────

export function usePlans() {
  return useQuery({
    queryKey: queryKeys.plans,
    queryFn: () => subscriptionService.getPlans().then((r) => r.data.data),
    staleTime: 5 * 60_000,
  });
}

export function useMySubscription() {
  return useQuery({
    queryKey: queryKeys.subscription,
    queryFn: () => subscriptionService.mySubscription().then((r) => r.data.data),
  });
}

export function useSubscribe() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (planSlug: string) =>
      subscriptionService.subscribe(planSlug).then((r) => r.data.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.subscription });
      qc.invalidateQueries({ queryKey: queryKeys.overview });
      toast.success("Subscription updated successfully!");
    },
    onError: (e: { message: string }) => toast.error(e.message),
  });
}

export function useCancelSubscription() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => subscriptionService.cancel().then((r) => r.data.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.subscription });
      qc.invalidateQueries({ queryKey: queryKeys.overview });
      toast.success("Subscription canceled. Downgraded to Free plan.");
    },
    onError: (e: { message: string }) => toast.error(e.message),
  });
}

// ─── API key hooks ────────────────────────────────────────────────────────────

export function useAPIKeys() {
  return useQuery({
    queryKey: queryKeys.apiKeys,
    queryFn: () => apiKeyService.list().then((r) => r.data.data),
  });
}

export function useCreateAPIKey() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (name: string) =>
      apiKeyService.create(name).then((r) => r.data.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.apiKeys });
    },
    onError: (e: { message: string }) => toast.error(e.message),
  });
}

export function useRevokeAPIKey() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiKeyService.revoke(id).then((r) => r.data.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.apiKeys });
      toast.success("API key revoked");
    },
    onError: (e: { message: string }) => toast.error(e.message),
  });
}

export function useRotateAPIKey() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiKeyService.rotate(id).then((r) => r.data.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.apiKeys });
      toast.success("API key rotated. Save the new key — it won't be shown again.");
    },
    onError: (e: { message: string }) => toast.error(e.message),
  });
}

// ─── Dashboard hooks ──────────────────────────────────────────────────────────

export function useOverview() {
  return useQuery({
    queryKey: queryKeys.overview,
    queryFn: () => dashboardService.overview().then((r) => r.data.data),
    refetchInterval: 60_000,
  });
}

export function useUsageSummary(days = 30) {
  return useQuery({
    queryKey: queryKeys.usageSummary(days),
    queryFn: () => dashboardService.usageSummary(days).then((r) => r.data.data),
  });
}

export function useDailyChart(days = 30) {
  return useQuery({
    queryKey: queryKeys.dailyChart(days),
    queryFn: () => dashboardService.dailyChart(days).then((r) => r.data.data),
  });
}

export function useMonthlyChart(months = 6) {
  return useQuery({
    queryKey: queryKeys.monthlyChart(months),
    queryFn: () =>
      dashboardService.monthlyChart(months).then((r) => r.data.data),
  });
}

export function useRecentRequests(limit = 20) {
  return useQuery({
    queryKey: queryKeys.recentRequests(limit),
    queryFn: () =>
      dashboardService.recentRequests(limit).then((r) => r.data.data),
    refetchInterval: 30_000,
  });
}

// ─── Staff-only system hooks ──────────────────────────────────────────────────
//
// These read the system-wide endpoints. The equivalents above are scoped to the
// signed-in user, so an admin screen must not use them to show global figures.

export function useSystemOverview() {
  return useQuery({
    queryKey: queryKeys.systemOverview,
    queryFn: () => dashboardService.systemOverview().then((r) => r.data.data),
  });
}

export function useSystemDailyChart(days = 30) {
  return useQuery({
    queryKey: queryKeys.systemDailyChart(days),
    queryFn: () => dashboardService.systemDailyChart(days).then((r) => r.data.data),
  });
}

export function useSystemMonthlyChart(months = 6) {
  return useQuery({
    queryKey: queryKeys.systemMonthlyChart(months),
    queryFn: () => dashboardService.systemMonthlyChart(months).then((r) => r.data.data),
  });
}
