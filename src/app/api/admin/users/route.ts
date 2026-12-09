import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { canModerateHubsAndUsers } from "@/lib/rbac";
import { provisionUserSchema } from "@/lib/validation";
import { hashPassword } from "@/lib/crypto";
import { recordAuditLog } from "@/lib/audit";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!canModerateHubsAndUsers(user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      hubId: true,
      hub: { select: { code: true, name: true } },
      isActive: true,
      emailVerified: true,
      createdAt: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ users });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!canModerateHubsAndUsers(user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = provisionUserSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Validation failed" },
      { status: 400 }
    );
  }

  // Only OWNER can provision another OWNER or ADMIN
  if (
    (parsed.data.role === "OWNER" || parsed.data.role === "ADMIN") &&
    user.role !== "OWNER"
  ) {
    return NextResponse.json(
      { error: "Only Mobility Director (OWNER) can provision OWNER/ADMIN roles" },
      { status: 403 }
    );
  }

  const exists = await prisma.user.findUnique({
    where: { email: parsed.data.email },
  });
  if (exists) {
    return NextResponse.json({ error: "Email already in use" }, { status: 409 });
  }

  const created = await prisma.user.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      passwordHash: hashPassword(parsed.data.password),
      role: parsed.data.role,
      hubId: parsed.data.hubId ?? null,
      phone: parsed.data.phone ?? null,
      emailVerified: true,
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      hubId: true,
      isActive: true,
    },
  });

  await recordAuditLog({
    actorId: user.id,
    action: "USER_PROVISIONED",
    entityType: "User",
    entityId: created.id,
    details: { role: created.role, hubId: created.hubId },
  });

  return NextResponse.json({ user: created }, { status: 201 });
}
