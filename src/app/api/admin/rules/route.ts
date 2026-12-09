import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { canManagePlatformRules } from "@/lib/rbac";
import { updatePlatformRuleSchema } from "@/lib/validation";
import { recordAuditLog } from "@/lib/audit";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!canManagePlatformRules(user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const rules = await prisma.platformRule.findMany({ orderBy: { key: "asc" } });
  return NextResponse.json({ rules });
}

export async function PATCH(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!canManagePlatformRules(user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = updatePlatformRuleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Validation failed" },
      { status: 400 }
    );
  }

  const rule = await prisma.platformRule.upsert({
    where: { key: parsed.data.key },
    update: { value: String(parsed.data.value), updatedById: user.id },
    create: {
      key: parsed.data.key,
      value: String(parsed.data.value),
      description: parsed.data.key,
      updatedById: user.id,
    },
  });

  await recordAuditLog({
    actorId: user.id,
    action: "PLATFORM_RULE_UPDATED",
    entityType: "PlatformRule",
    entityId: rule.key,
    details: { value: rule.value },
  });

  return NextResponse.json({ rule });
}
