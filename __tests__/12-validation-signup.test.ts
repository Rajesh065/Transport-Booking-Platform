import { describe, it, expect } from "vitest";
import { signupSchema } from "@/lib/validation";

describe("Signup Zod validation", () => {
  it("normalizes email to lowercase and trims whitespace", () => {
    const parsed = signupSchema.safeParse({
      name: "  Alex Rivera  ",
      email: "  Alex.Rivera@Example.COM ",
      password: "StrongPassword123!",
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.name).toBe("Alex Rivera");
      expect(parsed.data.email).toBe("alex.rivera@example.com");
    }
  });

  it("rejects short passwords and invalid emails", () => {
    expect(
      signupSchema.safeParse({
        name: "Alex",
        email: "not-an-email",
        password: "short",
      }).success
    ).toBe(false);
  });
});
