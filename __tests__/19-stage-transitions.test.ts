import { describe, it, expect } from "vitest";
import { VALID_STAGE_TRANSITIONS } from "@/lib/constants";

describe("Booking lifecycle stage state machine", () => {
  it("allows forward progression from REQUESTED to COMPLETED", () => {
    expect(VALID_STAGE_TRANSITIONS.REQUESTED).toContain("ROUTE_ASSIGNED");
    expect(VALID_STAGE_TRANSITIONS.ROUTE_ASSIGNED).toContain("QUOTED");
    expect(VALID_STAGE_TRANSITIONS.QUOTED).toContain("CONFIRMED");
    expect(VALID_STAGE_TRANSITIONS.CONFIRMED).toContain("IN_TRANSIT");
    expect(VALID_STAGE_TRANSITIONS.IN_TRANSIT).toContain("COMPLETED");
  });

  it("treats COMPLETED and CANCELLED as terminal stages", () => {
    expect(VALID_STAGE_TRANSITIONS.COMPLETED).toHaveLength(0);
    expect(VALID_STAGE_TRANSITIONS.CANCELLED).toHaveLength(0);
  });
});
