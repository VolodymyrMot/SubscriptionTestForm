import React, { useCallback } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Colors } from '../constants/colors';
import { FontSize, Spacing } from '../constants/theme';
import SubscriptionForm from '../features/subscription/SubscriptionForm';
import type { SubscriptionFormData } from '../features/subscription/schema';

export default function SubscriptionScreen() {
  const handleSubmit = useCallback((data: SubscriptionFormData) => {
    const payload = JSON.stringify(
      { ...data, promoCode: data.promoCode || undefined },
      null,
      2,
    );
    Alert.alert('Subscription Confirmed', payload, [{ text: 'OK' }]);
  }, []);

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.title}>Configure Subscription</Text>
          <Text style={styles.subtitle}>
            Select your plan and options below
          </Text>

          <SubscriptionForm onSubmit={handleSubmit} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  flex: {
    flex: 1,
  },
  content: {
    padding: Spacing['2xl'],
    paddingBottom: Spacing['5xl'],
  },
  title: {
    fontSize: FontSize['6xl'],
    fontWeight: '800',
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  subtitle: {
    fontSize: FontSize.xl,
    color: Colors.muted,
    marginBottom: Spacing['3xl'],
  },
});
