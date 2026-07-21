import { LinearGradient } from 'expo-linear-gradient';
import { Link } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PrimaryButton } from '@/components/primary-button';
import { ThemedText } from '@/components/themed-text';
import { IconSymbol, type IconSymbolName } from '@/components/ui/icon-symbol';
import { Colors, Gradients, Radius } from '@/constants/theme';

function Pill({ icon, label }: { icon: IconSymbolName; label: string }) {
  return (
    <View style={styles.pill}>
      <IconSymbol name={icon} size={14} color={Colors.dark.tabIconSelected} />
      <ThemedText style={styles.pillLabel}>{label}</ThemedText>
    </View>
  );
}

export default function WelcomeScreen() {
  return (
    <LinearGradient colors={Gradients.hero} style={styles.flex} start={{ x: 0.1, y: 0 }} end={{ x: 0.9, y: 1 }}>
      <SafeAreaView style={styles.flex}>
        <View style={styles.content}>
          <View style={styles.hero}>
            <LinearGradient colors={Gradients.brand} style={styles.badge}>
              <IconSymbol name="doc.text.fill" size={38} color={Colors.dark.onTint} />
            </LinearGradient>

            <ThemedText type="title" style={styles.title}>
              LexiMate
            </ThemedText>
            <ThemedText style={styles.subtitle}>
              Take a photo of a lease, notice, or contract and get a plain-language
              translation you can actually understand.
            </ThemedText>

            <View style={styles.pillRow}>
              <Pill icon="bolt.fill" label="Instant" />
              <Pill icon="globe" label="Any language" />
              <Pill icon="shield.fill" label="Private" />
            </View>
          </View>

          <View style={styles.actions}>
            <Link href="/(auth)/signup" asChild>
              <PrimaryButton title="Create Account" />
            </Link>
            <Link href="/(auth)/login" asChild>
              <PrimaryButton title="Log In" variant="secondary" />
            </Link>
            <ThemedText style={styles.disclaimer}>
              LexiMate provides translations and summaries for information only. It
              is not legal advice.
            </ThemedText>
          </View>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
    padding: 24,
    paddingBottom: 32,
  },
  hero: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
  },
  badge: {
    width: 88,
    height: 88,
    borderRadius: Radius.xl,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  title: {
    fontSize: 36,
  },
  subtitle: {
    textAlign: 'center',
    opacity: 0.75,
    lineHeight: 22,
    paddingHorizontal: 12,
  },
  pillRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: Colors.dark.border,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderRadius: Radius.full,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  pillLabel: {
    fontSize: 12,
    fontWeight: '600',
    opacity: 0.85,
  },
  actions: {
    gap: 12,
  },
  disclaimer: {
    textAlign: 'center',
    fontSize: 12,
    opacity: 0.5,
    marginTop: 4,
  },
});
