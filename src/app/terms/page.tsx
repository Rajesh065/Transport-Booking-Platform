import React from "react";

export default function TermsPage() {
  return (
    <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14">
      <div className="max-w-3xl mx-auto bg-white p-8 rounded-2xl border border-slate-200 space-y-4">
        <h1 className="text-3xl font-bold text-[#0F2942]">Terms &amp; Conditions</h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          All bookings, charter quotes, and tariff rules on Meridian Transit are subject to
          server-verified pricing, hub capacity, and regional dispatch governance.
        </p>
        <p className="text-sm text-slate-600 leading-relaxed">
          Late cancellations may incur the configured platform cancellation fee percentage.
          Sandbox payment states are provided for demonstration and QA verification.
        </p>
      </div>
    </div>
  );
}
