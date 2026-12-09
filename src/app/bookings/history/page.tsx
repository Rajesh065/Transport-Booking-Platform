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

export default async function BookingHistoryPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const bookings = await prisma.booking.findMany({
    where: buildBookingScopeWhere(user),
    include: { corridor: { include: { originHub: true, destHub: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <DashboardShell
      user={user}
      title="Booking History"
      subtitle="Complete audit log of your scoped seat and charter bookings."
    >
      <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-[#F1F5F9] border-b border-slate-200 text-xs font-mono uppercase text-slate-600">
              <th className="py-3 px-4">Reference</th>
              <th className="py-3 px-4">Type</th>
              <th className="py-3 px-4">Corridor</th>
              <th className="py-3 px-4">Stage</th>
              <th className="py-3 px-4">Payment</th>
              <th className="py-3 px-4">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {bookings.map((b) => (
              <tr key={b.id} className="hover:bg-slate-50">
                <td className="py-3 px-4 font-mono font-bold text-[#0F2942]">
                  <Link href={`/bookings/${b.id}`} className="hover:underline">
                    {b.referenceCode}
                  </Link>
                </td>
                <td className="py-3 px-4 font-mono text-xs">{b.type}</td>
                <td className="py-3 px-4">
                  {b.corridor.originHub.city} → {b.corridor.destHub.city}
                </td>
                <td className="py-3 px-4">
                  <StageBadge status={b.stage} />
                </td>
                <td className="py-3 px-4">
                  <StageBadge status={b.paymentStatus} />
                </td>
                <td className="py-3 px-4 font-mono tabular-nums font-semibold">
                  {formatCurrency(b.totalCents)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardShell>
  );
}
