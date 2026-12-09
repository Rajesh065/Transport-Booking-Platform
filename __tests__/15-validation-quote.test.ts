import { describe, it, expect } from "vitest";
import { createQuoteSchema } from "@/lib/validation";

describe("Charter quote Zod validation", () => {
  it("requires at least one line item with non-negative price", () => {
    expect(
      createQuoteSchema.safeParse({
        bookingId: "bk-1",
        lineItems: [],
      }).success
    ).toBe(false);

    expect(
      createQuoteSchema.safeParse({
        bookingId: "bk-1",
        lineItems: [
          {
            label: "Coach Charter",
            category: "BASE_CHARTER",
            quantity: 1,
            unitPriceCents: 180000,
          },
        ],
      }).success
    ).toBe(true);
  });
});
