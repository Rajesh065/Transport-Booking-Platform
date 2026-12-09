import React from "react";
import { CreditCard, Mail, Radio, ShieldCheck } from "lucide-react";

export default function IntegrationsPage() {
  return (
    <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14 space-y-10">
      <div className="max-w-2xl">
        <span className="text-xs font-mono uppercase tracking-wider text-[#0D9488] font-semibold">
          GPS &amp; Payment Integrations
        </span>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#0F2942] mt-1">
          Telemetry, Checkout &amp; Notification Connectors
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[
          {
            icon: CreditCard,
            title: "Sandbox Payment Gateway",
            desc: "Simulates succeeded, failed, and cancelled checkout states with atomic seat decrement and escrow payout creation.",
          },
          {
            icon: Radio,
            title: "Fleet Check-In & Telemetry Hooks",
            desc: "Driver terminal check-ins, departure/arrival milestones, and corridor ETA tracking.",
          },
          {
            icon: Mail,
            title: "SMTP & DEV_OUTBOX Relay",
            desc: "Dispatches via configured SMTP in production or persists auditable records to DEV_OUTBOX in sandbox mode.",
          },
          {
            icon: ShieldCheck,
            title: "Audit & Webhook Verification",
            desc: "Every booking state transition, rule update, and payment outcome is recorded in the security audit log.",
          },
        ].map((item) => (
          <div key={item.title} className="p-6 rounded-xl bg-white border border-slate-200">
            <item.icon className="w-6 h-6 text-[#0D9488] mb-3" />
            <h2 className="font-bold text-[#0F2942] text-lg">{item.title}</h2>
            <p className="text-sm text-slate-600 mt-2">{item.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
