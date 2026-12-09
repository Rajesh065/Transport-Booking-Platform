import React from "react";

const STAGE_STYLES: Record<string, string> = {
  REQUESTED: "bg-slate-100 text-slate-700 border-slate-300",
  ROUTE_ASSIGNED: "bg-sky-50 text-sky-800 border-sky-200",
  QUOTED: "bg-amber-50 text-amber-800 border-amber-200",
  CONFIRMED: "bg-teal-50 text-teal-800 border-teal-200",
  IN_TRANSIT: "bg-indigo-50 text-indigo-800 border-indigo-200",
  COMPLETED: "bg-emerald-50 text-emerald-800 border-emerald-200",
  CANCELLED: "bg-rose-50 text-rose-800 border-rose-200",
  SUCCEEDED: "bg-emerald-50 text-emerald-800 border-emerald-200",
  PENDING: "bg-amber-50 text-amber-800 border-amber-200",
  FAILED: "bg-rose-50 text-rose-800 border-rose-200",
};

export function StageBadge({ status }: { status: string }) {
  const cls =
    STAGE_STYLES[status] ?? "bg-slate-100 text-slate-700 border-slate-200";
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-mono font-medium border ${cls}`}
    >
      {status.replace(/_/g, " ")}
    </span>
  );
}
