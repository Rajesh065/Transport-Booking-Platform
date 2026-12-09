import { describe, it, expect } from "vitest";
import { calculateBookingPricing } from "@/lib/pricing";

describe("Cancellation fee pricing", () => {
  it("applies cancellationFeePct and zeroes commission when cancelled", () => {
    const result = calculateBookingPricing({
      lineItems: [{ quantity: 1, unitPriceCents: 100000 }],
      isCancelled: true,
      rules: { cancellationFeePct: 15, taxRatePct: 8.5, dispatcherCommissionPct: 6 },
    });

    expect(result.cancellationFeeCents).toBe(15000);
    expect(result.totalCents).toBe(15000);
    expect(result.commissionCents).toBe(0);
  });
});
