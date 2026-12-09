import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bus,
  CheckCircle2,
  Clock,
  MapPin,
  Shield,
  Sparkles,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { RouteSearchWidget, ScheduleItem } from "@/components/RouteSearchWidget";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const schedulesRaw = await prisma.schedule.findMany({
    where: {
      status: { in: ["SCHEDULED", "BOARDING"] },
      availableSeats: { gt: 0 },
    },
    include: {
      corridor: {
        include: { originHub: true, destHub: true },
      },
      vehicle: true,
    },
    orderBy: { departureAt: "asc" },
    take: 6,
  });

  const initialSchedules: ScheduleItem[] = schedulesRaw.map((s) => ({
    id: s.id,
    routeCode: s.routeCode,
    departureAt: s.departureAt.toISOString(),
    arrivalAt: s.arrivalAt.toISOString(),
    availableSeats: s.availableSeats,
    totalSeats: s.totalSeats,
    fareCents: s.fareCents,
    status: s.status,
    corridor: {
      id: s.corridor.id,
      code: s.corridor.code,
      name: s.corridor.name,
      estDurationMin: s.corridor.estDurationMin,
      distanceKm: s.corridor.distanceKm,
      originHub: {
        code: s.corridor.originHub.code,
        city: s.corridor.originHub.city,
        name: s.corridor.originHub.name,
      },
      destHub: {
        code: s.corridor.destHub.code,
        city: s.corridor.destHub.city,
        name: s.corridor.destHub.name,
      },
    },
    vehicle: {
      unitCode: s.vehicle.unitCode,
      model: s.vehicle.model,
      category: s.vehicle.category,
    },
  }));

  return (
    <div className="w-full">
      {/* Hero Section */}
      <section className="w-full bg-[#0F2942] text-white border-b border-slate-800">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-mono text-[#2DD4BF]">
              <Clock className="w-3.5 h-3.5 text-[#F59E0B]" />
              <span>98.4% ON-TIME INTERCITY DISPATCH</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-[1.12]">
              Unified Intercity Booking, Fleet Dispatch &amp; Charter Operations
            </h1>

            <p className="text-slate-300 text-base sm:text-lg max-w-2xl leading-relaxed">
              Reserve express corridor seats, coordinate multi-coach corporate charters,
              and govern fleet utilization from a single role-scoped operations platform.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/signup"
                className="px-5 py-3 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white font-medium text-sm inline-flex items-center gap-2 transition-colors"
              >
                <span>Book or Request Charter</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/login"
                className="px-5 py-3 rounded-lg bg-white/10 hover:bg-white/15 text-white font-medium text-sm border border-white/20 transition-colors"
              >
                Demo Role Consoles
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-4">
            <div className="p-5 rounded-xl bg-white/5 border border-white/10">
              <div className="text-xs font-mono text-slate-400 uppercase">Active Hubs</div>
              <div className="mt-2 text-3xl font-mono font-bold tabular-nums text-white">
                04
              </div>
              <div className="mt-1 text-xs text-[#2DD4BF]">NYC · BOS · DC · CHI</div>
            </div>
            <div className="p-5 rounded-xl bg-white/5 border border-white/10">
              <div className="text-xs font-mono text-slate-400 uppercase">Fleet Units</div>
              <div className="mt-2 text-3xl font-mono font-bold tabular-nums text-white">
                56<span className="text-lg text-slate-400">-seat</span>
              </div>
              <div className="mt-1 text-xs text-[#F59E0B]">Motorcoach &amp; Executive</div>
            </div>
            <div className="p-5 rounded-xl bg-white/5 border border-white/10">
              <div className="text-xs font-mono text-slate-400 uppercase">Quote Engine</div>
              <div className="mt-2 text-3xl font-mono font-bold tabular-nums text-white">
                &lt; 2m
              </div>
              <div className="mt-1 text-xs text-slate-300">Server-verified pricing</div>
            </div>
            <div className="p-5 rounded-xl bg-white/5 border border-white/10">
              <div className="text-xs font-mono text-slate-400 uppercase">RBAC Governance</div>
              <div className="mt-2 text-3xl font-mono font-bold tabular-nums text-white">
                5 Roles
              </div>
              <div className="mt-1 text-xs text-[#2DD4BF]">Corridor-scoped APIs</div>
            </div>
          </div>
        </div>
      </section>

      {/* Live Route Search */}
      <section className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 -mt-8 relative z-10">
        <RouteSearchWidget initialSchedules={initialSchedules} />
      </section>

      {/* Core Operational Modules */}
      <section className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-xs font-mono uppercase tracking-wider text-[#0D9488] font-semibold">
              Platform Architecture
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0F2942] mt-1">
              Built for Transit Operators &amp; Corporate Travel Teams
            </h2>
          </div>
          <Link
            href="/solutions"
            className="text-sm font-medium text-[#0D9488] hover:text-[#0F766E] inline-flex items-center gap-1"
          >
            Explore all 5 modules <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            {
              icon: Bus,
              title: "Route & Seat Inventory",
              desc: "Real-time seat availability across intercity schedules with automatic decrement on sandbox confirmation.",
            },
            {
              icon: Sparkles,
              title: "Charter & Group Pipeline",
              desc: "End-to-end stage progression from REQUESTED through ROUTE_ASSIGNED, QUOTED, CONFIRMED, and IN_TRANSIT.",
            },
            {
              icon: MapPin,
              title: "Fleet & Driver Dispatch",
              desc: "Assign motorcoaches, sprinters, and CDL-verified drivers per hub with live check-in logging.",
            },
            {
              icon: CheckCircle2,
              title: "Dynamic Fare & Tariff Engine",
              desc: "Server-verified subtotals, corporate & promo discount caps, taxes, cancellation fees, and commissions.",
            },
            {
              icon: Shield,
              title: "5-Role RBAC & Audit Trail",
              desc: "Strict corridor & ownership scoping across Owner, Admin, Manager, Dispatcher, and Client portals.",
            },
            {
              icon: Clock,
              title: "Boarding Passes & Milestones",
              desc: "Passengers receive digital itineraries, trip milestones, and one-click support escalation.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="p-6 rounded-xl bg-white border border-slate-200 hover:border-[#0D9488]/50 transition-colors"
            >
              <div className="w-10 h-10 rounded-lg bg-[#F1F5F9] text-[#0F2942] flex items-center justify-center mb-4">
                <item.icon className="w-5 h-5 text-[#0D9488]" />
              </div>
              <h3 className="font-semibold text-[#0F2942] text-lg">{item.title}</h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
