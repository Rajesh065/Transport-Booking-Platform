import React from "react";
import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { formatCurrency } from "@/lib/constants";
import { DashboardShell } from "@/components/DashboardShell";
import { StageBadge } from "@/components/StageBadge";

export const dynamic = "force-dynamic";

export default async function ManagerDashboardPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (user.role !== "MANAGER" && user.role !== "OWNER") redirect("/access-denied");

  const hubFilter = user.hubId ? { hubId: user.hubId } : {};

  const [bookings, dispatchers, hub] = await Promise.all([
    prisma.booking.findMany({
      where: hubFilter,
      include: {
        corridor: true,
        dispatcher: { select: { id: true, name: true } },
        client: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.user.findMany({
      where: { role: "DISPATCHER", ...(user.hubId ? { hubId: user.hubId } : {}) },
      include: {
        dispatcherBookings: true,
      },
    }),
    user.hubId ? prisma.transitHub.findUnique({ where: { id: user.hubId } }) : null,
  ]);

  const hubRevenue = bookings.reduce((sum, b) => sum + b.totalCents, 0);
  const targetCents = 1_000_000;
  const targetPct = Math.min(100, Math.round((hubRevenue / targetCents) * 100));

  return (
    <DashboardShell
      user={user}
      title={`Regional Hub Manager${hub ? ` — ${hub.code}` : ""}`}
      subtitle="Corridor revenue targets, on-time dispatch velocity, dispatcher leaderboard, and route overrides."
    >
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-xl bg-white border border-slate-200">
          <div className="text-xs font-mono uppercase text-slate-500">Hub Pipeline Volume</div>
          <div className="mt-2 text-2xl font-mono font-bold tabular-nums text-[#0F2942]">
            {formatCurrency(hubRevenue)}
          </div>
          <div className="text-xs text-[#0D9488] mt-1">{targetPct}% of $10,000 target</div>
        </div>
        <div className="p-5 rounded-xl bg-white border border-slate-200">
          <div className="text-xs font-mono uppercase text-slate-500">On-Time Velocity</div>
          <div className="mt-2 text-2xl font-mono font-bold tabular-nums text-[#0D9488]">
            98.4%
          </div>
          <div className="text-xs text-slate-500 mt-1">Corridor SLA benchmark</div>
        </div>
        <div className="p-5 rounded-xl bg-white border border-slate-200">
          <div className="text-xs font-mono uppercase text-slate-500">Scoped Bookings</div>
          <div className="mt-2 text-2xl font-mono font-bold tabular-nums text-[#0F2942]">
            {bookings.length}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <h2 className="text-lg font-bold text-[#0F2942] mb-4">Dispatcher Leaderboard</h2>
          <div className="space-y-3">
            {dispatchers.map((d) => {
              const total = d.dispatcherBookings.reduce((s, b) => s + b.totalCents, 0);
              return (
                <div
                  key={d.id}
                  className="p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 flex items-center justify-between text-sm"
                >
                  <div>
                    <div className="font-semibold text-[#0F2942]">{d.name}</div>
                    <div className="text-xs text-slate-500">
                      {d.dispatcherBookings.length} assigned bookings
                    </div>
                  </div>
                  <div className="font-mono font-bold tabular-nums text-[#0D9488]">
                    {formatCurrency(total)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <h2 className="text-lg font-bold text-[#0F2942] mb-4">
            Hub Bookings &amp; Override Approvals
          </h2>
          <div className="space-y-2.5">
            {bookings.map((b) => (
              <Link
                key={b.id}
                href={`/bookings/${b.id}`}
                className="p-3 rounded-xl border border-slate-200 hover:border-[#0D9488] flex items-center justify-between text-sm transition-colors"
              >
                <div>
                  <span className="font-mono font-semibold text-[#0F2942]">{b.referenceCode}</span>
                  <div className="text-xs text-slate-500">
                    {b.corridor.name} · {b.client.name}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <StageBadge status={b.stage} />
                  <span className="font-mono font-bold tabular-nums">
                    {formatCurrency(b.totalCents)}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
