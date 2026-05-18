/**
 * Axios client with:
 * - Automatic Bearer token injection
 * - 401 → refresh → retry (with request queue to avoid concurrent refreshes)
 * - Normalized API error shape
 */
import axios, {
  AxiosError,
  AxiosInstance,
  InternalAxiosRequestConfig,
} from "axios";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8001/api/v1";

// ─── Token storage (SSR-safe) ─────────────────────────────────────────────────

const TOKEN_KEY = "saas_access";
const REFRESH_KEY = "saas_refresh";

export const tokenStorage = {
  getAccess: () =>
    typeof window !== "undefined" ? localStorage.getItem(TOKEN_KEY) : null,
  getRefresh: () =>
    typeof window !== "undefined" ? localStorage.getItem(REFRESH_KEY) : null,
  set: (access: string, refresh: string) => {
    localStorage.setItem(TOKEN_KEY, access);
    localStorage.setItem(REFRESH_KEY, refresh);
  },
  clear: () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_KEY);
  },
};

// ─── Axios instance ───────────────────────────────────────────────────────────

export const api: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 15_000,
});

// ─── Request interceptor: inject access token ────────────────────────────────

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = tokenStorage.getAccess();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ─── Refresh queue: prevents multiple simultaneous refresh calls ──────────────

let isRefreshing = false;
let refreshQueue: Array<{
  resolve: (token: string) => void;
  reject: (err: unknown) => void;
}> = [];

function processQueue(error: unknown, token: string | null) {
  refreshQueue.forEach(({ resolve, reject }) => {
    if (error) reject(error);
    else resolve(token!);
  });
  refreshQueue = [];
}

// ─── Response interceptor: handle 401 → refresh ──────────────────────────────

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };

    if (error.response?.status !== 401 || original._retry) {
      return Promise.reject(normalizeError(error));
    }

    const refresh = tokenStorage.getRefresh();
    if (!refresh) {
      forceLogout();
      return Promise.reject(normalizeError(error));
    }

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        refreshQueue.push({ resolve, reject });
      }).then((token) => {
        original.headers.Authorization = `Bearer ${token}`;
        return api(original);
      });
    }

    original._retry = true;
    isRefreshing = true;

    try {
      const { data } = await axios.post(`${BASE_URL}/auth/token/refresh/`, {
        refresh,
      });
      const newAccess: string = data.access;
      const newRefresh: string = data.refresh ?? refresh;
      tokenStorage.set(newAccess, newRefresh);
      processQueue(null, newAccess);
      original.headers.Authorization = `Bearer ${newAccess}`;
      return api(original);
    } catch (refreshError) {
      processQueue(refreshError, null);
      forceLogout();
      return Promise.reject(normalizeError(error));
    } finally {
      isRefreshing = false;
    }
  }
);

function forceLogout() {
  tokenStorage.clear();
  if (typeof window !== "undefined") {
    window.location.href = "/login";
  }
}

// ─── Error normalizer ────────────────────────────────────────────────────────

export interface NormalizedError {
  code: string;
  message: string;
  details: Record<string, unknown>;
  status: number;
}

export function normalizeError(error: AxiosError): NormalizedError {
  const data = error.response?.data as
    | { error?: { code?: string; message?: string; details?: Record<string, unknown> } }
    | undefined;

  return {
    code: data?.error?.code ?? "network_error",
    message: data?.error?.message ?? error.message ?? "An unexpected error occurred.",
    details: data?.error?.details ?? {},
    status: error.response?.status ?? 0,
  };
}

export default api;
