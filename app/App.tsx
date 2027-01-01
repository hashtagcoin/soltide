import React, { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { SoltideProvider, useSoltide } from './src/store/SoltideContext';
import { Colors, FontFamily } from './src/theme/tokens';
import { AppTab } from './src/types/circadian';
import { OnboardingScreen } from './src/screens/OnboardingScreen';
import { TodayScreen } from './src/screens/TodayScreen';
import { EnergyLabScreen } from './src/screens/EnergyLabScreen';
import { RitualsScreen } from './src/screens/RitualsScreen';
import { InsightsScreen } from './src/screens/InsightsScreen';
import { PaywallModal } from './src/screens/PaywallModal';
import { FloatingTabBar } from './src/components/FloatingTabBar';
import { ProfileModal } from './src/components/ProfileModal';

function SoltideAppShell() {
  const { state, updateProfile } = useSoltide();
  const { width } = useWindowDimensions();
  const [activeTab, setActiveTab] = useState<AppTab>('today');
  const [paywallVisible, setPaywallVisible] = useState(false);
  const [profileVisible, setProfileVisible] = useState(false);

  const isDesktopShowcase = Platform.OS === 'web' && width >= 540;

  const appContent = (
    <SafeAreaView style={styles.appViewport} edges={['top', 'bottom']}>
      <StatusBar style="light" />

      {/* Authentic iOS 16 Pro Status Bar Chrome when previewed inside desktop iPhone shell */}
      {isDesktopShowcase && (
        <View style={styles.iosStatusBar}>
          <Text style={styles.iosTime}>2:15</Text>
          <View style={styles.dynamicIsland} />
          <View style={styles.iosStatusIcons}>
            <View style={styles.signalBars}>
              <View style={[styles.sigBar, { height: 5 }]} />
              <View style={[styles.sigBar, { height: 7 }]} />
              <View style={[styles.sigBar, { height: 9 }]} />
              <View style={[styles.sigBar, { height: 11 }]} />
            </View>
            <View style={styles.batteryBody}>
              <View style={styles.batteryFill} />
            </View>
          </View>
        </View>
      )}

      {!state.profile.onboarded ? (
        <OnboardingScreen />
      ) : (
        <View style={styles.mainStage}>
          {activeTab === 'today' && (
            <TodayScreen
              onNavigateTab={setActiveTab}
              onOpenPaywall={() => setPaywallVisible(true)}
              onOpenProfile={() => setProfileVisible(true)}
            />
          )}
          {activeTab === 'energy' && <EnergyLabScreen />}
          {activeTab === 'rituals' && (
            <RitualsScreen onOpenPaywall={() => setPaywallVisible(true)} />
          )}
          {activeTab === 'insights' && <InsightsScreen />}

          <FloatingTabBar activeTab={activeTab} onSelect={setActiveTab} />
        </View>
      )}

      {isDesktopShowcase && (
        <View style={styles.homeIndicatorWrap} pointerEvents="none">
          <View style={styles.homeIndicator} />
        </View>
      )}

      <PaywallModal visible={paywallVisible} onClose={() => setPaywallVisible(false)} />
      <ProfileModal
        visible={profileVisible}
        onClose={() => setProfileVisible(false)}
        onOpenPaywall={() => setPaywallVisible(true)}
      />
    </SafeAreaView>
  );

  if (!isDesktopShowcase) {
    return appContent;
  }

  // Sleek titanium iPhone 16 Pro studio preview frame on desktop browsers
  return (
    <View style={styles.studioStage}>
      <View style={styles.studioTopBar}>
        <Text style={styles.studioBrand}>SOLTIDE · iOS 26 INTERACTIVE BUILD</Text>
        <View style={styles.studioQuickNav}>
          <Pressable
            onPress={() => updateProfile({ onboarded: false })}
            style={[styles.studioChip, !state.profile.onboarded && styles.studioChipActive]}
          >
            <Text style={styles.studioChipText}>Onboarding</Text>
          </Pressable>
          {(['today', 'energy', 'rituals', 'insights'] as AppTab[]).map((tab) => (
            <Pressable
              key={tab}
              onPress={() => {
                if (!state.profile.onboarded) updateProfile({ onboarded: true });
                setActiveTab(tab);
              }}
              style={[
                styles.studioChip,
                state.profile.onboarded && activeTab === tab && styles.studioChipActive,
              ]}
            >
              <Text style={styles.studioChipText}>
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </Text>
            </Pressable>
          ))}
          <Pressable
            onPress={() => {
              if (!state.profile.onboarded) updateProfile({ onboarded: true });
              setPaywallVisible(true);
            }}
            style={styles.studioChipGold}
          >
            <Text style={styles.studioChipGoldText}>Pro Paywall</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.iphoneBezel}>
        <View style={styles.iphoneScreen}>{appContent}</View>
      </View>
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <SoltideProvider>
        <SoltideAppShell />
      </SoltideProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  appViewport: {
    flex: 1,
    backgroundColor: Colors.obsidian,
  },
  mainStage: {
    flex: 1,
    position: 'relative',
  },
  studioStage: {
    flex: 1,
    backgroundColor: '#04060B',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    paddingHorizontal: 16,
    gap: 14,
  },
  studioTopBar: {
    alignItems: 'center',
    gap: 8,
  },
  studioBrand: {
    fontFamily: FontFamily,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2.8,
    color: Colors.textSecondary,
  },
  studioQuickNav: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 6,
  },
  studioChip: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  studioChipActive: {
    borderColor: Colors.solarGold,
    backgroundColor: 'rgba(245,184,65,0.16)',
  },
  studioChipText: {
    fontFamily: FontFamily,
    fontSize: 11.5,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  studioChipGold: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(245,184,65,0.2)',
    borderWidth: 1,
    borderColor: 'rgba(245,184,65,0.55)',
  },
  studioChipGoldText: {
    fontFamily: FontFamily,
    fontSize: 11.5,
    fontWeight: '700',
    color: Colors.solarGold,
  },
  iphoneBezel: {
    width: 405,
    height: 856,
    borderRadius: 56,
    padding: 8,
    backgroundColor: '#1A1E29',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.16)',
    ...(Platform.OS === 'web'
      ? ({
          boxShadow: '0 30px 90px rgba(0, 0, 0, 0.85), 0 0 80px rgba(245, 184, 65, 0.10)',
        } as object)
      : {}),
  },
  iphoneScreen: {
    flex: 1,
    borderRadius: 48,
    overflow: 'hidden',
    backgroundColor: Colors.obsidian,
  },
  iosStatusBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 26,
    paddingTop: 10,
    paddingBottom: 6,
    backgroundColor: 'transparent',
    zIndex: 20,
  },
  iosTime: {
    fontFamily: FontFamily,
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
    fontVariant: ['tabular-nums'],
  },
  dynamicIsland: {
    width: 114,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#000000',
  },
  iosStatusIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  signalBars: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 2,
  },
  sigBar: {
    width: 3,
    borderRadius: 1,
    backgroundColor: '#FFFFFF',
  },
  batteryBody: {
    width: 24,
    height: 12,
    borderRadius: 3.5,
    borderWidth: 1.2,
    borderColor: 'rgba(255,255,255,0.65)',
    padding: 1.5,
  },
  batteryFill: {
    flex: 1,
    borderRadius: 1.5,
    backgroundColor: '#FFFFFF',
  },
  homeIndicatorWrap: {
    position: 'absolute',
    bottom: 6,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  homeIndicator: {
    width: 132,
    height: 4.5,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.72)',
  },
});
