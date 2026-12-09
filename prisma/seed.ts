import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/lib/crypto";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Meridian Transit database...");

  // Clear existing data in dependency order
  await prisma.devOutbox.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.payoutRecord.deleteMany();
  await prisma.platformRule.deleteMany();
  await prisma.supportTicket.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.savedRoute.deleteMany();
  await prisma.tripMilestone.deleteMany();
  await prisma.dispatchActivity.deleteMany();
  await prisma.quoteLineItem.deleteMany();
  await prisma.charterQuote.deleteMany();
  await prisma.bookingStageEvent.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.promoCode.deleteMany();
  await prisma.corporateAccount.deleteMany();
  await prisma.schedule.deleteMany();
  await prisma.driver.deleteMany();
  await prisma.vehicle.deleteMany();
  await prisma.corridor.deleteMany();
  await prisma.session.deleteMany();
  await prisma.user.deleteMany();
  await prisma.transitHub.deleteMany();

  // 1. Transit Hubs
  const nycHub = await prisma.transitHub.create({
    data: {
      code: "NYC-PENN",
      name: "Manhattan Penn Central Hub",
      city: "New York",
      region: "Northeast",
      address: "340 W 31st St, New York, NY 10001",
      timezone: "America/New_York",
    },
  });

  const bosHub = await prisma.transitHub.create({
    data: {
      code: "BOS-SOUTH",
      name: "Boston South Station Terminal",
      city: "Boston",
      region: "Northeast",
      address: "700 Atlantic Ave, Boston, MA 02110",
      timezone: "America/New_York",
    },
  });

  const dcHub = await prisma.transitHub.create({
    data: {
      code: "DC-UNION",
      name: "Washington Union Mobility Hub",
      city: "Washington, DC",
      region: "Mid-Atlantic",
      address: "50 Massachusetts Ave NE, Washington, DC 20002",
      timezone: "America/New_York",
    },
  });

  const chiHub = await prisma.transitHub.create({
    data: {
      code: "CHI-OGIL",
      name: "Chicago Ogilvie Transit Center",
      city: "Chicago",
      region: "Midwest",
      address: "500 W Madison St, Chicago, IL 60661",
      timezone: "America/Chicago",
    },
  });

  // 2. Users (all 5 roles)
  const demoPasswordHash = hashPassword("MeridianDemo2026!");

  const owner = await prisma.user.create({
    data: {
      email: "owner@meridiantransit.io",
      name: "Elena Vance",
      passwordHash: demoPasswordHash,
      role: "OWNER",
      phone: "+1-212-555-0101",
      company: "Meridian Transit Holdings",
      emailVerified: true,
    },
  });

  const admin = await prisma.user.create({
    data: {
      email: "admin@meridiantransit.io",
      name: "Marcus Sterling",
      passwordHash: demoPasswordHash,
      role: "ADMIN",
      phone: "+1-212-555-0102",
      company: "Meridian Transit Ops",
      emailVerified: true,
    },
  });

  const manager = await prisma.user.create({
    data: {
      email: "manager@meridiantransit.io",
      name: "Priya Nair",
      passwordHash: demoPasswordHash,
      role: "MANAGER",
      hubId: nycHub.id,
      phone: "+1-212-555-0103",
      company: "Meridian Northeast",
      emailVerified: true,
    },
  });

  const dispatcher = await prisma.user.create({
    data: {
      email: "dispatcher@meridiantransit.io",
      name: "Devon Brooks",
      passwordHash: demoPasswordHash,
      role: "DISPATCHER",
      hubId: nycHub.id,
      phone: "+1-212-555-0104",
      company: "Meridian Dispatch",
      emailVerified: true,
    },
  });

  const dispatcherBos = await prisma.user.create({
    data: {
      email: "dispatcher.bos@meridiantransit.io",
      name: "Claire Bennett",
      passwordHash: demoPasswordHash,
      role: "DISPATCHER",
      hubId: bosHub.id,
      phone: "+1-617-555-0105",
      company: "Meridian Dispatch",
      emailVerified: true,
    },
  });

  const client = await prisma.user.create({
    data: {
      email: "client@meridiantransit.io",
      name: "Jordan Reyes",
      passwordHash: demoPasswordHash,
      role: "CLIENT",
      phone: "+1-212-555-0199",
      company: "Apex BioLabs",
      emailVerified: true,
    },
  });

  const client2 = await prisma.user.create({
    data: {
      email: "client2@meridiantransit.io",
      name: "Hannah Kim",
      passwordHash: demoPasswordHash,
      role: "CLIENT",
      phone: "+1-617-555-0188",
      company: "Civic Summit Partners",
      emailVerified: true,
    },
  });

  // 3. Corridors
  const nycBos = await prisma.corridor.create({
    data: {
      code: "NYC-BOS-EXP",
      name: "New York — Boston Express",
      originHubId: nycHub.id,
      destHubId: bosHub.id,
      distanceKm: 346,
      estDurationMin: 255,
      baseFareCents: 4900,
    },
  });

  const nycDc = await prisma.corridor.create({
    data: {
      code: "NYC-DC-COR",
      name: "New York — Washington DC Corridor",
      originHubId: nycHub.id,
      destHubId: dcHub.id,
      distanceKm: 364,
      estDurationMin: 265,
      baseFareCents: 5200,
    },
  });

  const bosNyc = await prisma.corridor.create({
    data: {
      code: "BOS-NYC-EXP",
      name: "Boston — New York Express",
      originHubId: bosHub.id,
      destHubId: nycHub.id,
      distanceKm: 346,
      estDurationMin: 255,
      baseFareCents: 4900,
    },
  });

  const dcNyc = await prisma.corridor.create({
    data: {
      code: "DC-NYC-COR",
      name: "Washington DC — New York Corridor",
      originHubId: dcHub.id,
      destHubId: nycHub.id,
      distanceKm: 364,
      estDurationMin: 270,
      baseFareCents: 5200,
    },
  });

  const chiLoop = await prisma.corridor.create({
    data: {
      code: "CHI-MKE-REG",
      name: "Chicago — Milwaukee Regional",
      originHubId: chiHub.id,
      destHubId: nycHub.id,
      distanceKm: 148,
      estDurationMin: 115,
      baseFareCents: 3200,
    },
  });

  // 4. Vehicles
  const coach1 = await prisma.vehicle.create({
    data: {
      unitCode: "MT-401",
      model: "Prevost H3-45 Motorcoach",
      category: "COACH",
      capacity: 56,
      status: "IN_SERVICE",
      hubId: nycHub.id,
      plateNumber: "NY-88412",
      year: 2025,
    },
  });

  const coach2 = await prisma.vehicle.create({
    data: {
      unitCode: "MT-402",
      model: "MCI J4500 Executive Coach",
      category: "EXECUTIVE",
      capacity: 48,
      status: "AVAILABLE",
      hubId: nycHub.id,
      plateNumber: "NY-88419",
      year: 2025,
    },
  });

  const sprinter1 = await prisma.vehicle.create({
    data: {
      unitCode: "MT-208",
      model: "Mercedes-Benz Sprinter 3500XD",
      category: "SPRINTER",
      capacity: 14,
      status: "AVAILABLE",
      hubId: bosHub.id,
      plateNumber: "MA-44120",
      year: 2024,
    },
  });

  const shuttle1 = await prisma.vehicle.create({
    data: {
      unitCode: "MT-115",
      model: "Ford E-450 Airport Shuttle",
      category: "SHUTTLE",
      capacity: 24,
      status: "IN_SERVICE",
      hubId: dcHub.id,
      plateNumber: "DC-19044",
      year: 2024,
    },
  });

  // 5. Drivers
  const driver1 = await prisma.driver.create({
    data: {
      licenseNo: "CDL-NY-90412",
      name: "Carlos Mendez",
      phone: "+1-212-555-0211",
      hubId: nycHub.id,
      status: "ON_TRIP",
      rating: 4.95,
    },
  });

  const driver2 = await prisma.driver.create({
    data: {
      licenseNo: "CDL-NY-90488",
      name: "Samantha Cole",
      phone: "+1-212-555-0212",
      hubId: nycHub.id,
      status: "ACTIVE",
      rating: 4.92,
    },
  });

  const driver3 = await prisma.driver.create({
    data: {
      licenseNo: "CDL-MA-77210",
      name: "David Okafor",
      phone: "+1-617-555-0213",
      hubId: bosHub.id,
      status: "ACTIVE",
      rating: 4.89,
    },
  });

  // 6. Schedules (upcoming departures)
  const now = new Date();
  const addHours = (h: number) => new Date(now.getTime() + h * 60 * 60 * 1000);

  const sched1 = await prisma.schedule.create({
    data: {
      routeCode: "MT-101",
      corridorId: nycBos.id,
      vehicleId: coach1.id,
      driverId: driver1.id,
      departureAt: addHours(4),
      arrivalAt: addHours(8.25),
      totalSeats: 56,
      availableSeats: 22,
      fareCents: 4900,
      status: "BOARDING",
    },
  });

  const sched2 = await prisma.schedule.create({
    data: {
      routeCode: "MT-103",
      corridorId: nycBos.id,
      vehicleId: coach2.id,
      driverId: driver2.id,
      departureAt: addHours(26),
      arrivalAt: addHours(30.25),
      totalSeats: 48,
      availableSeats: 41,
      fareCents: 5500,
      status: "SCHEDULED",
    },
  });

  const sched3 = await prisma.schedule.create({
    data: {
      routeCode: "MT-202",
      corridorId: nycDc.id,
      vehicleId: shuttle1.id,
      driverId: driver2.id,
      departureAt: addHours(6),
      arrivalAt: addHours(10.4),
      totalSeats: 24,
      availableSeats: 11,
      fareCents: 5200,
      status: "SCHEDULED",
    },
  });

  const sched4 = await prisma.schedule.create({
    data: {
      routeCode: "MT-305",
      corridorId: bosNyc.id,
      vehicleId: sprinter1.id,
      driverId: driver3.id,
      departureAt: addHours(18),
      arrivalAt: addHours(22.25),
      totalSeats: 14,
      availableSeats: 9,
      fareCents: 5900,
      status: "SCHEDULED",
    },
  });

  await prisma.schedule.create({
    data: {
      routeCode: "MT-410",
      corridorId: dcNyc.id,
      vehicleId: coach1.id,
      driverId: driver1.id,
      departureAt: addHours(30),
      arrivalAt: addHours(34.5),
      totalSeats: 56,
      availableSeats: 48,
      fareCents: 5200,
      status: "SCHEDULED",
    },
  });

  // 7. Corporate Accounts & Promo Codes
  const apexAccount = await prisma.corporateAccount.create({
    data: {
      name: "Apex BioLabs Corporate",
      accountCode: "APEX-BIO",
      tier: "ENTERPRISE",
      discountPct: 10.0,
      creditLimitCents: 10000000,
      ownerUserId: client.id,
      hubId: nycHub.id,
    },
  });

  const promo10 = await prisma.promoCode.create({
    data: {
      code: "TRANSIT10",
      description: "10% off intercity corridor bookings",
      discountPct: 10.0,
      maxDiscountCents: 15000,
      minBookingCents: 3000,
      isActive: true,
    },
  });

  await prisma.promoCode.create({
    data: {
      code: "CHARTER15",
      description: "15% off group & executive charters",
      discountPct: 15.0,
      maxDiscountCents: 75000,
      minBookingCents: 50000,
      isActive: true,
    },
  });

  // 8. Platform Rules
  await prisma.platformRule.createMany({
    data: [
      {
        key: "taxRatePct",
        value: "8.5",
        description: "Global transit & charter tax rate (%)",
        updatedById: owner.id,
      },
      {
        key: "cancellationFeePct",
        value: "15",
        description: "Standard late-cancellation fee (%)",
        updatedById: owner.id,
      },
      {
        key: "maxDiscountPct",
        value: "25",
        description: "Maximum combined promo + corporate discount cap (%)",
        updatedById: owner.id,
      },
      {
        key: "dispatcherCommissionPct",
        value: "6",
        description: "Charter & group dispatcher commission rate (%)",
        updatedById: owner.id,
      },
    ],
  });

  // 9. Bookings across lifecycle stages
  const booking1 = await prisma.booking.create({
    data: {
      referenceCode: "MT-BK-9041",
      type: "CHARTER",
      stage: "QUOTED",
      paymentStatus: "PENDING",
      clientId: client.id,
      dispatcherId: dispatcher.id,
      hubId: nycHub.id,
      corridorId: nycBos.id,
      vehicleId: coach2.id,
      driverId: driver2.id,
      corporateAccountId: apexAccount.id,
      passengerCount: 38,
      departureDate: addHours(72),
      originAddress: "Apex BioLabs HQ, 450 Lexington Ave, NYC",
      destAddress: "Boston Convention Center, Boston, MA",
      notes: "Executive biotech summit group charter with onboard Wi-Fi & luggage bay.",
      subtotalCents: 280000,
      discountCents: 28000,
      taxCents: 21420,
      totalCents: 273420,
      commissionCents: 15120,
    },
  });

  const booking2 = await prisma.booking.create({
    data: {
      referenceCode: "MT-BK-9042",
      type: "SEAT",
      stage: "CONFIRMED",
      paymentStatus: "SUCCEEDED",
      clientId: client.id,
      dispatcherId: dispatcher.id,
      hubId: nycHub.id,
      corridorId: nycBos.id,
      scheduleId: sched1.id,
      vehicleId: coach1.id,
      driverId: driver1.id,
      promoCodeId: promo10.id,
      passengerCount: 2,
      departureDate: sched1.departureAt,
      subtotalCents: 9800,
      discountCents: 980,
      taxCents: 750,
      totalCents: 9570,
      commissionCents: 529,
    },
  });

  const booking3 = await prisma.booking.create({
    data: {
      referenceCode: "MT-BK-9043",
      type: "CHARTER",
      stage: "REQUESTED",
      paymentStatus: "PENDING",
      clientId: client2.id,
      hubId: bosHub.id,
      corridorId: bosNyc.id,
      passengerCount: 14,
      departureDate: addHours(96),
      originAddress: "Boston South Station",
      destAddress: "Midtown East Hotel, NYC",
      notes: "Need Sprinter shuttle for keynote speakers.",
      subtotalCents: 125000,
      discountCents: 0,
      taxCents: 10625,
      totalCents: 135625,
      commissionCents: 7500,
    },
  });

  const booking4 = await prisma.booking.create({
    data: {
      referenceCode: "MT-BK-9044",
      type: "SEAT",
      stage: "IN_TRANSIT",
      paymentStatus: "SUCCEEDED",
      clientId: client2.id,
      dispatcherId: dispatcher.id,
      hubId: nycHub.id,
      corridorId: nycDc.id,
      scheduleId: sched3.id,
      vehicleId: shuttle1.id,
      driverId: driver2.id,
      passengerCount: 3,
      departureDate: sched3.departureAt,
      subtotalCents: 15600,
      discountCents: 0,
      taxCents: 1326,
      totalCents: 16926,
      commissionCents: 936,
    },
  });

  const booking5 = await prisma.booking.create({
    data: {
      referenceCode: "MT-BK-9045",
      type: "CHARTER",
      stage: "COMPLETED",
      paymentStatus: "SUCCEEDED",
      clientId: client.id,
      dispatcherId: dispatcherBos.id,
      hubId: bosHub.id,
      corridorId: bosNyc.id,
      vehicleId: sprinter1.id,
      driverId: driver3.id,
      passengerCount: 12,
      departureDate: addHours(-48),
      subtotalCents: 140000,
      discountCents: 0,
      taxCents: 11900,
      totalCents: 151900,
      commissionCents: 8400,
    },
  });

  // Stage Events
  await prisma.bookingStageEvent.createMany({
    data: [
      {
        bookingId: booking1.id,
        fromStage: null,
        toStage: "REQUESTED",
        actorId: client.id,
        note: "Charter request submitted by Apex BioLabs.",
      },
      {
        bookingId: booking1.id,
        fromStage: "REQUESTED",
        toStage: "ROUTE_ASSIGNED",
        actorId: dispatcher.id,
        note: "Assigned Executive Coach MT-402 and Driver Samantha Cole.",
      },
      {
        bookingId: booking1.id,
        fromStage: "ROUTE_ASSIGNED",
        toStage: "QUOTED",
        actorId: dispatcher.id,
        note: "Charter Quote Q-2026-041 sent with 10% corporate discount.",
      },
      {
        bookingId: booking2.id,
        fromStage: null,
        toStage: "CONFIRMED",
        actorId: client.id,
        note: "Seat booking confirmed & paid via sandbox checkout.",
      },
    ],
  });

  // Charter Quote & Line Items
  const quote1 = await prisma.charterQuote.create({
    data: {
      quoteNumber: "Q-2026-041",
      bookingId: booking1.id,
      version: 1,
      status: "SENT",
      validUntil: addHours(120),
      subtotalCents: 280000,
      discountCents: 28000,
      taxCents: 21420,
      totalCents: 273420,
      notes: "Includes dedicated loading bay at Penn Central and 15-minute standby buffer.",
      createdById: dispatcher.id,
    },
  });

  await prisma.quoteLineItem.createMany({
    data: [
      {
        quoteId: quote1.id,
        label: "Executive Coach Charter (48-seat MCI J4500)",
        category: "BASE_CHARTER",
        quantity: 1,
        unitPriceCents: 210000,
        totalCents: 210000,
      },
      {
        quoteId: quote1.id,
        label: "Intercity Corridor Mileage (346 km)",
        category: "MILEAGE",
        quantity: 1,
        unitPriceCents: 52000,
        totalCents: 52000,
      },
      {
        quoteId: quote1.id,
        label: "Terminal Bay & Staging Fee",
        category: "HUB_FEE",
        quantity: 1,
        unitPriceCents: 18000,
        totalCents: 18000,
      },
    ],
  });

  // Dispatch Activities & Trip Milestones
  await prisma.dispatchActivity.createMany({
    data: [
      {
        bookingId: booking1.id,
        actorId: dispatcher.id,
        type: "FOLLOW_UP",
        summary: "Confirm final passenger manifest with Jordan Reyes",
        dueAt: addHours(24),
      },
      {
        bookingId: booking2.id,
        actorId: dispatcher.id,
        type: "CHECK_IN",
        summary: "Driver Carlos Mendez checked in at Penn Central Bay 4",
        completedAt: now,
      },
    ],
  });

  await prisma.tripMilestone.createMany({
    data: [
      {
        bookingId: booking2.id,
        title: "Terminal Check-In & Boarding",
        status: "COMPLETED",
        scheduledAt: addHours(3.5),
        completedAt: now,
      },
      {
        bookingId: booking2.id,
        title: "Departure from Manhattan Penn Central",
        status: "PENDING",
        scheduledAt: addHours(4),
      },
      {
        bookingId: booking2.id,
        title: "Arrival at Boston South Station",
        status: "PENDING",
        scheduledAt: addHours(8.25),
      },
    ],
  });

  // Saved Routes & Notifications
  await prisma.savedRoute.create({
    data: {
      userId: client.id,
      corridorId: nycBos.id,
      label: "Weekly Boston Lab Shuttle",
      preferredTime: "08:00",
    },
  });

  await prisma.notification.createMany({
    data: [
      {
        userId: client.id,
        title: "Charter Quote Ready: Q-2026-041",
        message: "Your NYC–Boston executive charter quote is ready for review and acceptance.",
        link: `/bookings/${booking1.id}`,
      },
      {
        userId: dispatcher.id,
        title: "New Follow-Up Due",
        message: "Follow up on Apex BioLabs charter manifest for MT-BK-9041.",
        link: `/bookings/${booking1.id}`,
      },
    ],
  });

  // Support Ticket
  await prisma.supportTicket.create({
    data: {
      ticketNumber: "TKT-1042",
      userId: client2.id,
      bookingId: booking4.id,
      subject: "Requesting Wi-Fi voucher code for MT-202",
      category: "OTHER",
      status: "OPEN",
      priority: "LOW",
      description: "Passengers on MT-202 are asking for the cabin Wi-Fi access code.",
      assignedToId: admin.id,
    },
  });

  // Payouts
  await prisma.payoutRecord.createMany({
    data: [
      {
        referenceNo: "PAY-2026-001",
        recipientId: dispatcher.id,
        bookingId: booking2.id,
        amountCents: 529,
        status: "ESCROW",
      },
      {
        referenceNo: "PAY-2026-002",
        recipientId: dispatcherBos.id,
        bookingId: booking5.id,
        amountCents: 8400,
        status: "RELEASED",
      },
    ],
  });

  // Audit Logs & DevOutbox
  await prisma.auditLog.createMany({
    data: [
      {
        actorId: owner.id,
        action: "PLATFORM_RULES_SEEDED",
        entityType: "PlatformRule",
        entityId: "global",
        details: JSON.stringify({ taxRatePct: 8.5, maxDiscountPct: 25 }),
      },
      {
        actorId: dispatcher.id,
        action: "CHARTER_QUOTE_SENT",
        entityType: "CharterQuote",
        entityId: quote1.id,
        details: JSON.stringify({ quoteNumber: quote1.quoteNumber, totalCents: quote1.totalCents }),
      },
    ],
  });

  await prisma.devOutbox.create({
    data: {
      toEmail: client.email,
      subject: "Charter Quote Q-2026-041 Ready for Review",
      body: `Hello ${client.name}, your charter quote Q-2026-041 for booking MT-BK-9041 ($2,734.20) is ready.`,
      type: "QUOTE",
    },
  });

  console.log("Seed completed successfully!");
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
