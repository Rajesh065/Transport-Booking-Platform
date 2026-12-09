import { describe, it, expect } from "vitest";
import { calculateBookingPricing } from "@/lib/pricing";

describe("Global discount cap enforcement", () => {
  it("caps combined promo and corporate discount at maxDiscountPct", () => {
    const result = calculateBookingPricing({
      lineItems: [{ quantity: 1, unitPriceCents: 100000 }],
      promoDiscountPct: 20,
      corporateDiscountPct: 15,
      rules: { maxDiscountPct: 25, taxRatePct: 8 },
    });

    expect(result.appliedDiscountPct).toBe(25);
    expect(result.discountCents).toBe(25000);
    expect(result.taxableCents).toBe(75000);
    expect(result.taxCents).toBe(6000);
    expect(result.totalCents).toBe(81000);
  });

  it("respects promoMaxDiscountCents when no corporate discount applies", () => {
    const result = calculateBookingPricing({
      lineItems: [{ quantity: 1, unitPriceCents: 500000 }],
      promoDiscountPct: 20,
      promoMaxDiscountCents: 15000,
      rules: { maxDiscountPct: 25, taxRatePct: 0 },
    });

    expect(result.discountCents).toBe(15000);
    expect(result.totalCents).toBe(485000);
  });
});
