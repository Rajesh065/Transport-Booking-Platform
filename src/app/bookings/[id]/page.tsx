import React from "react";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { canViewBooking } from "@/lib/rbac";
import { DashboardShell } from "@/components/DashboardShell";
import { BookingDetailClient } from "@/components/BookingDetailClient";

export const dynamic = "force-dynamic";

export default async function BookingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const { id } = await params;
  const booking = await prisma.booking.findUnique({
    where: { id },
    include: {
      corridor: { include: { originHub: true, destHub: true } },
      client: { select: { name: true, email: true, company: true } },
      vehicle: true,
      driver: true,
      stageEvents: {
        include: { actor: { select: { name: true, role: true } } },
        orderBy: { createdAt: "asc" },
      },
      quotes: {
        include: { lineItems: true },
        orderBy: { version: "desc" },
      },
      activities: {
        include: { actor: { select: { name: true } } },
        orderBy: { createdAt: "desc" },
      },
      milestones: { orderBy: { scheduledAt: "asc" } },
    },
  });

  if (!booking) notFound();
  if (!canViewBooking(user, booking)) redirect("/access-denied");

  const [vehicles, drivers] = await Promise.all([
    prisma.vehicle.findMany({ orderBy: { unitCode: "asc" } }),
    prisma.driver.findMany({ orderBy: { name: "asc" } }),
  ]);

  const serialized = {
    id: booking.id,
    referenceCode: booking.referenceCode,
    type: booking.type,
    stage: booking.stage,
    paymentStatus: booking.paymentStatus,
    passengerCount: booking.passengerCount,
    departureDate: booking.departureDate.toISOString(),
    originAddress: booking.originAddress,
    destAddress: booking.destAddress,
    notes: booking.notes,
    subtotalCents: booking.subtotalCents,
    discountCents: booking.discountCents,
    taxCents: booking.taxCents,
    totalCents: booking.totalCents,
    commissionCents: booking.commissionCents,
    vehicleId: booking.vehicleId,
    driverId: booking.driverId,
    corridor: {
      code: booking.corridor.code,
      name: booking.corridor.name,
      originHub: {
        code: booking.corridor.originHub.code,
        city: booking.corridor.originHub.city,
        name: booking.corridor.originHub.name,
      },
      destHub: {
        code: booking.corridor.destHub.code,
        city: booking.corridor.destHub.city,
        name: booking.corridor.destHub.name,
      },
    },
    client: booking.client,
    vehicle: booking.vehicle
      ? { unitCode: booking.vehicle.unitCode, model: booking.vehicle.model }
      : null,
    driver: booking.driver
      ? { name: booking.driver.name, licenseNo: booking.driver.licenseNo }
      : null,
    stageEvents: booking.stageEvents.map((e) => ({
      id: e.id,
      fromStage: e.fromStage,
      toStage: e.toStage,
      note: e.note,
      createdAt: e.createdAt.toISOString(),
      actor: e.actor,
    })),
    quotes: booking.quotes.map((q) => ({
      id: q.id,
      quoteNumber: q.quoteNumber,
      version: q.version,
      status: q.status,
      totalCents: q.totalCents,
      subtotalCents: q.subtotalCents,
      discountCents: q.discountCents,
      taxCents: q.taxCents,
      notes: q.notes,
      lineItems: q.lineItems,
    })),
    activities: booking.activities.map((a) => ({
      id: a.id,
      type: a.type,
      summary: a.summary,
      createdAt: a.createdAt.toISOString(),
      actor: a.actor,
    })),
    milestones: booking.milestones.map((m) => ({
      id: m.id,
      title: m.title,
      status: m.status,
      scheduledAt: m.scheduledAt.toISOString(),
    })),
  };

  return (
    <DashboardShell
      user={user}
      title={`Booking ${booking.referenceCode}`}
      subtitle="Stage progression, server-verified quote & fare breakdown, fleet assignment, and sandbox payment."
    >
      <BookingDetailClient
        booking={serialized}
        userRole={user.role}
        vehicles={vehicles.map((v) => ({ id: v.id, unitCode: v.unitCode, model: v.model }))}
        drivers={drivers.map((d) => ({ id: d.id, name: d.name, licenseNo: d.licenseNo }))}
      />
    </DashboardShell>
  );
}
