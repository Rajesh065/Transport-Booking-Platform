export const ROLES = ["OWNER", "ADMIN", "MANAGER", "DISPATCHER", "CLIENT"] as const;
export type Role = (typeof ROLES)[number];

export const ROLE_LABELS: Record<Role, string> = {
  OWNER: "Mobility Director",
  ADMIN: "Transit Ops Admin",
  MANAGER: "Regional Hub Manager",
  DISPATCHER: "Charter Advisor",
  CLIENT: "Passenger / Corporate",
};

export const ROLE_DASHBOARD_PATHS: Record<Role, string> = {
  OWNER: "/dashboard/owner",
  ADMIN: "/dashboard/admin",
  MANAGER: "/dashboard/manager",
  DISPATCHER: "/dashboard/dispatcher",
  CLIENT: "/dashboard/client",
};

export const BOOKING_TYPES = ["SEAT", "CHARTER"] as const;
export type BookingType = (typeof BOOKING_TYPES)[number];

export const BOOKING_STAGES = [
  "REQUESTED",
  "ROUTE_ASSIGNED",
  "QUOTED",
  "CONFIRMED",
  "IN_TRANSIT",
  "COMPLETED",
  "CANCELLED",
] as const;
export type BookingStage = (typeof BOOKING_STAGES)[number];

export const VALID_STAGE_TRANSITIONS: Record<BookingStage, BookingStage[]> = {
  REQUESTED: ["ROUTE_ASSIGNED", "QUOTED", "CANCELLED"],
  ROUTE_ASSIGNED: ["QUOTED", "CONFIRMED", "CANCELLED"],
  QUOTED: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["IN_TRANSIT", "CANCELLED"],
  IN_TRANSIT: ["COMPLETED", "CANCELLED"],
  COMPLETED: [],
  CANCELLED: [],
};

export const PAYMENT_STATUSES = ["PENDING", "SUCCEEDED", "FAILED", "CANCELLED"] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const VEHICLE_CATEGORIES = ["COACH", "SHUTTLE", "SPRINTER", "EXECUTIVE"] as const;
export type VehicleCategory = (typeof VEHICLE_CATEGORIES)[number];

export const QUOTE_LINE_CATEGORIES = [
  "BASE_CHARTER",
  "MILEAGE",
  "DRIVER_OVERTIME",
  "HUB_FEE",
  "AMENITY",
] as const;
export type QuoteLineCategory = (typeof QUOTE_LINE_CATEGORIES)[number];

export const TICKET_CATEGORIES = ["REFUND", "DELAY", "CHARTER", "ACCOUNT", "OTHER"] as const;
export type TicketCategory = (typeof TICKET_CATEGORIES)[number];

export const DEFAULT_PLATFORM_RULES = {
  taxRatePct: 8.5,
  cancellationFeePct: 15.0,
  maxDiscountPct: 25.0,
  dispatcherCommissionPct: 6.0,
} as const;

export function formatCurrency(cents: number): string {
  const dollars = cents / 100;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(dollars);
}

export function formatDuration(minutes: number): string {
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs === 0) return `${mins}m`;
  return mins === 0 ? `${hrs}h` : `${hrs}h ${mins}m`;
}
