"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/store/auth.store";
import { userService } from "@/services";
import { tokenStorage } from "@/lib/api-client";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { setUser, logout, setLoading } = useAuthStore();

  useEffect(() => {
    const token = tokenStorage.getAccess();
    if (!token) {
      setLoading(false);
      return;
    }
    userService
      .me()
      .then((r) => setUser(r.data.data))
      .catch(() => logout())
      .finally(() => setLoading(false));
  }, [setUser, logout, setLoading]);

  return <>{children}</>;
}
