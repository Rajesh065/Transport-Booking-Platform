import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateSecureToken, hashPassword } from "@/lib/crypto";
import { signupSchema } from "@/lib/validation";
import { checkRateLimit } from "@/lib/rate-limit";
import { sendOrLogEmail } from "@/lib/outbox";
import { recordAuditLog } from "@/lib/audit";
import { createSession, setSessionCookie } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") ?? "127.0.0.1";
  const rl = checkRateLimit(`signup:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many signup attempts. Please try again shortly." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = signupSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Validation failed" },
      { status: 400 }
    );
  }

  const { name, email, password, phone, company } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json(
      { error: "An account with this email already exists." },
      { status: 409 }
    );
  }

  const verificationToken = generateSecureToken(24);
  const passwordHash = hashPassword(password);

  // Public registration ALWAYS assigns CLIENT role (never OWNER/ADMIN/MANAGER/DISPATCHER)
  const user = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
      role: "CLIENT",
      phone: phone ?? null,
      company: company ?? null,
      emailVerified: false,
      verificationToken,
    },
  });

  const appUrl = process.env.APP_URL ?? "http://localhost:3000";
  await sendOrLogEmail({
    toEmail: user.email,
    subject: "Verify your Meridian Transit account",
    body: `Welcome ${user.name}! Verify your email at: ${appUrl}/verify-email?token=${verificationToken}`,
    type: "VERIFICATION",
  });

  await recordAuditLog({
    actorId: user.id,
    action: "USER_SIGNUP",
    entityType: "User",
    entityId: user.id,
    details: { role: "CLIENT" },
    ipAddress: ip,
  });

  const { token, expiresAt } = await createSession(user.id, {
    ipAddress: ip,
    userAgent: req.headers.get("user-agent") ?? undefined,
  });
  await setSessionCookie(token, expiresAt);

  return NextResponse.json(
    {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        emailVerified: user.emailVerified,
      },
    },
    { status: 201 }
  );
}
