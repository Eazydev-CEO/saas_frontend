// ─── API Envelope ───────────────────────────────────────────────────────────

export interface APISuccess<T> {
  success: true;
  message?: string;
  data: T;
}

export interface APIError {
  error: {
    code: string;
    message: string;
    details: Record<string, unknown>;
  };
}

export interface PaginatedResponse<T> {
  count: number;
  total_pages: number;
  current_page: number;
  page_size: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

// ─── Auth ────────────────────────────────────────────────────────────────────

export interface User {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  full_name: string;
  role: "admin" | "staff" | "customer";
  is_verified: boolean;
  is_active: boolean;
  created_at: string;
  last_login_at: string | null;
}

export interface TokenPair {
  access: string;
  refresh: string;
}

export interface LoginResponse extends TokenPair {
  user: User;
}

export interface Session {
  id: string;
  user_agent: string;
  ip_address: string | null;
  created_at: string;
  last_seen_at: string;
  is_active: boolean;
}

// ─── Subscriptions ───────────────────────────────────────────────────────────

export interface Plan {
  id: string;
  name: string;
  slug: "free" | "pro" | "enterprise";
  description: string;
  price: string;
  currency: string;
  request_quota: number;
  rate_limit_per_minute: number;
  max_api_keys: number;
  duration_days: number;
  features: Record<string, boolean>;
  is_active: boolean;
}

export interface UsageQuota {
  id: string;
  period_start: string;
  period_end: string;
  requests_used: number;
  quota_remaining: number;
}

export interface Subscription {
  id: string;
  plan: Plan;
  status: "active" | "canceled" | "expired" | "past_due";
  started_at: string;
  expires_at: string | null;
  canceled_at: string | null;
  auto_renew: boolean;
  current_quota: UsageQuota | null;
  created_at: string;
}

// ─── API Keys ────────────────────────────────────────────────────────────────

export interface APIKey {
  id: string;
  name: string;
  prefix: string;
  is_active: boolean;
  last_used_at: string | null;
  revoked_at: string | null;
  created_at: string;
}

export interface IssuedAPIKey {
  key: string;
  api_key: APIKey;
}

// ─── Analytics ───────────────────────────────────────────────────────────────

export interface UsageSummary {
  window_days: number;
  total_requests: number;
  error_requests: number;
  success_rate: number;
  avg_response_ms: number;
}

/** Staff-only system-wide totals. Unlike DashboardOverview this has no
 *  user or subscription, because it does not describe a single account. */
export interface SystemOverview {
  usage: UsageSummary;
  api_keys_active: number;
  users_total: number;
}

export interface DailyChartPoint {
  date: string;
  count: number;
  errors: number;
}

export interface MonthlyChartPoint {
  month: string;
  count: number;
  errors: number;
}

export interface RecentRequest {
  method: string;
  path: string;
  status_code: number;
  response_ms: number;
  created_at: string;
}

export interface DashboardOverview {
  user_summary: User;
  subscription: Subscription | null;
  usage: UsageSummary;
  api_keys_active: number;
}
