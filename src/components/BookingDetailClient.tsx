"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  BookingStage,
  formatCurrency,
  QUOTE_LINE_CATEGORIES,
  Role,
  VALID_STAGE_TRANSITIONS,
} from "@/lib/constants";
import { StageBadge } from "./StageBadge";

interface BookingDetailProps {
  booking: {
    id: string;
    referenceCode: string;
    type: string;
    stage: string;
    paymentStatus: string;
    passengerCount: number;
    departureDate: string;
    originAddress: string | null;
    destAddress: string | null;
    notes: string | null;
    subtotalCents: number;
    discountCents: number;
    taxCents: number;
    totalCents: number;
    commissionCents: number;
    vehicleId: string | null;
    driverId: string | null;
    corridor: {
      code: string;
      name: string;
      originHub: { code: string; city: string; name: string };
      destHub: { code: string; city: string; name: string };
    };
    client: { name: string; email: string; company: string | null };
    vehicle: { unitCode: string; model: string } | null;
    driver: { name: string; licenseNo: string } | null;
    stageEvents: {
      id: string;
      fromStage: string | null;
      toStage: string;
      note: string | null;
      createdAt: string;
      actor: { name: string; role: string };
    }[];
    quotes: {
      id: string;
      quoteNumber: string;
      version: number;
      status: string;
      totalCents: number;
      subtotalCents: number;
      discountCents: number;
      taxCents: number;
      notes: string | null;
      lineItems: {
        id: string;
        label: string;
        category: string;
        quantity: number;
        unitPriceCents: number;
        totalCents: number;
      }[];
    }[];
    activities: {
      id: string;
      type: string;
      summary: string;
      createdAt: string;
      actor: { name: string };
    }[];
    milestones: {
      id: string;
      title: string;
      status: string;
      scheduledAt: string;
    }[];
  };
  userRole: Role;
  vehicles: { id: string; unitCode: string; model: string }[];
  drivers: { id: string; name: string; licenseNo: string }[];
}

export function BookingDetailClient({
  booking,
  userRole,
  vehicles,
  drivers,
}: BookingDetailProps) {
  const router = useRouter();
  const isOps = userRole !== "CLIENT";
  const canPay = userRole === "CLIENT" || userRole === "OWNER";

  const [selectedVehicle, setSelectedVehicle] = useState(booking.vehicleId ?? "");
  const [selectedDriver, setSelectedDriver] = useState(booking.driverId ?? "");
  const [stageNote, setStageNote] = useState("");
  const [nextStage, setNextStage] = useState<string>(
    VALID_STAGE_TRANSITIONS[booking.stage as BookingStage]?.[0] ?? booking.stage
  );

  // Charter Quote Builder state
  const [quoteLabel, setQuoteLabel] = useState("Motorcoach Charter Base");
  const [quoteCategory, setQuoteCategory] = useState<string>("BASE_CHARTER");
  const [quoteQty, setQuoteQty] = useState(1);
  const [quoteUnitDollars, setQuoteUnitDollars] = useState(1850);
  const [quotePromo, setQuotePromo] = useState("");
  const [promoResult, setPromoResult] = useState<string | null>(null);

  // Activity logger
  const [actType, setActType] = useState("CHECK_IN");
  const [actSummary, setActSummary] = useState("");

  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const allowedTransitions = VALID_STAGE_TRANSITIONS[booking.stage as BookingStage] ?? [];

  async function handleStageUpdate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setFeedback(null);
    const res = await fetch(`/api/bookings/${booking.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        toStage: nextStage,
        note: stageNote || undefined,
        vehicleId: selectedVehicle || undefined,
        driverId: selectedDriver || undefined,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Failed to update booking");
      return;
    }
    setFeedback(`Booking updated to ${data.booking.stage}`);
    router.refresh();
  }

  async function handleCheckPromo() {
    setPromoResult(null);
    if (!quotePromo.trim()) return;
    const res = await fetch("/api/promos/check", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: quotePromo.trim() }),
    });
    const data = await res.json();
    if (!res.ok) {
      setPromoResult(data.error ?? "Invalid promo");
    } else {
      setPromoResult(`Valid: ${data.promo.discountPct}% off (${data.promo.description})`);
    }
  }

  async function handleCreateQuote(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setFeedback(null);
    const res = await fetch(`/api/bookings/${booking.id}/quote`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        validDays: 7,
        promoCode: quotePromo.trim() || undefined,
        lineItems: [
          {
            label: quoteLabel,
            category: quoteCategory,
            quantity: quoteQty,
            unitPriceCents: Math.round(quoteUnitDollars * 100),
          },
        ],
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Failed to create quote");
      return;
    }
    setFeedback(`Quote ${data.quote.quoteNumber} created and sent to client.`);
    router.refresh();
  }

  async function handleSandboxPay(outcome: "succeeded" | "failed" | "cancelled") {
    setError(null);
    setFeedback(null);
    const latestQuoteId = booking.quotes[0]?.id;
    const res = await fetch(`/api/bookings/${booking.id}/pay`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ outcome, quoteId: latestQuoteId }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Payment action failed");
      return;
    }
    setFeedback(`Sandbox payment outcome: ${data.status}`);
    router.refresh();
  }

  async function handleLogActivity(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const res = await fetch(`/api/bookings/${booking.id}/activities`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: actType, summary: actSummary }),
    });
    if (res.ok) {
      setActSummary("");
      router.refresh();
    }
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm">
          {error}
        </div>
      )}
      {feedback && (
        <div className="p-3.5 rounded-xl bg-teal-50 border border-teal-200 text-teal-800 text-sm">
          {feedback}
        </div>
      )}

      {/* Summary Banner */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-sm font-bold px-2.5 py-0.5 rounded bg-[#0F2942] text-white">
              {booking.referenceCode}
            </span>
            <StageBadge status={booking.stage} />
            <StageBadge status={booking.paymentStatus} />
          </div>
          <h1 className="text-2xl font-bold text-[#0F2942] mt-2">
            {booking.corridor.originHub.city} → {booking.corridor.destHub.city} ({booking.type})
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Client: {booking.client.name} ({booking.client.email}) · {booking.passengerCount} pax ·
            Departure: {new Date(booking.departureDate).toLocaleString()}
          </p>
        </div>

        <div className="bg-[#F8FAFC] p-4 rounded-xl border border-slate-200 min-w-[240px] space-y-1 text-sm">
          <div className="flex justify-between text-slate-600">
            <span>Subtotal</span>
            <span className="font-mono tabular-nums">{formatCurrency(booking.subtotalCents)}</span>
          </div>
          <div className="flex justify-between text-[#0D9488]">
            <span>Discount</span>
            <span className="font-mono tabular-nums">-{formatCurrency(booking.discountCents)}</span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>Tax</span>
            <span className="font-mono tabular-nums">{formatCurrency(booking.taxCents)}</span>
          </div>
          <div className="flex justify-between font-bold text-[#0F2942] pt-2 border-t border-slate-200 text-base">
            <span>Total</span>
            <span className="font-mono tabular-nums">{formatCurrency(booking.totalCents)}</span>
          </div>
        </div>
      </div>

      {/* Sandbox Checkout / Acceptance for Client */}
      {canPay && booking.paymentStatus !== "SUCCEEDED" && booking.stage !== "CANCELLED" && (
        <div className="bg-[#0F2942] text-white rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="font-bold text-lg">Sandbox Booking Acceptance &amp; Payment</h2>
            <p className="text-xs text-slate-300 mt-1">
              Simulate payment gateway outcomes to verify booking confirmation and seat inventory updates.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleSandboxPay("succeeded")}
              className="px-4 py-2 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-semibold"
            >
              Simulate Payment Succeeded
            </button>
            <button
              type="button"
              onClick={() => handleSandboxPay("failed")}
              className="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold"
            >
              Simulate Failed
            </button>
            <button
              type="button"
              onClick={() => handleSandboxPay("cancelled")}
              className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold"
            >
              Cancel Booking
            </button>
          </div>
        </div>
      )}

      {/* Operations Dispatch Controls */}
      {isOps && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form
            onSubmit={handleStageUpdate}
            className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4"
          >
            <h2 className="text-lg font-bold text-[#0F2942]">
              Dispatch Assignment &amp; Stage Transition
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Assign Vehicle
                </label>
                <select
                  value={selectedVehicle}
                  onChange={(e) => setSelectedVehicle(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  <option value="">-- Select Coach --</option>
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.unitCode} — {v.model}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Assign Driver
                </label>
                <select
                  value={selectedDriver}
                  onChange={(e) => setSelectedDriver(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  <option value="">-- Select Driver --</option>
                  {drivers.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} ({d.licenseNo})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Next Stage
                </label>
                <select
                  value={nextStage}
                  onChange={(e) => setNextStage(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white font-mono"
                >
                  <option value={booking.stage}>{booking.stage} (Current)</option>
                  {allowedTransitions.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Transition Note
                </label>
                <input
                  type="text"
                  value={stageNote}
                  onChange={(e) => setStageNote(e.target.value)}
                  placeholder="Optional dispatch note..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#0F2942] text-white text-sm font-medium hover:bg-[#1A3B5C]"
            >
              Update Dispatch &amp; Stage
            </button>
          </form>

          <form
            onSubmit={handleCreateQuote}
            className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4"
          >
            <h2 className="text-lg font-bold text-[#0F2942]">
              Server-Verified Charter Quote Builder
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={quoteLabel}
                onChange={(e) => setQuoteLabel(e.target.value)}
                placeholder="Line item label"
                className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
              <select
                value={quoteCategory}
                onChange={(e) => setQuoteCategory(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white font-mono"
              >
                {QUOTE_LINE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs text-slate-500 mb-1">Qty</label>
                <input
                  type="number"
                  min={1}
                  value={quoteQty}
                  onChange={(e) => setQuoteQty(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">Unit Price ($)</label>
                <input
                  type="number"
                  min={0}
                  value={quoteUnitDollars}
                  onChange={(e) => setQuoteUnitDollars(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">Promo Check</label>
                <div className="flex gap-1">
                  <input
                    type="text"
                    value={quotePromo}
                    onChange={(e) => setQuotePromo(e.target.value)}
                    placeholder="CHARTER15"
                    className="w-full px-2.5 py-2 rounded-lg border border-slate-300 text-xs font-mono uppercase"
                  />
                  <button
                    type="button"
                    onClick={handleCheckPromo}
                    className="px-2.5 py-2 rounded-lg border border-slate-300 text-xs font-medium"
                  >
                    Check
                  </button>
                </div>
              </div>
            </div>
            {promoResult && <div className="text-xs font-mono text-[#0D9488]">{promoResult}</div>}
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#0D9488] text-white text-sm font-medium hover:bg-[#0F766E]"
            >
              Issue Server-Verified Quote
            </button>
          </form>
        </div>
      )}

      {/* Quotes, Stage Timeline & Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <h2 className="text-base font-bold text-[#0F2942] mb-3">Stage Timeline</h2>
          <div className="space-y-3">
            {booking.stageEvents.map((ev) => (
              <div key={ev.id} className="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-[#0F2942]">{ev.toStage}</span>
                  <span className="text-slate-400">
                    {new Date(ev.createdAt).toLocaleDateString()}
                  </span>
                </div>
                {ev.note && <p className="text-slate-600 mt-1">{ev.note}</p>}
                <div className="text-slate-400 mt-1">
                  By {ev.actor.name} ({ev.actor.role})
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <h2 className="text-base font-bold text-[#0F2942] mb-3">Charter Quotes</h2>
          <div className="space-y-3">
            {booking.quotes.length === 0 ? (
              <p className="text-xs text-slate-500">No charter quotes issued for this booking.</p>
            ) : (
              booking.quotes.map((q) => (
                <div key={q.id} className="p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-[#0F2942]">
                      {q.quoteNumber} (v{q.version})
                    </span>
                    <StageBadge status={q.status} />
                  </div>
                  <div className="space-y-1 border-t border-slate-200 pt-2">
                    {q.lineItems.map((li) => (
                      <div key={li.id} className="flex justify-between text-slate-600">
                        <span>
                          {li.label} × {li.quantity}
                        </span>
                        <span className="font-mono tabular-nums">
                          {formatCurrency(li.totalCents)}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-between font-bold text-[#0D9488] border-t border-slate-200 pt-2">
                    <span>Quote Total</span>
                    <span className="font-mono tabular-nums">{formatCurrency(q.totalCents)}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <h2 className="text-base font-bold text-[#0F2942]">Dispatch Activities</h2>
          {isOps && (
            <form onSubmit={handleLogActivity} className="space-y-2">
              <select
                value={actType}
                onChange={(e) => setActType(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-white font-mono"
              >
                <option value="CHECK_IN">CHECK_IN</option>
                <option value="DISPATCH_NOTE">DISPATCH_NOTE</option>
                <option value="FOLLOW_UP">FOLLOW_UP</option>
                <option value="CALL">CALL</option>
              </select>
              <div className="flex gap-2">
                <input
                  type="text"
                  required
                  value={actSummary}
                  onChange={(e) => setActSummary(e.target.value)}
                  placeholder="Log driver check-in or note..."
                  className="flex-1 px-3 py-1.5 rounded-lg border border-slate-300 text-xs"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-lg bg-[#0F2942] text-white text-xs font-medium"
                >
                  Log
                </button>
              </div>
            </form>
          )}
          <div className="space-y-2.5">
            {booking.activities.map((a) => (
              <div key={a.id} className="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs">
                <div className="font-mono font-bold text-[#0D9488]">{a.type}</div>
                <p className="text-slate-700 mt-1">{a.summary}</p>
                <div className="text-slate-400 mt-1">{a.actor.name}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
