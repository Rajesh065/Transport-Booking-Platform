"use client";

import React, { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

function VerifyEmailForm() {
  const searchParams = useSearchParams();
  const [token, setToken] = useState(searchParams.get("token") ?? "");
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setStatus(null);
    const res = await fetch("/api/auth/verify-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Verification failed");
      return;
    }
    setStatus(`Email ${data.email} verified successfully.`);
  }

  return (
    <div className="max-w-md mx-auto bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
      <h1 className="text-2xl font-bold text-[#0F2942]">Verify Email Address</h1>
      {error && (
        <div className="mt-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-sm">
          {error}
        </div>
      )}
      {status && (
        <div className="mt-4 p-3 rounded-lg bg-teal-50 border border-teal-200 text-teal-800 text-sm">
          {status}
        </div>
      )}
      <form onSubmit={handleVerify} className="mt-6 space-y-4">
        <input
          type="text"
          required
          value={token}
          onChange={(e) => setToken(e.target.value)}
          placeholder="Paste verification token"
          className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm font-mono"
        />
        <button
          type="submit"
          className="w-full py-2.5 rounded-lg bg-[#0D9488] text-white text-sm font-medium"
        >
          Verify Email
        </button>
      </form>
      <div className="mt-4 text-center">
        <Link href="/login" className="text-xs text-[#0D9488] hover:underline">
          Continue to Sign In
        </Link>
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14">
      <Suspense fallback={<div className="text-center text-sm text-slate-500">Loading...</div>}>
        <VerifyEmailForm />
      </Suspense>
    </div>
  );
}
