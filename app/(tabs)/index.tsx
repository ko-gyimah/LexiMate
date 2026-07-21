import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DocumentCard } from '@/components/document-card';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors, Gradients, Radius } from '@/constants/theme';
import { documentApi, paymentApi } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import type { ScanDocument, SubscriptionStatus } from '@/lib/types';

const FREE_SCANS_PER_MONTH = 5;

function isThisMonth(iso: string) {
  const date = new Date(iso);
  const now = new Date();
  return date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth();
}

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuth();

  const [recent, setRecent] = useState<ScanDocument[]>([]);
  const [subscription, setSubscription] = useState<SubscriptionStatus | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const [history, sub] = await Promise.all([documentApi.history(0), paymentApi.subscription()]);
      setRecent(history.content);
      setSubscription(sub);
    } catch {
      // Screen still usable without stats; a scan attempt will surface real errors.
    } finally {
      setIsLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const scansThisMonth = recent.filter((doc) => isThisMonth(doc.createdAt)).length;
  const isPremium = subscription?.status === 'ACTIVE';
  const remaining = Math.max(0, FREE_SCANS_PER_MONTH - scansThisMonth);
  const firstName = user?.displayName?.split(' ')[0] ?? 'there';

  return (
    <ThemedView style={styles.flex}>
      <SafeAreaView style={styles.flex} edges={['top']}>
        <FlatList
          data={recent.slice(0, 5)}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={isLoading} onRefresh={load} tintColor={Colors.dark.tint} />
          }
          ListHeaderComponent={
            <View style={styles.header}>
              <View>
                <ThemedText style={styles.eyebrow}>Welcome back</ThemedText>
                <ThemedText type="title">Hi, {firstName}</ThemedText>
              </View>

              <LinearGradient
                colors={Gradients.brand}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.statusCard}>
                <View style={styles.statusCardText}>
                  <ThemedText style={styles.statusLabel}>
                    {isPremium ? 'PREMIUM' : 'FREE PLAN'}
                  </ThemedText>
                  <ThemedText style={styles.statusValue}>
                    {isPremium
                      ? 'Unlimited scans'
                      : `${remaining} of ${FREE_SCANS_PER_MONTH} scans left this month`}
                  </ThemedText>
                </View>
                <View style={styles.statusIcon}>
                  <IconSymbol
                    name={isPremium ? 'sparkles' : 'bolt.fill'}
                    size={22}
                    color={Colors.dark.onTint}
                  />
                </View>
              </LinearGradient>

              <Pressable
                onPress={() => router.push('/scan')}
                style={({ pressed }) => [styles.scanCta, pressed && styles.pressed]}>
                <View style={styles.scanCtaIcon}>
                  <IconSymbol name="camera.fill" size={22} color={Colors.dark.tint} />
                </View>
                <View style={styles.scanCtaText}>
                  <ThemedText type="defaultSemiBold">Scan a document</ThemedText>
                  <ThemedText style={styles.scanCtaSubtitle}>Lease, notice, or contract</ThemedText>
                </View>
                <IconSymbol name="arrow.right" size={18} color={Colors.dark.muted} />
              </Pressable>

              {recent.length > 0 ? (
                <ThemedText type="subtitle" style={styles.sectionTitle}>
                  Recent scans
                </ThemedText>
              ) : null}
            </View>
          }
          renderItem={({ item }) => (
            <DocumentCard document={item} onPress={() => router.push(`/result/${item.id}`)} />
          )}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          ListEmptyComponent={
            !isLoading ? (
              <View style={styles.empty}>
                <View style={styles.emptyIcon}>
                  <IconSymbol name="doc.text.fill" size={30} color={Colors.dark.tint} />
                </View>
                <ThemedText style={styles.emptyText}>
                  No scans yet. Take a photo of a document to get started.
                </ThemedText>
              </View>
            ) : null
          }
        />
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  listContent: {
    padding: 24,
    paddingBottom: 140,
    flexGrow: 1,
  },
  header: {
    gap: 16,
    marginBottom: 8,
  },
  eyebrow: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.dark.tint,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 4,
  },
  statusCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: Radius.lg,
    padding: 18,
  },
  statusCardText: {
    flex: 1,
    gap: 4,
  },
  statusLabel: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
    color: Colors.dark.onTint,
    opacity: 0.8,
  },
  statusValue: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.dark.onTint,
  },
  statusIcon: {
    width: 42,
    height: 42,
    borderRadius: Radius.sm,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: Colors.dark.cardElevated,
    borderWidth: 1,
    borderColor: Colors.dark.border,
    borderRadius: Radius.lg,
    padding: 16,
  },
  pressed: {
    opacity: 0.8,
  },
  scanCtaIcon: {
    width: 44,
    height: 44,
    borderRadius: Radius.sm,
    backgroundColor: `${Colors.dark.tint}1F`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanCtaText: {
    flex: 1,
    gap: 2,
  },
  scanCtaSubtitle: {
    fontSize: 13,
    opacity: 0.6,
  },
  sectionTitle: {
    marginTop: 8,
  },
  separator: {
    height: 12,
  },
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
    paddingTop: 48,
  },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: `${Colors.dark.tint}14`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    textAlign: 'center',
    opacity: 0.6,
    paddingHorizontal: 24,
  },
});
