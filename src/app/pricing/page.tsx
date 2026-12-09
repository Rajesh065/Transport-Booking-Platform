import React from "react";
import Link from "next/link";
import { Check } from "lucide-react";

const PLANS = [
  {
    name: "Passenger & Commuter",
    price: "$0",
    period: "pay-per-seat",
    features: [
      "Live corridor & schedule search",
      "Digital boarding passes & trip milestones",
      "Promo code validation at checkout",
      "Support ticket & refund escalation",
    ],
    cta: "Create Passenger Account",
    href: "/signup",
  },
  {
    name: "Corporate Charter Tier",
    price: "$299",
    period: "per month",
    highlighted: true,
    features: [
      "Dedicated corporate account discount tier",
      "Multi-line-item charter quote versioning",
      "Assigned Charter Advisor & priority bay",
      "Consolidated invoicing & trip audit logs",
    ],
    cta: "Try Demo Console",
    href: "/login",
  },
  {
    name: "Transit Operator Enterprise",
    price: "Custom",
    period: "multi-hub fleet",
    features: [
      "5-role RBAC & regional hub scoping",
      "Global tax, cancellation & commission rules",
      "Escrow & dispatcher payout ledger",
      "DEV_OUTBOX / SMTP & security audit trail",
    ],
    cta: "Contact Sales",
    href: "/contact",
  },
];

export default function PricingPage() {
  return (
    <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14 space-y-10">
      <div className="max-w-2xl">
        <span className="text-xs font-mono uppercase tracking-wider text-[#0D9488] font-semibold">
          Pricing &amp; Sandbox Plans
        </span>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#0F2942] mt-1">
          Transparent Plans for Travelers &amp; Fleet Operators
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {PLANS.map((plan) => (
          <div
            key={plan.name}
            className={`p-7 rounded-2xl border flex flex-col justify-between ${
              plan.highlighted
                ? "bg-[#0F2942] text-white border-[#0F2942] shadow-lg"
                : "bg-white text-[#0F172A] border-slate-200"
            }`}
          >
            <div>
              <h2 className="text-lg font-bold">{plan.name}</h2>
              <div className="mt-4 flex items-baseline gap-2">
                <span className="text-3xl font-mono font-bold tabular-nums">{plan.price}</span>
                <span className={`text-xs ${plan.highlighted ? "text-slate-300" : "text-slate-500"}`}>
                  {plan.period}
                </span>
              </div>
              <ul className="mt-6 space-y-3 text-sm">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-[#0D9488] shrink-0 mt-0.5" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
            <Link
              href={plan.href}
              className={`mt-8 block text-center py-2.5 px-4 rounded-lg text-sm font-medium ${
                plan.highlighted
                  ? "bg-[#0D9488] text-white hover:bg-[#0F766E]"
                  : "bg-[#0F2942] text-white hover:bg-[#1A3B5C]"
              }`}
            >
              {plan.cta}
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
