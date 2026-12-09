import { z } from "zod";
import {
  BOOKING_STAGES,
  BOOKING_TYPES,
  PAYMENT_STATUSES,
  QUOTE_LINE_CATEGORIES,
  ROLES,
  TICKET_CATEGORIES,
} from "./constants";

export const signupSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  email: z.string().trim().email("Valid email address is required").toLowerCase(),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128),
  phone: z.string().trim().max(30).optional(),
  company: z.string().trim().max(100).optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Valid email address is required").toLowerCase(),
  password: z.string().min(1, "Password is required"),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Valid email address is required").toLowerCase(),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(16, "Invalid reset token"),
  password: z.string().min(8, "Password must be at least 8 characters").max(128),
});

export const createBookingSchema = z.object({
  type: z.enum(BOOKING_TYPES),
  corridorId: z.string().min(1, "Corridor is required"),
  scheduleId: z.string().optional(),
  passengerCount: z.number().int().min(1).max(200),
  departureDate: z.string().min(1, "Departure date is required"),
  originAddress: z.string().trim().max(200).optional(),
  destAddress: z.string().trim().max(200).optional(),
  promoCode: z.string().trim().max(40).optional(),
  corporateAccountId: z.string().optional(),
  notes: z.string().trim().max(1000).optional(),
});

export const transitionStageSchema = z.object({
  toStage: z.enum(BOOKING_STAGES),
  note: z.string().trim().max(500).optional(),
  vehicleId: z.string().optional(),
  driverId: z.string().optional(),
  overrideApproved: z.boolean().optional(),
});

export const createQuoteSchema = z.object({
  bookingId: z.string().min(1),
  validDays: z.number().int().min(1).max(60).default(7),
  notes: z.string().trim().max(1000).optional(),
  promoCode: z.string().trim().max(40).optional(),
  lineItems: z
    .array(
      z.object({
        label: z.string().trim().min(2).max(120),
        category: z.enum(QUOTE_LINE_CATEGORIES),
        quantity: z.number().int().min(1).max(500),
        unitPriceCents: z.number().int().min(0).max(50_000_000),
      })
    )
    .min(1, "At least one quote line item is required"),
});

export const sandboxPaymentSchema = z.object({
  outcome: z.enum(["succeeded", "failed", "cancelled"]),
  quoteId: z.string().optional(),
});

export const dispatchActivitySchema = z.object({
  type: z.enum(["CHECK_IN", "DISPATCH_NOTE", "ROUTE_OVERRIDE", "CALL", "FOLLOW_UP"]),
  summary: z.string().trim().min(3).max(500),
  dueAt: z.string().optional(),
});

export const supportTicketSchema = z.object({
  bookingId: z.string().optional(),
  subject: z.string().trim().min(4).max(150),
  category: z.enum(TICKET_CATEGORIES),
  priority: z.enum(["LOW", "MEDIUM", "HIGH"]).default("MEDIUM"),
  description: z.string().trim().min(10).max(2000),
});

export const updateTicketSchema = z.object({
  status: z.enum(["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"]).optional(),
  resolutionNote: z.string().trim().max(1000).optional(),
  assignedToId: z.string().optional(),
});

export const updatePlatformRuleSchema = z.object({
  key: z.enum([
    "taxRatePct",
    "cancellationFeePct",
    "maxDiscountPct",
    "dispatcherCommissionPct",
  ]),
  value: z.number().min(0).max(100),
});

export const provisionUserSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(8).max(128),
  role: z.enum(ROLES),
  hubId: z.string().optional(),
  phone: z.string().trim().max(30).optional(),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: z.string().trim().max(30).optional(),
  company: z.string().trim().max(100).optional(),
});

export const paymentStatusSchema = z.enum(PAYMENT_STATUSES);
