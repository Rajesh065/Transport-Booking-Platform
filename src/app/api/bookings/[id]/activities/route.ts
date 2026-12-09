import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { canModifyBookingStage } from "@/lib/rbac";
import { dispatchActivitySchema } from "@/lib/validation";

export async function POST(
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

  const parsed = dispatchActivitySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Validation failed" },
      { status: 400 }
    );
  }

  const activity = await prisma.dispatchActivity.create({
    data: {
      bookingId: booking.id,
      actorId: user.id,
      type: parsed.data.type,
      summary: parsed.data.summary,
      dueAt: parsed.data.dueAt ? new Date(parsed.data.dueAt) : null,
      completedAt: parsed.data.type === "CHECK_IN" ? new Date() : null,
    },
    include: { actor: { select: { id: true, name: true, role: true } } },
  });

  return NextResponse.json({ activity }, { status: 201 });
}
