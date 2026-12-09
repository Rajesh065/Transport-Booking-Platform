import React from "react";
import { prisma } from "@/lib/prisma";
import { formatCurrency, formatDuration } from "@/lib/constants";
import { MapPin, ArrowRight } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function CorridorsPage() {
  const hubs = await prisma.transitHub.findMany({ orderBy: { code: "asc" } });
  const corridors = await prisma.corridor.findMany({
    include: { originHub: true, destHub: true },
    orderBy: { code: "asc" },
  });

  return (
    <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14 space-y-12">
      <div>
        <span className="text-xs font-mono uppercase tracking-wider text-[#0D9488] font-semibold">
          Network Coverage
        </span>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#0F2942] mt-1">
          Transit Hubs &amp; Active Corridors
        </h1>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {hubs.map((hub) => (
          <div key={hub.id} className="p-5 rounded-xl bg-white border border-slate-200">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-[#0F2942] text-white">
                {hub.code}
              </span>
              <span className="text-xs font-mono text-[#0D9488]">{hub.region}</span>
            </div>
            <h2 className="font-semibold text-[#0F2942] mt-3">{hub.name}</h2>
            <p className="text-xs text-slate-500 mt-1 flex items-start gap-1">
              <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#D97706]" />
              <span>{hub.address}</span>
            </p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#F1F5F9] border-b border-slate-200 text-xs font-mono uppercase text-slate-600">
              <th className="py-3.5 px-5">Code</th>
              <th className="py-3.5 px-5">Corridor</th>
              <th className="py-3.5 px-5">Route</th>
              <th className="py-3.5 px-5">Distance</th>
              <th className="py-3.5 px-5">Est. Duration</th>
              <th className="py-3.5 px-5">Base Fare</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 text-sm">
            {corridors.map((c) => (
              <tr key={c.id} className="hover:bg-slate-50">
                <td className="py-3.5 px-5 font-mono font-semibold text-[#0F2942]">{c.code}</td>
                <td className="py-3.5 px-5 font-medium">{c.name}</td>
                <td className="py-3.5 px-5 text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                    {c.originHub.city} <ArrowRight className="w-3.5 h-3.5" /> {c.destHub.city}
                  </span>
                </td>
                <td className="py-3.5 px-5 font-mono tabular-nums">{c.distanceKm} km</td>
                <td className="py-3.5 px-5 font-mono tabular-nums">
                  {formatDuration(c.estDurationMin)}
                </td>
                <td className="py-3.5 px-5 font-mono tabular-nums font-semibold text-[#0D9488]">
                  {formatCurrency(c.baseFareCents)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
