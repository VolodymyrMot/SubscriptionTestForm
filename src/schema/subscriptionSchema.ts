import { z } from 'zod';
import {
  ALL_ADDON_IDS,
  MONTHLY_ADDON_CONSTRAINTS,
  PROMO_CODE_REGEX,
  PROMO_SEAT_BONUS,
  SEAT_CONSTRAINTS,
  type BillingCycle,
  type Tier,
} from '../constants/formConfig';

export const subscriptionSchema = z
  .object({
    tier: z.enum(['basic', 'pro', 'enterprise']),
    billingCycle: z.enum(['monthly', 'annual']),
    seatCount: z.number({ error: 'Must be a number' }).int('Must be a whole number'),
    addOnIds: z.array(z.enum(ALL_ADDON_IDS)).min(1, 'Select at least one add-on'),
    promoCode: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    const { tier, billingCycle, seatCount, addOnIds, promoCode } = data;

    // ── 1. Promo code format ──────────────────────────────────────────────────
    const hasPromoInput = promoCode !== undefined && promoCode.length > 0;
    const hasValidPromo = hasPromoInput && PROMO_CODE_REGEX.test(promoCode!);

    if (hasPromoInput && !hasValidPromo) {
      ctx.addIssue({
        code: "custom",
        path: ['promoCode'],
        message: 'Format must be 2 uppercase letters + 4 digits',
      });
    }

    // ── 2. seatCount — depends on tier + billingCycle + promoCode ────────────
    const constraints = SEAT_CONSTRAINTS[tier as Tier][billingCycle as BillingCycle];
    const effectiveMax = constraints.max + (hasValidPromo ? PROMO_SEAT_BONUS : 0);

    if (isNaN(seatCount)) {
      ctx.addIssue({
        code: "custom",
        path: ['seatCount'],
        message: 'Seat count is required',
      });
    } else if (seatCount < constraints.min) {
      ctx.addIssue({
        code: "custom",
        path: ['seatCount'],
        message: `Min ${constraints.min} seat${constraints.min > 1 ? 's' : ''} for ${tier} ${billingCycle}`,
      });
    } else if (seatCount > effectiveMax) {
      ctx.addIssue({
        code: "custom",
        path: ['seatCount'],
        message: `Max ${effectiveMax} seat${effectiveMax > 1 ? 's' : ''} for ${tier} ${billingCycle}${hasValidPromo ? ' (promo applied)' : ''}`,
      });
    }

    // ── 3. addOnIds — duplicates ──────────────────────────────────────────────
    if (new Set(addOnIds).size !== addOnIds.length) {
      ctx.addIssue({
        code: "custom",
        path: ['addOnIds'],
        message: 'Duplicate add-ons are not allowed',
      });
      return; // further add-on checks are irrelevant
    }

    // ── 4. addOnIds — per-tier constraints (same for monthly and annual) ──────
    const mc = MONTHLY_ADDON_CONSTRAINTS[tier as Tier];

    const disallowed = addOnIds.filter((id) => !mc.allowedIds.includes(id as AddonId));
    if (disallowed.length > 0) {
      ctx.addIssue({
        code: "custom",
        path: ['addOnIds'],
        message: `Not available on ${tier}: ${disallowed.join(', ')}`,
      });
    }

    if (addOnIds.length !== mc.maxCount) {
      ctx.addIssue({
        code: "custom",
        path: ['addOnIds'],
        message: `Select exactly ${mc.maxCount} add-on${mc.maxCount > 1 ? 's' : ''} for ${tier}`,
      });
    }
  });

export type SubscriptionFormData = z.infer<typeof subscriptionSchema>;

// Re-exported so components can compute effective constraints without re-importing
export type { BillingCycle, Tier };
type AddonId = (typeof ALL_ADDON_IDS)[number];
