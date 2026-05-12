# Subscription Configuration Form

A React Native (Expo) form with complex cross-field validation built with `react-hook-form` + Zod v4.

## Run

```bash
npm install
npx expo start        # scan QR with Expo Go, or press i/a for simulator
npm test              # run 49 schema boundary tests
```

## Design Notes

### Dependency graph

```
tier ──┬──→ seatCount (min/max)
       └──→ addOnIds  (allowed pool, count cap)  [monthly only]

billingCycle ──┬──→ seatCount (different ranges per cycle)
               └──→ addOnIds  (monthly: restricted pool; annual: unrestricted)

promoCode ────────→ seatCount.max + 10  (only when format matches /^[A-Z]{2}\d{4}$/)
```

### Single Zod schema — one `.superRefine()` pass

All cross-field rules live in one `superRefine` callback that receives the full object. The promo-code validity flag is computed once and reused for both the promo-code path error and the `seatCount` upper bound — no duplication, no redundant passes.

### Re-render isolation via `useWatch` at leaf level

The `FormProvider` parent never calls `watch()` — it does not re-render on field changes. Each child subscribes only to the fields it needs:

| Component | Watched fields | Re-renders when |
|---|---|---|
| `TierSelector` | — (via `useController`) | tier changes |
| `BillingCycleSelector` | — (via `useController`) | billingCycle changes |
| `SeatCountInput` | `tier`, `billingCycle`, `promoCode` | constraints or promo changes |
| `AddOnSelector` | `tier`, `billingCycle` | tier or cycle changes |
| `PromoCodeInput` | — (via `useController`) | promoCode changes |

Changing `seatCount` does not trigger any sibling re-render.

### Cascading resets without parent re-renders

When `tier` or `billingCycle` change, child components self-correct via `useEffect` + `setValue`:

- `SeatCountInput` clamps the current value to the new `[min, max]` window.
- `AddOnSelector` strips add-ons that are no longer in the allowed pool.

Both call `setValue(..., { shouldValidate: true })` so errors update immediately.

### Annual billing unlocks all add-ons

For `billingCycle === 'annual'` the add-on block in `superRefine` is skipped entirely — no pool check, no count cap. The cascade `useEffect` in `AddOnSelector` also early-returns for annual.

### `z.coerce.number()` for TextInput → number coercion

`TextInput` always yields strings. Using `z.coerce.number()` handles the string→number cast at the schema boundary, keeping the form value typed as `number` everywhere.

### `React.memo` + `displayName` on all leaf components

Every field component is wrapped in `memo()` to prevent re-renders triggered by any future parent state change outside of react-hook-form's internal subscription system.

### Seat count ranges

| Tier | Monthly | Annual |
|---|---|---|
| basic | 1–10 | 5–24 |
| pro | 1–50 | 25–99 |
| enterprise | 1–500 | 100–1000 |

Annual ranges are intentionally non-overlapping between tiers.

### Add-on monthly constraints

| Tier | Allowed IDs | Max |
|---|---|---|
| basic | addon_001, addon_002 | 1 |
| pro | addon_001–addon_004 | 2 |
| enterprise | all 5 | 5 |
