import React, { forwardRef } from 'react';
import {
  StyleSheet,
  TextInput,
  type StyleProp,
  type TextInputProps,
  type TextStyle,
} from 'react-native';

import { Colors } from '../../constants/colors';
import { BorderRadius, FontSize, Spacing } from '../../constants/theme';

type Props = Omit<TextInputProps, 'style'> & {
  error?: boolean;
  valid?: boolean;
  style?: StyleProp<TextStyle>;
};

const TextField = forwardRef<TextInput, Props>(
  ({ error, valid, style, ...rest }, ref) => (
    <TextInput
      ref={ref}
      style={[
        styles.input,
        error && styles.inputErr,
        valid && styles.inputOk,
        style,
      ]}
      placeholderTextColor={Colors.disabledText}
      {...rest}
    />
  ),
);

TextField.displayName = 'TextField';
export default TextField;

const styles = StyleSheet.create({
  input: {
    flex: 1,
    height: 44,
    paddingHorizontal: Spacing['2xl'],
    borderRadius: BorderRadius.lg,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.card,
    fontSize: FontSize.xl,
    color: Colors.text,
  },
  inputErr: {
    borderColor: Colors.error,
  },
  inputOk: {
    borderColor: Colors.success,
  },
});
