import { Platform } from 'react-native';

export const Brand = {
  terracotta: '#C4513A',
  terracottaDeep: '#A03323',
  sand: '#F5EDD6',
  sandDim: 'rgba(245, 237, 214, 0.08)',
  sage: '#7A9E7E',
  sageDim: 'rgba(122, 158, 126, 0.18)',
  ink: '#1A1A1A',
  muted: '#8A8475',
  muted2: '#B5AE9F',
} as const;

const tintColorLight = Brand.terracotta;
const tintColorDark = Brand.sand;

export const Colors = {
  light: {
    text: Brand.ink,
    background: '#FFFFFF',
    surface: Brand.sand,
    tint: tintColorLight,
    icon: Brand.muted,
    tabIconDefault: Brand.muted,
    tabIconSelected: tintColorLight,
    border: 'rgba(26, 26, 26, 0.08)',
  },
  dark: {
    text: Brand.sand,
    background: '#111210',
    surface: '#1C1E1B',
    tint: tintColorDark,
    icon: Brand.muted2,
    tabIconDefault: Brand.muted2,
    tabIconSelected: Brand.terracotta,
    border: 'rgba(245, 237, 214, 0.08)',
  },
};

export const Fonts = Platform.select({
  ios: {
    display: 'PlayfairDisplay_900Black',
    displayBold: 'PlayfairDisplay_700Bold',
    body: 'Inter_400Regular',
    bodyMedium: 'Inter_500Medium',
    bodySemiBold: 'Inter_600SemiBold',
    bodyBold: 'Inter_700Bold',
  },
  default: {
    display: 'PlayfairDisplay_900Black',
    displayBold: 'PlayfairDisplay_700Bold',
    body: 'Inter_400Regular',
    bodyMedium: 'Inter_500Medium',
    bodySemiBold: 'Inter_600SemiBold',
    bodyBold: 'Inter_700Bold',
  },
  web: {
    display: "'Playfair Display', Georgia, serif",
    displayBold: "'Playfair Display', Georgia, serif",
    body: "Inter, system-ui, sans-serif",
    bodyMedium: "Inter, system-ui, sans-serif",
    bodySemiBold: "Inter, system-ui, sans-serif",
    bodyBold: "Inter, system-ui, sans-serif",
  },
});
