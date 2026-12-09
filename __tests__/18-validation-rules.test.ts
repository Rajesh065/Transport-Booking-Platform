import { describe, it, expect } from "vitest";
import { updatePlatformRuleSchema } from "@/lib/validation";

describe("Platform rule Zod validation", () => {
  it("enforces percentage bounds 0-100 and known rule keys", () => {
    expect(
      updatePlatformRuleSchema.safeParse({ key: "taxRatePct", value: 9.25 }).success
    ).toBe(true);
    expect(
      updatePlatformRuleSchema.safeParse({ key: "taxRatePct", value: -1 }).success
    ).toBe(false);
    expect(
      updatePlatformRuleSchema.safeParse({ key: "taxRatePct", value: 105 }).success
    ).toBe(false);
    expect(
      updatePlatformRuleSchema.safeParse({ key: "unknownKey", value: 10 }).success
    ).toBe(false);
  });
});
