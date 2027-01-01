import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, FontFamily } from '../theme/tokens';
import { CHRONOTYPES, formatHourPadded } from '../engine/circadianMath';
import { ChronotypeId } from '../types/circadian';
import { useSoltide } from '../store/SoltideContext';
import { AmbientBackdrop, GlassCard, MoltenButton } from '../components/LiquidGlass';
import { CheckIcon, MoonCrescentIcon, SunIcon, SunriseIcon } from '../components/Icons';

export function OnboardingScreen() {
  const { state, completeOnboarding, updateProfile, triggerHaptic } = useSoltide();
  const [selectedChronotype, setSelectedChronotype] = useState<ChronotypeId>(
    state.profile.chronotype
  );
  const [wakeHour, setWakeHour] = useState<number>(state.profile.targetWakeHour);

  const handleSelectChronotype = (id: ChronotypeId) => {
    triggerHaptic('light');
    setSelectedChronotype(id);
    setWakeHour(CHRONOTYPES[id].defaultWakeHour);
  };

  const adjustWake = (delta: number) => {
    triggerHaptic('light');
    setWakeHour((prev) => Math.max(4.5, Math.min(10.5, Number((prev + delta).toFixed(2)))));
  };

  const chronotypeList: ChronotypeId[] = ['early_lark', 'solar_balanced', 'night_owl'];

  return (
    <View style={styles.root}>
      <AmbientBackdrop variant="onboarding" />

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {/* Top Wordmark + Progress Bar */}
        <View style={styles.topHeader}>
          <Text style={styles.wordmark}>SOLTIDE</Text>
          <View style={styles.progressTrack}>
            <LinearGradient
              colors={['#F9D06B', '#F5B841', '#FF8A3D']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.progressFill}
            />
          </View>
        </View>

        {/* Hero Heading */}
        <View style={styles.heroBlock}>
          <Text style={styles.heroTitle}>Discover your{'\n'}biological clock</Text>
          <Text style={styles.heroSub}>
            Select the rhythm that feels most natural to you.
          </Text>
        </View>

        {/* Chronotype Selection Cards */}
        <View style={styles.cardsStack}>
          {chronotypeList.map((id) => {
            const meta = CHRONOTYPES[id];
            const selected = selectedChronotype === id;
            return (
              <GlassCard
                key={id}
                selected={selected}
                radius={20}
                padding={16}
                onPress={() => handleSelectChronotype(id)}
              >
                <View style={styles.cardRow}>
                  <View style={styles.iconWrap}>
                    {id === 'early_lark' && <SunriseIcon size={28} color="#FF964F" />}
                    {id === 'solar_balanced' && <SunIcon size={28} color="#F5B841" />}
                    {id === 'night_owl' && <MoonCrescentIcon size={26} color="#7C88FF" />}
                  </View>

                  <View style={styles.cardCopy}>
                    <Text style={styles.cardTitle}>{meta.title}</Text>
                    <Text style={styles.cardSubtitle}>{meta.subtitle}</Text>
                  </View>

                  <View style={[styles.radio, selected && styles.radioSelected]}>
                    {selected && <CheckIcon size={14} color={Colors.obsidian} />}
                  </View>
                </View>
              </GlassCard>
            );
          })}
        </View>

        {/* Target Wake Time Pill */}
        <GlassCard radius={28} padding={14} style={styles.wakePillCard}>
          <View style={styles.wakeRow}>
            <Text style={styles.wakeLabel}>Target Wake Time</Text>
            <View style={styles.wakeControls}>
              <Pressable
                onPress={() => adjustWake(-0.5)}
                style={styles.wakeStepBtn}
                accessibilityLabel="Decrease wake time"
              >
                <Text style={styles.wakeStepText}>−</Text>
              </Pressable>
              <Text style={styles.wakeValue}>{formatHourPadded(wakeHour)}</Text>
              <Pressable
                onPress={() => adjustWake(0.5)}
                style={styles.wakeStepBtn}
                accessibilityLabel="Increase wake time"
              >
                <Text style={styles.wakeStepText}>+</Text>
              </Pressable>
            </View>
          </View>
        </GlassCard>

        {/* Bottom CTA */}
        <View style={styles.footerBlock}>
          <MoltenButton
            label="Calibrate My Rhythm"
            onPress={() => completeOnboarding(selectedChronotype, wakeHour)}
          />
          <Pressable
            onPress={() => {
              updateProfile({ appleHealthSynced: true });
              completeOnboarding(selectedChronotype, wakeHour);
            }}
            style={styles.healthLink}
          >
            <Text style={styles.healthLinkText}>Already synced with Apple Health?</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.obsidian,
  },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: 22,
    paddingTop: 22,
    paddingBottom: 34,
    justifyContent: 'space-between',
  },
  topHeader: {
    alignItems: 'center',
    gap: 14,
  },
  wordmark: {
    fontFamily: FontFamily,
    fontSize: 16,
    fontWeight: '600',
    color: Colors.textPrimary,
    letterSpacing: 6.5,
  },
  progressTrack: {
    width: '100%',
    height: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.12)',
    overflow: 'hidden',
  },
  progressFill: {
    width: '66%',
    height: '100%',
    borderRadius: 999,
  },
  heroBlock: {
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 18,
    gap: 10,
  },
  heroTitle: {
    fontFamily: FontFamily,
    fontSize: 31,
    fontWeight: '700',
    color: Colors.textPrimary,
    textAlign: 'center',
    lineHeight: 36,
    letterSpacing: -0.7,
  },
  heroSub: {
    fontFamily: FontFamily,
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  cardsStack: {
    gap: 13,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  iconWrap: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardCopy: {
    flex: 1,
    gap: 3,
  },
  cardTitle: {
    fontFamily: FontFamily,
    fontSize: 16.5,
    fontWeight: '600',
    color: Colors.textPrimary,
    letterSpacing: -0.2,
  },
  cardSubtitle: {
    fontFamily: FontFamily,
    fontSize: 12.5,
    color: Colors.textSecondary,
    lineHeight: 17.5,
  },
  radio: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.28)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioSelected: {
    backgroundColor: Colors.solarGold,
    borderColor: Colors.solarGold,
  },
  wakePillCard: {
    marginTop: 18,
  },
  wakeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  wakeLabel: {
    fontFamily: FontFamily,
    fontSize: 14.5,
    fontWeight: '500',
    color: Colors.textSecondary,
  },
  wakeControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  wakeStepBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  wakeStepText: {
    color: Colors.textPrimary,
    fontSize: 15,
    fontWeight: '600',
  },
  wakeValue: {
    fontFamily: FontFamily,
    fontSize: 16,
    fontWeight: '700',
    color: Colors.solarGold,
    letterSpacing: 1,
    fontVariant: ['tabular-nums'],
    minWidth: 84,
    textAlign: 'center',
  },
  footerBlock: {
    marginTop: 22,
    gap: 14,
  },
  healthLink: {
    alignItems: 'center',
    paddingVertical: 4,
  },
  healthLinkText: {
    fontFamily: FontFamily,
    fontSize: 13,
    color: Colors.textMuted,
  },
});
