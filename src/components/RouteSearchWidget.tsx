"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, ArrowRight, Clock, Users, Bus, ShieldCheck } from "lucide-react";
import { formatCurrency, formatDuration } from "@/lib/constants";

export interface ScheduleItem {
  id: string;
  routeCode: string;
  departureAt: string;
  arrivalAt: string;
  availableSeats: number;
  totalSeats: number;
  fareCents: number;
  status: string;
  corridor: {
    id: string;
    code: string;
    name: string;
    estDurationMin: number;
    distanceKm: number;
    originHub: { code: string; city: string; name: string };
    destHub: { code: string; city: string; name: string };
  };
  vehicle: {
    unitCode: string;
    model: string;
    category: string;
  };
}

export function RouteSearchWidget({
  initialSchedules,
}: {
  initialSchedules: ScheduleItem[];
}) {
  const [origin, setOrigin] = useState("");
  const [dest, setDest] = useState("");
  const [seats, setSeats] = useState(1);
  const [schedules, setSchedules] = useState<ScheduleItem[]>(initialSchedules);
  const [loading, setLoading] = useState(false);
  const [bookingMsg, setBookingMsg] = useState<string | null>(null);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const router = useRouter();

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setBookingError(null);
    setBookingMsg(null);
    try {
      const params = new URLSearchParams();
      if (origin.trim()) params.set("origin", origin.trim());
      if (dest.trim()) params.set("dest", dest.trim());
      params.set("seats", String(seats));
      const res = await fetch(`/api/routes/search?${params.toString()}`);
      const data = await res.json();
      setSchedules(data.schedules ?? []);
    } catch {
      setBookingError("Unable to search schedules right now.");
    } finally {
      setLoading(false);
    }
  }

  async function handleBookSeat(sched: ScheduleItem) {
    setBookingError(null);
    setBookingMsg(null);
    const res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "SEAT",
        corridorId: sched.corridor.id,
        scheduleId: sched.id,
        passengerCount: seats,
        departureDate: sched.departureAt,
      }),
    });

    if (res.status === 401) {
      router.push("/login");
      return;
    }

    const data = await res.json();
    if (!res.ok) {
      setBookingError(data.error ?? "Could not create booking.");
      return;
    }

    setBookingMsg(`Booking ${data.booking.referenceCode} created! Redirecting...`);
    router.push(`/bookings/${data.booking.id}`);
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-lg overflow-hidden">
      <div className="bg-[#0F2942] px-6 py-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-white font-semibold text-base">
            Live Corridor &amp; Schedule Search
          </h2>
          <p className="text-slate-300 text-xs">
            Real-time seat inventory, coach assignments &amp; instant fare verification
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs font-mono text-[#2DD4BF] bg-white/10 px-3 py-1 rounded-full">
          <span className="w-2 h-2 rounded-full bg-[#2DD4BF] animate-pulse" />
          DISPATCH LIVE
        </span>
      </div>

      <form
        onSubmit={handleSearch}
        className="p-5 bg-[#F1F5F9] border-b border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
      >
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Origin Hub or City
          </label>
          <input
            type="text"
            value={origin}
            onChange={(e) => setOrigin(e.target.value)}
            placeholder="e.g. New York, NYC-PENN, Boston"
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Destination Hub or City
          </label>
          <input
            type="text"
            value={dest}
            onChange={(e) => setDest(e.target.value)}
            placeholder="e.g. Boston, Washington, NYC"
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Passengers
          </label>
          <input
            type="number"
            min={1}
            max={56}
            value={seats}
            onChange={(e) => setSeats(Math.max(1, Number(e.target.value) || 1))}
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
          />
        </div>
        <div className="flex items-end">
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white font-medium text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
          >
            <Search className="w-4 h-4" />
            <span>{loading ? "Searching..." : "Search Schedules"}</span>
          </button>
        </div>
      </form>

      {bookingError && (
        <div className="mx-5 mt-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-sm">
          {bookingError}
        </div>
      )}
      {bookingMsg && (
        <div className="mx-5 mt-4 p-3 rounded-lg bg-teal-50 border border-teal-200 text-teal-800 text-sm">
          {bookingMsg}
        </div>
      )}

      <div className="divide-y divide-slate-200">
        {schedules.length === 0 ? (
          <div className="p-8 text-center text-slate-500 text-sm">
            No scheduled departures match your filters. Try clearing origin/destination or requesting a custom charter.
          </div>
        ) : (
          schedules.map((sched) => {
            const dep = new Date(sched.departureAt);
            const arr = new Date(sched.arrivalAt);
            const fmtTime = (d: Date) =>
              `${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")} UTC`;
            return (
              <div
                key={sched.id}
                className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-slate-50 transition-colors"
              >
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="shrink-0">
                    <span className="inline-block font-mono text-xs font-semibold px-2.5 py-1 rounded bg-[#0F2942] text-white">
                      {sched.routeCode}
                    </span>
                    <span
                      className={`ml-2 inline-block font-mono text-[11px] px-2 py-0.5 rounded border ${
                        sched.status === "BOARDING"
                          ? "bg-amber-50 text-amber-800 border-amber-300"
                          : "bg-teal-50 text-teal-800 border-teal-200"
                      }`}
                    >
                      {sched.status}
                    </span>
                  </div>

                  <div>
                    <div className="flex items-center gap-2 font-semibold text-[#0F172A]">
                      <span>{sched.corridor.originHub.city}</span>
                      <ArrowRight className="w-4 h-4 text-slate-400" />
                      <span>{sched.corridor.destHub.city}</span>
                    </div>
                    <div className="text-xs text-slate-500 flex flex-wrap items-center gap-x-4 gap-y-1 mt-1">
                      <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                        <Clock className="w-3.5 h-3.5 text-[#D97706]" />
                        {fmtTime(dep)} → {fmtTime(arr)} (
                        {formatDuration(sched.corridor.estDurationMin)})
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Bus className="w-3.5 h-3.5 text-[#0D9488]" />
                        {sched.vehicle.model} ({sched.vehicle.unitCode})
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                        <Users className="w-3.5 h-3.5 text-slate-400" />
                        {sched.availableSeats}/{sched.totalSeats} seats left
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between lg:justify-end gap-4 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-100">
                  <div className="text-left lg:text-right">
                    <div className="font-mono tabular-nums text-lg font-bold text-[#0F2942]">
                      {formatCurrency(sched.fareCents)}
                    </div>
                    <div className="text-[11px] text-slate-500 flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3 text-[#0D9488]" />
                      per passenger
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleBookSeat(sched)}
                    className="px-4 py-2.5 rounded-lg bg-[#0F2942] hover:bg-[#1A3B5C] text-white text-sm font-medium transition-colors shrink-0"
                  >
                    Book {seats > 1 ? `${seats} Seats` : "Seat"}
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
