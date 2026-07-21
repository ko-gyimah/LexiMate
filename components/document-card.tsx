import { Pressable, StyleSheet, View } from 'react-native';

import { RiskBadge } from '@/components/risk-badge';
import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Radius } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import type { ScanDocument } from '@/lib/types';

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function DocumentCard({
  document,
  onPress,
}: {
  document: ScanDocument;
  onPress: () => void;
}) {
  const card = useThemeColor({}, 'cardElevated');
  const border = useThemeColor({}, 'border');
  const tint = useThemeColor({}, 'tint');
  const icon = useThemeColor({}, 'icon');

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: card, borderColor: border },
        pressed && styles.pressed,
      ]}>
      <View style={[styles.iconWrap, { backgroundColor: `${tint}1F` }]}>
        <IconSymbol name="doc.text.fill" size={22} color={tint} />
      </View>
      <View style={styles.info}>
        <ThemedText type="defaultSemiBold" numberOfLines={1}>
          {document.targetLanguage} translation
        </ThemedText>
        <ThemedText style={styles.date}>{formatDate(document.createdAt)}</ThemedText>
        <RiskBadge risk={document.riskScore} />
      </View>
      <IconSymbol name="chevron.right" size={20} color={icon} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderRadius: Radius.lg,
    padding: 14,
  },
  pressed: {
    opacity: 0.8,
  },
  iconWrap: {
    width: 42,
    height: 42,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: {
    flex: 1,
    gap: 5,
  },
  date: {
    fontSize: 13,
    opacity: 0.6,
  },
});
