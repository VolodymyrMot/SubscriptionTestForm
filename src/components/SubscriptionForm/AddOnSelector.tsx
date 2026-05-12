import React, { memo, useEffect } from 'react';
import { useController, useFormContext, useWatch } from 'react-hook-form';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { Colors } from '../../constants/colors';
import { ADDON_LABELS, ALL_ADDON_IDS, MONTHLY_ADDON_CONSTRAINTS, type AddonId, type Tier } from '../../constants/formConfig';
import type { SubscriptionFormData } from '../../schema/subscriptionSchema';

type Props = { label: string; name: 'addOnIds' }

const AddOnSelector = memo(({ label, name }: Props) => {

  const { control, setValue } = useFormContext<SubscriptionFormData>();
  const { field, fieldState } = useController({ control, name });
  const [tier, billingCycle] = useWatch({ control, name: ['tier', 'billingCycle'] });

  const mc = MONTHLY_ADDON_CONSTRAINTS[tier as Tier];
  const selected = field.value as AddonId[];

  const isAllRequired = mc.maxCount === ALL_ADDON_IDS.length;

  useEffect(() => {
    const { maxCount } = MONTHLY_ADDON_CONSTRAINTS[tier as Tier];
    if (maxCount === ALL_ADDON_IDS.length) {
      setValue('addOnIds', [...ALL_ADDON_IDS], { shouldValidate: true });
    } else {
      setValue('addOnIds', [], { shouldValidate: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tier, billingCycle]);

  const toggle = (id: AddonId) => {
    if (isAllRequired) return;
    field.onChange(
      selected.includes(id) ? selected.filter((v) => v !== id) : [...selected, id],
    );
  };

  const disabled = (id: AddonId) => {
    if (isAllRequired) return false;
    if (!mc.allowedIds.includes(id)) return true;
    return !selected.includes(id) && selected.length >= mc.maxCount;
  };

  return (
    <View style={styles.wrap}>
      <View style={styles.header}>
        <Text style={styles.label}>{label}</Text>
        {isAllRequired
          ? <Text style={styles.unlocked}>All included</Text>
          : <Text style={styles.quota}>{selected.length}/{mc.maxCount} selected</Text>
        }
      </View>

      {ALL_ADDON_IDS.map((id) => {
        const on = selected.includes(id);
        const off = disabled(id);
        return (
          <TouchableOpacity
            key={id}
            style={[styles.item, on && styles.itemOn, off && styles.itemOff]}
            onPress={() => !off && toggle(id)}
            activeOpacity={off || isAllRequired ? 1 : 0.75}
          >
            <View style={[styles.box, on && styles.boxOn]}>
              {on && <Text style={styles.tick}>✓</Text>}
            </View>
            <View style={styles.text}>
              <Text style={[styles.name, off && styles.dimText]}>{ADDON_LABELS[id]}</Text>
              <Text style={[styles.id, off && styles.dimText]}>{id}</Text>
            </View>
            {!mc.allowedIds.includes(id) && (
              <Text style={styles.locked}>locked</Text>
            )}
          </TouchableOpacity>
        );
      })}

      {fieldState.error && <Text style={styles.err}>{fieldState.error.message}</Text>}
    </View>
  );
});

AddOnSelector.displayName = 'AddOnSelector';
export default AddOnSelector;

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
  quota: {
    fontSize: 12,
    color: Colors.muted,
  },
  unlocked: {
    fontSize: 12,
    color: Colors.success,
    fontWeight: '600',
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.card,
    marginBottom: 6,
  },
  itemOn: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryLight,
  },
  itemOff: {
    opacity: 0.45,
  },
  box: {
    width: 20,
    height: 20,
    borderRadius: 6,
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
    fontSize: 11,
    fontWeight: '800',
  },
  text: {
    flex: 1,
  },
  name: {
    fontSize: 13,
    fontWeight: '500',
    color: Colors.text,
  },
  id: {
    fontSize: 11,
    color: Colors.muted,
    marginTop: 1,
  },
  dimText: {
    color: Colors.disabledText,
  },
  locked: {
    fontSize: 10,
    color: '#f59e0b',
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  err: {
    marginTop: 6,
    fontSize: 12,
    color: Colors.error,
  },
});
