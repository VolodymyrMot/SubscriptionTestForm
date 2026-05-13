import type { AddonId, Tier } from '../src/features/subscription/config';
import { subscriptionSchema } from '../src/features/subscription/schema';

// ─── helpers ────────────────────────────────────────────────────────────────

type Input = Parameters<typeof subscriptionSchema.safeParse>[0];

// Exactly satisfies each tier's allowedIds + maxCount constraints
const VALID_ADDONS: Record<Tier, AddonId[]> = {
  basic:      ['addon_001'],
  pro:        ['addon_001', 'addon_002'],
  enterprise: ['addon_001', 'addon_002', 'addon_003', 'addon_004', 'addon_005'],
};

const base = (overrides: Partial<Input> = {}): Input => ({
  tier: 'basic',
  billingCycle: 'annual',
  seatCount: 1,
  addOnIds: VALID_ADDONS.basic,
  promoCode: '',
  ...overrides,
});

const ok = (overrides?: Partial<Input>) =>
  subscriptionSchema.safeParse(base(overrides));

const err = (overrides?: Partial<Input>) => {
  const result = subscriptionSchema.safeParse(base(overrides));
  expect(result.success).toBe(false);
  if (!result.success) return result.error.flatten().fieldErrors;
  return {};
};

// ─── seatCount — monthly ─────────────────────────────────────────────────────
// basic: 1–10 | pro: 5–18 | enterprise: 10–500

describe('seatCount — monthly ranges', () => {
  test.each([
    ['basic',      1,   true ],
    ['basic',      10,  true ],
    ['basic',      0,   false],
    ['basic',      11,  false],
    ['pro',        5,   true ],
    ['pro',        18,  true ],
    ['pro',        4,   false],
    ['pro',        19,  false],
    ['enterprise', 10,  true ],
    ['enterprise', 500, true ],
    ['enterprise', 9,   false],
    ['enterprise', 501, false],
  ] as const)(
    '%s monthly seat=%d → valid=%s',
    (tier, seatCount, valid) => {
      const result = ok({ tier, billingCycle: 'monthly', seatCount, addOnIds: VALID_ADDONS[tier] });
      expect(result.success).toBe(valid);
    },
  );
});

// ─── seatCount — annual ───────────────────────────────────────────────────────
// basic: 1–20 | pro: 21–90 | enterprise: 101–1000

describe('seatCount — annual ranges', () => {
  test.each([
    ['basic',      1,    true ],
    ['basic',      20,   true ],
    ['basic',      0,    false],
    ['basic',      21,   false],
    ['pro',        21,   true ],
    ['pro',        90,   true ],
    ['pro',        20,   false],
    ['pro',        91,   false],
    ['enterprise', 101,  true ],
    ['enterprise', 1000, true ],
    ['enterprise', 100,  false],
    ['enterprise', 1001, false],
  ] as const)(
    '%s annual seat=%d → valid=%s',
    (tier, seatCount, valid) => {
      const result = ok({ tier, billingCycle: 'annual', seatCount, addOnIds: VALID_ADDONS[tier] });
      expect(result.success).toBe(valid);
    },
  );
});

// ─── promoCode — format & seatCount bonus ────────────────────────────────────

describe('promoCode', () => {
  test('valid format AB1234 is accepted', () => {
    expect(ok({ promoCode: 'AB1234' }).success).toBe(true);
  });

  test('invalid format — lowercase', () => {
    expect(err({ promoCode: 'ab1234' }).promoCode).toBeDefined();
  });

  test('invalid format — too short', () => {
    expect(err({ promoCode: 'AB123' }).promoCode).toBeDefined();
  });

  test('invalid format — too long', () => {
    expect(err({ promoCode: 'AB12345' }).promoCode).toBeDefined();
  });

  test('empty string is treated as absent (valid)', () => {
    expect(ok({ promoCode: '' }).success).toBe(true);
  });

  // basic monthly max=10, promo bonus=+10 → effective max=20
  test('valid promo raises basic monthly max from 10 to 20', () => {
    expect(ok({ billingCycle: 'monthly', seatCount: 11, promoCode: 'AB1234' }).success).toBe(true);
    expect(ok({ billingCycle: 'monthly', seatCount: 20, promoCode: 'AB1234' }).success).toBe(true);
    expect(ok({ billingCycle: 'monthly', seatCount: 21, promoCode: 'AB1234' }).success).toBe(false);
  });

  test('invalid-format promo does NOT grant the bonus', () => {
    expect(ok({ billingCycle: 'monthly', seatCount: 11, promoCode: 'ab1234' }).success).toBe(false);
  });

  // pro annual max=90, promo → 100
  test('valid promo raises pro annual max from 90 to 100', () => {
    expect(
      ok({ tier: 'pro', billingCycle: 'annual', seatCount: 100, promoCode: 'ZZ9999', addOnIds: VALID_ADDONS.pro }).success,
    ).toBe(true);
    expect(
      ok({ tier: 'pro', billingCycle: 'annual', seatCount: 101, promoCode: 'ZZ9999', addOnIds: VALID_ADDONS.pro }).success,
    ).toBe(false);
  });
});

// ─── addOnIds — same constraints for monthly and annual ──────────────────────

describe('addOnIds — basic (allowedIds=[001,002], maxCount=1)', () => {
  test.each(['monthly', 'annual'] as const)('basic %s: exactly 1 add-on required', (billingCycle) => {
    expect(ok({ billingCycle, addOnIds: ['addon_001'] as AddonId[] }).success).toBe(true);
  });

  test.each(['monthly', 'annual'] as const)('basic %s: 0 add-ons rejected', (billingCycle) => {
    expect(err({ billingCycle, addOnIds: [] as AddonId[] }).addOnIds).toBeDefined();
  });

  test.each(['monthly', 'annual'] as const)('basic %s: 2 add-ons rejected (maxCount=1)', (billingCycle) => {
    expect(err({ billingCycle, addOnIds: ['addon_001', 'addon_002'] as AddonId[] }).addOnIds).toBeDefined();
  });

  test.each(['monthly', 'annual'] as const)('basic %s: addon_003 not in allowedIds', (billingCycle) => {
    expect(err({ billingCycle, addOnIds: ['addon_003'] as AddonId[] }).addOnIds).toBeDefined();
  });
});

describe('addOnIds — pro (allowedIds=[001–004], maxCount=2)', () => {
  test.each([
    ['monthly', 5 ],
    ['annual',  21],
  ] as const)('pro %s: exactly 2 allowed add-ons OK', (billingCycle, seatCount) => {
    expect(
      ok({ tier: 'pro', billingCycle, seatCount, addOnIds: ['addon_001', 'addon_003'] as AddonId[] }).success,
    ).toBe(true);
  });

  test.each([
    ['monthly', 5 ],
    ['annual',  21],
  ] as const)('pro %s: 1 add-on rejected (maxCount=2)', (billingCycle, seatCount) => {
    expect(
      err({ tier: 'pro', billingCycle, seatCount, addOnIds: ['addon_001'] as AddonId[] }).addOnIds,
    ).toBeDefined();
  });

  test.each([
    ['monthly', 5 ],
    ['annual',  21],
  ] as const)('pro %s: 3 add-ons rejected (maxCount=2)', (billingCycle, seatCount) => {
    expect(
      err({ tier: 'pro', billingCycle, seatCount, addOnIds: ['addon_001', 'addon_002', 'addon_003'] as AddonId[] }).addOnIds,
    ).toBeDefined();
  });

  test.each([
    ['monthly', 5 ],
    ['annual',  21],
  ] as const)('pro %s: addon_005 not in allowedIds', (billingCycle, seatCount) => {
    expect(
      err({ tier: 'pro', billingCycle, seatCount, addOnIds: ['addon_004', 'addon_005'] as AddonId[] }).addOnIds,
    ).toBeDefined();
  });
});

describe('addOnIds — enterprise (all IDs allowed, maxCount=5)', () => {
  test.each([
    ['monthly', 10 ],
    ['annual',  101],
  ] as const)('enterprise %s: all 5 IDs required', (billingCycle, seatCount) => {
    expect(
      ok({ tier: 'enterprise', billingCycle, seatCount, addOnIds: VALID_ADDONS.enterprise }).success,
    ).toBe(true);
  });

  test.each([
    ['monthly', 10 ],
    ['annual',  101],
  ] as const)('enterprise %s: 4 add-ons rejected (maxCount=5)', (billingCycle, seatCount) => {
    expect(
      err({ tier: 'enterprise', billingCycle, seatCount, addOnIds: ['addon_001', 'addon_002', 'addon_003', 'addon_004'] as AddonId[] }).addOnIds,
    ).toBeDefined();
  });
});

// ─── addOnIds — duplicates ────────────────────────────────────────────────────

describe('addOnIds — duplicates', () => {
  test('duplicate IDs are rejected', () => {
    expect(
      err({ tier: 'pro', seatCount: 21, addOnIds: ['addon_001', 'addon_001'] as AddonId[] }).addOnIds,
    ).toBeDefined();
  });
});

// ─── seatCount boundary edges ─────────────────────────────────────────────────

describe('seatCount — exact boundary values', () => {
  test.each([
    ['basic',      'monthly', 1,    true ],
    ['basic',      'monthly', 10,   true ],
    ['basic',      'annual',  1,    true ],
    ['basic',      'annual',  20,   true ],
    ['pro',        'monthly', 5,    true ],
    ['pro',        'monthly', 18,   true ],
    ['pro',        'annual',  21,   true ],
    ['pro',        'annual',  90,   true ],
    ['enterprise', 'monthly', 10,   true ],
    ['enterprise', 'monthly', 500,  true ],
    ['enterprise', 'annual',  101,  true ],
    ['enterprise', 'annual',  1000, true ],
  ] as const)('%s %s seat=%d → %s', (tier, billingCycle, seatCount, valid) => {
    const result = ok({ tier, billingCycle, seatCount, addOnIds: VALID_ADDONS[tier] });
    expect(result.success).toBe(valid);
  });
});
