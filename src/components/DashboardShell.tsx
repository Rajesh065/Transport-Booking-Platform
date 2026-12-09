import React from "react";
import Link from "next/link";
import { ROLE_DASHBOARD_PATHS, ROLE_LABELS, Role } from "@/lib/constants";
import { AuthContextUser } from "@/lib/rbac";

export function DashboardShell({
  user,
  title,
  subtitle,
  children,
}: {
  user: AuthContextUser;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  const homeHref = ROLE_DASHBOARD_PATHS[user.role as Role] ?? "/dashboard/client";

  return (
    <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-8 space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs px-2.5 py-0.5 rounded bg-[#0F2942] text-white">
              {user.role}
            </span>
            <span className="text-xs text-slate-500">
              {ROLE_LABELS[user.role]} · {user.name}
            </span>
          </div>
          <h1 className="text-2xl font-bold text-[#0F2942] mt-1">{title}</h1>
          <p className="text-sm text-slate-600">{subtitle}</p>
        </div>

        <nav className="flex flex-wrap items-center gap-2 text-xs font-medium">
          <Link
            href={homeHref}
            className="px-3 py-1.5 rounded-lg bg-[#0F2942] text-white hover:bg-[#1A3B5C]"
          >
            Console
          </Link>
          <Link
            href="/bookings/history"
            className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
          >
            Booking History
          </Link>
          <Link
            href="/saved-routes"
            className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
          >
            Saved Routes
          </Link>
          <Link
            href="/notifications"
            className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
          >
            Notifications
          </Link>
          <Link
            href="/support"
            className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
          >
            Support
          </Link>
          <Link
            href="/profile"
            className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
          >
            Profile
          </Link>
          <Link
            href="/settings"
            className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
          >
            Settings
          </Link>
        </nav>
      </div>

      {children}
    </div>
  );
}
