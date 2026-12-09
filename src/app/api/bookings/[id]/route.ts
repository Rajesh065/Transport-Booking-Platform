import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import {
  canApproveOverrides,
  canModifyBookingStage,
  canViewBooking,
} from "@/lib/rbac";
import { transitionStageSchema } from "@/lib/validation";
import { BookingStage, VALID_STAGE_TRANSITIONS } from "@/lib/constants";
import { recordAuditLog } from "@/lib/audit";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const booking = await prisma.booking.findUnique({
    where: { id },
    include: {
      corridor: { include: { originHub: true, destHub: true } },
      hub: true,
      client: { select: { id: true, name: true, email: true, company: true, phone: true } },
      dispatcher: { select: { id: true, name: true, email: true } },
      vehicle: true,
      driver: true,
      schedule: true,
      corporateAccount: true,
      promoCode: true,
      stageEvents: {
        include: { actor: { select: { id: true, name: true, role: true } } },
        orderBy: { createdAt: "asc" },
      },
      quotes: {
        include: { lineItems: true },
        orderBy: { version: "desc" },
      },
      activities: {
        include: { actor: { select: { id: true, name: true, role: true } } },
        orderBy: { createdAt: "desc" },
      },
      milestones: { orderBy: { scheduledAt: "asc" } },
    },
  });

  if (!booking) {
    return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  }

  if (!canViewBooking(user, booking)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return NextResponse.json({ booking });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const booking = await prisma.booking.findUnique({ where: { id } });
  if (!booking) {
    return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  }

  if (!canModifyBookingStage(user, booking)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = transitionStageSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Validation failed" },
      { status: 400 }
    );
  }

  const { toStage, note, vehicleId, driverId, overrideApproved } = parsed.data;
  const currentStage = booking.stage as BookingStage;
  const allowedNext = VALID_STAGE_TRANSITIONS[currentStage] ?? [];

  if (toStage !== currentStage && !allowedNext.includes(toStage)) {
    return NextResponse.json(
      { error: `Invalid stage transition from ${currentStage} to ${toStage}` },
      { status: 400 }
    );
  }

  if (overrideApproved && !canApproveOverrides(user.role)) {
    return NextResponse.json(
      { error: "Only Manager, Admin, or Owner can approve route overrides" },
      { status: 403 }
    );
  }

  const updated = await prisma.booking.update({
    where: { id: booking.id },
    data: {
      stage: toStage,
      dispatcherId: booking.dispatcherId ?? user.id,
      vehicleId: vehicleId ?? booking.vehicleId,
      driverId: driverId ?? booking.driverId,
      overrideApproved: overrideApproved ?? booking.overrideApproved,
    },
  });

  await prisma.bookingStageEvent.create({
    data: {
      bookingId: booking.id,
      fromStage: currentStage,
      toStage,
      actorId: user.id,
      note: note ?? `Stage updated to ${toStage}`,
    },
  });

  await recordAuditLog({
    actorId: user.id,
    action: "BOOKING_STAGE_UPDATED",
    entityType: "Booking",
    entityId: booking.id,
    details: { fromStage: currentStage, toStage, vehicleId, driverId },
  });

  return NextResponse.json({ booking: updated });
}
