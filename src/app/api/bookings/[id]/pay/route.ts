import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { canPayOrAcceptBooking } from "@/lib/rbac";
import { sandboxPaymentSchema } from "@/lib/validation";
import { recordAuditLog } from "@/lib/audit";
import { sendOrLogEmail } from "@/lib/outbox";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const booking = await prisma.booking.findUnique({
    where: { id },
    include: { client: true },
  });

  if (!booking) {
    return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  }

  if (!canPayOrAcceptBooking(user, booking)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = sandboxPaymentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid payment outcome" },
      { status: 400 }
    );
  }

  const { outcome, quoteId } = parsed.data;

  if (outcome === "failed") {
    const updated = await prisma.booking.update({
      where: { id: booking.id },
      data: { paymentStatus: "FAILED" },
    });
    await recordAuditLog({
      actorId: user.id,
      action: "SANDBOX_PAYMENT_FAILED",
      entityType: "Booking",
      entityId: booking.id,
    });
    return NextResponse.json({ booking: updated, status: "FAILED" });
  }

  if (outcome === "cancelled") {
    const updated = await prisma.booking.update({
      where: { id: booking.id },
      data: { paymentStatus: "CANCELLED", stage: "CANCELLED" },
    });
    await prisma.bookingStageEvent.create({
      data: {
        bookingId: booking.id,
        fromStage: booking.stage,
        toStage: "CANCELLED",
        actorId: user.id,
        note: "Booking cancelled during sandbox checkout",
      },
    });
    await recordAuditLog({
      actorId: user.id,
      action: "SANDBOX_PAYMENT_CANCELLED",
      entityType: "Booking",
      entityId: booking.id,
    });
    return NextResponse.json({ booking: updated, status: "CANCELLED" });
  }

  // outcome === "succeeded"
  const updated = await prisma.booking.update({
    where: { id: booking.id },
    data: {
      paymentStatus: "SUCCEEDED",
      stage: booking.stage === "IN_TRANSIT" || booking.stage === "COMPLETED" ? booking.stage : "CONFIRMED",
    },
  });

  if (quoteId) {
    await prisma.charterQuote.updateMany({
      where: { id: quoteId, bookingId: booking.id },
      data: { status: "ACCEPTED" },
    });
  }

  if (booking.scheduleId && booking.type === "SEAT") {
    await prisma.schedule.updateMany({
      where: {
        id: booking.scheduleId,
        availableSeats: { gte: booking.passengerCount },
      },
      data: { availableSeats: { decrement: booking.passengerCount } },
    });
  }

  await prisma.bookingStageEvent.create({
    data: {
      bookingId: booking.id,
      fromStage: booking.stage,
      toStage: "CONFIRMED",
      actorId: user.id,
      note: "Sandbox payment succeeded and booking confirmed.",
    },
  });

  if (booking.dispatcherId && booking.commissionCents > 0) {
    await prisma.payoutRecord.create({
      data: {
        referenceNo: `PAY-${Date.now().toString().slice(-6)}`,
        recipientId: booking.dispatcherId,
        bookingId: booking.id,
        amountCents: booking.commissionCents,
        status: "ESCROW",
      },
    });
  }

  await sendOrLogEmail({
    toEmail: booking.client.email,
    subject: `Booking Confirmed: ${booking.referenceCode}`,
    body: `Payment succeeded for ${booking.referenceCode}. Your boarding pass & itinerary are active.`,
    type: "BOOKING",
  });

  await recordAuditLog({
    actorId: user.id,
    action: "SANDBOX_PAYMENT_SUCCEEDED",
    entityType: "Booking",
    entityId: booking.id,
    details: { totalCents: booking.totalCents },
  });

  return NextResponse.json({ booking: updated, status: "SUCCEEDED" });
}
