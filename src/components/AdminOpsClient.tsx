"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ROLES, Role } from "@/lib/constants";

interface TicketItem {
  id: string;
  ticketNumber: string;
  subject: string;
  category: string;
  status: string;
  user: { name: string; email: string };
}

interface HubItem {
  id: string;
  code: string;
  name: string;
  isActive: boolean;
}

export function AdminOpsClient({
  tickets,
  hubs,
}: {
  tickets: TicketItem[];
  hubs: HubItem[];
}) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("MeridianDemo2026!");
  const [role, setRole] = useState<Role>("DISPATCHER");
  const [hubId, setHubId] = useState(hubs[0]?.id ?? "");
  const [msg, setMsg] = useState<string | null>(null);

  async function handleProvision(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password, role, hubId: hubId || undefined }),
    });
    const data = await res.json();
    if (!res.ok) {
      setMsg(data.error ?? "Failed to provision user");
      return;
    }
    setMsg(`Provisioned ${data.user.email} as ${data.user.role}`);
    setName("");
    setEmail("");
    router.refresh();
  }

  async function resolveTicket(id: string) {
    await fetch(`/api/tickets/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: "RESOLVED",
        resolutionNote: "Resolved by Transit Ops Admin",
      }),
    });
    router.refresh();
  }

  async function toggleHub(id: string, current: boolean) {
    await fetch("/api/admin/hubs", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ hubId: id, isActive: !current }),
    });
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <h2 className="text-lg font-bold text-[#0F2942] mb-3">
            Provision Dispatcher / Manager / Client
          </h2>
          {msg && (
            <div className="mb-3 p-2.5 rounded-lg bg-teal-50 border border-teal-200 text-teal-800 text-xs">
              {msg}
            </div>
          )}
          <form onSubmit={handleProvision} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
              <input
                type="email"
                required
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as Role)}
                className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
              >
                {ROLES.filter((r) => r !== "OWNER" && r !== "ADMIN").map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
              <select
                value={hubId}
                onChange={(e) => setHubId(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
              >
                {hubs.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.code}
                  </option>
                ))}
              </select>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#0F2942] text-white text-xs font-medium hover:bg-[#1A3B5C]"
            >
              Provision User
            </button>
          </form>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <h2 className="text-lg font-bold text-[#0F2942] mb-3">Transit Hub Moderation</h2>
          <div className="space-y-2.5">
            {hubs.map((h) => (
              <div
                key={h.id}
                className="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200 flex items-center justify-between text-sm"
              >
                <div>
                  <span className="font-mono font-bold text-[#0F2942]">{h.code}</span>
                  <span className="ml-2 text-slate-600">{h.name}</span>
                </div>
                <button
                  type="button"
                  onClick={() => toggleHub(h.id, h.isActive)}
                  className={`px-3 py-1 rounded-lg text-xs font-mono font-medium ${
                    h.isActive
                      ? "bg-teal-50 text-teal-800 border border-teal-200"
                      : "bg-slate-200 text-slate-700"
                  }`}
                >
                  {h.isActive ? "ACTIVE" : "PAUSED"}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <h2 className="text-lg font-bold text-[#0F2942] mb-3">
          Refund, Delay &amp; Support Disputes
        </h2>
        <div className="space-y-2.5">
          {tickets.map((t) => (
            <div
              key={t.id}
              className="p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm"
            >
              <div>
                <span className="font-mono font-bold text-[#0F2942]">{t.ticketNumber}</span>
                <span className="ml-2 font-medium">{t.subject}</span>
                <div className="text-xs text-slate-500 mt-0.5">
                  {t.user.name} ({t.user.email}) · {t.category} · Status: {t.status}
                </div>
              </div>
              {t.status !== "RESOLVED" && (
                <button
                  type="button"
                  onClick={() => resolveTicket(t.id)}
                  className="px-3 py-1.5 rounded-lg bg-[#0D9488] text-white text-xs font-medium hover:bg-[#0F766E] shrink-0"
                >
                  Mark Resolved
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
