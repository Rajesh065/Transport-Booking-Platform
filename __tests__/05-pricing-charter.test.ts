import { describe, it, expect } from "vitest";
import { calculateBookingPricing } from "@/lib/pricing";

describe("Charter multi-line-item pricing", () => {
  it("sums multiple charter line items accurately", () => {
    const result = calculateBookingPricing({
      lineItems: [
        { quantity: 1, unitPriceCents: 210000 },
        { quantity: 2, unitPriceCents: 25000 },
        { quantity: 1, unitPriceCents: 18000 },
      ],
      rules: { taxRatePct: 10, dispatcherCommissionPct: 5 },
    });

    expect(result.subtotalCents).toBe(278000);
    expect(result.taxCents).toBe(27800);
    expect(result.totalCents).toBe(305800);
    expect(result.commissionCents).toBe(13900);
  });
});
