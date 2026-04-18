import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Brand, Fonts } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';

  return (
    <ScrollView
      style={[styles.root, { backgroundColor: isDark ? '#111210' : '#FFFFFF' }]}
      contentContainerStyle={{ paddingTop: insets.top + 24, paddingBottom: 48 }}
    >
      <View style={styles.masthead}>
        <View style={styles.wordmarkRow}>
          <Text style={[styles.wordmark, { color: isDark ? Brand.sand : Brand.ink }]}>Rub</Text>
          <View style={styles.dot} />
          <Text style={[styles.wordmark, { color: isDark ? Brand.sand : Brand.ink }]}>Ratings</Text>
        </View>
        <Text style={[styles.tagline, { color: isDark ? Brand.muted2 : Brand.muted }]}>
          Find your next favourite
        </Text>
      </View>

      <View style={styles.ctaStack}>
        <Pressable
          style={({ pressed }) => [
            styles.ctaPrimary,
            pressed && { opacity: 0.85 },
          ]}
          onPress={() => router.push('/(tabs)/explore')}
        >
          <Text style={styles.ctaPrimaryLabel}>Nearby venues</Text>
          <Text style={styles.ctaPrimarySub}>See massage and wellness near you</Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.ctaSecondary,
            isDark && { backgroundColor: '#1C1E1B', borderColor: 'rgba(245,237,214,0.12)' },
            pressed && { opacity: 0.75 },
          ]}
          onPress={() => router.push('/(tabs)/explore')}
        >
          <Text style={[styles.ctaSecondaryLabel, { color: isDark ? Brand.sand : Brand.ink }]}>
            Browse by suburb
          </Text>
        </Pressable>
      </View>

      <View style={styles.pitch}>
        <Text style={[styles.pitchTitle, { color: isDark ? Brand.sand : Brand.ink }]}>
          Australia&rsquo;s consumer-first wellness directory
        </Text>
        <Text style={[styles.pitchBody, { color: isDark ? Brand.muted2 : Brand.muted }]}>
          Honest reviews, transparent pricing, and suburb-level search across thai, remedial,
          pregnancy, deep tissue, and more.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  masthead: {
    paddingHorizontal: 24,
    paddingBottom: 36,
    alignItems: 'flex-start',
  },
  wordmarkRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  wordmark: {
    fontFamily: Fonts?.display,
    fontSize: 40,
    lineHeight: 44,
    letterSpacing: -0.5,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Brand.sage,
    marginHorizontal: 10,
  },
  tagline: {
    fontFamily: Fonts?.body,
    fontSize: 15,
    letterSpacing: 0.2,
  },
  ctaStack: { paddingHorizontal: 24, gap: 12 },
  ctaPrimary: {
    backgroundColor: Brand.terracotta,
    borderRadius: 14,
    paddingVertical: 18,
    paddingHorizontal: 20,
  },
  ctaPrimaryLabel: {
    fontFamily: Fonts?.bodyBold,
    fontSize: 17,
    color: Brand.sand,
    marginBottom: 4,
  },
  ctaPrimarySub: {
    fontFamily: Fonts?.body,
    fontSize: 13,
    color: 'rgba(245,237,214,0.78)',
  },
  ctaSecondary: {
    backgroundColor: Brand.sand,
    borderColor: 'rgba(26,26,26,0.08)',
    borderWidth: 1,
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  ctaSecondaryLabel: {
    fontFamily: Fonts?.bodySemiBold,
    fontSize: 15,
  },
  pitch: {
    paddingHorizontal: 24,
    paddingTop: 40,
  },
  pitchTitle: {
    fontFamily: Fonts?.displayBold,
    fontSize: 22,
    lineHeight: 28,
    marginBottom: 8,
  },
  pitchBody: {
    fontFamily: Fonts?.body,
    fontSize: 14,
    lineHeight: 21,
  },
});
