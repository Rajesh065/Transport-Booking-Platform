import { describe, it, expect } from "vitest";
import { transitionStageSchema } from "@/lib/validation";

describe("Stage transition Zod validation", () => {
  it("accepts valid booking stages and rejects unknown stages", () => {
    expect(
      transitionStageSchema.safeParse({ toStage: "QUOTED", note: "Sent" }).success
    ).toBe(true);
    expect(
      transitionStageSchema.safeParse({ toStage: "INVALID_STAGE" }).success
    ).toBe(false);
  });
});
