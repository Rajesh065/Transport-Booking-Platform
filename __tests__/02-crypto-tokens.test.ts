import { describe, it, expect } from "vitest";
import { generateSecureToken, hashToken } from "@/lib/crypto";

describe("Token hashing and generation", () => {
  it("generates hex tokens of expected length", () => {
    const token = generateSecureToken(24);
    expect(token).toHaveLength(48);
    expect(/^[a-f0-9]+$/.test(token)).toBe(true);
  });

  it("hashes tokens deterministically with SHA-256", () => {
    const t = "sample-reset-token";
    expect(hashToken(t)).toBe(hashToken(t));
    expect(hashToken(t)).toHaveLength(64);
    expect(hashToken(t)).not.toBe(hashToken("other-token"));
  });
});
