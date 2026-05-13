import React, { memo } from 'react';
import {
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { Colors } from '../../constants/colors';
import { FontSize, Spacing } from '../../constants/theme';

type Props = {
  label: React.ReactNode;
  right?: React.ReactNode;
  error?: string;
  hint?: string;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
};

const FormField = memo(
  ({ label, right, error, hint, style, children }: Props) => (
    <View style={[styles.wrap, style]}>
      <View style={styles.header}>
        <Text style={styles.label}>{label}</Text>
        {right}
      </View>
      {children}
      {error ? (
        <Text style={styles.err}>{error}</Text>
      ) : hint ? (
        <Text style={styles.hint}>{hint}</Text>
      ) : null}
    </View>
  ),
);

FormField.displayName = 'FormField';
export default FormField;

const styles = StyleSheet.create({
  wrap: {
    marginBottom: Spacing.xs,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  label: {
    fontSize: FontSize.lg,
    fontWeight: '600',
    color: Colors.muted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  hint: {
    marginTop: Spacing.sm,
    fontSize: FontSize.md,
    color: Colors.disabledText,
  },
  err: {
    marginTop: Spacing.sm,
    fontSize: FontSize.md,
    color: Colors.error,
  },
});
