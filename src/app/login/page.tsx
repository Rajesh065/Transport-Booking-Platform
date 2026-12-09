"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Shield, LogIn } from "lucide-react";
import { ROLE_DASHBOARD_PATHS, Role } from "@/lib/constants";

const DEMO_ACCOUNTS: { role: Role; label: string; email: string }[] = [
  { role: "OWNER", label: "Owner / Mobility Director", email: "owner@meridiantransit.io" },
  { role: "ADMIN", label: "Admin / Transit Ops", email: "admin@meridiantransit.io" },
  { role: "MANAGER", label: "Regional Hub Manager", email: "manager@meridiantransit.io" },
  { role: "DISPATCHER", label: "Dispatcher / Charter Advisor", email: "dispatcher@meridiantransit.io" },
  { role: "CLIENT", label: "Passenger / Corporate Client", email: "client@meridiantransit.io" },
];

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function submitLogin(targetEmail: string, targetPassword: string) {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: targetEmail, password: targetPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Login failed");
        return;
      }
      const role = data.user.role as Role;
      router.push(ROLE_DASHBOARD_PATHS[role] ?? "/dashboard/client");
      router.refresh();
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  }

  function handleQuickFill(demoEmail: string) {
    setEmail(demoEmail);
    setPassword("MeridianDemo2026!");
  }

  return (
    <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-12">
      <div className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-2 text-[#0D9488] text-xs font-mono uppercase mb-2">
            <Shield className="w-4 h-4" />
            <span>DB-Backed HTTP-Only Session</span>
          </div>
          <h1 className="text-2xl font-bold text-[#0F2942]">
            Sign in to Meridian Transit
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Access your role-scoped booking, dispatch, or governance console.
          </p>

          {error && (
            <div className="mt-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-sm">
              {error}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitLogin(email, password);
            }}
            className="mt-6 space-y-4"
          >
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-medium text-slate-700">
                  Password
                </label>
                <Link
                  href="/forgot-password"
                  className="text-xs text-[#0D9488] hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-lg bg-[#0F2942] hover:bg-[#1A3B5C] text-white font-medium text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
            >
              <LogIn className="w-4 h-4" />
              <span>{loading ? "Signing in..." : "Sign In"}</span>
            </button>
          </form>

          <p className="mt-6 text-sm text-slate-600 text-center">
            New passenger or corporate account?{" "}
            <Link href="/signup" className="text-[#0D9488] font-medium hover:underline">
              Create an account
            </Link>
          </p>
        </div>

        <div className="lg:col-span-5 bg-[#F1F5F9] p-6 rounded-2xl border border-slate-200">
          <h2 className="text-sm font-bold text-[#0F2942] uppercase tracking-wide font-mono">
            Demo Quick-Fill (All 5 Roles)
          </h2>
          <p className="text-xs text-slate-600 mt-1 mb-4">
            Click any role below to populate demo credentials, then click Sign In.
          </p>
          <div className="space-y-2.5">
            {DEMO_ACCOUNTS.map((acct) => (
              <button
                key={acct.role}
                type="button"
                onClick={() => handleQuickFill(acct.email)}
                className="w-full text-left p-3 rounded-xl bg-white border border-slate-200 hover:border-[#0D9488] transition-colors flex items-center justify-between gap-2"
              >
                <div>
                  <div className="text-xs font-bold text-[#0F2942]">{acct.label}</div>
                  <div className="text-xs font-mono text-slate-500">{acct.email}</div>
                </div>
                <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                  {acct.role}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
