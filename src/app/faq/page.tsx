import React from "react";

const FAQS = [
  {
    q: "How does public registration assign user roles?",
    a: "Public registration via /signup always assigns the CLIENT role. Elevated operational roles (DISPATCHER, MANAGER, ADMIN, OWNER) are provisioned strictly by authorized administrators.",
  },
  {
    q: "How are charter quotes and seat fares calculated?",
    a: "All subtotals, corporate/promo discounts (capped by the global maxDiscountPct rule), taxes, cancellation fees, and dispatcher commissions are calculated and verified server-side.",
  },
  {
    q: "How do emails work in the sandbox environment?",
    a: "When SMTP credentials are not configured, Meridian Transit persists all verification, password reset, quote, and booking emails to the DEV_OUTBOX table for full auditability.",
  },
  {
    q: "What happens during sandbox payment checkout?",
    a: "Clients can test succeeded, failed, and cancelled payment outcomes on /bookings/[id]. Succeeded payments confirm the booking, decrement seat inventory, and create an escrow payout record.",
  },
];

export default function FaqPage() {
  return (
    <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14">
      <div className="max-w-3xl mx-auto space-y-8">
        <div>
          <span className="text-xs font-mono uppercase tracking-wider text-[#0D9488] font-semibold">
            Frequently Asked Questions
          </span>
          <h1 className="text-3xl font-bold text-[#0F2942] mt-1">Platform &amp; Booking FAQ</h1>
        </div>
        <div className="space-y-4">
          {FAQS.map((item) => (
            <div key={item.q} className="p-6 rounded-xl bg-white border border-slate-200">
              <h2 className="font-semibold text-[#0F2942]">{item.q}</h2>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">{item.a}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
