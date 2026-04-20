/**
 * VenuePlaceholderImage — React Native / Expo
 *
 * Branded placeholder for venue listings in the RubRatings mobile app.
 * Uses expo-linear-gradient for the terracotta background.
 *
 * Prerequisites (already in a standard Expo SDK 50+ project):
 *   npx expo install expo-linear-gradient
 *
 * Usage:
 *   import VenuePlaceholderImage from "@/components/VenuePlaceholderImage";
 *
 *   // Inside a card (fixed dimensions)
 *   <VenuePlaceholderImage venueName="The Thai Room" suburb="Surry Hills" width={320} height={220} />
 *
 *   // Full-width hero (pass style={{ width: "100%" }} + fixed height)
 *   <VenuePlaceholderImage
 *     venueName="Zen Day Spa"
 *     suburb="Melbourne CBD, VIC"
 *     style={{ width: "100%" }}
 *     height={240}
 *   />
 *
 * NOTE: On web (Expo Web), this file is bypassed in favour of the .tsx SVG
 * version via Metro's platform-specific file resolution (.native.tsx wins on
 * iOS/Android; .tsx wins on web). No manual switching required.
 */

import React from "react";
import {
  View,
  Text,
  StyleSheet,
  StyleProp,
  ViewStyle,
  Platform,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";

// ─── Types ────────────────────────────────────────────────────────────────────

interface VenuePlaceholderImageProps {
  /** Venue display name */
  venueName: string;
  /** Suburb (+ optional state), e.g. "Surry Hills, NSW" */
  suburb?: string;
  /** Fixed width in logical pixels (default 320) */
  width?: number;
  /** Fixed height in logical pixels (default 220) */
  height?: number;
  /** Additional style for the root View — use width:"100%" for responsive */
  style?: StyleProp<ViewStyle>;
  /** Whether to show the Rub · Ratings wordmark */
  showWordmark?: boolean;
  /** Border radius (default 0 — let the parent card handle rounding) */
  borderRadius?: number;
}

// ─── Brand tokens ─────────────────────────────────────────────────────────────

const BRAND = {
  terracottaDark:  "#8B3526",
  terracottaMid:   "#C4513A",
  terracottaLight: "#D96E52",
  sand:            "#F5EDD6",
  sandMuted:       "rgba(245,237,214,0.75)",
  sage:            "#7A9E7E",
  ink:             "#1A1A1A",
} as const;

// LinearGradient colours (bottom-left → top-right approximated as top → bottom)
const GRADIENT_COLORS: [string, string, string] = [
  BRAND.terracottaLight,
  BRAND.terracottaMid,
  BRAND.terracottaDark,
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function truncate(str: string, max: number): string {
  return str.length <= max ? str : str.slice(0, max - 1).trimEnd() + "…";
}

function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 1) return words[0][0].toUpperCase();
  return (words[0][0] + words[words.length - 1][0]).toUpperCase();
}

// ─── Component ────────────────────────────────────────────────────────────────

const VenuePlaceholderImage: React.FC<VenuePlaceholderImageProps> = ({
  venueName,
  suburb,
  width = 320,
  height = 220,
  style,
  showWordmark = true,
  borderRadius = 0,
}) => {
  const minDim = Math.min(width, height);

  const monogramSize = Math.round(minDim * 0.55);
  const nameSize     = Math.max(13, Math.round(minDim * 0.075));
  const suburbSize   = Math.max(10, Math.round(minDim * 0.045));
  const wordmarkSize = Math.max(8,  Math.round(minDim * 0.033));

  const displayName   = truncate(venueName, 24);
  const displaySuburb = suburb ? truncate(suburb, 22) : undefined;
  const mono          = initials(venueName);

  return (
    <View
      style={[
        { width, height, borderRadius, overflow: "hidden" },
        style,
      ]}
      accessible
      accessibilityRole="image"
      accessibilityLabel={`${venueName}${suburb ? ` · ${suburb}` : ""} — no photo available`}
    >
      {/* ── Gradient background ───────────────────────────────────────── */}
      <LinearGradient
        colors={GRADIENT_COLORS}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {/* ── Background arc decoration (top-right) ────────────────────── */}
      <View
        style={[
          styles.arcDecor,
          {
            width:  minDim * 0.6,
            height: minDim * 0.6,
            borderRadius: minDim * 0.3,
            top:  -(minDim * 0.2),
            right: -(minDim * 0.2),
            borderWidth: 1.5,
            borderColor: `rgba(245,237,214,0.12)`,
          },
        ]}
      />
      <View
        style={[
          styles.arcDecor,
          {
            width:  minDim * 0.9,
            height: minDim * 0.9,
            borderRadius: minDim * 0.45,
            bottom: -(minDim * 0.35),
            left:   -(minDim * 0.25),
            borderWidth: 1,
            borderColor: `rgba(245,237,214,0.08)`,
          },
        ]}
      />

      {/* ── Background monogram ───────────────────────────────────────── */}
      <Text
        style={[
          styles.monogram,
          {
            fontSize: monogramSize,
            lineHeight: monogramSize * 1.1,
            color: `rgba(245,237,214,0.07)`,
          },
        ]}
        aria-hidden
      >
        {mono}
      </Text>

      {/* ── Centre text block ─────────────────────────────────────────── */}
      <View style={styles.textBlock} pointerEvents="none">
        {/* Venue name */}
        <Text
          style={[
            styles.venueName,
            { fontSize: nameSize, lineHeight: nameSize * 1.25 },
          ]}
          numberOfLines={2}
          adjustsFontSizeToFit
          minimumFontScale={0.7}
        >
          {displayName}
        </Text>

        {/* Divider + suburb */}
        {displaySuburb && (
          <>
            <View style={styles.divider} />
            <Text
              style={[
                styles.suburb,
                { fontSize: suburbSize, lineHeight: suburbSize * 1.5 },
              ]}
              numberOfLines={1}
            >
              {displaySuburb.toUpperCase()}
            </Text>
          </>
        )}
      </View>

      {/* ── Wordmark ──────────────────────────────────────────────────── */}
      {showWordmark && (
        <View
          style={[
            styles.wordmarkContainer,
            { bottom: Math.round(minDim * 0.04), right: Math.round(minDim * 0.04) },
          ]}
          pointerEvents="none"
        >
          <Text style={[styles.wordmarkText, { fontSize: wordmarkSize }]}>
            RUB
          </Text>
          {/* Sage dot */}
          <View
            style={[
              styles.sageDot,
              {
                width:  Math.round(wordmarkSize * 0.5),
                height: Math.round(wordmarkSize * 0.5),
                borderRadius: Math.round(wordmarkSize * 0.25),
                marginHorizontal: Math.round(wordmarkSize * 0.25),
              },
            ]}
          />
          <Text style={[styles.wordmarkText, { fontSize: wordmarkSize }]}>
            RATINGS
          </Text>
        </View>
      )}
    </View>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  arcDecor: {
    position: "absolute",
    backgroundColor: "transparent",
  },
  monogram: {
    position: "absolute",
    width: "100%",
    textAlign: "center",
    top: "25%",
    fontFamily: Platform.select({
      ios:     "Georgia",
      android: "serif",
      default: "Georgia",
    }),
    fontWeight: "900",
  },
  textBlock: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  venueName: {
    color: BRAND.sand,
    fontFamily: Platform.select({
      ios:     "Georgia",
      android: "serif",
      default: "Georgia",
    }),
    fontWeight: "900",
    textAlign: "center",
    textShadowColor: "rgba(0,0,0,0.3)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  divider: {
    width: 40,
    height: 1,
    backgroundColor: `rgba(245,237,214,0.4)`,
    marginVertical: 6,
  },
  suburb: {
    color: `rgba(245,237,214,0.85)`,
    fontFamily: Platform.select({
      ios:     "System",
      android: "sans-serif",
      default: "System",
    }),
    fontWeight: "400",
    textAlign: "center",
    letterSpacing: 1.2,
  },
  wordmarkContainer: {
    position: "absolute",
    flexDirection: "row",
    alignItems: "center",
  },
  wordmarkText: {
    color: `rgba(245,237,214,0.55)`,
    fontFamily: Platform.select({
      ios:     "System",
      android: "sans-serif",
      default: "System",
    }),
    fontWeight: "600",
    letterSpacing: 0.6,
  },
  sageDot: {
    backgroundColor: BRAND.sage,
    opacity: 0.7,
  },
});

export default VenuePlaceholderImage;

// ─── Notes ────────────────────────────────────────────────────────────────────
//
// Custom fonts (Playfair Display, Inter):
//   Add expo-font + useFonts() in your _layout.tsx, then replace the
//   Platform.select fontFamily strings with "PlayfairDisplay-Black" / "Inter".
//   The component works without them — Georgia/serif are good fallbacks.
//
// Responsive width:
//   Pass style={{ width: "100%" }} and a fixed height. The gradient and
//   decorations use percentage-based positioning so they scale correctly.
//
// Border radius on cards:
//   Either pass borderRadius={12} directly, or wrap in your card component
//   with overflow:"hidden" and borderRadius on the wrapper.
