import React from "react";
import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { buildBookingScopeWhere } from "@/lib/rbac";
import { formatCurrency } from "@/lib/constants";
import { DashboardShell } from "@/components/DashboardShell";
import { StageBadge } from "@/components/StageBadge";

export const dynamic = "force-dynamic";

export default async function DispatcherDashboardPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (user.role !== "DISPATCHER" && user.role !== "OWNER") redirect("/access-denied");

  const where = buildBookingScopeWhere(user);

  const [bookings, activities] = await Promise.all([
    prisma.booking.findMany({
      where,
      include: {
        corridor: true,
        client: { select: { name: true, company: true } },
        vehicle: true,
        driver: true,
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.dispatchActivity.findMany({
      where: { actorId: user.id },
      include: { booking: { select: { id: true, referenceCode: true } } },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
  ]);

  return (
    <DashboardShell
      user={user}
      title="Charter & Dispatch Console"
      subtitle="Manage assigned charter requests, vehicle/driver check-ins, server-verified quotes, and follow-ups."
    >
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-xl bg-white border border-slate-200">
          <div className="text-xs font-mono uppercase text-slate-500">Active Pipeline</div>
          <div className="mt-2 text-2xl font-mono font-bold tabular-nums text-[#0F2942]">
            {bookings.length}
          </div>
        </div>
        <div className="p-5 rounded-xl bg-white border border-slate-200">
          <div className="text-xs font-mono uppercase text-slate-500">Awaiting Quote</div>
          <div className="mt-2 text-2xl font-mono font-bold tabular-nums text-[#D97706]">
            {bookings.filter((b) => b.stage === "REQUESTED" || b.stage === "ROUTE_ASSIGNED").length}
          </div>
        </div>
        <div className="p-5 rounded-xl bg-white border border-slate-200">
          <div className="text-xs font-mono uppercase text-slate-500">Logged Activities</div>
          <div className="mt-2 text-2xl font-mono font-bold tabular-nums text-[#0D9488]">
            {activities.length}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-6">
          <h2 className="text-lg font-bold text-[#0F2942] mb-4">
            Assigned Bookings &amp; Dispatch Pipeline
          </h2>
          <div className="space-y-3">
            {bookings.map((b) => (
              <Link
                key={b.id}
                href={`/bookings/${b.id}`}
                className="p-4 rounded-xl border border-slate-200 hover:border-[#0D9488] flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-[#0F2942]">{b.referenceCode}</span>
                    <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                      {b.type}
                    </span>
                  </div>
                  <div className="text-sm font-medium mt-1">{b.corridor.name}</div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    Client: {b.client.name} {b.client.company ? `(${b.client.company})` : ""} ·{" "}
                    {b.passengerCount} pax
                    {b.vehicle ? ` · Coach ${b.vehicle.unitCode}` : ""}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <StageBadge status={b.stage} />
                  <span className="font-mono font-bold tabular-nums text-[#0F2942]">
                    {formatCurrency(b.totalCents)}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-6">
          <h2 className="text-lg font-bold text-[#0F2942] mb-4">
            Check-Ins &amp; Follow-Ups
          </h2>
          <div className="space-y-3">
            {activities.map((a) => (
              <Link
                key={a.id}
                href={`/bookings/${a.booking.id}`}
                className="block p-3 rounded-xl bg-[#F8FAFC] border border-slate-200 hover:border-[#0D9488] text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-[#0D9488]">{a.type}</span>
                  <span className="font-mono text-slate-500">{a.booking.referenceCode}</span>
                </div>
                <p className="text-slate-700 mt-1">{a.summary}</p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
