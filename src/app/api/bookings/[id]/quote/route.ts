import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { canModifyBookingStage } from "@/lib/rbac";
import { createQuoteSchema } from "@/lib/validation";
import { calculateBookingPricing } from "@/lib/pricing";
import { getPlatformPricingRules } from "@/lib/rules-helper";
import { sendOrLogEmail } from "@/lib/outbox";
import { recordAuditLog } from "@/lib/audit";
import { formatCurrency } from "@/lib/constants";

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
    include: {
      client: true,
      corporateAccount: true,
      promoCode: true,
      quotes: true,
    },
  });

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

  const parsed = createQuoteSchema.safeParse({ ...(body as object), bookingId: id });
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Validation failed" },
      { status: 400 }
    );
  }

  const rules = await getPlatformPricingRules();
  let promoDiscountPct = booking.promoCode?.discountPct ?? 0;
  let promoMaxDiscountCents = booking.promoCode?.maxDiscountCents ?? null;

  if (parsed.data.promoCode) {
    const promo = await prisma.promoCode.findUnique({
      where: { code: parsed.data.promoCode.toUpperCase() },
    });
    if (!promo || !promo.isActive) {
      return NextResponse.json({ error: "Invalid promo code" }, { status: 400 });
    }
    promoDiscountPct = promo.discountPct;
    promoMaxDiscountCents = promo.maxDiscountCents;
  }

  const pricing = calculateBookingPricing({
    lineItems: parsed.data.lineItems,
    promoDiscountPct,
    promoMaxDiscountCents,
    corporateDiscountPct: booking.corporateAccount?.discountPct ?? 0,
    rules,
  });

  const nextVersion = booking.quotes.length + 1;
  const quoteNumber = `Q-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 899)}`;
  const validUntil = new Date(
    Date.now() + parsed.data.validDays * 24 * 60 * 60 * 1000
  );

  const quote = await prisma.charterQuote.create({
    data: {
      quoteNumber,
      bookingId: booking.id,
      version: nextVersion,
      status: "SENT",
      validUntil,
      subtotalCents: pricing.subtotalCents,
      discountCents: pricing.discountCents,
      taxCents: pricing.taxCents,
      totalCents: pricing.totalCents,
      notes: parsed.data.notes ?? null,
      createdById: user.id,
      lineItems: {
        create: parsed.data.lineItems.map((item) => ({
          label: item.label,
          category: item.category,
          quantity: item.quantity,
          unitPriceCents: item.unitPriceCents,
          totalCents: item.quantity * item.unitPriceCents,
        })),
      },
    },
    include: { lineItems: true },
  });

  await prisma.booking.update({
    where: { id: booking.id },
    data: {
      stage: "QUOTED",
      dispatcherId: booking.dispatcherId ?? user.id,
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
      fromStage: booking.stage,
      toStage: "QUOTED",
      actorId: user.id,
      note: `Charter quote ${quoteNumber} sent (${formatCurrency(pricing.totalCents)})`,
    },
  });

  await prisma.notification.create({
    data: {
      userId: booking.clientId,
      title: `Charter Quote Ready: ${quoteNumber}`,
      message: `Review and accept quote ${quoteNumber} for ${formatCurrency(pricing.totalCents)}.`,
      link: `/bookings/${booking.id}`,
    },
  });

  await sendOrLogEmail({
    toEmail: booking.client.email,
    subject: `Charter Quote ${quoteNumber} Ready`,
    body: `Quote ${quoteNumber} for booking ${booking.referenceCode} totals ${formatCurrency(pricing.totalCents)}.`,
    type: "QUOTE",
  });

  await recordAuditLog({
    actorId: user.id,
    action: "CHARTER_QUOTE_CREATED",
    entityType: "CharterQuote",
    entityId: quote.id,
    details: { quoteNumber, totalCents: pricing.totalCents },
  });

  return NextResponse.json({ quote }, { status: 201 });
}
