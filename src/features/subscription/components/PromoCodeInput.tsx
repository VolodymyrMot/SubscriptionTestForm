import React, { memo, useCallback } from 'react';
import { useController, useFormContext } from 'react-hook-form';
import { StyleSheet, Text, View } from 'react-native';

import FormField from '../../../components/ui/FormField';
import TextField from '../../../components/ui/TextField';
import { Colors } from '../../../constants/colors';
import { BorderRadius, FontSize, Spacing } from '../../../constants/theme';
import { PROMO_CODE_REGEX, PROMO_SEAT_BONUS } from '../config';
import type { SubscriptionFormData } from '../schema';

type Props = {
  label: string;
  name: 'promoCode';
};

const PROMO_MAX_LENGTH = 6;

const PromoCodeInput = memo(({ label, name }: Props) => {
  const { control } = useFormContext<SubscriptionFormData>();
  const { field, fieldState } = useController({ control, name });

  const value = field.value ?? '';
  const valid = value.length > 0 && PROMO_CODE_REGEX.test(value);

  const onChangeText = useCallback(
    (text: string) => field.onChange(text.toUpperCase()),
    [field],
  );

  const labelNode = (
    <>
      {label}
      {'  '}
      <Text style={styles.optional}>optional</Text>
    </>
  );

  return (
    <FormField
      label={labelNode}
      error={fieldState.error?.message}
      hint={`2 letters + 4 digits · adds +${PROMO_SEAT_BONUS} seats when valid`}
    >
      <View style={styles.row}>
        <TextField
          error={!!fieldState.error}
          valid={valid}
          style={styles.input}
          value={value}
          onChangeText={onChangeText}
          autoCapitalize="characters"
          autoCorrect={false}
          maxLength={PROMO_MAX_LENGTH}
          accessibilityLabel="Promo code"
        />
        {valid && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>+{PROMO_SEAT_BONUS} seats</Text>
          </View>
        )}
      </View>
    </FormField>
  );
});

PromoCodeInput.displayName = 'PromoCodeInput';
export default PromoCodeInput;

const styles = StyleSheet.create({
  optional: {
    fontWeight: '400',
    fontSize: FontSize.sm,
    color: Colors.disabledText,
    textTransform: 'none',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.lg,
  },
  input: {
    fontSize: FontSize['3xl'],
    fontWeight: '700',
    letterSpacing: 3,
  },
  badge: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.successLight,
  },
  badgeText: {
    fontSize: FontSize.md,
    fontWeight: '700',
    color: Colors.success,
  },
});
