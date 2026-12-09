"use client";

import React, { useState } from "react";
import Link from "next/link";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    const res = await fetch("/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = await res.json();
    setMessage(data.message ?? "If an account exists, a reset link was logged to DEV_OUTBOX.");
    setLoading(false);
  }

  return (
    <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14">
      <div className="max-w-md mx-auto bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
        <h1 className="text-2xl font-bold text-[#0F2942]">Reset Password</h1>
        <p className="text-sm text-slate-600 mt-1">
          Enter your email to dispatch a password reset link (logged to DEV_OUTBOX in sandbox mode).
        </p>
        {message && (
          <div className="mt-4 p-3 rounded-lg bg-teal-50 border border-teal-200 text-teal-800 text-sm">
            {message}
          </div>
        )}
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-lg bg-[#0F2942] text-white text-sm font-medium"
          >
            {loading ? "Dispatching..." : "Send Reset Link"}
          </button>
        </form>
        <div className="mt-4 text-center">
          <Link href="/login" className="text-xs text-[#0D9488] hover:underline">
            Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
