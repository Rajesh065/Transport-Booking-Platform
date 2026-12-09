import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { updateProfileSchema } from "@/lib/validation";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const profile = await prisma.user.findUnique({
    where: { id: user.id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      phone: true,
      company: true,
      hub: { select: { id: true, code: true, name: true } },
      emailVerified: true,
      createdAt: true,
    },
  });

  const savedRoutes = await prisma.savedRoute.findMany({
    where: { userId: user.id },
    include: {
      corridor: { include: { originHub: true, destHub: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ profile, savedRoutes });
}

export async function PATCH(req: NextRequest) {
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

  const parsed = updateProfileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Validation failed" },
      { status: 400 }
    );
  }

  const updated = await prisma.user.update({
    where: { id: user.id },
    data: {
      name: parsed.data.name,
      phone: parsed.data.phone ?? null,
      company: parsed.data.company ?? null,
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      phone: true,
      company: true,
    },
  });

  return NextResponse.json({ profile: updated });
}
