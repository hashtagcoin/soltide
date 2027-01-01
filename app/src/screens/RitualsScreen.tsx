import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient as SvgLinearGradient, RadialGradient, Stop } from 'react-native-svg';
import { Colors, FontFamily, Shadows } from '../theme/tokens';
import { BREATH_PROTOCOLS } from '../engine/circadianMath';
import { SOUNDSCAPE_META, soundEngine } from '../engine/soundEngine';
import { ProtocolId, SoundscapeId } from '../types/circadian';
import { useSoltide } from '../store/SoltideContext';
import { AmbientBackdrop, GlassCard } from '../components/LiquidGlass';
import { PauseIcon, PlayIcon, ResetIcon, SoundWaveMiniIcon, VolumeIcon } from '../components/Icons';

const SOUNDSCAPES: SoundscapeId[] = ['brown_noise', 'warm_rain', 'solar_drone', 'delta_waves'];

export function RitualsScreen({ onOpenPaywall }: { onOpenPaywall?: () => void }) {
  const { state, incrementRituals, triggerHaptic } = useSoltide();

  const [protocolId, setProtocolId] = useState<ProtocolId>('physiological_sigh');
  const [soundscape, setSoundscape] = useState<SoundscapeId>('solar_drone');
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(4);
  const [cycle, setCycle] = useState(3); // Starts at Cycle 3 of 6 matching lookbook until reset/started
  const [sessionDone, setSessionDone] = useState(false);

  const protocol = BREATH_PROTOCOLS.find((p) => p.id === protocolId) || BREATH_PROTOCOLS[0];
  const currentStep = protocol.steps[stepIdx % protocol.steps.length];

  const orbScale = useRef(new Animated.Value(0.98)).current;
  const ringPulse = useRef(new Animated.Value(1)).current;

  // Animate orb smoothly whenever phase or play state changes
  useEffect(() => {
    if (!isPlaying) {
      Animated.timing(orbScale, {
        toValue: 0.98,
        duration: 500,
        useNativeDriver: true,
      }).start();
      return;
    }

    Animated.timing(orbScale, {
      toValue: currentStep.targetScale,
      duration: currentStep.seconds * 1000,
      easing: Easing.inOut(Easing.sin),
      useNativeDriver: true,
    }).start();

    Animated.sequence([
      Animated.timing(ringPulse, {
        toValue: 1.07,
        duration: Math.max(600, (currentStep.seconds * 1000) / 2),
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(ringPulse, {
        toValue: 0.97,
        duration: Math.max(600, (currentStep.seconds * 1000) / 2),
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      }),
    ]).start();
  }, [isPlaying, stepIdx, protocolId]);

  // Countdown tick loop
  useEffect(() => {
    if (!isPlaying) return;

    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev > 1) return prev - 1;

        // Advance to next breath step
        const nextStepIndex = (stepIdx + 1) % protocol.steps.length;
        const completedCycle = nextStepIndex === 0;
        const nextStep = protocol.steps[nextStepIndex];

        if (!isMuted) {
          soundEngine.playBreathChime(nextStep.phase.startsWith('INHALE'));
        }
        triggerHaptic('light');

        if (completedCycle) {
          if (cycle >= protocol.totalCycles) {
            setIsPlaying(false);
            setSessionDone(true);
            soundEngine.stop();
            incrementRituals();
            return nextStep.seconds;
          }
          setCycle((c) => c + 1);
        }

        setStepIdx(nextStepIndex);
        return nextStep.seconds;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isPlaying, stepIdx, cycle, protocol, isMuted]);

  // Sync procedural audio engine
  useEffect(() => {
    if (isPlaying && !isMuted) {
      soundEngine.start(soundscape);
    } else {
      soundEngine.stop();
    }
    return () => {
      soundEngine.stop();
    };
  }, [isPlaying, isMuted, soundscape]);

  const handleSelectProtocol = (id: ProtocolId) => {
    triggerHaptic('light');
    const nextProto = BREATH_PROTOCOLS.find((p) => p.id === id) || BREATH_PROTOCOLS[0];
    setProtocolId(id);
    setStepIdx(0);
    setSecondsLeft(nextProto.steps[0].seconds);
    setCycle(1);
    setSessionDone(false);
  };

  const handleTogglePlay = () => {
    triggerHaptic('medium');
    if (sessionDone) {
      setCycle(1);
      setStepIdx(0);
      setSecondsLeft(protocol.steps[0].seconds);
      setSessionDone(false);
    }
    setIsPlaying((prev) => !prev);
  };

  const handleReset = () => {
    triggerHaptic('light');
    setIsPlaying(false);
    setStepIdx(0);
    setSecondsLeft(protocol.steps[0].seconds);
    setCycle(1);
    setSessionDone(false);
  };

  const handleToggleMute = () => {
    triggerHaptic('light');
    setIsMuted((m) => !m);
  };

  return (
    <View style={styles.root}>
      <AmbientBackdrop variant="rituals" />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Rituals</Text>
          <Pressable
            onPress={handleToggleMute}
            style={styles.audioPill}
          >
            <SoundWaveMiniIcon size={14} color={isPlaying && !isMuted ? Colors.solarGold : '#D2D8EA'} />
            <Text style={styles.audioPillText}>{SOUNDSCAPE_META[soundscape].badgeLabel}</Text>
          </Pressable>
        </View>

        {/* Breathing Plasma Orb Centerpiece */}
        <View style={styles.orbSection}>
          <Animated.View style={[styles.haloContainer, { transform: [{ scale: ringPulse }] }]}>
            <Svg width={274} height={274} viewBox="0 0 274 274">
              <Defs>
                <RadialGradient id="ambientOrbAura" cx="50%" cy="50%" rx="50%" ry="50%">
                  <Stop offset="0%" stopColor="#F5B841" stopOpacity="0.22" />
                  <Stop offset="55%" stopColor="#5E6BFF" stopOpacity="0.16" />
                  <Stop offset="100%" stopColor="#07090F" stopOpacity="0" />
                </RadialGradient>
              </Defs>
              <Circle cx="137" cy="137" r="134" fill="url(#ambientOrbAura)" />
              <Circle cx="137" cy="137" r="126" stroke="rgba(255,255,255,0.10)" strokeWidth="1" fill="none" />
              <Circle cx="137" cy="137" r="108" stroke="rgba(255,255,255,0.14)" strokeWidth="1" fill="none" />
            </Svg>
          </Animated.View>

          <Animated.View style={[styles.plasmaOrbWrap, { transform: [{ scale: orbScale }] }]}>
            <Svg width={196} height={196} viewBox="0 0 196 196">
              <Defs>
                <RadialGradient id="goldPlasma" cx="30%" cy="28%" rx="72%" ry="72%">
                  <Stop offset="0%" stopColor="#FFF0B8" stopOpacity="0.92" />
                  <Stop offset="30%" stopColor="#F5B841" stopOpacity="0.72" />
                  <Stop offset="68%" stopColor="#6D6398" stopOpacity="0.56" />
                  <Stop offset="100%" stopColor="#4F5FE8" stopOpacity="0.82" />
                </RadialGradient>
                <RadialGradient id="indigoRefract" cx="76%" cy="76%" rx="58%" ry="58%">
                  <Stop offset="0%" stopColor="#8998FF" stopOpacity="0.75" />
                  <Stop offset="55%" stopColor="#5E6BFF" stopOpacity="0.22" />
                  <Stop offset="100%" stopColor="#000000" stopOpacity="0" />
                </RadialGradient>
                <SvgLinearGradient id="orbRim" x1="0" y1="0" x2="1" y2="1">
                  <Stop offset="0%" stopColor="#FFE6A3" stopOpacity="0.95" />
                  <Stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.28" />
                  <Stop offset="100%" stopColor="#94A1FF" stopOpacity="0.9" />
                </SvgLinearGradient>
              </Defs>
              <Circle cx="98" cy="98" r="94" fill="url(#goldPlasma)" />
              <Circle cx="98" cy="98" r="94" fill="url(#indigoRefract)" />
              {/* Inner glass refraction contour */}
              <Circle
                cx="95"
                cy="95"
                r="82"
                stroke="rgba(255,255,255,0.16)"
                strokeWidth="1.2"
                fill="none"
              />
              <Circle cx="98" cy="98" r="94" stroke="url(#orbRim)" strokeWidth="2.2" fill="none" />
            </Svg>

            {/* Centered Live Guidance Readout */}
            <View style={styles.orbOverlay} pointerEvents="none">
              <Text style={styles.phaseText}>
                {sessionDone ? 'COMPLETE' : currentStep.phase}
              </Text>
              <Text style={styles.countdownText}>
                {sessionDone ? '✓' : secondsLeft.toString().padStart(2, '0')}
              </Text>
              <Text style={styles.cycleText}>
                Cycle {cycle} of {protocol.totalCycles} · {protocol.subtitle}
              </Text>
            </View>
          </Animated.View>
        </View>

        {/* Horizontal Protocol Chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.protocolRow}
        >
          {BREATH_PROTOCOLS.map((p) => {
            const active = p.id === protocolId;
            return (
              <Pressable
                key={p.id}
                onPress={() => handleSelectProtocol(p.id)}
                style={[styles.protoChip, active && styles.protoChipActive]}
              >
                {active && <View style={styles.protoGoldDot} />}
                <Text style={[styles.protoChipText, active && styles.protoChipTextActive]}>
                  {p.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Acoustic Layer Frosted Card */}
        <GlassCard radius={20} padding={14} style={styles.acousticCard}>
          <Text style={styles.acousticEyebrow}>ACOUSTIC LAYER</Text>
          <View style={styles.soundGrid}>
            {SOUNDSCAPES.map((s) => {
              const active = s === soundscape;
              const locked = s === 'delta_waves' && !state.profile.isPro;
              return (
                <Pressable
                  key={s}
                  onPress={() => {
                    triggerHaptic('light');
                    if (locked && onOpenPaywall) {
                      onOpenPaywall();
                      return;
                    }
                    setSoundscape(s);
                  }}
                  style={[styles.soundChip, active && styles.soundChipActive]}
                >
                  {active && <View style={styles.soundDot} />}
                  <Text style={[styles.soundChipText, active && styles.soundChipTextActive]}>
                    {SOUNDSCAPE_META[s].shortLabel}
                    {locked ? ' · PRO' : ''}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </GlassCard>

        {/* Playback Controls */}
        <View style={styles.controlsRow}>
          <Pressable
            onPress={handleReset}
            style={styles.secondaryControl}
            accessibilityLabel="Reset breathing session"
          >
            <ResetIcon size={20} color="#C9D1E3" />
          </Pressable>

          <Pressable
            onPress={handleTogglePlay}
            style={({ pressed }) => [
              styles.primaryControl,
              Shadows.goldGlow,
              pressed && { transform: [{ scale: 0.94 }] },
            ]}
            accessibilityLabel={isPlaying ? 'Pause ritual' : 'Start ritual'}
          >
            {isPlaying ? (
              <PauseIcon size={26} color={Colors.textPrimary} />
            ) : (
              <PlayIcon size={26} color={Colors.textPrimary} />
            )}
          </Pressable>

          <Pressable
            onPress={handleToggleMute}
            style={styles.secondaryControl}
            accessibilityLabel={isMuted ? 'Unmute soundscape' : 'Mute soundscape'}
          >
            <VolumeIcon size={20} color={isMuted ? Colors.textMuted : '#C9D1E3'} muted={isMuted} />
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
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 118,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontFamily: FontFamily,
    fontSize: 28,
    fontWeight: '700',
    color: Colors.textPrimary,
    letterSpacing: -0.6,
  },
  audioPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: 'rgba(28, 34, 54, 0.72)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
  },
  audioPillText: {
    fontFamily: FontFamily,
    fontSize: 12,
    fontWeight: '500',
    color: '#DDE3F3',
  },
  orbSection: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 274,
    marginVertical: 6,
    position: 'relative',
  },
  haloContainer: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  plasmaOrbWrap: {
    width: 196,
    height: 196,
    alignItems: 'center',
    justifyContent: 'center',
  },
  orbOverlay: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  phaseText: {
    fontFamily: FontFamily,
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.92)',
    letterSpacing: 3.2,
  },
  countdownText: {
    fontFamily: FontFamily,
    fontSize: 56,
    fontWeight: '200',
    color: '#FFFFFF',
    fontVariant: ['tabular-nums'],
    lineHeight: 62,
    marginVertical: 2,
  },
  cycleText: {
    fontFamily: FontFamily,
    fontSize: 11,
    fontWeight: '500',
    color: 'rgba(240, 244, 255, 0.85)',
    textAlign: 'center',
  },
  protocolRow: {
    flexDirection: 'row',
    gap: 6,
    paddingVertical: 6,
  },
  protoChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10.5,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: 'rgba(24, 29, 46, 0.78)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
  },
  protoChipActive: {
    borderColor: Colors.solarGold,
    backgroundColor: 'rgba(245, 184, 65, 0.14)',
  },
  protoGoldDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.solarGold,
  },
  protoChipText: {
    fontFamily: FontFamily,
    fontSize: 11.5,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  protoChipTextActive: {
    color: Colors.textPrimary,
  },
  acousticCard: {
    marginTop: 12,
  },
  acousticEyebrow: {
    fontFamily: FontFamily,
    fontSize: 10.5,
    fontWeight: '600',
    letterSpacing: 1.5,
    color: Colors.textSecondary,
    marginBottom: 10,
  },
  soundGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },
  soundChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  soundChipActive: {
    borderColor: Colors.solarGold,
    backgroundColor: 'rgba(94, 107, 255, 0.22)',
  },
  soundDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.solarGold,
  },
  soundChipText: {
    fontFamily: FontFamily,
    fontSize: 11.5,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  soundChipTextActive: {
    color: Colors.textPrimary,
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
    marginTop: 22,
  },
  secondaryControl: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: 'rgba(28, 34, 52, 0.72)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryControl: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(42, 46, 68, 0.75)',
    borderWidth: 1.6,
    borderColor: 'rgba(245, 200, 105, 0.72)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
