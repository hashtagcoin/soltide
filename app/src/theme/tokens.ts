import { Platform, ViewStyle } from 'react-native';

export const Colors = {
  obsidian: '#07090F',
  deepSlate: '#111626',
  cardBase: 'rgba(18, 23, 38, 0.72)',
  cardElevated: 'rgba(26, 33, 52, 0.78)',
  solarGold: '#F5B841',
  solarGoldLight: '#FAD47A',
  dawnAmber: '#FF7A45',
  twilightIndigo: '#5E6BFF',
  twilightDeep: '#2A357A',
  recoveryMint: '#38D9A9',
  coralAlert: '#FF5D6C',
  textPrimary: '#F7F8FC',
  textSecondary: '#9BA3B8',
  textMuted: '#687189',
  glassBorder: 'rgba(255, 255, 255, 0.12)',
  glassTopHighlight: 'rgba(255, 255, 255, 0.22)',
  goldBorder: 'rgba(245, 184, 65, 0.72)',
  goldGlowSoft: 'rgba(245, 184, 65, 0.14)',
  indigoGlowSoft: 'rgba(94, 107, 255, 0.16)',
  mintBg: 'rgba(56, 217, 169, 0.14)',
  mintBorder: 'rgba(56, 217, 169, 0.36)',
  goldBadgeBg: 'rgba(245, 184, 65, 0.14)',
  goldBadgeBorder: 'rgba(245, 184, 65, 0.42)',
};

// Uses Apple's default San Francisco (SF Pro Display / SF Pro Text) optical system font
// natively on iOS by omitting an explicit fontFamily override, and -apple-system on web.
export const FontFamily = Platform.select<string | undefined>({
  ios: undefined,
  web: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", system-ui, sans-serif',
  default: undefined,
});

export const glassWebStyle = (blurPx = 22): ViewStyle =>
  Platform.OS === 'web'
    ? ({
        backdropFilter: `blur(${blurPx}px) saturate(165%)`,
        WebkitBackdropFilter: `blur(${blurPx}px) saturate(165%)`,
      } as unknown as ViewStyle)
    : {};

export const Shadows = {
  goldGlow: Platform.select<ViewStyle>({
    web: {
      boxShadow: '0 0 28px rgba(245, 184, 65, 0.28), 0 8px 24px rgba(0, 0, 0, 0.45)',
    } as unknown as ViewStyle,
    default: {
      shadowColor: '#F5B841',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.34,
      shadowRadius: 16,
      elevation: 10,
    },
  }),
  goldButton: Platform.select<ViewStyle>({
    web: {
      boxShadow: '0 10px 30px rgba(245, 184, 65, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.45)',
    } as unknown as ViewStyle,
    default: {
      shadowColor: '#F5B841',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.42,
      shadowRadius: 18,
      elevation: 12,
    },
  }),
  glassCard: Platform.select<ViewStyle>({
    web: {
      boxShadow: '0 12px 32px rgba(0, 0, 0, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.14)',
    } as unknown as ViewStyle,
    default: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.35,
      shadowRadius: 18,
      elevation: 8,
    },
  }),
  tabBar: Platform.select<ViewStyle>({
    web: {
      boxShadow: '0 14px 40px rgba(0, 0, 0, 0.65), inset 0 1px 0 rgba(255, 255, 255, 0.18)',
    } as unknown as ViewStyle,
    default: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 12 },
      shadowOpacity: 0.5,
      shadowRadius: 22,
      elevation: 16,
    },
  }),
};
