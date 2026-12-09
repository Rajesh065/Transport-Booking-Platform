import { describe, it, expect } from "vitest";
import { AuthContextUser, canViewBooking } from "@/lib/rbac";

const makeUser = (role: AuthContextUser["role"], id: string, hubId: string | null = null): AuthContextUser => ({
  id,
  email: `${id}@meridiantransit.io`,
  name: id,
  role,
  hubId,
  emailVerified: true,
  isActive: true,
});

describe("RBAC booking visibility scoping", () => {
  const booking = { clientId: "c1", dispatcherId: "d1", hubId: "hub-nyc" };

  it("allows OWNER and ADMIN to view any booking", () => {
    expect(canViewBooking(makeUser("OWNER", "o1"), booking)).toBe(true);
    expect(canViewBooking(makeUser("ADMIN", "a1"), booking)).toBe(true);
  });

  it("scopes MANAGER and DISPATCHER to their hub or assignment", () => {
    expect(canViewBooking(makeUser("MANAGER", "m1", "hub-nyc"), booking)).toBe(true);
    expect(canViewBooking(makeUser("MANAGER", "m2", "hub-bos"), booking)).toBe(false);
    expect(canViewBooking(makeUser("DISPATCHER", "d1", "hub-bos"), booking)).toBe(true);
    expect(canViewBooking(makeUser("DISPATCHER", "d2", "hub-bos"), booking)).toBe(false);
  });

  it("scopes CLIENT strictly to their own bookings", () => {
    expect(canViewBooking(makeUser("CLIENT", "c1"), booking)).toBe(true);
    expect(canViewBooking(makeUser("CLIENT", "c2"), booking)).toBe(false);
  });
});
