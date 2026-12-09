"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bus, Menu, X, LogOut, LayoutDashboard, Bell, User } from "lucide-react";
import { ROLE_DASHBOARD_PATHS, Role } from "@/lib/constants";

interface NavbarUser {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export function Navbar({ user }: { user: NavbarUser | null }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  const dashboardHref = user ? ROLE_DASHBOARD_PATHS[user.role] : "/login";

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <div className="w-9 h-9 rounded-lg bg-[#0F2942] text-white flex items-center justify-center shadow-sm">
            <Bus className="w-5 h-5 text-[#2DD4BF]" />
          </div>
          <div className="leading-tight">
            <span className="font-bold text-[#0F2942] tracking-tight text-lg block">
              Meridian Transit
            </span>
            <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500 block">
              Mobility &amp; Dispatch Ops
            </span>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-700">
          <Link href="/solutions" className="hover:text-[#0D9488] transition-colors">
            Solutions
          </Link>
          <Link href="/corridors" className="hover:text-[#0D9488] transition-colors">
            Corridors &amp; Hubs
          </Link>
          <Link href="/pricing" className="hover:text-[#0D9488] transition-colors">
            Pricing
          </Link>
          <Link href="/integrations" className="hover:text-[#0D9488] transition-colors">
            Integrations
          </Link>
          <Link href="/about" className="hover:text-[#0D9488] transition-colors">
            About
          </Link>
          <Link href="/faq" className="hover:text-[#0D9488] transition-colors">
            FAQ
          </Link>
          <Link href="/contact" className="hover:text-[#0D9488] transition-colors">
            Contact
          </Link>
        </nav>

        <div className="hidden lg:flex items-center gap-3">
          {user ? (
            <>
              <Link
                href="/notifications"
                className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-[#0F2942]"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
              </Link>
              <Link
                href="/profile"
                className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-[#0F2942]"
                aria-label="Profile"
              >
                <User className="w-4 h-4" />
              </Link>
              <Link
                href={dashboardHref}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0F2942] text-white text-sm font-medium hover:bg-[#1A3B5C] transition-colors"
              >
                <LayoutDashboard className="w-4 h-4 text-[#2DD4BF]" />
                <span>Console</span>
              </Link>
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="px-4 py-2 rounded-lg text-sm font-medium text-[#0F2942] hover:bg-slate-100 transition-colors"
              >
                Sign In
              </Link>
              <Link
                href="/signup"
                className="px-4 py-2 rounded-lg bg-[#0D9488] text-white text-sm font-medium hover:bg-[#0F766E] transition-colors shadow-sm"
              >
                Create Account
              </Link>
            </>
          )}
        </div>

        <button
          onClick={() => setMobileOpen((prev) => !prev)}
          className="lg:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100"
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-3">
          <div className="grid grid-cols-2 gap-2 text-sm font-medium text-slate-700">
            <Link href="/solutions" onClick={() => setMobileOpen(false)} className="py-2">
              Solutions
            </Link>
            <Link href="/corridors" onClick={() => setMobileOpen(false)} className="py-2">
              Corridors &amp; Hubs
            </Link>
            <Link href="/pricing" onClick={() => setMobileOpen(false)} className="py-2">
              Pricing
            </Link>
            <Link href="/integrations" onClick={() => setMobileOpen(false)} className="py-2">
              Integrations
            </Link>
            <Link href="/about" onClick={() => setMobileOpen(false)} className="py-2">
              About
            </Link>
            <Link href="/faq" onClick={() => setMobileOpen(false)} className="py-2">
              FAQ
            </Link>
            <Link href="/contact" onClick={() => setMobileOpen(false)} className="py-2">
              Contact
            </Link>
          </div>
          <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
            {user ? (
              <>
                <Link
                  href={dashboardHref}
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center py-2.5 rounded-lg bg-[#0F2942] text-white text-sm font-medium"
                >
                  Open {user.role} Console
                </Link>
                <button
                  onClick={handleLogout}
                  className="w-full py-2.5 rounded-lg border border-slate-200 text-sm font-medium text-slate-700"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center py-2.5 rounded-lg border border-slate-200 text-sm font-medium text-[#0F2942]"
                >
                  Sign In
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center py-2.5 rounded-lg bg-[#0D9488] text-white text-sm font-medium"
                >
                  Create Account
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
