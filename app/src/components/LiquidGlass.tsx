import React from 'react';
import {
  Modal,
  Platform,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { Colors, FontFamily, glassWebStyle, Shadows } from '../theme/tokens';

interface GlassCardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  selected?: boolean;
  radius?: number;
  padding?: number;
  onPress?: () => void;
}

export function GlassCard({
  children,
  style,
  selected = false,
  radius = 20,
  padding = 16,
  onPress,
}: GlassCardProps) {
  const containerStyle: StyleProp<ViewStyle> = [
    styles.cardOuter,
    {
      borderRadius: radius,
      borderColor: selected ? Colors.goldBorder : Colors.glassBorder,
    },
    selected ? Shadows.goldGlow : Shadows.glassCard,
    glassWebStyle(22),
    style,
  ];

  const inner = (
    <LinearGradient
      colors={
        selected
          ? ['rgba(245, 184, 65, 0.14)', 'rgba(22, 26, 40, 0.86)', 'rgba(14, 17, 29, 0.92)']
          : ['rgba(30, 36, 56, 0.62)', 'rgba(17, 22, 36, 0.78)', 'rgba(12, 16, 28, 0.86)']
      }
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.cardGradient, { borderRadius: radius - 1, padding }]}
    >
      {/* Top optical specular rim highlight */}
      <LinearGradient
        colors={
          selected
            ? ['rgba(255, 226, 152, 0.0)', 'rgba(255, 226, 152, 0.75)', 'rgba(255, 226, 152, 0.0)']
            : ['rgba(255, 255, 255, 0.0)', 'rgba(255, 255, 255, 0.3)', 'rgba(255, 255, 255, 0.0)']
        }
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.specularRim}
        pointerEvents="none"
      />
      {children}
    </LinearGradient>
  );

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [containerStyle, pressed && { opacity: 0.9, transform: [{ scale: 0.988 }] }]}
      >
        {inner}
      </Pressable>
    );
  }

  return <View style={containerStyle}>{inner}</View>;
}

interface MoltenButtonProps {
  label: string;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
  compact?: boolean;
}

export function MoltenButton({ label, onPress, style, compact = false }: MoltenButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.moltenOuter,
        Shadows.goldButton,
        compact && styles.moltenCompact,
        pressed && { opacity: 0.92, transform: [{ scale: 0.982 }] },
        style,
      ]}
    >
      <LinearGradient
        colors={['#F9D06B', '#F5B841', '#FF8E3C']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.moltenGradient, compact && styles.moltenGradientCompact]}
      >
        <Text style={[styles.moltenText, compact && styles.moltenTextCompact]}>{label}</Text>
      </LinearGradient>
    </Pressable>
  );
}

interface StatusBadgeProps {
  label: string;
  tone?: 'mint' | 'gold' | 'indigo' | 'coral';
  leftIcon?: React.ReactNode;
}

export function StatusBadge({ label, tone = 'gold', leftIcon }: StatusBadgeProps) {
  const palette = {
    mint: { bg: Colors.mintBg, border: Colors.mintBorder, text: Colors.recoveryMint },
    gold: { bg: Colors.goldBadgeBg, border: Colors.goldBadgeBorder, text: Colors.solarGold },
    indigo: {
      bg: 'rgba(94, 107, 255, 0.16)',
      border: 'rgba(94, 107, 255, 0.42)',
      text: '#99A3FF',
    },
    coral: {
      bg: 'rgba(255, 93, 108, 0.16)',
      border: 'rgba(255, 93, 108, 0.42)',
      text: '#FF8691',
    },
  }[tone];

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: palette.bg, borderColor: palette.border },
      ]}
    >
      {leftIcon}
      <Text style={[styles.badgeText, { color: palette.text }]}>{label}</Text>
    </View>
  );
}

export function AmbientBackdrop({
  variant = 'today',
}: {
  variant?: 'onboarding' | 'today' | 'energy' | 'rituals' | 'insights' | 'paywall';
}) {
  const topColor =
    variant === 'rituals'
      ? '#5E6BFF'
      : variant === 'onboarding' || variant === 'paywall'
        ? '#F5B841'
        : '#F5B841';
  const topOpacity = variant === 'onboarding' || variant === 'paywall' ? '0.32' : '0.16';
  const sideColor = variant === 'energy' ? '#FF7A45' : '#5E6BFF';

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 400 860">
        <Defs>
          <RadialGradient id="topAura" cx="50%" cy="6%" rx="68%" ry="32%">
            <Stop offset="0%" stopColor={topColor} stopOpacity={topOpacity} />
            <Stop offset="55%" stopColor="#FF7A45" stopOpacity="0.06" />
            <Stop offset="100%" stopColor="#07090F" stopOpacity="0" />
          </RadialGradient>
          <RadialGradient id="midAura" cx="85%" cy="38%" rx="55%" ry="36%">
            <Stop offset="0%" stopColor={sideColor} stopOpacity="0.14" />
            <Stop offset="100%" stopColor="#07090F" stopOpacity="0" />
          </RadialGradient>
          <RadialGradient id="lowAura" cx="15%" cy="76%" rx="55%" ry="32%">
            <Stop offset="0%" stopColor="#5E6BFF" stopOpacity="0.12" />
            <Stop offset="100%" stopColor="#07090F" stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Rect x="0" y="0" width="400" height="860" fill={Colors.obsidian} />
        <Rect x="0" y="0" width="400" height="860" fill="url(#topAura)" />
        <Rect x="0" y="0" width="400" height="860" fill="url(#midAura)" />
        <Rect x="0" y="0" width="400" height="860" fill="url(#lowAura)" />
      </Svg>
    </View>
  );
}

export function AppOverlayModal({
  visible,
  onRequestClose,
  transparent = true,
  children,
}: {
  visible: boolean;
  onRequestClose: () => void;
  transparent?: boolean;
  children: React.ReactNode;
}) {
  if (!visible) return null;
  if (Platform.OS === 'web') {
    return (
      <View
        style={[
          StyleSheet.absoluteFillObject,
          {
            zIndex: 999,
            backgroundColor: transparent ? 'transparent' : Colors.obsidian,
          },
        ]}
      >
        {children}
      </View>
    );
  }
  return (
    <Modal
      visible={visible}
      transparent={transparent}
      animationType="slide"
      onRequestClose={onRequestClose}
    >
      {children}
    </Modal>
  );
}

const styles = StyleSheet.create({
  cardOuter: {
    borderWidth: 1,
    overflow: 'hidden',
  },
  cardGradient: {
    position: 'relative',
    overflow: 'hidden',
  },
  specularRim: {
    position: 'absolute',
    top: 0,
    left: '10%',
    right: '10%',
    height: 1.2,
  },
  moltenOuter: {
    borderRadius: 999,
    overflow: 'hidden',
  },
  moltenCompact: {
    alignSelf: 'flex-start',
  },
  moltenGradient: {
    paddingVertical: 16,
    paddingHorizontal: 26,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 999,
  },
  moltenGradientCompact: {
    paddingVertical: 9,
    paddingHorizontal: 16,
  },
  moltenText: {
    color: Colors.obsidian,
    fontFamily: FontFamily,
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  moltenTextCompact: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4.5,
    borderRadius: 999,
    borderWidth: 1,
  },
  badgeText: {
    fontFamily: FontFamily,
    fontSize: 11.5,
    fontWeight: '600',
    letterSpacing: 0.1,
  },
});
