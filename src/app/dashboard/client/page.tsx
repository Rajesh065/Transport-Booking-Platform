import React from "react";
import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { formatCurrency } from "@/lib/constants";
import { DashboardShell } from "@/components/DashboardShell";
import { StageBadge } from "@/components/StageBadge";
import { ClientBookingForm } from "@/components/ClientBookingForm";

export const dynamic = "force-dynamic";

export default async function ClientDashboardPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (user.role !== "CLIENT" && user.role !== "OWNER") redirect("/access-denied");

  const [bookings, corridors, quotes] = await Promise.all([
    prisma.booking.findMany({
      where: user.role === "CLIENT" ? { clientId: user.id } : {},
      include: {
        corridor: { include: { originHub: true, destHub: true } },
        vehicle: true,
        schedule: true,
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.corridor.findMany({ where: { isActive: true }, orderBy: { code: "asc" } }),
    prisma.charterQuote.findMany({
      where: user.role === "CLIENT" ? { booking: { clientId: user.id } } : {},
      include: { booking: { select: { id: true, referenceCode: true } } },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <DashboardShell
      user={user}
      title="Passenger & Corporate Portal"
      subtitle="Manage upcoming itineraries, boarding passes, shared charter quotes, and sandbox checkout."
    >
      <ClientBookingForm
        corridors={corridors.map((c) => ({ id: c.id, code: c.code, name: c.name }))}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-6">
          <h2 className="text-lg font-bold text-[#0F2942] mb-4">Your Bookings &amp; Itineraries</h2>
          <div className="space-y-3">
            {bookings.length === 0 ? (
              <p className="text-sm text-slate-500">No bookings yet. Submit a request above.</p>
            ) : (
              bookings.map((b) => (
                <Link
                  key={b.id}
                  href={`/bookings/${b.id}`}
                  className="p-4 rounded-xl border border-slate-200 hover:border-[#0D9488] flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-[#0F2942]">
                        {b.referenceCode}
                      </span>
                      <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                        {b.type}
                      </span>
                    </div>
                    <div className="text-sm font-medium mt-1">
                      {b.corridor.originHub.city} → {b.corridor.destHub.city}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5 font-mono">
                      Departure: {new Date(b.departureDate).toLocaleString()} · {b.passengerCount} pax
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <StageBadge status={b.stage} />
                    <StageBadge status={b.paymentStatus} />
                    <span className="font-mono font-bold tabular-nums text-[#0F2942]">
                      {formatCurrency(b.totalCents)}
                    </span>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>

        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-6">
          <h2 className="text-lg font-bold text-[#0F2942] mb-4">Shared Charter Quotes</h2>
          <div className="space-y-3">
            {quotes.length === 0 ? (
              <p className="text-sm text-slate-500">No charter quotes issued yet.</p>
            ) : (
              quotes.map((q) => (
                <Link
                  key={q.id}
                  href={`/bookings/${q.booking.id}`}
                  className="block p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 hover:border-[#0D9488]"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-[#0F2942]">{q.quoteNumber}</span>
                    <StageBadge status={q.status} />
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    Booking {q.booking.referenceCode} · v{q.version}
                  </div>
                  <div className="font-mono font-bold tabular-nums text-[#0D9488] mt-1">
                    {formatCurrency(q.totalCents)}
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
