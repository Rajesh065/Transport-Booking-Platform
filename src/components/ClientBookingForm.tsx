"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";

interface CorridorOption {
  id: string;
  code: string;
  name: string;
}

export function ClientBookingForm({ corridors }: { corridors: CorridorOption[] }) {
  const [type, setType] = useState<"CHARTER" | "SEAT">("CHARTER");
  const [corridorId, setCorridorId] = useState(corridors[0]?.id ?? "");
  const [passengerCount, setPassengerCount] = useState(20);
  const [departureDate, setDepartureDate] = useState(
    new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString().slice(0, 16)
  );
  const [promoCode, setPromoCode] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          corridorId,
          passengerCount,
          departureDate: new Date(departureDate).toISOString(),
          promoCode: promoCode.trim() || undefined,
          notes: notes.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to create booking");
        return;
      }
      router.push(`/bookings/${data.booking.id}`);
      router.refresh();
    } catch {
      setError("Network error while creating booking.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6">
      <h2 className="text-lg font-bold text-[#0F2942] mb-1">
        Request New Charter or Seat Booking
      </h2>
      <p className="text-xs text-slate-500 mb-4">
        Server-verified fares with optional promo code (try <span className="font-mono">TRANSIT10</span> or <span className="font-mono">CHARTER15</span>).
      </p>

      {error && (
        <div className="mb-3 p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs">
          {error}
        </div>
      )}

      <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <select
          value={type}
          onChange={(e) => setType(e.target.value as "CHARTER" | "SEAT")}
          className="px-3 py-2.5 rounded-lg border border-slate-300 text-sm bg-white"
        >
          <option value="CHARTER">Group Charter</option>
          <option value="SEAT">Corridor Seat</option>
        </select>

        <select
          value={corridorId}
          onChange={(e) => setCorridorId(e.target.value)}
          className="px-3 py-2.5 rounded-lg border border-slate-300 text-sm bg-white"
        >
          {corridors.map((c) => (
            <option key={c.id} value={c.id}>
              {c.code} — {c.name}
            </option>
          ))}
        </select>

        <input
          type="number"
          min={1}
          max={200}
          value={passengerCount}
          onChange={(e) => setPassengerCount(Math.max(1, Number(e.target.value) || 1))}
          placeholder="Passengers"
          className="px-3 py-2.5 rounded-lg border border-slate-300 text-sm font-mono tabular-nums"
        />

        <input
          type="datetime-local"
          value={departureDate}
          onChange={(e) => setDepartureDate(e.target.value)}
          className="px-3 py-2.5 rounded-lg border border-slate-300 text-sm font-mono"
        />

        <input
          type="text"
          value={promoCode}
          onChange={(e) => setPromoCode(e.target.value)}
          placeholder="Promo (optional)"
          className="px-3 py-2.5 rounded-lg border border-slate-300 text-sm font-mono uppercase"
        />

        <input
          type="text"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Pickup address, Wi-Fi, luggage bay or special notes..."
          className="sm:col-span-2 lg:col-span-4 px-3 py-2.5 rounded-lg border border-slate-300 text-sm"
        />

        <button
          type="submit"
          disabled={loading}
          className="py-2.5 px-4 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white text-sm font-medium disabled:opacity-60"
        >
          {loading ? "Submitting..." : "Submit Request"}
        </button>
      </form>
    </div>
  );
}
