import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DocumentCard } from '@/components/document-card';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { documentApi } from '@/lib/api';
import type { ScanDocument } from '@/lib/types';

export default function HistoryScreen() {
  const router = useRouter();

  const [documents, setDocuments] = useState<ScanDocument[]>([]);
  const [page, setPage] = useState(0);
  const [isLast, setIsLast] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const loadFirstPage = useCallback(async () => {
    setIsLoading(true);
    try {
      const result = await documentApi.history(0);
      setDocuments(result.content);
      setPage(0);
      setIsLast(result.last);
    } catch {
      // keep whatever was already loaded; pull-to-refresh can retry
    } finally {
      setIsLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadFirstPage();
    }, [loadFirstPage])
  );

  const loadMore = async () => {
    if (isLast || isLoadingMore || isLoading) {
      return;
    }
    setIsLoadingMore(true);
    try {
      const nextPage = page + 1;
      const result = await documentApi.history(nextPage);
      setDocuments((prev) => [...prev, ...result.content]);
      setPage(nextPage);
      setIsLast(result.last);
    } catch {
      // ignore; user can pull to refresh
    } finally {
      setIsLoadingMore(false);
    }
  };

  return (
    <ThemedView style={styles.flex}>
      <SafeAreaView style={styles.flex} edges={['top']}>
        <FlatList
          data={documents}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={isLoading} onRefresh={loadFirstPage} tintColor={Colors.dark.tint} />
          }
          ListHeaderComponent={
            <View style={styles.headerBlock}>
              <ThemedText style={styles.eyebrow}>Your documents</ThemedText>
              <ThemedText type="title" style={styles.title}>
                History
              </ThemedText>
            </View>
          }
          renderItem={({ item }) => (
            <DocumentCard document={item} onPress={() => router.push(`/result/${item.id}`)} />
          )}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          onEndReachedThreshold={0.4}
          onEndReached={loadMore}
          ListFooterComponent={
            isLoadingMore ? (
              <ActivityIndicator style={styles.footerLoader} color={Colors.dark.tint} />
            ) : null
          }
          ListEmptyComponent={
            !isLoading ? (
              <View style={styles.empty}>
                <View style={styles.emptyIcon}>
                  <IconSymbol name="clock.fill" size={30} color={Colors.dark.tint} />
                </View>
                <ThemedText style={styles.emptyText}>
                  Your scanned documents will show up here.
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
  headerBlock: {
    marginBottom: 16,
  },
  eyebrow: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.dark.tint,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 4,
  },
  title: {
    marginBottom: 0,
  },
  separator: {
    height: 12,
  },
  footerLoader: {
    marginVertical: 16,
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
