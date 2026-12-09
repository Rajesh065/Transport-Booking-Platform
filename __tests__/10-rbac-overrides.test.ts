import { describe, it, expect } from "vitest";
import {
  canApproveOverrides,
  canDispatchBookings,
  canManagePlatformRules,
  canModerateHubsAndUsers,
} from "@/lib/rbac";

describe("RBAC operational permissions", () => {
  it("restricts platform rule management strictly to OWNER", () => {
    expect(canManagePlatformRules("OWNER")).toBe(true);
    expect(canManagePlatformRules("ADMIN")).toBe(false);
    expect(canManagePlatformRules("MANAGER")).toBe(false);
    expect(canManagePlatformRules("DISPATCHER")).toBe(false);
    expect(canManagePlatformRules("CLIENT")).toBe(false);
  });

  it("allows OWNER and ADMIN to moderate hubs and users", () => {
    expect(canModerateHubsAndUsers("OWNER")).toBe(true);
    expect(canModerateHubsAndUsers("ADMIN")).toBe(true);
    expect(canModerateHubsAndUsers("MANAGER")).toBe(false);
  });

  it("allows OWNER, ADMIN, and MANAGER to approve route overrides", () => {
    expect(canApproveOverrides("MANAGER")).toBe(true);
    expect(canApproveOverrides("DISPATCHER")).toBe(false);
    expect(canDispatchBookings("DISPATCHER")).toBe(true);
    expect(canDispatchBookings("CLIENT")).toBe(false);
  });
});
