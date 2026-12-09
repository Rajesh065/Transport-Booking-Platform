import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { buildBookingScopeWhere } from "@/lib/rbac";
import { createBookingSchema } from "@/lib/validation";
import { calculateBookingPricing } from "@/lib/pricing";
import { getPlatformPricingRules } from "@/lib/rules-helper";
import { recordAuditLog } from "@/lib/audit";
import { sendOrLogEmail } from "@/lib/outbox";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const where = buildBookingScopeWhere(user);
  const bookings = await prisma.booking.findMany({
    where,
    include: {
      corridor: { include: { originHub: true, destHub: true } },
      hub: true,
      client: { select: { id: true, name: true, email: true, company: true } },
      dispatcher: { select: { id: true, name: true, email: true } },
      vehicle: true,
      driver: true,
      schedule: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ bookings });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = createBookingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Validation failed" },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const corridor = await prisma.corridor.findUnique({
    where: { id: data.corridorId },
  });
  if (!corridor || !corridor.isActive) {
    return NextResponse.json({ error: "Corridor not found or inactive" }, { status: 404 });
  }

  let unitFareCents = corridor.baseFareCents;
  let scheduleId: string | null = null;
  let vehicleId: string | null = null;
  let driverId: string | null = null;

  if (data.type === "SEAT" && data.scheduleId) {
    const schedule = await prisma.schedule.findUnique({
      where: { id: data.scheduleId },
    });
    if (!schedule || schedule.corridorId !== corridor.id) {
      return NextResponse.json({ error: "Schedule not found for corridor" }, { status: 404 });
    }
    if (schedule.availableSeats < data.passengerCount) {
      return NextResponse.json(
        { error: "Insufficient seats available on this departure" },
        { status: 409 }
      );
    }
    unitFareCents = schedule.fareCents;
    scheduleId = schedule.id;
    vehicleId = schedule.vehicleId;
    driverId = schedule.driverId;
  }

  let promoCodeId: string | null = null;
  let promoDiscountPct = 0;
  let promoMaxDiscountCents: number | null = null;

  if (data.promoCode) {
    const promo = await prisma.promoCode.findUnique({
      where: { code: data.promoCode.toUpperCase() },
    });
    if (!promo || !promo.isActive || (promo.expiresAt && promo.expiresAt < new Date())) {
      return NextResponse.json(
        { error: "Promo code is invalid or expired" },
        { status: 400 }
      );
    }
    promoCodeId = promo.id;
    promoDiscountPct = promo.discountPct;
    promoMaxDiscountCents = promo.maxDiscountCents;
  }

  let corporateAccountId: string | null = null;
  let corporateDiscountPct = 0;
  if (data.corporateAccountId) {
    const corp = await prisma.corporateAccount.findUnique({
      where: { id: data.corporateAccountId },
    });
    if (corp && (corp.ownerUserId === user.id || user.role !== "CLIENT")) {
      corporateAccountId = corp.id;
      corporateDiscountPct = corp.discountPct;
    }
  }

  const rules = await getPlatformPricingRules();
  const lineItems =
    data.type === "SEAT"
      ? [{ quantity: data.passengerCount, unitPriceCents: unitFareCents }]
      : [
          {
            quantity: 1,
            unitPriceCents: Math.max(corridor.baseFareCents * 18, 95000),
          },
        ];

  const pricing = calculateBookingPricing({
    lineItems,
    promoDiscountPct,
    promoMaxDiscountCents,
    corporateDiscountPct,
    rules,
  });

  const referenceCode = `MT-BK-${Math.floor(1000 + Math.random() * 9000)}-${Date.now().toString().slice(-3)}`;

  const booking = await prisma.booking.create({
    data: {
      referenceCode,
      type: data.type,
      stage: "REQUESTED",
      paymentStatus: "PENDING",
      clientId: user.id,
      hubId: corridor.originHubId,
      corridorId: corridor.id,
      scheduleId,
      vehicleId,
      driverId,
      corporateAccountId,
      promoCodeId,
      passengerCount: data.passengerCount,
      departureDate: new Date(data.departureDate),
      originAddress: data.originAddress ?? null,
      destAddress: data.destAddress ?? null,
      notes: data.notes ?? null,
      subtotalCents: pricing.subtotalCents,
      discountCents: pricing.discountCents,
      taxCents: pricing.taxCents,
      totalCents: pricing.totalCents,
      commissionCents: pricing.commissionCents,
    },
  });

  await prisma.bookingStageEvent.create({
    data: {
      bookingId: booking.id,
      fromStage: null,
      toStage: "REQUESTED",
      actorId: user.id,
      note: `${data.type} booking created`,
    },
  });

  await sendOrLogEmail({
    toEmail: user.email,
    subject: `Booking Received: ${booking.referenceCode}`,
    body: `Your ${booking.type} booking ${booking.referenceCode} has been received.`,
    type: "BOOKING",
  });

  await recordAuditLog({
    actorId: user.id,
    action: "BOOKING_CREATED",
    entityType: "Booking",
    entityId: booking.id,
    details: { referenceCode: booking.referenceCode, totalCents: booking.totalCents },
  });

  return NextResponse.json({ booking }, { status: 201 });
}
