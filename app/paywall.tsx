import { LinearGradient } from 'expo-linear-gradient';
import * as Linking from 'expo-linking';
import { useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PrimaryButton } from '@/components/primary-button';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors, Gradients, Radius } from '@/constants/theme';
import { ApiError, paymentApi } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';

const BENEFITS = [
  'Unlimited document scans',
  'Full plain-language summaries',
  'Red-flag clause detection',
  'Priority translation speed',
];

export default function PaywallScreen() {
  const router = useRouter();
  const { user } = useAuth();

  const [reference, setReference] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'checking' | 'active' | 'pending'>('idle');

  const checkPayment = async (ref: string) => {
    setStatus('checking');
    try {
      const subscription = await paymentApi.verify({ reference: ref });
      setStatus(subscription.status === 'ACTIVE' ? 'active' : 'pending');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not verify your payment. Please try again.');
      setStatus('pending');
    }
  };

  const startCheckout = async () => {
    if (!user) {
      return;
    }
    setError(null);
    setIsProcessing(true);
    try {
      // Linking.createURL resolves to the right redirect for wherever this is currently
      // running (Expo Go's exp:// URL, or the app's own custom scheme in a dev/standalone
      // build) - a hardcoded custom-scheme URL only works in the latter.
      const redirectUrl = Linking.createURL('payment-callback');
      const { authorizationUrl, reference: ref } = await paymentApi.initialize({
        email: user.email,
        callbackUrl: redirectUrl,
      });
      setReference(ref);
      await WebBrowser.openAuthSessionAsync(authorizationUrl, redirectUrl);
      await checkPayment(ref);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not start checkout. Please try again.');
      setStatus('idle');
    } finally {
      setIsProcessing(false);
    }
  };

  const onPrimaryButtonPress = async () => {
    if (status === 'pending' && reference) {
      setIsProcessing(true);
      await checkPayment(reference);
      setIsProcessing(false);
    } else {
      await startCheckout();
    }
  };

  return (
    <ThemedView style={styles.flex}>
      <SafeAreaView style={styles.flex} edges={['bottom']}>
        <ScrollView contentContainerStyle={styles.content}>
          <LinearGradient colors={Gradients.hero} style={styles.hero}>
            <View style={styles.heroBadge}>
              <IconSymbol name="sparkles" size={28} color={Colors.dark.tint} />
            </View>
            <ThemedText style={styles.heroEyebrow}>LEXIMATE PREMIUM</ThemedText>
            <ThemedText type="title" style={styles.price}>
              GH₵99<ThemedText style={styles.pricePeriod}>/month</ThemedText>
            </ThemedText>
            <ThemedText style={styles.subtitle}>Cancel anytime</ThemedText>
          </LinearGradient>

          <View style={styles.card}>
            {BENEFITS.map((benefit) => (
              <View key={benefit} style={styles.benefitRow}>
                <View style={styles.benefitIcon}>
                  <IconSymbol name="checkmark.circle.fill" size={18} color={Colors.dark.success} />
                </View>
                <ThemedText style={styles.benefitText}>{benefit}</ThemedText>
              </View>
            ))}
          </View>

          {status === 'active' ? (
            <View style={[styles.card, styles.successCard]}>
              <ThemedText type="defaultSemiBold" style={{ color: Colors.dark.success }}>
                You&apos;re on Premium
              </ThemedText>
              <PrimaryButton title="Done" onPress={() => router.back()} />
            </View>
          ) : (
            <>
              {status === 'pending' ? (
                <View style={styles.noticeBanner}>
                  <ThemedText style={{ color: Colors.dark.warning }}>
                    We haven&apos;t confirmed your payment yet. If you completed checkout, wait a
                    moment and try again.
                  </ThemedText>
                </View>
              ) : null}
              {error ? (
                <View style={styles.errorBanner}>
                  <ThemedText style={{ color: Colors.dark.danger }}>{error}</ThemedText>
                </View>
              ) : null}
              <PrimaryButton
                title={status === 'pending' ? 'Check Again' : 'Subscribe with Paystack'}
                loading={isProcessing}
                onPress={onPrimaryButtonPress}
              />
            </>
          )}

          <View style={styles.disclaimerRow}>
            <IconSymbol name="shield.fill" size={14} color={Colors.dark.muted} />
            <ThemedText style={styles.disclaimer}>
              Payments are processed securely by Paystack. LexiMate never sees your card details.
            </ThemedText>
          </View>
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  content: {
    padding: 24,
    gap: 20,
  },
  hero: {
    alignItems: 'center',
    gap: 6,
    paddingVertical: 28,
    borderRadius: Radius.lg,
  },
  heroBadge: {
    width: 56,
    height: 56,
    borderRadius: Radius.md,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  heroEyebrow: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1,
    color: Colors.dark.tint,
  },
  price: {
    marginTop: 6,
    fontSize: 34,
  },
  pricePeriod: {
    fontSize: 16,
    fontWeight: '600',
    opacity: 0.6,
  },
  subtitle: {
    opacity: 0.6,
  },
  card: {
    backgroundColor: Colors.dark.cardElevated,
    borderWidth: 1,
    borderColor: Colors.dark.border,
    borderRadius: Radius.lg,
    padding: 16,
    gap: 14,
  },
  successCard: {
    borderColor: `${Colors.dark.success}55`,
  },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  benefitIcon: {
    width: 30,
    height: 30,
    borderRadius: Radius.sm,
    backgroundColor: `${Colors.dark.success}1F`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  benefitText: {
    flex: 1,
  },
  noticeBanner: {
    backgroundColor: Colors.dark.warningMuted,
    borderRadius: Radius.sm,
    padding: 12,
  },
  errorBanner: {
    backgroundColor: Colors.dark.dangerMuted,
    borderRadius: Radius.sm,
    padding: 12,
  },
  disclaimerRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'flex-start',
    paddingHorizontal: 4,
  },
  disclaimer: {
    flex: 1,
    fontSize: 12,
    opacity: 0.5,
    lineHeight: 17,
  },
});
