import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Brand, Fonts } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { fetchVenues, type Venue } from '@/lib/api';

export default function ExploreScreen() {
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';

  const { data, isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ['venues', 'all'],
    queryFn: () => fetchVenues({ pageSize: 30 }),
  });

  const venues = useMemo(() => data ?? [], [data]);

  return (
    <View style={[styles.root, { backgroundColor: isDark ? '#111210' : '#FFFFFF' }]}>
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <Text style={[styles.headerTitle, { color: isDark ? Brand.sand : Brand.ink }]}>Venues</Text>
        <Text style={[styles.headerSub, { color: isDark ? Brand.muted2 : Brand.muted }]}>
          {isLoading ? 'Loading…' : `${venues.length} nearby`}
        </Text>
      </View>

      {error ? (
        <View style={styles.centerPad}>
          <Text style={[styles.errorTitle, { color: Brand.terracotta }]}>Can&rsquo;t reach API</Text>
          <Text style={[styles.errorBody, { color: isDark ? Brand.muted2 : Brand.muted }]}>
            Is Strapi running on port 1337?
          </Text>
          <Pressable style={styles.retry} onPress={() => refetch()}>
            <Text style={styles.retryLabel}>Retry</Text>
          </Pressable>
        </View>
      ) : isLoading ? (
        <View style={styles.centerPad}>
          <ActivityIndicator color={Brand.terracotta} />
        </View>
      ) : (
        <FlatList
          data={venues}
          keyExtractor={(v) => String(v.id)}
          renderItem={({ item }) => <VenueRow venue={item} isDark={isDark} />}
          contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
          ItemSeparatorComponent={() => (
            <View
              style={{
                height: StyleSheet.hairlineWidth,
                backgroundColor: isDark ? 'rgba(245,237,214,0.08)' : 'rgba(26,26,26,0.08)',
              }}
            />
          )}
          onRefresh={refetch}
          refreshing={isRefetching}
        />
      )}
    </View>
  );
}

function VenueRow({ venue, isDark }: { venue: Venue; isDark: boolean }) {
  const priceRange =
    venue.priceMin != null && venue.priceMax != null
      ? `$${venue.priceMin}–$${venue.priceMax}`
      : null;
  const suburbLabel = venue.suburb?.name ?? venue.city?.name ?? '';

  return (
    <Pressable
      style={({ pressed }) => [
        styles.row,
        pressed && { backgroundColor: isDark ? 'rgba(245,237,214,0.04)' : 'rgba(26,26,26,0.03)' },
      ]}
    >
      <View style={{ flex: 1 }}>
        <Text style={[styles.venueName, { color: isDark ? Brand.sand : Brand.ink }]} numberOfLines={1}>
          {venue.name}
        </Text>
        <Text style={[styles.venueMeta, { color: isDark ? Brand.muted2 : Brand.muted }]} numberOfLines={1}>
          {suburbLabel}
          {priceRange ? ` · ${priceRange}` : ''}
          {venue.ratingCount > 0 ? ` · ★ ${venue.ratingAverage?.toFixed(1)} (${venue.ratingCount})` : ''}
        </Text>
      </View>
      {venue.tier === 'A' && (
        <View style={styles.tierBadge}>
          <Text style={styles.tierBadgeLabel}>Top pick</Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { paddingHorizontal: 24, paddingBottom: 20 },
  headerTitle: {
    fontFamily: Fonts?.displayBold,
    fontSize: 30,
    lineHeight: 34,
    marginBottom: 4,
  },
  headerSub: {
    fontFamily: Fonts?.body,
    fontSize: 13,
  },
  centerPad: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  errorTitle: { fontFamily: Fonts?.bodyBold, fontSize: 16, marginBottom: 6 },
  errorBody: { fontFamily: Fonts?.body, fontSize: 13, textAlign: 'center', marginBottom: 16 },
  retry: {
    backgroundColor: Brand.terracotta,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
  },
  retryLabel: { fontFamily: Fonts?.bodySemiBold, color: Brand.sand, fontSize: 14 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 14,
    gap: 12,
  },
  venueName: { fontFamily: Fonts?.bodySemiBold, fontSize: 15, marginBottom: 2 },
  venueMeta: { fontFamily: Fonts?.body, fontSize: 12 },
  tierBadge: {
    backgroundColor: Brand.sageDim,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 99,
  },
  tierBadgeLabel: {
    fontFamily: Fonts?.bodySemiBold,
    fontSize: 10,
    color: Brand.sage,
    letterSpacing: 0.3,
  },
});
