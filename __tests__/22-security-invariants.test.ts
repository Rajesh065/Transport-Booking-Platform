import { describe, it, expect } from "vitest";
import { createQuoteSchema, signupSchema } from "@/lib/validation";
import { calculateBookingPricing } from "@/lib/pricing";

describe("Security & pricing invariants", () => {
  it("ignores any extra role field on public signup schema", () => {
    const parsed = signupSchema.safeParse({
      name: "Attacker",
      email: "attacker@example.com",
      password: "Password123!",
      role: "OWNER",
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect("role" in parsed.data).toBe(false);
    }
  });

  it("rejects negative unit prices in charter quotes", () => {
    expect(
      createQuoteSchema.safeParse({
        bookingId: "bk-1",
        lineItems: [
          {
            label: "Tampered item",
            category: "BASE_CHARTER",
            quantity: 1,
            unitPriceCents: -5000,
          },
        ],
      }).success
    ).toBe(false);
  });

  it("clamps negative quantities or unit prices defensively in pricing engine", () => {
    const res = calculateBookingPricing({
      lineItems: [{ quantity: -2, unitPriceCents: 1000 }],
    });
    expect(res.subtotalCents).toBe(0);
    expect(res.totalCents).toBe(0);
  });
});
