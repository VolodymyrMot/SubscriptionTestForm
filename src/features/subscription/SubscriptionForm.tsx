import { zodResolver } from '@hookform/resolvers/zod';
import React, { useCallback } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';

import Card from '../../components/ui/Card';
import SegmentedControl from '../../components/ui/SegmentedControl';
import { Spacing } from '../../constants/theme';
import AddOnSelector from './components/AddOnSelector';
import PromoCodeInput from './components/PromoCodeInput';
import SeatCountInput from './components/SeatCountInput';
import SubmitButton from './components/SubmitButton';
import {
  BILLING_CYCLE_LABELS,
  BILLING_CYCLES,
  TIER_LABELS,
  TIERS,
} from './config';
import { subscriptionSchema, type SubscriptionFormData } from './schema';

const DEFAULT_VALUES: SubscriptionFormData = {
  tier: 'basic',
  billingCycle: 'annual',
  seatCount: 1,
  addOnIds: [],
  promoCode: '',
};

type Props = {
  onSubmit: (data: SubscriptionFormData) => void;
};

export default function SubscriptionForm({ onSubmit }: Props) {
  const methods = useForm<SubscriptionFormData>({
    resolver: zodResolver(subscriptionSchema),
    defaultValues: DEFAULT_VALUES,
    mode: 'onChange',
  });

  const handlePress = useCallback(
    () => methods.handleSubmit(onSubmit)(),
    [methods, onSubmit],
  );

  return (
    <FormProvider {...methods}>
      <View>
        <Card>
          <SegmentedControl
            label="Plan Tier"
            name="tier"
            options={TIERS}
            labels={TIER_LABELS}
            style={styles.tierSpacing}
          />
          <SegmentedControl
            label="Billing Cycle"
            name="billingCycle"
            options={BILLING_CYCLES}
            labels={BILLING_CYCLE_LABELS}
          />
        </Card>

        <Card>
          <SeatCountInput label="Seat Count" name="seatCount" />
        </Card>

        <Card>
          <AddOnSelector label="Add-ons" name="addOnIds" />
        </Card>

        <Card>
          <PromoCodeInput label="Promo Code" name="promoCode" />
        </Card>

        <SubmitButton onPress={handlePress} />
      </View>
    </FormProvider>
  );
}

const styles = StyleSheet.create({
  tierSpacing: {
    marginBottom: Spacing['2xl'],
  },
});
