import React, { memo } from 'react';
import { useFormState } from 'react-hook-form';
import { StyleSheet } from 'react-native';

import Button from '../../../components/ui/Button';
import { Spacing } from '../../../constants/theme';

type Props = {
  onPress: () => void;
};

const SubmitButton = memo(({ onPress }: Props) => {
  const { isValid, isSubmitting } = useFormState();
  return (
    <Button
      label="Confirm Subscription"
      style={styles.submit}
      onPress={onPress}
      disabled={!isValid || isSubmitting}
    />
  );
});

SubmitButton.displayName = 'SubmitButton';
export default SubmitButton;

const styles = StyleSheet.create({
  submit: {
    marginTop: Spacing.md,
  },
});
