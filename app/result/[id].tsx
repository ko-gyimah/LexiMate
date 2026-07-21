import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { RiskBadge } from '@/components/risk-badge';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol, type IconSymbolName } from '@/components/ui/icon-symbol';
import { Colors, Radius } from '@/constants/theme';
import { documentApi } from '@/lib/api';
import type { ScanDocument } from '@/lib/types';

function formatDate(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.summaryRow}>
      <ThemedText style={styles.summaryLabel}>{label}</ThemedText>
      <ThemedText>{value}</ThemedText>
    </View>
  );
}

function SectionHeader({ icon, title, color }: { icon: IconSymbolName; title: string; color?: string }) {
  return (
    <View style={styles.sectionHeader}>
      <View style={[styles.sectionIcon, color ? { backgroundColor: `${color}1F` } : undefined]}>
        <IconSymbol name={icon} size={16} color={color ?? Colors.dark.tint} />
      </View>
      <ThemedText type="subtitle" style={color ? { color } : undefined}>
        {title}
      </ThemedText>
    </View>
  );
}

export default function ResultScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [document, setDocument] = useState<ScanDocument | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const doc = await documentApi.get(id);
        if (!cancelled) {
          setDocument(doc);
        }
      } catch {
        if (!cancelled) {
          setError('Could not load this scan.');
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (error) {
    return (
      <ThemedView style={styles.centered}>
        <ThemedText style={{ color: Colors.dark.danger }}>{error}</ThemedText>
      </ThemedView>
    );
  }

  if (!document) {
    return (
      <ThemedView style={styles.centered}>
        <ActivityIndicator color={Colors.dark.tint} />
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.flex}>
      <SafeAreaView style={styles.flex} edges={['bottom']}>
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.headerRow}>
            <ThemedText type="title">{document.targetLanguage}</ThemedText>
            <RiskBadge risk={document.riskScore} />
          </View>
          <ThemedText style={styles.date}>{formatDate(document.createdAt)}</ThemedText>

          <View style={styles.card}>
            <SectionHeader icon="doc.text.fill" title="What this means" />
            <SummaryRow label="You must" value={document.summary.mustDo} />
            <SummaryRow label="By when" value={document.summary.byWhen} />
            <SummaryRow label="You're agreeing to" value={document.summary.agreeingTo} />
            <SummaryRow label="If you don't comply" value={document.summary.consequences} />
          </View>

          {document.flaggedClauses.length > 0 ? (
            <View style={[styles.card, styles.warningCard]}>
              <SectionHeader
                icon="exclamationmark.triangle.fill"
                title="Clauses to review"
                color={Colors.dark.danger}
              />
              {document.flaggedClauses.map((clause, index) => (
                <View key={index} style={styles.clause}>
                  <ThemedText type="defaultSemiBold">{clause.clause}</ThemedText>
                  <ThemedText style={styles.clauseReason}>{clause.reason}</ThemedText>
                </View>
              ))}
            </View>
          ) : null}

          <View style={styles.card}>
            <SectionHeader icon="globe" title="Full translation" />
            <ThemedText style={styles.translatedText}>{document.translatedText}</ThemedText>
          </View>

          <View style={styles.disclaimerRow}>
            <IconSymbol name="shield.fill" size={14} color={Colors.dark.muted} />
            <ThemedText style={styles.disclaimer}>
              This is an AI-generated translation and summary for information only. It is not legal
              advice and does not create an attorney-client relationship.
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
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  content: {
    padding: 24,
    gap: 16,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  date: {
    opacity: 0.6,
    marginTop: -8,
  },
  card: {
    backgroundColor: Colors.dark.cardElevated,
    borderWidth: 1,
    borderColor: Colors.dark.border,
    borderRadius: Radius.lg,
    padding: 16,
    gap: 14,
  },
  warningCard: {
    borderColor: `${Colors.dark.danger}40`,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  sectionIcon: {
    width: 30,
    height: 30,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: `${Colors.dark.tint}1F`,
  },
  summaryRow: {
    gap: 3,
  },
  summaryLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.dark.muted,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  clause: {
    gap: 4,
  },
  clauseReason: {
    opacity: 0.75,
  },
  translatedText: {
    lineHeight: 22,
  },
  disclaimerRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'flex-start',
    paddingHorizontal: 4,
    marginTop: 4,
  },
  disclaimer: {
    flex: 1,
    fontSize: 12,
    opacity: 0.5,
    lineHeight: 17,
  },
});
