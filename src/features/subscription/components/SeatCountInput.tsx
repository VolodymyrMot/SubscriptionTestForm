import React, { memo, useCallback, useEffect } from 'react';
import { useController, useFormContext, useWatch } from 'react-hook-form';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import FormField from '../../../components/ui/FormField';
import TextField from '../../../components/ui/TextField';
import { Colors } from '../../../constants/colors';
import { BorderRadius, FontSize, HitSlop, Spacing } from '../../../constants/theme';
import {
  PROMO_CODE_REGEX,
  PROMO_SEAT_BONUS,
  SEAT_CONSTRAINTS,
} from '../config';
import type { SubscriptionFormData } from '../schema';

type Props = {
  label: string;
  name: 'seatCount';
};

const SeatCountInput = memo(({ label, name }: Props) => {
  const { control, setValue, getValues, trigger } =
    useFormContext<SubscriptionFormData>();
  const { field, fieldState } = useController({ control, name });
  const tier = useWatch({ control, name: 'tier' });
  const billingCycle = useWatch({ control, name: 'billingCycle' });
  const promoCode = useWatch({ control, name: 'promoCode' });
  const hasPromo = Boolean(promoCode && PROMO_CODE_REGEX.test(promoCode));

  const constraints = SEAT_CONSTRAINTS[tier][billingCycle];
  const min = constraints.min;
  const max = constraints.max + (hasPromo ? PROMO_SEAT_BONUS : 0);

  useEffect(() => {
    const current = getValues('seatCount');
    if (typeof current !== 'number' || Number.isNaN(current)) return;
    const clamped = Math.max(min, Math.min(current, max));
    if (clamped !== current) {
      setValue('seatCount', clamped, { shouldValidate: true });
    } else {
      trigger('seatCount');
    }
  }, [min, max, getValues, setValue, trigger]);

  const step = useCallback(
    (delta: number) => {
      const current = Number.isFinite(field.value) ? field.value : 0;
      field.onChange(current + delta);
    },
    [field],
  );

  const onChangeText = useCallback(
    (text: string) => {
      if (text === '') {
        field.onChange(NaN);
        return;
      }
      const n = parseInt(text, 10);
      if (!Number.isNaN(n)) field.onChange(n);
    },
    [field],
  );

  const displayValue =
    field.value !== undefined && !Number.isNaN(field.value)
      ? String(field.value)
      : '';

  const right = (
    <Text style={styles.range}>
      {min}–{max}
      {hasPromo && (
        <Text style={styles.promo}>  +{PROMO_SEAT_BONUS} promo</Text>
      )}
    </Text>
  );

  return (
    <FormField label={label} right={right} error={fieldState.error?.message}>
      <View style={styles.row}>
        <Pressable
          style={({ pressed }) => [styles.step, pressed && styles.stepPressed]}
          onPress={() => step(-1)}
          hitSlop={HitSlop}
          accessibilityRole="button"
          accessibilityLabel="Decrease seat count"
        >
          <Text style={styles.stepText}>−</Text>
        </Pressable>
        <TextField
          error={!!fieldState.error}
          style={styles.input}
          value={displayValue}
          onChangeText={onChangeText}
          keyboardType="number-pad"
          textAlign="center"
          selectTextOnFocus
          accessibilityLabel="Seat count"
        />
        <Pressable
          style={({ pressed }) => [styles.step, pressed && styles.stepPressed]}
          onPress={() => step(1)}
          hitSlop={HitSlop}
          accessibilityRole="button"
          accessibilityLabel="Increase seat count"
        >
          <Text style={styles.stepText}>+</Text>
        </Pressable>
      </View>
    </FormField>
  );
});

SeatCountInput.displayName = 'SeatCountInput';
export default SeatCountInput;

const styles = StyleSheet.create({
  range: {
    fontSize: FontSize.md,
    color: Colors.muted,
  },
  promo: {
    color: Colors.success,
    fontWeight: '700',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.lg,
  },
  step: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.lg,
    borderWidth: 1.5,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.card,
  },
  stepPressed: {
    opacity: 0.7,
  },
  stepText: {
    fontSize: FontSize['5xl'],
    color: Colors.text,
    lineHeight: 26,
  },
  input: {
    fontSize: FontSize['4xl'],
    fontWeight: '700',
  },
});
