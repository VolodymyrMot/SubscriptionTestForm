export const TIERS = ['basic', 'pro', 'enterprise'] as const;
export const BILLING_CYCLES = ['monthly', 'annual'] as const;

export type Tier = (typeof TIERS)[number];
export type BillingCycle = (typeof BILLING_CYCLES)[number];

// annual ranges are non-overlapping between tiers by design
export const SEAT_CONSTRAINTS: Record<Tier, Record<BillingCycle, { min: number; max: number }>> = {
  basic: {
    monthly: { min: 1, max: 10 },
    annual:  { min: 1,  max: 20 },
  },
  pro: {
    monthly: { min: 5,  max: 18 },
    annual:  { min: 21, max: 90 },
  },
  enterprise: {
    monthly: { min: 10,   max: 500 },
    annual:  { min: 101, max: 1000 },
  },
};

export const PROMO_SEAT_BONUS = 10;
export const PROMO_CODE_REGEX = /^[A-Z]{2}\d{4}$/;

export const ALL_ADDON_IDS = [
  'addon_001',
  'addon_002',
  'addon_003',
  'addon_004',
  'addon_005',
] as const;

export type AddonId = (typeof ALL_ADDON_IDS)[number];

export const ADDON_LABELS: Record<AddonId, string> = {
  addon_001: 'Advanced Analytics',
  addon_002: 'Priority Support',
  addon_003: 'Custom Integrations',
  addon_004: 'SSO & SAML',
  addon_005: 'Dedicated Account Manager',
};

export const BILLING_CYCLE_LABELS: Record<BillingCycle, string> = {
  monthly: 'Monthly',
  annual: 'Annual  ·  Save 20%',
};

export const TIER_LABELS: Record<Tier, string> = {
  basic: 'Basic',
  pro: 'Pro',
  enterprise: 'Enterprise',
};

// Monthly billing restricts the add-on pool and count per tier.
// Annual billing: any ID, any count — no restrictions.
export const MONTHLY_ADDON_CONSTRAINTS: Record<Tier, { allowedIds: AddonId[]; maxCount: number }> =
  {
    basic: { allowedIds: ['addon_001', 'addon_002'], maxCount: 1 },
    pro: { allowedIds: ['addon_001', 'addon_002', 'addon_003', 'addon_004'], maxCount: 2 },
    enterprise: { allowedIds: [...ALL_ADDON_IDS], maxCount: 5 },
  };
