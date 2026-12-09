import { describe, it, expect } from "vitest";
import { createBookingSchema } from "@/lib/validation";

describe("Booking creation Zod validation", () => {
  it("accepts valid SEAT and CHARTER payloads", () => {
    expect(
      createBookingSchema.safeParse({
        type: "CHARTER",
        corridorId: "cor-1",
        passengerCount: 40,
        departureDate: "2026-12-20T09:00:00Z",
      }).success
    ).toBe(true);
  });

  it("rejects zero or excessive passenger counts", () => {
    expect(
      createBookingSchema.safeParse({
        type: "SEAT",
        corridorId: "cor-1",
        passengerCount: 0,
        departureDate: "2026-12-20T09:00:00Z",
      }).success
    ).toBe(false);

    expect(
      createBookingSchema.safeParse({
        type: "CHARTER",
        corridorId: "cor-1",
        passengerCount: 500,
        departureDate: "2026-12-20T09:00:00Z",
      }).success
    ).toBe(false);
  });
});
