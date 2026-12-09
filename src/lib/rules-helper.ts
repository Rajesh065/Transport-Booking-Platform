import { prisma } from "./prisma";
import { DEFAULT_PLATFORM_RULES } from "./constants";
import { PricingRuleInput } from "./pricing";

export async function getPlatformPricingRules(): Promise<Required<PricingRuleInput>> {
  const rows = await prisma.platformRule.findMany();
  const map = new Map(rows.map((r) => [r.key, Number(r.value)]));

  return {
    taxRatePct: Number.isFinite(map.get("taxRatePct"))
      ? (map.get("taxRatePct") as number)
      : DEFAULT_PLATFORM_RULES.taxRatePct,
    cancellationFeePct: Number.isFinite(map.get("cancellationFeePct"))
      ? (map.get("cancellationFeePct") as number)
      : DEFAULT_PLATFORM_RULES.cancellationFeePct,
    maxDiscountPct: Number.isFinite(map.get("maxDiscountPct"))
      ? (map.get("maxDiscountPct") as number)
      : DEFAULT_PLATFORM_RULES.maxDiscountPct,
    dispatcherCommissionPct: Number.isFinite(map.get("dispatcherCommissionPct"))
      ? (map.get("dispatcherCommissionPct") as number)
      : DEFAULT_PLATFORM_RULES.dispatcherCommissionPct,
  };
}
