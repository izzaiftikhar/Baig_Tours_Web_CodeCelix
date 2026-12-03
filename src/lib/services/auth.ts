import { http } from "../api";
import { USE_MOCK } from "../config";
import { DEMO_ADMIN } from "../mock/data";
import { delay } from "../mock/db";
import type { AdminUser, LoginPayload, LoginResult } from "../types";

export const authService = {
  /** POST /auth/login */
  async login(payload: LoginPayload): Promise<LoginResult> {
    if (USE_MOCK) {
      if (payload.email === DEMO_ADMIN.email && payload.password === DEMO_ADMIN.password) {
        return delay({ token: "demo-jwt-token", user: DEMO_ADMIN.user });
      }
      await delay(null, 400);
      throw new Error("Invalid email or password.");
    }
    const res = await http.post<LoginResult | { token: string; admin: AdminUser }>("/auth/login", payload);
    const value = res.data;
    return "admin" in value ? { token: value.token, user: value.admin } : value;
  },

  /** GET /auth/me - validates the stored token on page load */
  async me(): Promise<AdminUser> {
    if (USE_MOCK) return delay(DEMO_ADMIN.user, 100);
    const res = await http.get<AdminUser | { admin: AdminUser }>("/auth/me");
    return "admin" in res.data ? res.data.admin : res.data;
  },

  /** POST /auth/logout (optional on the backend - JWT is stateless; token is cleared client-side regardless) */
  async logout(): Promise<void> {
    if (USE_MOCK) return;
    try {
      await http.post("/auth/logout");
    } catch {
      /* ignore */
    }
  },
};
