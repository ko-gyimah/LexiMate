import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PrimaryButton } from '@/components/primary-button';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors, Gradients, Radius } from '@/constants/theme';
import { paymentApi } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import type { SubscriptionStatus } from '@/lib/types';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout } = useAuth();

  const [subscription, setSubscription] = useState<SubscriptionStatus | null>(null);

  const load = useCallback(async () => {
    try {
      const sub = await paymentApi.subscription();
      setSubscription(sub);
    } catch {
      // ignore; upgrade button will still work if tapped
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const isPremium = subscription?.status === 'ACTIVE';

  return (
    <ThemedView style={styles.flex}>
      <SafeAreaView style={styles.flex} edges={['top']}>
        <View style={styles.content}>
          <ThemedText style={styles.eyebrow}>Your account</ThemedText>

          <View style={styles.avatarRow}>
            <LinearGradient colors={Gradients.brand} style={styles.avatar}>
              <ThemedText style={styles.avatarInitial}>
                {(user?.displayName?.[0] ?? '?').toUpperCase()}
              </ThemedText>
            </LinearGradient>
            <View style={styles.identity}>
              <ThemedText type="subtitle">{user?.displayName}</ThemedText>
              <ThemedText style={styles.email}>{user?.email}</ThemedText>
            </View>
          </View>

          <View style={styles.card}>
            <View style={styles.cardRow}>
              <View style={styles.cardIcon}>
                <IconSymbol
                  name={isPremium ? 'sparkles' : 'lock.fill'}
                  size={20}
                  color={Colors.dark.tint}
                />
              </View>
              <View style={styles.cardText}>
                <ThemedText type="defaultSemiBold">
                  {isPremium ? 'Premium plan' : 'Free plan'}
                </ThemedText>
                <ThemedText style={styles.cardSubtitle}>
                  {isPremium
                    ? 'Unlimited scans, clause detection'
                    : '5 scans/month · upgrade for unlimited'}
                </ThemedText>
              </View>
            </View>
            {!isPremium ? (
              <PrimaryButton title="Upgrade to Premium" onPress={() => router.push('/paywall')} />
            ) : null}
          </View>

          <PrimaryButton title="Log Out" variant="secondary" onPress={logout} />

          <View style={styles.disclaimerRow}>
            <IconSymbol name="shield.fill" size={14} color={Colors.dark.muted} />
            <ThemedText style={styles.disclaimer}>
              LexiMate provides translations and summaries for information only. It is not legal
              advice and does not create an attorney-client relationship.
            </ThemedText>
          </View>
        </View>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 24,
    paddingBottom: 140,
    gap: 22,
  },
  eyebrow: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.dark.tint,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.dark.onTint,
  },
  identity: {
    gap: 2,
  },
  email: {
    opacity: 0.6,
    marginTop: 2,
  },
  card: {
    backgroundColor: Colors.dark.cardElevated,
    borderWidth: 1,
    borderColor: Colors.dark.border,
    borderRadius: Radius.lg,
    padding: 16,
    gap: 16,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  cardIcon: {
    width: 40,
    height: 40,
    borderRadius: Radius.sm,
    backgroundColor: `${Colors.dark.tint}1F`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardText: {
    flex: 1,
    gap: 2,
  },
  cardSubtitle: {
    opacity: 0.6,
    fontSize: 13,
  },
  disclaimerRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 'auto',
    paddingHorizontal: 8,
    alignItems: 'flex-start',
  },
  disclaimer: {
    flex: 1,
    fontSize: 12,
    opacity: 0.5,
    lineHeight: 17,
  },
});
