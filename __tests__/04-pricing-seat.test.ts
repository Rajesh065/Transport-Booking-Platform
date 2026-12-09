import { describe, it, expect } from "vitest";
import { calculateBookingPricing } from "@/lib/pricing";

describe("Seat booking pricing", () => {
  it("computes subtotal, tax, total, and commission for seats", () => {
    const result = calculateBookingPricing({
      lineItems: [{ quantity: 2, unitPriceCents: 5000 }],
      rules: {
        taxRatePct: 8.5,
        dispatcherCommissionPct: 6,
        maxDiscountPct: 25,
        cancellationFeePct: 15,
      },
    });

    expect(result.subtotalCents).toBe(10000);
    expect(result.discountCents).toBe(0);
    expect(result.taxCents).toBe(850);
    expect(result.totalCents).toBe(10850);
    expect(result.commissionCents).toBe(600);
  });
});
