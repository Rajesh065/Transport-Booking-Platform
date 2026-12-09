import { describe, it, expect } from "vitest";
import { canAccessDashboard, isValidRole } from "@/lib/rbac";

describe("Role validation and dashboard access", () => {
  it("validates all 5 canonical roles", () => {
    expect(isValidRole("OWNER")).toBe(true);
    expect(isValidRole("ADMIN")).toBe(true);
    expect(isValidRole("MANAGER")).toBe(true);
    expect(isValidRole("DISPATCHER")).toBe(true);
    expect(isValidRole("CLIENT")).toBe(true);
    expect(isValidRole("SUPERUSER")).toBe(false);
  });

  it("allows OWNER into all dashboards and restricts lower roles", () => {
    expect(canAccessDashboard("OWNER", "ADMIN")).toBe(true);
    expect(canAccessDashboard("CLIENT", "ADMIN")).toBe(false);
    expect(canAccessDashboard("DISPATCHER", "MANAGER")).toBe(false);
    expect(canAccessDashboard("DISPATCHER", "DISPATCHER")).toBe(true);
  });
});
