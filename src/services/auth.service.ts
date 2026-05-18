import api from "@/lib/api-client";
import type { APISuccess, LoginResponse, User, Session } from "@/types";

export const authService = {
  register: (data: {
    email: string;
    password: string;
    first_name?: string;
    last_name?: string;
  }) => api.post<APISuccess<User>>("/auth/register/", data),

  login: (data: { email: string; password: string }) =>
    api.post<APISuccess<LoginResponse>>("/auth/login/", data),

  logout: (refresh: string) =>
    api.post<APISuccess<null>>("/auth/logout/", { refresh }),

  refreshToken: (refresh: string) =>
    api.post<{ access: string; refresh: string }>("/auth/token/refresh/", {
      refresh,
    }),

  verifyEmail: (token: string) =>
    api.post<APISuccess<User>>("/auth/verify-email/", { token }),

  resendVerification: (email: string) =>
    api.post<APISuccess<null>>("/auth/resend-verification/", { email }),

  requestPasswordReset: (email: string) =>
    api.post<APISuccess<null>>("/auth/password/reset/", { email }),

  confirmPasswordReset: (data: { token: string; new_password: string }) =>
    api.post<APISuccess<null>>("/auth/password/reset/confirm/", data),

  getSessions: () => api.get<APISuccess<Session[]>>("/auth/sessions/"),

  revokeSession: (sessionId: string) =>
    api.post<APISuccess<null>>(`/auth/sessions/${sessionId}/revoke/`),
};
