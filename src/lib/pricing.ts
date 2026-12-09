import { DEFAULT_PLATFORM_RULES } from "./constants";

export interface PricingRuleInput {
  taxRatePct?: number;
  cancellationFeePct?: number;
  maxDiscountPct?: number;
  dispatcherCommissionPct?: number;
}

export interface PricingLineItem {
  quantity: number;
  unitPriceCents: number;
}

export interface PricingCalculationInput {
  lineItems: PricingLineItem[];
  promoDiscountPct?: number;
  promoMaxDiscountCents?: number | null;
  corporateDiscountPct?: number;
  rules?: PricingRuleInput;
  isCancelled?: boolean;
}

export interface PricingResult {
  subtotalCents: number;
  appliedDiscountPct: number;
  discountCents: number;
  taxableCents: number;
  taxCents: number;
  cancellationFeeCents: number;
  totalCents: number;
  commissionCents: number;
}

export function calculateBookingPricing(input: PricingCalculationInput): PricingResult {
  const taxRatePct = input.rules?.taxRatePct ?? DEFAULT_PLATFORM_RULES.taxRatePct;
  const cancellationFeePct =
    input.rules?.cancellationFeePct ?? DEFAULT_PLATFORM_RULES.cancellationFeePct;
  const maxDiscountPct =
    input.rules?.maxDiscountPct ?? DEFAULT_PLATFORM_RULES.maxDiscountPct;
  const dispatcherCommissionPct =
    input.rules?.dispatcherCommissionPct ??
    DEFAULT_PLATFORM_RULES.dispatcherCommissionPct;

  const subtotalCents = input.lineItems.reduce((sum, item) => {
    const qty = Math.max(0, Math.floor(item.quantity));
    const unit = Math.max(0, Math.floor(item.unitPriceCents));
    return sum + qty * unit;
  }, 0);

  const combinedRawDiscountPct =
    Math.max(0, input.promoDiscountPct ?? 0) +
    Math.max(0, input.corporateDiscountPct ?? 0);
  const appliedDiscountPct = Math.min(combinedRawDiscountPct, maxDiscountPct);

  let discountCents = Math.round((subtotalCents * appliedDiscountPct) / 100);
  if (
    input.promoMaxDiscountCents != null &&
    input.promoMaxDiscountCents >= 0 &&
    !input.corporateDiscountPct
  ) {
    discountCents = Math.min(discountCents, input.promoMaxDiscountCents);
  }
  discountCents = Math.min(discountCents, subtotalCents);

  const taxableCents = Math.max(0, subtotalCents - discountCents);
  const taxCents = Math.round((taxableCents * taxRatePct) / 100);

  const cancellationFeeCents = input.isCancelled
    ? Math.round((taxableCents * cancellationFeePct) / 100)
    : 0;

  const totalCents = input.isCancelled
    ? cancellationFeeCents
    : taxableCents + taxCents;

  const commissionCents = input.isCancelled
    ? 0
    : Math.round((taxableCents * dispatcherCommissionPct) / 100);

  return {
    subtotalCents,
    appliedDiscountPct,
    discountCents,
    taxableCents,
    taxCents,
    cancellationFeeCents,
    totalCents,
    commissionCents,
  };
}
