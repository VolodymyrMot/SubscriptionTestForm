import React, { memo, useCallback, useEffect, useMemo } from 'react';
import { useController, useFormContext, useWatch } from 'react-hook-form';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import FormField from '../../../components/ui/FormField';
import { Colors } from '../../../constants/colors';
import { BorderRadius, FontSize, Spacing } from '../../../constants/theme';
import {
  ADDON_LABELS,
  ALL_ADDON_IDS,
  MONTHLY_ADDON_CONSTRAINTS,
  type AddonId,
} from '../config';
import type { SubscriptionFormData } from '../schema';

type Props = {
  label: string;
  name: 'addOnIds';
};

const AddOnSelector = memo(({ label, name }: Props) => {
  const { control, setValue } = useFormContext<SubscriptionFormData>();
  const { field, fieldState } = useController({ control, name });
  const tier = useWatch({ control, name: 'tier' });

  const constraints = MONTHLY_ADDON_CONSTRAINTS[tier];
  const selected = field.value;
  const isAllRequired = constraints.maxCount === ALL_ADDON_IDS.length;

  useEffect(() => {
    setValue(
      'addOnIds',
      isAllRequired ? [...ALL_ADDON_IDS] : [],
      { shouldValidate: true },
    );
  }, [tier, isAllRequired, setValue]);

  const toggle = useCallback(
    (id: AddonId) => {
      if (isAllRequired) return;
      field.onChange(
        selected.includes(id)
          ? selected.filter((v) => v !== id)
          : [...selected, id],
      );
    },
    [field, selected, isAllRequired],
  );

  const isDisabled = useCallback(
    (id: AddonId) => {
      if (isAllRequired) return false;
      if (!constraints.allowedIds.includes(id)) return true;
      return !selected.includes(id) && selected.length >= constraints.maxCount;
    },
    [isAllRequired, constraints, selected],
  );

  const right = useMemo(
    () =>
      isAllRequired ? (
        <Text style={styles.unlocked}>All included</Text>
      ) : (
        <Text style={styles.quota}>
          {selected.length}/{constraints.maxCount} selected
        </Text>
      ),
    [isAllRequired, selected.length, constraints.maxCount],
  );

  return (
    <FormField label={label} right={right} error={fieldState.error?.message}>
      {ALL_ADDON_IDS.map((id) => {
        const on = selected.includes(id);
        const off = isDisabled(id);
        const locked = !constraints.allowedIds.includes(id);
        return (
          <Pressable
            key={id}
            style={({ pressed }) => [
              styles.item,
              on && styles.itemOn,
              off && styles.itemOff,
              pressed && !off && !isAllRequired && styles.itemPressed,
            ]}
            onPress={() => toggle(id)}
            disabled={off}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: on, disabled: off }}
            accessibilityLabel={ADDON_LABELS[id]}
          >
            <View style={[styles.box, on && styles.boxOn]}>
              {on && <Text style={styles.tick}>✓</Text>}
            </View>
            <View style={styles.text}>
              <Text style={[styles.name, off && styles.dimText]}>
                {ADDON_LABELS[id]}
              </Text>
              <Text style={[styles.id, off && styles.dimText]}>{id}</Text>
            </View>
            {locked && <Text style={styles.locked}>locked</Text>}
          </Pressable>
        );
      })}
    </FormField>
  );
});

AddOnSelector.displayName = 'AddOnSelector';
export default AddOnSelector;

const styles = StyleSheet.create({
  quota: {
    fontSize: FontSize.md,
    color: Colors.muted,
  },
  unlocked: {
    fontSize: FontSize.md,
    color: Colors.success,
    fontWeight: '600',
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xl,
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.xl,
    borderRadius: BorderRadius.lg,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.card,
    marginBottom: Spacing.sm,
  },
  itemOn: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryLight,
  },
  itemOff: {
    opacity: 0.45,
  },
  itemPressed: {
    opacity: 0.75,
  },
  box: {
    width: 20,
    height: 20,
    borderRadius: BorderRadius.sm,
    borderWidth: 1.5,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxOn: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary,
  },
  tick: {
    color: '#fff',
    fontSize: FontSize.sm,
    fontWeight: '800',
  },
  text: {
    flex: 1,
  },
  name: {
    fontSize: FontSize.lg,
    fontWeight: '500',
    color: Colors.text,
  },
  id: {
    fontSize: FontSize.sm,
    color: Colors.muted,
    marginTop: 1,
  },
  dimText: {
    color: Colors.disabledText,
  },
  locked: {
    fontSize: FontSize.xs,
    color: '#f59e0b',
    fontWeight: '700',
    textTransform: 'uppercase',
  },
});
