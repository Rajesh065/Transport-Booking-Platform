import React from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { DashboardShell } from "@/components/DashboardShell";
import { AdminOpsClient } from "@/components/AdminOpsClient";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (user.role !== "ADMIN" && user.role !== "OWNER") redirect("/access-denied");

  const [hubs, tickets, usersCount, corridorsCount] = await Promise.all([
    prisma.transitHub.findMany({ orderBy: { code: "asc" } }),
    prisma.supportTicket.findMany({
      include: { user: { select: { name: true, email: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.user.count(),
    prisma.corridor.count(),
  ]);

  return (
    <DashboardShell
      user={user}
      title="Transit Ops Admin Console"
      subtitle="Hub & corridor moderation, dispatcher/passenger provisioning, and dispute resolution."
    >
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-xl bg-white border border-slate-200">
          <div className="text-xs font-mono uppercase text-slate-500">Transit Hubs</div>
          <div className="mt-2 text-2xl font-mono font-bold tabular-nums text-[#0F2942]">
            {hubs.length}
          </div>
        </div>
        <div className="p-5 rounded-xl bg-white border border-slate-200">
          <div className="text-xs font-mono uppercase text-slate-500">Active Corridors</div>
          <div className="mt-2 text-2xl font-mono font-bold tabular-nums text-[#0D9488]">
            {corridorsCount}
          </div>
        </div>
        <div className="p-5 rounded-xl bg-white border border-slate-200">
          <div className="text-xs font-mono uppercase text-slate-500">Registered Users</div>
          <div className="mt-2 text-2xl font-mono font-bold tabular-nums text-[#0F2942]">
            {usersCount}
          </div>
        </div>
      </div>

      <AdminOpsClient
        hubs={hubs.map((h) => ({ id: h.id, code: h.code, name: h.name, isActive: h.isActive }))}
        tickets={tickets.map((t) => ({
          id: t.id,
          ticketNumber: t.ticketNumber,
          subject: t.subject,
          category: t.category,
          status: t.status,
          user: { name: t.user.name, email: t.user.email },
        }))}
      />
    </DashboardShell>
  );
}
