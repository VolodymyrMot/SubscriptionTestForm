import React, { memo } from 'react';
import { useController, useFormContext } from 'react-hook-form';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { Colors } from '../../constants/colors';
import { PROMO_CODE_REGEX, PROMO_SEAT_BONUS } from '../../constants/formConfig';
import type { SubscriptionFormData } from '../../schema/subscriptionSchema';

type Props = { label: string; name: 'promoCode' }

const PromoCodeInput = memo(({ label, name }: Props) => {

  const { control } = useFormContext<SubscriptionFormData>();
  const { field, fieldState } = useController({ control, name });

  const value = field.value ?? '';
  const valid = value.length > 0 && PROMO_CODE_REGEX.test(value);

  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>
        {label}  <Text style={styles.optional}>optional</Text>
      </Text>

      <View style={styles.row}>
        <TextInput
          style={[styles.input, fieldState.error && styles.inputErr, valid && styles.inputOk]}
          placeholder=""
          placeholderTextColor={Colors.disabledText}
          value={value}
          onChangeText={(t) => field.onChange(t.toUpperCase())}
          autoCapitalize="characters"
          autoCorrect={false}
          maxLength={6}
        />
        {valid && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>+{PROMO_SEAT_BONUS} seats</Text>
          </View>
        )}
      </View>

      {fieldState.error
        ? <Text style={styles.err}>{fieldState.error.message}</Text>
        : <Text style={styles.hint}>2 letters + 4 digits · adds +{PROMO_SEAT_BONUS} seats when valid</Text>
      }
    </View>
  );
});

PromoCodeInput.displayName = 'PromoCodeInput';
export default PromoCodeInput;

const styles = StyleSheet.create({
  wrap: {
    marginBottom: 4,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.muted,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  optional: {
    fontWeight: '400',
    fontSize: 11,
    color: Colors.disabledText,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  input: {
    flex: 1,
    height: 44,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.card,
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
    letterSpacing: 3,
  },
  inputErr: {
    borderColor: Colors.error,
  },
  inputOk: {
    borderColor: Colors.success,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: Colors.successLight,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.success,
  },
  hint: {
    marginTop: 6,
    fontSize: 12,
    color: Colors.disabledText,
  },
  err: {
    marginTop: 6,
    fontSize: 12,
    color: Colors.error,
  },
});
