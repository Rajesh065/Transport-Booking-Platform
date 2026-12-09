import { describe, it, expect } from "vitest";
import { AuthContextUser, buildBookingScopeWhere } from "@/lib/rbac";

const mk = (role: AuthContextUser["role"], id: string, hubId: string | null = null): AuthContextUser => ({
  id,
  email: `${id}@meridiantransit.io`,
  name: id,
  role,
  hubId,
  emailVerified: true,
  isActive: true,
});

describe("Prisma booking scope query builder", () => {
  it("returns empty filter for OWNER and ADMIN", () => {
    expect(buildBookingScopeWhere(mk("OWNER", "o1"))).toEqual({});
    expect(buildBookingScopeWhere(mk("ADMIN", "a1"))).toEqual({});
  });

  it("scopes MANAGER by hubId, DISPATCHER by dispatcherId/hubId, and CLIENT by clientId", () => {
    expect(buildBookingScopeWhere(mk("MANAGER", "m1", "hub-1"))).toEqual({ hubId: "hub-1" });
    expect(buildBookingScopeWhere(mk("DISPATCHER", "d1", "hub-1"))).toEqual({
      OR: [{ dispatcherId: "d1" }, { hubId: "hub-1" }],
    });
    expect(buildBookingScopeWhere(mk("CLIENT", "c1"))).toEqual({ clientId: "c1" });
  });
});
