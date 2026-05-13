import React, { memo } from 'react';
import { useController, useFormContext } from 'react-hook-form';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { Colors } from '../../constants/colors';
import { BorderRadius, FontSize, Spacing } from '../../constants/theme';
import type { SubscriptionFormData } from '../../features/subscription/schema';
import FormField from './FormField';

type Option = SubscriptionFormData['tier'] | SubscriptionFormData['billingCycle'];

type Props = {
  label: string;
  name: 'tier' | 'billingCycle';
  options: readonly Option[];
  labels: Record<string, string>;
  style?: StyleProp<ViewStyle>;
};

const SegmentedControl = memo(({ label, name, options, labels, style }: Props) => {
  const { control } = useFormContext<SubscriptionFormData>();
  const { field, fieldState } = useController({ control, name });

  return (
    <FormField label={label} error={fieldState.error?.message} style={style}>
      <View style={styles.row}>
        {options.map((opt) => {
          const active = field.value === opt;
          return (
            <Pressable
              key={opt}
              style={({ pressed }) => [
                styles.btn,
                active && styles.btnActive,
                pressed && !active && styles.btnPressed,
              ]}
              onPress={() => {
                if (!active) field.onChange(opt);
              }}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
            >
              <Text style={[styles.btnText, active && styles.btnTextActive]}>
                {labels[opt]}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </FormField>
  );
});

SegmentedControl.displayName = 'SegmentedControl';
export default SegmentedControl;

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  btn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: BorderRadius.lg,
    borderWidth: 1.5,
    borderColor: Colors.border,
    alignItems: 'center',
    backgroundColor: Colors.card,
  },
  btnPressed: {
    opacity: 0.7,
  },
  btnActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryLight,
  },
  btnText: {
    fontSize: FontSize.lg,
    fontWeight: '600',
    color: Colors.muted,
  },
  btnTextActive: {
    color: Colors.primaryText,
  },
});
