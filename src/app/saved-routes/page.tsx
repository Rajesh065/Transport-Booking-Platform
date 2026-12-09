import React from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { formatCurrency } from "@/lib/constants";
import { DashboardShell } from "@/components/DashboardShell";

export const dynamic = "force-dynamic";

export default async function SavedRoutesPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const saved = await prisma.savedRoute.findMany({
    where: { userId: user.id },
    include: { corridor: { include: { originHub: true, destHub: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <DashboardShell
      user={user}
      title="Saved Routes & Accounts"
      subtitle="Frequently traveled intercity corridors and preferred departure windows."
    >
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {saved.length === 0 ? (
          <div className="col-span-full bg-white rounded-2xl border border-slate-200 p-8 text-sm text-slate-500">
            No saved routes yet.
          </div>
        ) : (
          saved.map((item) => (
            <div key={item.id} className="bg-white rounded-2xl border border-slate-200 p-5">
              <div className="font-mono text-xs text-[#0D9488] font-bold">
                {item.corridor.code}
              </div>
              <h2 className="font-bold text-[#0F2942] mt-1">{item.label}</h2>
              <p className="text-sm text-slate-600 mt-1">
                {item.corridor.originHub.city} → {item.corridor.destHub.city}
              </p>
              <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-mono">
                <span>Preferred: {item.preferredTime ?? "Any"}</span>
                <span className="font-bold text-[#0F2942]">
                  {formatCurrency(item.corridor.baseFareCents)}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </DashboardShell>
  );
}
