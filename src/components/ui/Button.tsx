import React, { memo } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { Colors } from '../../constants/colors';
import { BorderRadius, Spacing } from '../../constants/theme';

type Props = Omit<PressableProps, 'style'> & {
  label: string;
  style?: StyleProp<ViewStyle>;
};

const Button = memo(({ label, style, disabled, ...rest }: Props) => (
  <Pressable
    style={({ pressed }) => [
      styles.btn,
      disabled && styles.btnDisabled,
      pressed && !disabled && styles.btnPressed,
      style,
    ]}
    disabled={disabled}
    accessibilityRole="button"
    accessibilityState={{ disabled: !!disabled }}
    {...rest}
  >
    <Text style={[styles.text, disabled && styles.textDisabled]}>{label}</Text>
  </Pressable>
));

Button.displayName = 'Button';
export default Button;

const styles = StyleSheet.create({
  btn: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.xl,
    paddingVertical: Spacing['2xl'],
    alignItems: 'center',
  },
  btnPressed: {
    opacity: 0.85,
  },
  btnDisabled: {
    backgroundColor: Colors.disabled,
  },
  text: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  textDisabled: {
    color: Colors.disabledText,
  },
});
