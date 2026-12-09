import { describe, it, expect } from "vitest";
import { loginSchema } from "@/lib/validation";

describe("Login Zod validation", () => {
  it("accepts valid email and non-empty password", () => {
    const res = loginSchema.safeParse({
      email: "CLIENT@MeridianTransit.io",
      password: "MeridianDemo2026!",
    });
    expect(res.success).toBe(true);
    if (res.success) {
      expect(res.data.email).toBe("client@meridiantransit.io");
    }
  });

  it("rejects empty password", () => {
    expect(
      loginSchema.safeParse({ email: "a@b.com", password: "" }).success
    ).toBe(false);
  });
});
