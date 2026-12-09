import { describe, it, expect, beforeEach } from "vitest";
import { checkRateLimit, clearRateLimitStore } from "@/lib/rate-limit";

describe("Sliding window rate limiter", () => {
  beforeEach(() => {
    clearRateLimitStore();
  });

  it("allows requests within quota and blocks once exceeded", () => {
    const k = "login:10.0.0.1";
    expect(checkRateLimit(k, 3, 60_000).allowed).toBe(true);
    expect(checkRateLimit(k, 3, 60_000).allowed).toBe(true);
    expect(checkRateLimit(k, 3, 60_000).allowed).toBe(true);

    const blocked = checkRateLimit(k, 3, 60_000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);
  });

  it("isolates limits across distinct keys", () => {
    checkRateLimit("key-a", 1, 60_000);
    expect(checkRateLimit("key-a", 1, 60_000).allowed).toBe(false);
    expect(checkRateLimit("key-b", 1, 60_000).allowed).toBe(true);
  });
});
