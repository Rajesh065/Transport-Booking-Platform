import React from "react";
import Link from "next/link";
import { Bus, FileSpreadsheet, Gauge, Layers, Route } from "lucide-react";

const MODULES = [
  {
    icon: Route,
    title: "Route & Seat Inventory",
    code: "MOD-01",
    desc: "Live intercity schedule search, seat-capacity tracking, and atomic seat decrement upon sandbox booking confirmation.",
  },
  {
    icon: Layers,
    title: "Charter & Group Booking Pipeline",
    code: "MOD-02",
    desc: "Deterministic stage progression from REQUESTED through ROUTE_ASSIGNED, QUOTED, CONFIRMED, IN_TRANSIT, and COMPLETED.",
  },
  {
    icon: Bus,
    title: "Fleet & Driver Dispatch",
    code: "MOD-03",
    desc: "Hub-scoped vehicle and CDL-driver assignment, terminal check-in logging, and manager-approved route overrides.",
  },
  {
    icon: Gauge,
    title: "Dynamic Fare & Tariff Engine",
    code: "MOD-04",
    desc: "Server-side calculation of subtotals, corporate & promo discounts subject to global caps, taxes, cancellation fees, and commissions.",
  },
  {
    icon: FileSpreadsheet,
    title: "Charter Quote & Ticket Builder",
    code: "MOD-05",
    desc: "Multi-line-item charter quote versioning, client quote acceptance, digital boarding passes, and trip milestones.",
  },
];

export default function SolutionsPage() {
  return (
    <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14 space-y-10">
      <div className="max-w-3xl">
        <span className="text-xs font-mono uppercase tracking-wider text-[#0D9488] font-semibold">
          Transport Modules &amp; Solutions
        </span>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#0F2942] mt-1">
          Five Integrated Transit Operations Modules
        </h1>
        <p className="text-slate-600 mt-3">
          Designed for transit directors, regional hub managers, dispatchers, and corporate travelers.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {MODULES.map((m) => (
          <div key={m.code} className="p-6 rounded-xl bg-white border border-slate-200 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 rounded-lg bg-[#F1F5F9] flex items-center justify-center">
                  <m.icon className="w-5 h-5 text-[#0D9488]" />
                </div>
                <span className="font-mono text-xs text-slate-500">{m.code}</span>
              </div>
              <h2 className="text-lg font-bold text-[#0F2942]">{m.title}</h2>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">{m.desc}</p>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-100">
              <Link href="/login" className="text-xs font-medium text-[#0D9488] hover:underline">
                Launch in Demo Console →
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
