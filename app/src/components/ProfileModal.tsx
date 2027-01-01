import React from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { Colors, FontFamily } from '../theme/tokens';
import { useSoltide } from '../store/SoltideContext';
import { CHRONOTYPES, formatHour } from '../engine/circadianMath';
import { ChronotypeId } from '../types/circadian';
import { AppOverlayModal, GlassCard, MoltenButton, StatusBadge } from './LiquidGlass';
import { CloseIcon } from './Icons';

interface ProfileModalProps {
  visible: boolean;
  onClose: () => void;
  onOpenPaywall: () => void;
}

export function ProfileModal({ visible, onClose, onOpenPaywall }: ProfileModalProps) {
  const { state, updateProfile, resetDemoState, isSimulatingTime, setSimulatedHour } = useSoltide();
  const { profile } = state;

  return (
    <AppOverlayModal visible={visible} transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title}>Profile & Biology</Text>
            <Pressable onPress={onClose} style={styles.closeBtn}>
              <CloseIcon size={18} color={Colors.textPrimary} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
            <GlassCard selected={profile.isPro} padding={16}>
              <View style={styles.rowBetween}>
                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={styles.cardTitle}>
                    {profile.isPro ? 'Soltide Pro Active' : 'Soltide Free Plan'}
                  </Text>
                  <Text style={styles.cardSub}>
                    {profile.isPro
                      ? `${profile.proPlan === 'annual' ? 'Annual' : 'Monthly'} membership · All biology labs unlocked`
                      : 'Upgrade to unlock unlimited soundscapes & 90-day drift analytics'}
                  </Text>
                </View>
                {profile.isPro ? (
                  <StatusBadge label="PRO" tone="gold" />
                ) : (
                  <MoltenButton
                    label="Upgrade"
                    compact
                    onPress={() => {
                      onClose();
                      onOpenPaywall();
                    }}
                  />
                )}
              </View>
            </GlassCard>

            <Text style={styles.sectionTitle}>CHRONOTYPE</Text>
            <View style={styles.chipRow}>
              {(['early_lark', 'solar_balanced', 'night_owl'] as ChronotypeId[]).map((id) => {
                const active = profile.chronotype === id;
                return (
                  <Pressable
                    key={id}
                    onPress={() => updateProfile({ chronotype: id })}
                    style={[styles.choicePill, active && styles.choicePillActive]}
                  >
                    <Text style={[styles.choiceText, active && styles.choiceTextActive]}>
                      {CHRONOTYPES[id].title}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <GlassCard padding={16}>
              <View style={styles.rowBetween}>
                <View>
                  <Text style={styles.cardTitle}>Target Wake Time</Text>
                  <Text style={styles.cardSub}>Adjusts your Solar Dial & Cutoff</Text>
                </View>
                <View style={styles.stepper}>
                  <Pressable
                    onPress={() =>
                      updateProfile({ targetWakeHour: Math.max(4.5, profile.targetWakeHour - 0.5) })
                    }
                    style={styles.stepBtn}
                  >
                    <Text style={styles.stepBtnText}>−</Text>
                  </Pressable>
                  <Text style={styles.stepVal}>{formatHour(profile.targetWakeHour)}</Text>
                  <Pressable
                    onPress={() =>
                      updateProfile({ targetWakeHour: Math.min(10.5, profile.targetWakeHour + 0.5) })
                    }
                    style={styles.stepBtn}
                  >
                    <Text style={styles.stepBtnText}>+</Text>
                  </Pressable>
                </View>
              </View>
            </GlassCard>

            <GlassCard padding={16}>
              <View style={styles.rowBetween}>
                <View>
                  <Text style={styles.cardTitle}>Sleep Duration Goal</Text>
                  <Text style={styles.cardSub}>Used to compute Sleep Debt</Text>
                </View>
                <View style={styles.stepper}>
                  <Pressable
                    onPress={() =>
                      updateProfile({
                        sleepTargetHours: Math.max(6.5, profile.sleepTargetHours - 0.5),
                      })
                    }
                    style={styles.stepBtn}
                  >
                    <Text style={styles.stepBtnText}>−</Text>
                  </Pressable>
                  <Text style={styles.stepVal}>{profile.sleepTargetHours.toFixed(1)}h</Text>
                  <Pressable
                    onPress={() =>
                      updateProfile({
                        sleepTargetHours: Math.min(9.5, profile.sleepTargetHours + 0.5),
                      })
                    }
                    style={styles.stepBtn}
                  >
                    <Text style={styles.stepBtnText}>+</Text>
                  </Pressable>
                </View>
              </View>
            </GlassCard>

            <GlassCard padding={16}>
              <View style={styles.rowBetween}>
                <View style={{ flex: 1, paddingRight: 12 }}>
                  <Text style={styles.cardTitle}>Apple Health Sync</Text>
                  <Text style={styles.cardSub}>Read Sleep Stages & save Mindful Minutes</Text>
                </View>
                <Switch
                  value={profile.appleHealthSynced}
                  onValueChange={(val) => updateProfile({ appleHealthSynced: val })}
                  trackColor={{ false: '#232B3E', true: 'rgba(245, 184, 65, 0.55)' }}
                  thumbColor={profile.appleHealthSynced ? Colors.solarGold : '#8D95A9'}
                />
              </View>
            </GlassCard>

            <GlassCard padding={16}>
              <View style={styles.rowBetween}>
                <View style={{ flex: 1, paddingRight: 12 }}>
                  <Text style={styles.cardTitle}>Use Real-Time System Clock</Text>
                  <Text style={styles.cardSub}>
                    {isSimulatingTime
                      ? 'Demo Solar Dial locked at 2:15 PM (toggle off for live clock)'
                      : 'Tracking live local time on Solar Dial'}
                  </Text>
                </View>
                <Switch
                  value={!isSimulatingTime}
                  onValueChange={(live) => setSimulatedHour(live ? null : 14.25)}
                  trackColor={{ false: '#232B3E', true: 'rgba(56, 217, 169, 0.55)' }}
                  thumbColor={!isSimulatingTime ? Colors.recoveryMint : '#8D95A9'}
                />
              </View>
            </GlassCard>

            <Pressable
              onPress={() => {
                onClose();
                updateProfile({ onboarded: false });
              }}
              style={styles.outlineAction}
            >
              <Text style={styles.outlineActionText}>Re-run Chronotype Onboarding</Text>
            </Pressable>

            <Pressable
              onPress={() => {
                resetDemoState();
                onClose();
              }}
              style={[styles.outlineAction, { borderColor: 'rgba(255, 93, 108, 0.35)' }]}
            >
              <Text style={[styles.outlineActionText, { color: '#FF8691' }]}>Reset Demo Data</Text>
            </Pressable>
          </ScrollView>
        </View>
      </View>
    </AppOverlayModal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(3, 5, 10, 0.78)',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  sheet: {
    width: '100%',
    maxWidth: 420,
    maxHeight: '88%',
    backgroundColor: '#0C101C',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    paddingTop: 20,
    paddingHorizontal: 20,
    paddingBottom: 28,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  title: {
    fontFamily: FontFamily,
    fontSize: 22,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    gap: 12,
    paddingBottom: 16,
  },
  sectionTitle: {
    fontFamily: FontFamily,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1.4,
    color: Colors.textMuted,
    marginTop: 4,
  },
  chipRow: {
    flexDirection: 'row',
    gap: 8,
  },
  choicePill: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
    backgroundColor: 'rgba(20, 25, 40, 0.72)',
    alignItems: 'center',
  },
  choicePillActive: {
    borderColor: Colors.solarGold,
    backgroundColor: 'rgba(245, 184, 65, 0.14)',
  },
  choiceText: {
    fontFamily: FontFamily,
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  choiceTextActive: {
    color: Colors.solarGold,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardTitle: {
    fontFamily: FontFamily,
    fontSize: 15,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  cardSub: {
    fontFamily: FontFamily,
    fontSize: 12.5,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stepBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBtnText: {
    color: Colors.textPrimary,
    fontSize: 16,
    fontWeight: '600',
  },
  stepVal: {
    fontFamily: FontFamily,
    color: Colors.solarGold,
    fontSize: 14,
    fontWeight: '700',
    minWidth: 64,
    textAlign: 'center',
  },
  outlineAction: {
    paddingVertical: 13,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
    backgroundColor: 'rgba(255,255,255,0.03)',
    alignItems: 'center',
  },
  outlineActionText: {
    fontFamily: FontFamily,
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
});
