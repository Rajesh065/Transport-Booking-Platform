import React from "react";
import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { DashboardShell } from "@/components/DashboardShell";

export const dynamic = "force-dynamic";

export default async function NotificationsPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const notifications = await prisma.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });

  return (
    <DashboardShell
      user={user}
      title="Notifications"
      subtitle="Dispatch alerts, charter quote updates, and trip milestone notices."
    >
      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
        {notifications.length === 0 ? (
          <p className="text-sm text-slate-500">You have no notifications.</p>
        ) : (
          notifications.map((n) => (
            <div
              key={n.id}
              className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200 flex items-center justify-between gap-4"
            >
              <div>
                <div className="font-semibold text-sm text-[#0F2942]">{n.title}</div>
                <div className="text-xs text-slate-600 mt-0.5">{n.message}</div>
              </div>
              {n.link && (
                <Link
                  href={n.link}
                  className="text-xs font-medium text-[#0D9488] hover:underline shrink-0"
                >
                  View →
                </Link>
              )}
            </div>
          ))
        )}
      </div>
    </DashboardShell>
  );
}
