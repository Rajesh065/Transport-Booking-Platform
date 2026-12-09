import { Role, ROLES } from "./constants";

export interface AuthContextUser {
  id: string;
  email: string;
  name: string;
  role: Role;
  hubId: string | null;
  emailVerified: boolean;
  isActive: boolean;
}

export interface BookingScopeTarget {
  clientId: string;
  dispatcherId: string | null;
  hubId: string;
}

export function isValidRole(value: string): value is Role {
  return (ROLES as readonly string[]).includes(value);
}

export function canAccessDashboard(userRole: Role, requiredRole: Role): boolean {
  if (userRole === "OWNER") return true;
  return userRole === requiredRole;
}

export function canManagePlatformRules(role: Role): boolean {
  return role === "OWNER";
}

export function canModerateHubsAndUsers(role: Role): boolean {
  return role === "OWNER" || role === "ADMIN";
}

export function canApproveOverrides(role: Role): boolean {
  return role === "OWNER" || role === "ADMIN" || role === "MANAGER";
}

export function canDispatchBookings(role: Role): boolean {
  return role === "OWNER" || role === "ADMIN" || role === "MANAGER" || role === "DISPATCHER";
}

export function canViewBooking(user: AuthContextUser, booking: BookingScopeTarget): boolean {
  switch (user.role) {
    case "OWNER":
    case "ADMIN":
      return true;
    case "MANAGER":
      return user.hubId === null || user.hubId === booking.hubId;
    case "DISPATCHER":
      return (
        booking.dispatcherId === user.id ||
        (user.hubId !== null && user.hubId === booking.hubId)
      );
    case "CLIENT":
      return booking.clientId === user.id;
    default:
      return false;
  }
}

export function canModifyBookingStage(
  user: AuthContextUser,
  booking: BookingScopeTarget
): boolean {
  if (user.role === "OWNER" || user.role === "ADMIN") return true;
  if (user.role === "MANAGER") {
    return user.hubId === null || user.hubId === booking.hubId;
  }
  if (user.role === "DISPATCHER") {
    return (
      booking.dispatcherId === user.id ||
      (user.hubId !== null && user.hubId === booking.hubId)
    );
  }
  return false;
}

export function canPayOrAcceptBooking(
  user: AuthContextUser,
  booking: BookingScopeTarget
): boolean {
  if (user.role === "CLIENT") return booking.clientId === user.id;
  if (user.role === "OWNER") return true;
  return false;
}

export function buildBookingScopeWhere(user: AuthContextUser) {
  switch (user.role) {
    case "OWNER":
    case "ADMIN":
      return {};
    case "MANAGER":
      return user.hubId ? { hubId: user.hubId } : {};
    case "DISPATCHER":
      return user.hubId
        ? { OR: [{ dispatcherId: user.id }, { hubId: user.hubId }] }
        : { dispatcherId: user.id };
    case "CLIENT":
      return { clientId: user.id };
    default:
      return { id: "__none__" };
  }
}
