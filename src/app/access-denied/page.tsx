import React from "react";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";

export default function AccessDeniedPage() {
  return (
    <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-20">
      <div className="max-w-md mx-auto bg-white p-8 rounded-2xl border border-rose-200 text-center shadow-sm">
        <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-4">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-bold text-[#0F2942]">Access Denied</h1>
        <p className="text-sm text-slate-600 mt-2">
          Your current role or hub scope does not permit access to this resource.
        </p>
        <div className="mt-6 flex items-center justify-center gap-3">
          <Link
            href="/"
            className="px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-700"
          >
            Home
          </Link>
          <Link
            href="/login"
            className="px-4 py-2 rounded-lg bg-[#0F2942] text-white text-sm font-medium"
          >
            Switch Account
          </Link>
        </div>
      </div>
    </div>
  );
}
