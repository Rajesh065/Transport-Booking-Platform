import React from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { DashboardShell } from "@/components/DashboardShell";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const profile = await prisma.user.findUnique({
    where: { id: user.id },
    include: { hub: true },
  });

  return (
    <DashboardShell
      user={user}
      title="User Profile"
      subtitle="Identity, role assignment, and hub scope details."
    >
      <div className="bg-white rounded-2xl border border-slate-200 p-6 max-w-2xl space-y-4 text-sm">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <div className="text-xs text-slate-500">Full Name</div>
            <div className="font-semibold text-[#0F2942]">{profile?.name}</div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Email</div>
            <div className="font-mono">{profile?.email}</div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Role</div>
            <div className="font-mono font-bold text-[#0D9488]">{profile?.role}</div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Assigned Hub</div>
            <div className="font-mono">{profile?.hub?.code ?? "Global"}</div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Company</div>
            <div>{profile?.company ?? "—"}</div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Email Verified</div>
            <div className="font-mono">{profile?.emailVerified ? "YES" : "PENDING"}</div>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
