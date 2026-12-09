import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { forgotPasswordSchema } from "@/lib/validation";
import { generateSecureToken, hashToken } from "@/lib/crypto";
import { checkRateLimit } from "@/lib/rate-limit";
import { sendOrLogEmail } from "@/lib/outbox";
import { recordAuditLog } from "@/lib/audit";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") ?? "127.0.0.1";
  const rl = checkRateLimit(`forgot:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many password reset requests." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = forgotPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Valid email is required" },
      { status: 400 }
    );
  }

  const user = await prisma.user.findUnique({
    where: { email: parsed.data.email },
  });

  if (user) {
    const rawToken = generateSecureToken(24);
    const tokenHash = hashToken(rawToken);
    const expires = new Date(Date.now() + 60 * 60 * 1000);

    await prisma.user.update({
      where: { id: user.id },
      data: { resetToken: tokenHash, resetTokenExp: expires },
    });

    const appUrl = process.env.APP_URL ?? "http://localhost:3000";
    await sendOrLogEmail({
      toEmail: user.email,
      subject: "Meridian Transit Password Reset",
      body: `Reset your password at: ${appUrl}/reset-password?token=${rawToken}`,
      type: "PASSWORD_RESET",
    });

    await recordAuditLog({
      actorId: user.id,
      action: "PASSWORD_RESET_REQUESTED",
      entityType: "User",
      entityId: user.id,
      ipAddress: ip,
    });
  }

  // Always return 200 to prevent account enumeration
  return NextResponse.json({
    ok: true,
    message: "If an account exists for that email, a reset link has been dispatched.",
  });
}
