import { useQuery } from '@tanstack/react-query';
import * as Location from 'expo-location';
import { useCallback, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  type NativeSyntheticEvent,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  Camera,
  GeoJSONSource,
  Layer,
  Map as MapLibreMap,
  UserLocation,
  type CameraRef,
  type GeoJSONSourceRef,
  type PressEventWithFeatures,
} from '@maplibre/maplibre-react-native';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { Brand, Fonts } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { fetchVenues, type Venue } from '@/lib/api';

const OPENFREEMAP_STYLE = 'https://tiles.openfreemap.org/styles/positron';
const SYDNEY_CENTER: [number, number] = [151.2093, -33.8688];
const DEFAULT_ZOOM = 10.5;

type VenueFeature = GeoJSON.Feature<
  GeoJSON.Point,
  {
    id: number;
    name: string;
    suburb: string;
    tier: Venue['tier'];
    ratingAverage: number | null;
    ratingCount: number;
    priceMin: number | null;
    priceMax: number | null;
  }
>;

export default function MapScreen() {
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';

  const cameraRef = useRef<CameraRef>(null);
  const sourceRef = useRef<GeoJSONSourceRef>(null);

  const [selected, setSelected] = useState<VenueFeature['properties'] | null>(null);
  const [locating, setLocating] = useState(false);

  const { data, isLoading, error } = useQuery({
    queryKey: ['venues', 'map'],
    queryFn: () => fetchVenues({ pageSize: 200 }),
  });

  const featureCollection = useMemo<GeoJSON.FeatureCollection<GeoJSON.Point>>(() => {
    const features: VenueFeature[] = (data ?? [])
      .filter((v) => typeof v.latitude === 'number' && typeof v.longitude === 'number')
      .map((v) => ({
        type: 'Feature' as const,
        geometry: { type: 'Point' as const, coordinates: [v.longitude as number, v.latitude as number] },
        properties: {
          id: v.id,
          name: v.name,
          suburb: v.suburb?.name ?? v.city?.name ?? '',
          tier: v.tier,
          ratingAverage: v.ratingAverage,
          ratingCount: v.ratingCount,
          priceMin: v.priceMin,
          priceMax: v.priceMax,
        },
      }));
    return { type: 'FeatureCollection', features };
  }, [data]);

  const handleSourcePress = useCallback(
    async (event: NativeSyntheticEvent<PressEventWithFeatures>) => {
      const feature = event.nativeEvent.features[0] as GeoJSON.Feature | undefined;
      if (!feature) return;
      const props = feature.properties ?? {};
      const coords = (feature.geometry as GeoJSON.Point | undefined)?.coordinates;

      if (props.cluster && typeof props.cluster_id === 'number' && coords) {
        const zoom = await sourceRef.current?.getClusterExpansionZoom(props.cluster_id);
        cameraRef.current?.flyTo({
          center: [coords[0], coords[1]],
          zoom: zoom ?? 13,
          duration: 450,
        });
        return;
      }

      setSelected(props as VenueFeature['properties']);
    },
    [],
  );

  const handleLocateMe = useCallback(async () => {
    setLocating(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      cameraRef.current?.flyTo({
        center: [pos.coords.longitude, pos.coords.latitude],
        zoom: 13,
        duration: 600,
      });
    } finally {
      setLocating(false);
    }
  }, []);

  if (Platform.OS === 'web') {
    return (
      <View style={[styles.root, { backgroundColor: isDark ? '#111210' : '#FFFFFF' }]}>
        <View style={[styles.webFallback, { paddingTop: insets.top + 40 }]}>
          <Text style={[styles.webFallbackTitle, { color: isDark ? Brand.sand : Brand.ink }]}>
            Map is native-only
          </Text>
          <Text style={[styles.webFallbackBody, { color: isDark ? Brand.muted2 : Brand.muted }]}>
            Open the Rub Ratings app on iOS or Android to browse venues on the map.
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.root, { backgroundColor: isDark ? '#111210' : '#FFFFFF' }]}>
      <MapLibreMap
        style={StyleSheet.absoluteFill}
        mapStyle={OPENFREEMAP_STYLE}
        compass={false}
        logo={false}
        attributionPosition={{ bottom: insets.bottom + 8, right: 8 }}
      >
        <Camera
          ref={cameraRef}
          initialViewState={{ center: SYDNEY_CENTER, zoom: DEFAULT_ZOOM }}
        />

        <UserLocation accuracy />

        {featureCollection.features.length > 0 && (
          <GeoJSONSource
            ref={sourceRef}
            id="rr-venues"
            data={featureCollection}
            cluster
            clusterRadius={50}
            clusterMaxZoom={13}
            onPress={handleSourcePress}
          >
            <Layer
              id="rr-clusters"
              type="circle"
              filter={['has', 'point_count']}
              paint={{
                'circle-color': Brand.terracotta,
                'circle-opacity': 0.92,
                'circle-stroke-color': Brand.sand,
                'circle-stroke-width': 2,
                'circle-radius': [
                  'step',
                  ['get', 'point_count'],
                  18,
                  10,
                  24,
                  25,
                  30,
                  50,
                  36,
                ],
              }}
            />
            <Layer
              id="rr-cluster-count"
              type="symbol"
              filter={['has', 'point_count']}
              layout={{
                'text-field': ['get', 'point_count_abbreviated'],
                'text-size': 13,
                'text-allow-overlap': true,
                'text-ignore-placement': true,
              }}
              paint={{
                'text-color': Brand.sand,
                'text-halo-color': Brand.terracottaDeep,
                'text-halo-width': 0.8,
              }}
            />
            <Layer
              id="rr-venue-pin"
              type="circle"
              filter={['!', ['has', 'point_count']]}
              paint={{
                'circle-color': Brand.terracotta,
                'circle-radius': 8,
                'circle-stroke-color': Brand.sand,
                'circle-stroke-width': 2,
              }}
            />
          </GeoJSONSource>
        )}
      </MapLibreMap>

      <View style={[styles.topBar, { top: insets.top + 8 }]} pointerEvents="box-none">
        <View style={styles.topCard}>
          <Text style={styles.topTitle}>Map</Text>
          <Text style={styles.topSub}>
            {isLoading
              ? 'Loading venues…'
              : error
                ? 'Can’t reach API — is Strapi running on :1337?'
                : `${featureCollection.features.length} venues on map`}
          </Text>
        </View>
      </View>

      <Pressable
        onPress={handleLocateMe}
        style={[styles.fab, { bottom: insets.bottom + 20 }]}
        accessibilityRole="button"
        accessibilityLabel="Locate me"
      >
        {locating ? (
          <ActivityIndicator color={Brand.sand} />
        ) : (
          <IconSymbol name="location.fill" size={22} color={Brand.sand} />
        )}
      </Pressable>

      <Modal
        visible={!!selected}
        transparent
        animationType="slide"
        onRequestClose={() => setSelected(null)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setSelected(null)} />
        <View
          style={[
            styles.sheet,
            {
              paddingBottom: insets.bottom + 24,
              backgroundColor: isDark ? '#1C1E1B' : '#FFFFFF',
            },
          ]}
        >
          <View style={styles.sheetHandle} />
          {selected && <VenueSheet venue={selected} isDark={isDark} onClose={() => setSelected(null)} />}
        </View>
      </Modal>
    </View>
  );
}

function VenueSheet({
  venue,
  isDark,
  onClose,
}: {
  venue: VenueFeature['properties'];
  isDark: boolean;
  onClose: () => void;
}) {
  const priceRange =
    venue.priceMin != null && venue.priceMax != null ? `$${venue.priceMin}–$${venue.priceMax}` : null;
  const rating =
    venue.ratingCount > 0 && venue.ratingAverage != null
      ? `${venue.ratingAverage.toFixed(1)} (${venue.ratingCount})`
      : null;

  return (
    <View>
      <View style={styles.sheetHeader}>
        <Text
          style={[styles.sheetTitle, { color: isDark ? Brand.sand : Brand.ink }]}
          numberOfLines={2}
        >
          {venue.name}
        </Text>
        <Pressable onPress={onClose} hitSlop={12} accessibilityLabel="Close">
          <IconSymbol name="xmark" size={20} color={isDark ? Brand.muted2 : Brand.muted} />
        </Pressable>
      </View>

      {venue.suburb ? (
        <Text style={[styles.sheetSuburb, { color: isDark ? Brand.muted2 : Brand.muted }]}>
          {venue.suburb}
        </Text>
      ) : null}

      <View style={styles.sheetMeta}>
        {rating ? (
          <View style={styles.metaChip}>
            <IconSymbol name="star.fill" size={13} color={Brand.terracotta} />
            <Text style={[styles.metaChipLabel, { color: isDark ? Brand.sand : Brand.ink }]}>
              {rating}
            </Text>
          </View>
        ) : null}
        {priceRange ? (
          <View style={styles.metaChip}>
            <Text style={[styles.metaChipLabel, { color: isDark ? Brand.sand : Brand.ink }]}>
              {priceRange}
            </Text>
          </View>
        ) : null}
        {venue.tier === 'A' ? (
          <View style={[styles.metaChip, { backgroundColor: Brand.sageDim }]}>
            <Text style={[styles.metaChipLabel, { color: Brand.sage }]}>Top pick</Text>
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },

  topBar: { position: 'absolute', left: 16, right: 16 },
  topCard: {
    backgroundColor: 'rgba(255,255,255,0.94)',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  topTitle: { fontFamily: Fonts?.displayBold, fontSize: 20, color: Brand.ink, lineHeight: 22 },
  topSub: { fontFamily: Fonts?.body, fontSize: 12, color: Brand.muted, marginTop: 2 },

  fab: {
    position: 'absolute',
    right: 18,
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Brand.terracotta,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.22,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 5,
  },

  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)' },
  sheet: {
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    paddingHorizontal: 24,
    paddingTop: 10,
  },
  sheetHandle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: Brand.muted,
    opacity: 0.35,
    marginBottom: 16,
  },
  sheetHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  sheetTitle: { flex: 1, fontFamily: Fonts?.displayBold, fontSize: 22, lineHeight: 26 },
  sheetSuburb: { fontFamily: Fonts?.body, fontSize: 13, marginTop: 4 },
  sheetMeta: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14 },
  metaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(196,81,58,0.12)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 99,
  },
  metaChipLabel: { fontFamily: Fonts?.bodySemiBold, fontSize: 12 },

  webFallback: { padding: 32, alignItems: 'center' },
  webFallbackTitle: { fontFamily: Fonts?.displayBold, fontSize: 22, marginBottom: 10, textAlign: 'center' },
  webFallbackBody: { fontFamily: Fonts?.body, fontSize: 14, textAlign: 'center', lineHeight: 20 },
});
