import { describe, it, expect } from "vitest";
import { hashPassword, verifyPassword } from "@/lib/crypto";

describe("Password hashing with scrypt", () => {
  it("hashes and verifies matching passwords", () => {
    const hash = hashPassword("MeridianDemo2026!");
    expect(hash).toContain(":");
    expect(verifyPassword("MeridianDemo2026!", hash)).toBe(true);
  });

  it("produces unique salts per invocation", () => {
    const h1 = hashPassword("SamePassword123!");
    const h2 = hashPassword("SamePassword123!");
    expect(h1).not.toBe(h2);
  });

  it("rejects incorrect passwords and malformed hashes", () => {
    const hash = hashPassword("CorrectHorse99!");
    expect(verifyPassword("WrongPassword", hash)).toBe(false);
    expect(verifyPassword("CorrectHorse99!", "malformed")).toBe(false);
  });
});
