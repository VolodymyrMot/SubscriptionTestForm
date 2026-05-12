import React, { memo } from 'react';
import { StyleSheet, Text, TouchableOpacity, type TouchableOpacityProps } from 'react-native';

import { Colors } from '../constants/colors';

interface Props extends TouchableOpacityProps {
  label: string;
}

const Button = memo(({ label, style, disabled, ...rest }: Props) => {
  
  return (
  <TouchableOpacity
    style={[styles.btn, disabled && styles.btnDisabled, style]}
    activeOpacity={0.85}
    disabled={disabled}
    {...rest}
  >
    <Text style={[styles.text, disabled && styles.textDisabled]}>{label}</Text>
  </TouchableOpacity>
)
});

Button.displayName = 'Button';
export default Button;

const styles = StyleSheet.create({
  btn: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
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
