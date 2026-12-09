import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const origin = searchParams.get("origin")?.trim() ?? "";
  const dest = searchParams.get("dest")?.trim() ?? "";
  const seatsParam = Number(searchParams.get("seats") ?? "1");
  const minSeats = Number.isFinite(seatsParam) && seatsParam > 0 ? seatsParam : 1;

  const schedules = await prisma.schedule.findMany({
    where: {
      availableSeats: { gte: minSeats },
      status: { in: ["SCHEDULED", "BOARDING"] },
      corridor: {
        isActive: true,
        ...(origin
          ? {
              originHub: {
                OR: [
                  { code: { contains: origin } },
                  { city: { contains: origin } },
                  { name: { contains: origin } },
                ],
              },
            }
          : {}),
        ...(dest
          ? {
              destHub: {
                OR: [
                  { code: { contains: dest } },
                  { city: { contains: dest } },
                  { name: { contains: dest } },
                ],
              },
            }
          : {}),
      },
    },
    include: {
      corridor: {
        include: {
          originHub: true,
          destHub: true,
        },
      },
      vehicle: true,
      driver: true,
    },
    orderBy: { departureAt: "asc" },
  });

  return NextResponse.json({ schedules });
}
