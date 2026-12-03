"use client";

import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { clearSession, getToken, setSession } from "@/lib/api";
import { USER_KEY } from "@/lib/config";
import { authService } from "@/lib/services/auth";
import type { AdminUser, LoginPayload } from "@/lib/types";

interface AuthState {
  user: AdminUser | null;
  loading: boolean;
  login: (p: LoginPayload) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthState>({ user: null, loading: true, login: async () => {}, logout: async () => {} });

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);

  // Restore session on first load
  useEffect(() => {
    const token = getToken();
    if (!token) {
      setLoading(false);
      return;
    }
    // show cached user immediately, then verify the token with GET /auth/me
    try {
      const cached = window.localStorage.getItem(USER_KEY);
      if (cached) setUser(JSON.parse(cached) as AdminUser);
    } catch {
      /* ignore */
    }
    authService
      .me()
      .then((u) => setUser(u))
      .catch(() => {
        clearSession();
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(
    async (payload: LoginPayload) => {
      const res = await authService.login(payload);
      setSession(res.token, res.user);
      setUser(res.user);
      router.replace("/admin/dashboard");
    },
    [router],
  );

  const logout = useCallback(async () => {
    await authService.logout();
    clearSession();
    setUser(null);
    router.replace("/admin/login");
  }, [router]);

  return <AuthContext.Provider value={{ user, loading, login, logout }}>{children}</AuthContext.Provider>;
}
