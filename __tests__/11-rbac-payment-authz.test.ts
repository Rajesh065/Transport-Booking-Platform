import { describe, it, expect } from "vitest";
import { AuthContextUser, canModifyBookingStage, canPayOrAcceptBooking } from "@/lib/rbac";

const user = (role: AuthContextUser["role"], id: string, hubId: string | null = null): AuthContextUser => ({
  id,
  email: `${id}@test.io`,
  name: id,
  role,
  hubId,
  emailVerified: true,
  isActive: true,
});

describe("Payment and stage modification ownership", () => {
  const target = { clientId: "client-1", dispatcherId: "disp-1", hubId: "hub-1" };

  it("allows only owning CLIENT or OWNER to pay/accept", () => {
    expect(canPayOrAcceptBooking(user("CLIENT", "client-1"), target)).toBe(true);
    expect(canPayOrAcceptBooking(user("CLIENT", "client-2"), target)).toBe(false);
    expect(canPayOrAcceptBooking(user("DISPATCHER", "disp-1"), target)).toBe(false);
    expect(canPayOrAcceptBooking(user("OWNER", "owner-1"), target)).toBe(true);
  });

  it("prevents CLIENT from modifying dispatch stages", () => {
    expect(canModifyBookingStage(user("CLIENT", "client-1"), target)).toBe(false);
    expect(canModifyBookingStage(user("DISPATCHER", "disp-1"), target)).toBe(true);
  });
});
