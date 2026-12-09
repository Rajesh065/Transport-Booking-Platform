import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { canModerateHubsAndUsers } from "@/lib/rbac";

export async function GET() {
  const hubs = await prisma.transitHub.findMany({
    include: {
      _count: {
        select: {
          vehicles: true,
          drivers: true,
          originCorridors: true,
          bookings: true,
        },
      },
    },
    orderBy: { code: "asc" },
  });

  const corridors = await prisma.corridor.findMany({
    include: { originHub: true, destHub: true },
    orderBy: { code: "asc" },
  });

  return NextResponse.json({ hubs, corridors });
}

export async function PATCH(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!canModerateHubsAndUsers(user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  let body: { hubId?: string; corridorId?: string; isActive?: boolean };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  if (body.hubId && typeof body.isActive === "boolean") {
    const hub = await prisma.transitHub.update({
      where: { id: body.hubId },
      data: { isActive: body.isActive },
    });
    return NextResponse.json({ hub });
  }

  if (body.corridorId && typeof body.isActive === "boolean") {
    const corridor = await prisma.corridor.update({
      where: { id: body.corridorId },
      data: { isActive: body.isActive },
    });
    return NextResponse.json({ corridor });
  }

  return NextResponse.json({ error: "Invalid update target" }, { status: 400 });
}
