import React, { memo } from 'react';
import { useController, useFormContext } from 'react-hook-form';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { Colors } from '../../constants/colors';
import { BILLING_CYCLES } from '../../constants/formConfig';
import type { SubscriptionFormData } from '../../schema/subscriptionSchema';

const CYCLE_LABELS = { monthly: 'Monthly', annual: 'Annual  ·  Save 20%' };

type Props = { label: string; name: 'billingCycle' }

const BillingCycleSelector = memo(({ label, name }: Props) => {

  const { control } = useFormContext<SubscriptionFormData>();
  const { field, fieldState } = useController({ control, name });

  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.row}>
        {BILLING_CYCLES.map((cycle) => {
          const active = field.value === cycle;
          return (
            <TouchableOpacity
              key={cycle}
              style={[styles.btn, active && styles.btnActive]}
              onPress={() => { if (!active) field.onChange(cycle); }}
              activeOpacity={0.7}
            >
              <Text style={[styles.btnText, active && styles.btnTextActive]}>
                {CYCLE_LABELS[cycle]}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
      {fieldState.error && <Text style={styles.err}>{fieldState.error.message}</Text>}
    </View>
  );
});

BillingCycleSelector.displayName = 'BillingCycleSelector';
export default BillingCycleSelector;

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
  row: {
    flexDirection: 'row',
    gap: 8,
  },
  btn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: Colors.border,
    alignItems: 'center',
    backgroundColor: Colors.card,
  },
  btnActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryLight,
  },
  btnText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.muted,
  },
  btnTextActive: {
    color: Colors.primaryText,
  },
  err: {
    marginTop: 4,
    fontSize: 12,
    color: Colors.error,
  },
});
