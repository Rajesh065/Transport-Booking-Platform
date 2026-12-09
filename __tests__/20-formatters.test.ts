import { describe, it, expect } from "vitest";
import { formatCurrency, formatDuration } from "@/lib/constants";

describe("Currency and duration formatters", () => {
  it("formats cents into USD currency strings", () => {
    expect(formatCurrency(4900)).toBe("$49.00");
    expect(formatCurrency(273420)).toBe("$2,734.20");
    expect(formatCurrency(0)).toBe("$0.00");
  });

  it("formats minutes into hours and minutes", () => {
    expect(formatDuration(45)).toBe("45m");
    expect(formatDuration(120)).toBe("2h");
    expect(formatDuration(255)).toBe("4h 15m");
  });
});
