/**
 * VenueCard — React Native / Expo
 *
 * Tappable card used in venue lists, search results, and suburb pages.
 * Renders a cover photo when available, or the branded placeholder when not.
 *
 * Usage:
 *   import VenueCard from "@/components/VenueCard";
 *
 *   <VenueCard venue={venue} onPress={() => router.push(`/venue/${venue.slug}`)} />
 *
 * Requires:
 *   - expo-linear-gradient  (for VenuePlaceholderImage)
 *   - @expo/vector-icons     (for star + chevron icons)
 */

import React from "react";
import {
  View,
  Text,
  Image,
  Pressable,
  StyleSheet,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import VenuePlaceholderImage from "./VenuePlaceholderImage";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface VenueCardVenue {
  id: string;
  name: string;
  slug: string;
  coverPhoto?: string | null;
  suburb?: {
    name: string;
    state?: string;
  };
  /** Average rating 0–5 */
  rating?: number | null;
  /** Total number of reviews */
  reviewCount?: number;
  /** Primary massage type / category */
  venueType?: string;
  /** Whether this is a premium (paid) listing */
  isPremium?: boolean;
}

interface VenueCardProps {
  venue: VenueCardVenue;
  onPress: () => void;
  /** Card width in logical pixels — defaults to full parent width */
  width?: number;
}

// ─── Brand tokens ─────────────────────────────────────────────────────────────

const BRAND = {
  terracotta: "#C4513A",
  sand:       "#F5EDD6",
  sage:       "#7A9E7E",
  ink:        "#1A1A1A",
  inkMuted:   "#6B6055",
  surface:    "#FFFFFF",
  border:     "rgba(0,0,0,0.08)",
  premium:    "#C4513A",
} as const;

const IMAGE_HEIGHT = 180;
const BORDER_RADIUS = 12;

// ─── Helpers ──────────────────────────────────────────────────────────────────

function renderStars(rating: number) {
  return Array.from({ length: 5 }, (_, i) => {
    const filled = i < Math.floor(rating);
    const half   = !filled && i < rating;
    return (
      <Ionicons
        key={i}
        name={filled ? "star" : half ? "star-half" : "star-outline"}
        size={12}
        color={BRAND.terracotta}
        style={{ marginRight: 1 }}
      />
    );
  });
}

// ─── Component ────────────────────────────────────────────────────────────────

const VenueCard: React.FC<VenueCardProps> = ({ venue, onPress, width }) => {
  const suburbLabel = venue.suburb
    ? [venue.suburb.name, venue.suburb.state].filter(Boolean).join(", ")
    : undefined;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        width ? { width } : undefined,
        pressed && styles.cardPressed,
      ]}
      accessibilityRole="button"
      accessibilityLabel={`View ${venue.name}${suburbLabel ? ` in ${suburbLabel}` : ""}`}
    >
      {/* ── Cover image / placeholder ──────────────────────────────── */}
      <View style={styles.imageContainer}>
        {venue.coverPhoto ? (
          <Image
            source={{ uri: venue.coverPhoto }}
            style={styles.image}
            resizeMode="cover"
            accessibilityIgnoresInvertColors
          />
        ) : (
          <VenuePlaceholderImage
            venueName={venue.name}
            suburb={venue.suburb?.name}
            style={{ width: "100%" }}
            height={IMAGE_HEIGHT}
          />
        )}

        {/* Premium badge */}
        {venue.isPremium && (
          <View style={styles.premiumBadge}>
            <Text style={styles.premiumText}>FEATURED</Text>
          </View>
        )}
      </View>

      {/* ── Card body ──────────────────────────────────────────────── */}
      <View style={styles.body}>
        {/* Venue type pill */}
        {venue.venueType && (
          <View style={styles.typePill}>
            <Text style={styles.typeText}>{venue.venueType}</Text>
          </View>
        )}

        {/* Name + chevron */}
        <View style={styles.nameRow}>
          <Text style={styles.venueName} numberOfLines={1}>
            {venue.name}
          </Text>
          <Ionicons name="chevron-forward" size={16} color={BRAND.inkMuted} />
        </View>

        {/* Suburb */}
        {suburbLabel && (
          <Text style={styles.suburb} numberOfLines={1}>
            {suburbLabel}
          </Text>
        )}

        {/* Rating row */}
        {venue.rating != null && (
          <View style={styles.ratingRow}>
            <View style={styles.stars}>{renderStars(venue.rating)}</View>
            <Text style={styles.ratingText}>
              {venue.rating.toFixed(1)}
            </Text>
            {venue.reviewCount != null && (
              <Text style={styles.reviewCount}>
                ({venue.reviewCount} {venue.reviewCount === 1 ? "review" : "reviews"})
              </Text>
            )}
          </View>
        )}
      </View>
    </Pressable>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  card: {
    backgroundColor: BRAND.surface,
    borderRadius: BORDER_RADIUS,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: BRAND.border,
    // Shadow (iOS)
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    // Elevation (Android)
    elevation: 3,
  },
  cardPressed: {
    opacity: 0.92,
    transform: [{ scale: 0.99 }],
  },

  // ── Image ──
  imageContainer: {
    width: "100%",
    height: IMAGE_HEIGHT,
    overflow: "hidden",
    borderTopLeftRadius: BORDER_RADIUS,
    borderTopRightRadius: BORDER_RADIUS,
  },
  image: {
    width: "100%",
    height: IMAGE_HEIGHT,
  },

  // ── Premium badge ──
  premiumBadge: {
    position: "absolute",
    top: 10,
    left: 10,
    backgroundColor: BRAND.premium,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  premiumText: {
    color: BRAND.sand,
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 0.8,
    fontFamily: Platform.select({ ios: "System", android: "sans-serif", default: "System" }),
  },

  // ── Body ──
  body: {
    padding: 12,
    gap: 4,
  },

  // ── Type pill ──
  typePill: {
    alignSelf: "flex-start",
    backgroundColor: `rgba(196,81,58,0.08)`,
    borderRadius: 4,
    paddingHorizontal: 7,
    paddingVertical: 2,
    marginBottom: 2,
  },
  typeText: {
    color: BRAND.terracotta,
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 0.3,
    fontFamily: Platform.select({ ios: "System", android: "sans-serif", default: "System" }),
  },

  // ── Name row ──
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 4,
  },
  venueName: {
    flex: 1,
    fontSize: 16,
    fontWeight: "700",
    color: BRAND.ink,
    fontFamily: Platform.select({ ios: "Georgia", android: "serif", default: "Georgia" }),
  },

  // ── Suburb ──
  suburb: {
    fontSize: 12,
    color: BRAND.inkMuted,
    fontFamily: Platform.select({ ios: "System", android: "sans-serif", default: "System" }),
  },

  // ── Rating ──
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 2,
  },
  stars: {
    flexDirection: "row",
    alignItems: "center",
  },
  ratingText: {
    fontSize: 12,
    fontWeight: "600",
    color: BRAND.ink,
    fontFamily: Platform.select({ ios: "System", android: "sans-serif", default: "System" }),
  },
  reviewCount: {
    fontSize: 11,
    color: BRAND.inkMuted,
    fontFamily: Platform.select({ ios: "System", android: "sans-serif", default: "System" }),
  },
});

export default VenueCard;
export type { VenueCardProps };
