import { describe, it, expect } from "vitest";
import { supportTicketSchema } from "@/lib/validation";

describe("Support ticket Zod validation", () => {
  it("validates category, subject length, and description", () => {
    expect(
      supportTicketSchema.safeParse({
        subject: "Refund for cancelled coach",
        category: "REFUND",
        description: "Our corporate event was rescheduled; requesting refund.",
      }).success
    ).toBe(true);

    expect(
      supportTicketSchema.safeParse({
        subject: "Hi",
        category: "REFUND",
        description: "Too short",
      }).success
    ).toBe(false);
  });
});
