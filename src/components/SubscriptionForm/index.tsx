import { zodResolver } from '@hookform/resolvers/zod';
import React, { useCallback } from 'react';
import { FormProvider, useForm, useFormContext, useFormState, useWatch } from 'react-hook-form';
import { Alert, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Colors } from '../../constants/colors';
import { PROMO_CODE_REGEX } from '../../constants/formConfig';
import { subscriptionSchema, type SubscriptionFormData } from '../../schema/subscriptionSchema';
import Button from '../Button';
import AddOnSelector from './AddOnSelector';
import BillingCycleSelector from './BillingCycleSelector';
import PromoCodeInput from './PromoCodeInput';
import SeatCountInput from './SeatCountInput';
import TierSelector from './TierSelector';

const DEFAULT_VALUES: SubscriptionFormData = {
  tier: 'basic',
  billingCycle: 'annual',
  seatCount: 1,
  addOnIds: [],
  promoCode: '',
};

// SubscriptionForm has no formState/watch subscriptions — it never re-renders after mount.
// Each leaf component re-renders only for its own field; SubmitButton owns the isValid subscription.
export default function SubscriptionForm() {
  const methods = useForm<SubscriptionFormData>({
    resolver: zodResolver(subscriptionSchema),
    defaultValues: DEFAULT_VALUES,
    mode: 'onChange',
  });

  const onSubmit = useCallback((data: SubscriptionFormData) => {
    const payload = JSON.stringify(
      { ...data, promoCode: data.promoCode || undefined },
      null,
      2,
    );
    Alert.alert('Subscription Confirmed', payload, [{ text: 'OK' }]);
  }, []);

  const handlePress = useCallback(
    () => methods.handleSubmit(onSubmit)(),
    [methods.handleSubmit, onSubmit],
  );

  return (
    <FormProvider {...methods}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.title}>Configure Subscription</Text>
        <Text style={styles.subtitle}>Select your plan and options below</Text>

        <Card>
          <TierSelector label="Plan Tier" name="tier" />
          <BillingCycleSelector label="Billing Cycle" name="billingCycle" />
        </Card>

        <Card>
          <SeatCountCard />
        </Card>

        <Card>
          <AddOnSelector label="Add-ons" name="addOnIds" />
        </Card>

        <Card>
          <PromoCodeInput label="Promo Code" name="promoCode" />
        </Card>

        <SubmitButton onPress={handlePress} />

        <View style={{ height: 40 }} />
      </ScrollView>
    </FormProvider>
  );
}

function SeatCountCard() {
  const { control } = useFormContext<SubscriptionFormData>();
  const promoCode = useWatch({ control, name: 'promoCode' });
  const hasPromo = Boolean(promoCode && PROMO_CODE_REGEX.test(promoCode));
  return <SeatCountInput label="Seat Count" name="seatCount" hasPromo={hasPromo} />;
}

function SubmitButton({ onPress }: { onPress: () => void }) {
  const { isValid } = useFormState();
  return (
    <Button
      label="Confirm Subscription"
      style={styles.submit}
      onPress={onPress}
      disabled={!isValid}
    />
  );
}

function Card({ children }: { children: React.ReactNode }) {
  return <View style={styles.card}>{children}</View>;
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  content: {
    padding: 16,
    paddingTop: Platform.OS === 'ios' ? 60 : 24,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.text,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.muted,
    marginBottom: 20,
  },
  card: {
    backgroundColor: Colors.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  submit: {
    marginTop: 8,
  },
});
