import React from "react";
import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { formatCurrency } from "@/lib/constants";
import { DashboardShell } from "@/components/DashboardShell";
import { OwnerRulesClient } from "@/components/OwnerRulesClient";
import { StageBadge } from "@/components/StageBadge";

export const dynamic = "force-dynamic";

export default async function OwnerDashboardPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (user.role !== "OWNER") redirect("/access-denied");

  const [bookings, vehicles, rules, payouts, auditLogs, outbox] = await Promise.all([
    prisma.booking.findMany({
      include: { corridor: true, client: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.vehicle.findMany(),
    prisma.platformRule.findMany({ orderBy: { key: "asc" } }),
    prisma.payoutRecord.findMany({
      include: {
        recipient: { select: { name: true, email: true } },
        booking: { select: { referenceCode: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
    prisma.auditLog.findMany({
      include: { actor: { select: { name: true, role: true } } },
      orderBy: { createdAt: "desc" },
      take: 12,
    }),
    prisma.devOutbox.findMany({
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
  ]);

  const totalRevenueCents = bookings
    .filter((b) => b.paymentStatus === "SUCCEEDED")
    .reduce((sum, b) => sum + b.totalCents, 0);
  const inServiceCount = vehicles.filter((v) => v.status === "IN_SERVICE").length;
  const utilizationPct =
    vehicles.length > 0 ? Math.round((inServiceCount / vehicles.length) * 100) : 0;

  return (
    <DashboardShell
      user={user}
      title="Mobility Director Console"
      subtitle="Global revenue, fleet utilization, tariff governance, escrow payouts, audit logs, and DEV_OUTBOX."
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-xl bg-white border border-slate-200">
          <div className="text-xs font-mono uppercase text-slate-500">Confirmed Revenue</div>
          <div className="mt-2 text-2xl font-mono font-bold tabular-nums text-[#0F2942]">
            {formatCurrency(totalRevenueCents)}
          </div>
        </div>
        <div className="p-5 rounded-xl bg-white border border-slate-200">
          <div className="text-xs font-mono uppercase text-slate-500">Fleet Utilization</div>
          <div className="mt-2 text-2xl font-mono font-bold tabular-nums text-[#0D9488]">
            {utilizationPct}% ({inServiceCount}/{vehicles.length})
          </div>
        </div>
        <div className="p-5 rounded-xl bg-white border border-slate-200">
          <div className="text-xs font-mono uppercase text-slate-500">Total Bookings</div>
          <div className="mt-2 text-2xl font-mono font-bold tabular-nums text-[#0F2942]">
            {bookings.length}
          </div>
        </div>
        <div className="p-5 rounded-xl bg-white border border-slate-200">
          <div className="text-xs font-mono uppercase text-slate-500">DEV_OUTBOX Events</div>
          <div className="mt-2 text-2xl font-mono font-bold tabular-nums text-[#D97706]">
            {outbox.length}
          </div>
        </div>
      </div>

      <OwnerRulesClient
        initialRules={rules.map((r) => ({
          key: r.key,
          value: r.value,
          description: r.description,
        }))}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <h2 className="text-lg font-bold text-[#0F2942] mb-4">Escrow &amp; Payout Ledger</h2>
          <div className="space-y-3">
            {payouts.map((p) => (
              <div key={p.id} className="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200 flex items-center justify-between text-sm">
                <div>
                  <div className="font-mono font-semibold text-[#0F2942]">{p.referenceNo}</div>
                  <div className="text-xs text-slate-500">
                    {p.recipient.name} · {p.booking.referenceCode}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-mono font-bold tabular-nums">{formatCurrency(p.amountCents)}</div>
                  <StageBadge status={p.status} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <h2 className="text-lg font-bold text-[#0F2942] mb-4">Security Audit Log</h2>
          <div className="space-y-2.5 max-h-80 overflow-y-auto">
            {auditLogs.map((log) => (
              <div key={log.id} className="p-3 rounded-lg bg-[#F8FAFC] border border-slate-200 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-[#0F2942]">{log.action}</span>
                  <span className="font-mono text-slate-400">
                    {new Date(log.createdAt).toLocaleString()}
                  </span>
                </div>
                <div className="text-slate-600 mt-1">
                  {log.entityType} ({log.entityId}) · Actor: {log.actor?.name ?? "System"}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <h2 className="text-lg font-bold text-[#0F2942] mb-4">DEV_OUTBOX (Email &amp; Quote Log)</h2>
        <div className="space-y-3">
          {outbox.map((mail) => (
            <div key={mail.id} className="p-4 rounded-xl bg-[#F1F5F9] border border-slate-200 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono font-bold text-[#0D9488]">{mail.type}</span>
                <span className="font-mono text-slate-600">To: {mail.toEmail}</span>
              </div>
              <div className="font-semibold text-[#0F2942] mt-1">{mail.subject}</div>
              <div className="text-slate-600 mt-1 break-all">{mail.body}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <h2 className="text-lg font-bold text-[#0F2942] mb-4">Recent Bookings</h2>
        <div className="space-y-2">
          {bookings.slice(0, 6).map((b) => (
            <Link
              key={b.id}
              href={`/bookings/${b.id}`}
              className="p-3 rounded-xl border border-slate-200 hover:border-[#0D9488] flex items-center justify-between text-sm transition-colors"
            >
              <div>
                <span className="font-mono font-semibold text-[#0F2942]">{b.referenceCode}</span>
                <span className="ml-3 text-slate-600">{b.corridor.name}</span>
              </div>
              <div className="flex items-center gap-3">
                <StageBadge status={b.stage} />
                <span className="font-mono font-bold tabular-nums">{formatCurrency(b.totalCents)}</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </DashboardShell>
  );
}
