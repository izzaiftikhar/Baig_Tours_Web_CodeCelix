"use client";
import { useState } from "react";
import { useAuth } from "@/components/auth-context";
import { useRouter } from "next/navigation";
import { errorMessage } from "@/lib/utils";
import { USE_MOCK } from "@/lib/config";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    try {
      await login({ email: String(form.get("email") || ""), password: String(form.get("password") || "") });
      router.replace("/admin/dashboard");
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  }
  return (
    <form onSubmit={onSubmit} className="stack narrow">
      <h1>Admin login</h1>
      <label>Email<input name="email" type="email" required autoComplete="username" defaultValue={USE_MOCK ? "admin@baigtours.com" : ""} /></label>
      <label>Password<input name="password" type="password" required autoComplete="current-password" /></label>
      {error && <p className="err" role="alert">{error}</p>}
      <button className="btn" disabled={busy}>{busy ? "Signing in…" : "Log in"}</button>
      {USE_MOCK && <small>Demo mode is enabled. Use the sample credentials shown in the project setup documentation.</small>}
    </form>
  );
}
