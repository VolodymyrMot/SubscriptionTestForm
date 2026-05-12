import React, { memo, useEffect } from 'react';
import { useController, useFormContext, useWatch } from 'react-hook-form';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

import { Colors } from '../../constants/colors';
import { PROMO_SEAT_BONUS, SEAT_CONSTRAINTS, type BillingCycle, type Tier } from '../../constants/formConfig';
import type { SubscriptionFormData } from '../../schema/subscriptionSchema';

type Props = { label: string; name: 'seatCount'; hasPromo: boolean }

const SeatCountInput = memo(({ label, name, hasPromo }: Props) => {

  const { control, setValue, getValues, trigger } = useFormContext<SubscriptionFormData>();
  const { field, fieldState } = useController({ control, name });
  const [tier, billingCycle] = useWatch({ control, name: ['tier', 'billingCycle'] });

  const constraints = SEAT_CONSTRAINTS[tier as Tier]?.[billingCycle as BillingCycle];
  const max = constraints ? constraints.max + (hasPromo ? PROMO_SEAT_BONUS : 0) : 0;

  useEffect(() => {
    if (!constraints) return;
    const cur = getValues('seatCount');
    if (typeof cur !== 'number' || isNaN(cur)) return;
    const clamped = Math.max(constraints.min, Math.min(cur, max));
    if (clamped !== cur) {
      setValue('seatCount', clamped, { shouldValidate: true });
    } else {
      trigger('seatCount');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tier, billingCycle, hasPromo]);

  const step = (delta: number) => field.onChange((field.value || 0) + delta);

  return (
    <View style={styles.wrap}>
      <View style={styles.header}>
        <Text style={styles.label}>{label}</Text>
        {constraints && (
          <Text style={styles.range}>
            {constraints.min}–{max}
            {hasPromo && <Text style={styles.promo}>  +{PROMO_SEAT_BONUS} promo</Text>}
          </Text>
        )}
      </View>

      <View style={styles.row}>
        <TouchableOpacity style={styles.step} onPress={() => step(-1)} activeOpacity={0.7}>
          <Text style={styles.stepText}>−</Text>
        </TouchableOpacity>
        <TextInput
          style={[styles.input, fieldState.error && styles.inputErr]}
          value={field.value !== undefined && !isNaN(field.value) ? String(field.value) : ''}
          onChangeText={(t) => {
            if (t === '') return field.onChange(NaN);
            const n = parseInt(t, 10);
            if (!isNaN(n)) field.onChange(n);
          }}
          keyboardType="number-pad"
          textAlign="center"
          selectTextOnFocus
        />
        <TouchableOpacity style={styles.step} onPress={() => step(1)} activeOpacity={0.7}>
          <Text style={styles.stepText}>+</Text>
        </TouchableOpacity>
      </View>

      {fieldState.error && <Text style={styles.err}>{fieldState.error.message}</Text>}
    </View>
  );
});

SeatCountInput.displayName = 'SeatCountInput';
export default SeatCountInput;

const styles = StyleSheet.create({
  wrap: {
    marginBottom: 4,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.muted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  range: {
    fontSize: 12,
    color: Colors.muted,
  },
  promo: {
    color: Colors.success,
    fontWeight: '700',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  step: {
    width: 44,
    height: 44,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.card,
  },
  stepText: {
    fontSize: 22,
    color: Colors.text,
    lineHeight: 26,
  },
  input: {
    flex: 1,
    height: 44,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.card,
    fontSize: 20,
    fontWeight: '700',
    color: Colors.text,
  },
  inputErr: {
    borderColor: Colors.error,
  },
  err: {
    marginTop: 6,
    fontSize: 12,
    color: Colors.error,
  },
});
