import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: { code?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const code = body.code?.trim().toUpperCase();
  if (!code) {
    return NextResponse.json({ error: "Promo code is required" }, { status: 400 });
  }

  const promo = await prisma.promoCode.findUnique({ where: { code } });
  if (!promo || !promo.isActive || (promo.expiresAt && promo.expiresAt < new Date())) {
    return NextResponse.json(
      { valid: false, error: "Promo code is invalid or expired" },
      { status: 404 }
    );
  }

  return NextResponse.json({
    valid: true,
    promo: {
      code: promo.code,
      description: promo.description,
      discountPct: promo.discountPct,
      maxDiscountCents: promo.maxDiscountCents,
      minBookingCents: promo.minBookingCents,
    },
  });
}
