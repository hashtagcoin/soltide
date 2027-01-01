import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { AppTab } from '../types/circadian';
import { Colors, FontFamily, glassWebStyle, Shadows } from '../theme/tokens';
import { EnergyWaveIcon, InsightsBarsIcon, RitualOrbIcon, SunIcon } from './Icons';

interface FloatingTabBarProps {
  activeTab: AppTab;
  onSelect: (tab: AppTab) => void;
}

const TABS: Array<{ id: AppTab; label: string }> = [
  { id: 'today', label: 'Today' },
  { id: 'energy', label: 'Energy' },
  { id: 'rituals', label: 'Rituals' },
  { id: 'insights', label: 'Insights' },
];

export function FloatingTabBar({ activeTab, onSelect }: FloatingTabBarProps) {
  return (
    <View style={styles.wrapper} pointerEvents="box-none">
      <View style={[styles.capsule, Shadows.tabBar, glassWebStyle(28)]}>
        <LinearGradient
          colors={['rgba(28, 34, 52, 0.86)', 'rgba(13, 17, 29, 0.94)']}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={styles.capsuleGradient}
        >
          <LinearGradient
            colors={['rgba(255,255,255,0)', 'rgba(255,255,255,0.28)', 'rgba(255,255,255,0)']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.topSpecular}
          />
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            const iconColor = active ? Colors.solarGold : Colors.textSecondary;
            return (
              <Pressable
                key={tab.id}
                onPress={() => onSelect(tab.id)}
                style={[styles.tabButton, active && styles.tabButtonActive]}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
              >
                {active && (
                  <LinearGradient
                    colors={['rgba(245, 184, 65, 0.16)', 'rgba(255, 255, 255, 0.08)']}
                    style={styles.activePillBg}
                  />
                )}
                {tab.id === 'today' && <SunIcon size={21} color={iconColor} />}
                {tab.id === 'energy' && <EnergyWaveIcon size={21} color={iconColor} />}
                {tab.id === 'rituals' && <RitualOrbIcon size={21} color={iconColor} />}
                {tab.id === 'insights' && <InsightsBarsIcon size={21} color={iconColor} />}
                <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>{tab.label}</Text>
              </Pressable>
            );
          })}
        </LinearGradient>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 18,
    right: 18,
    bottom: 16,
    alignItems: 'center',
  },
  capsule: {
    width: '100%',
    maxWidth: 368,
    borderRadius: 34,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    overflow: 'hidden',
  },
  capsuleGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 6,
    paddingVertical: 6,
    position: 'relative',
  },
  topSpecular: {
    position: 'absolute',
    top: 0,
    left: 24,
    right: 24,
    height: 1,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 7,
    borderRadius: 28,
    gap: 3,
    position: 'relative',
    overflow: 'hidden',
  },
  tabButtonActive: {},
  activePillBg: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: 'rgba(245, 184, 65, 0.24)',
  },
  tabLabel: {
    fontFamily: FontFamily,
    fontSize: 10.5,
    fontWeight: '600',
    color: Colors.textSecondary,
    letterSpacing: 0.15,
  },
  tabLabelActive: {
    color: Colors.solarGold,
  },
});
