import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  G,
  Line,
  LinearGradient as SvgLinearGradient,
  Path,
  RadialGradient,
  Stop,
} from 'react-native-svg';
import { Colors, FontFamily } from '../theme/tokens';
import { useSoltide } from '../store/SoltideContext';
import {
  formatCutoffCountdown,
  formatDurationHM,
  formatHour,
  getCurrentPhase,
  getGreeting,
} from '../engine/circadianMath';
import { AmbientBackdrop, GlassCard, StatusBadge } from '../components/LiquidGlass';
import { CheckIcon, ProfileIcon } from '../components/Icons';
import { AppTab } from '../types/circadian';

interface TodayScreenProps {
  onNavigateTab: (tab: AppTab) => void;
  onOpenPaywall: () => void;
  onOpenProfile: () => void;
}

const DEMO_PREVIEW_HOURS = [14.25, 7.25, 18.5, 21.75];

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeArc(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${r} ${r} 0 ${largeArc} 0 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
}

export function TodayScreen({ onNavigateTab, onOpenPaywall, onOpenProfile }: TodayScreenProps) {
  const {
    state,
    currentHour,
    setSimulatedHour,
    schedule,
    sleepStats,
    todayAlignment,
    toggleAnchor,
    triggerHaptic,
  } = useSoltide();

  const phase = getCurrentPhase(currentHour, schedule);
  const greeting = getGreeting(currentHour);
  const cutoffText = formatCutoffCountdown(currentHour, schedule.caffeineCutoffHour);

  // Map 24h clock onto 360° dial where 12:00 PM (Noon) is at top (0°),
  // 6:00 AM is at left (270°), 6:00 PM is at right (90°), Midnight is bottom (180°).
  const hourToAngle = (h: number) => (((h - 12) / 24) * 360 + 360) % 360;
  const sunAngle = hourToAngle(currentHour);

  const dialSize = 276;
  const cx = dialSize / 2;
  const cy = dialSize / 2;
  const ringR = 104;
  const sunPos = polarToCartesian(cx, cy, ringR, sunAngle);

  const ticks = Array.from({ length: 72 }, (_, i) => {
    const angle = i * 5;
    const isMajor = i % 6 === 0;
    const inner = polarToCartesian(cx, cy, ringR + 13, angle);
    const outer = polarToCartesian(cx, cy, ringR + (isMajor ? 22 : 18), angle);
    return { inner, outer, isMajor, key: i };
  });

  const cyclePreviewPhase = () => {
    triggerHaptic('light');
    const idx = DEMO_PREVIEW_HOURS.findIndex((h) => Math.abs(h - currentHour) < 0.2);
    const next = DEMO_PREVIEW_HOURS[(idx + 1) % DEMO_PREVIEW_HOURS.length];
    setSimulatedHour(next);
  };

  const dateLabel = new Date()
    .toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })
    .toUpperCase();

  return (
    <View style={styles.root}>
      <AmbientBackdrop variant="today" />

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.dateText}>{dateLabel}</Text>
            <Text style={styles.greetingText}>{greeting}</Text>
          </View>
          <View style={styles.headerActions}>
            <Pressable
              onPress={onOpenPaywall}
              style={[styles.proPill, state.profile.isPro && styles.proPillActive]}
            >
              <Text style={styles.proPillText}>{state.profile.isPro ? 'PRO ✓' : 'PRO'}</Text>
            </Pressable>
            <Pressable
              onPress={onOpenProfile}
              style={styles.profileCircle}
              accessibilityLabel="Open Profile Settings"
            >
              <ProfileIcon size={19} color={Colors.textPrimary} />
            </Pressable>
          </View>
        </View>

        {/* Living 24-Hour Celestial Solar Dial */}
        <View style={styles.dialContainer}>
          <Svg width={dialSize} height={dialSize} viewBox={`0 0 ${dialSize} ${dialSize}`}>
            <Defs>
              <RadialGradient id="dialInnerGlow" cx="50%" cy="46%" rx="50%" ry="50%">
                <Stop offset="0%" stopColor="#1B223C" stopOpacity="0.65" />
                <Stop offset="65%" stopColor="#0E1324" stopOpacity="0.78" />
                <Stop offset="100%" stopColor="#07090F" stopOpacity="0.0" />
              </RadialGradient>
              <RadialGradient id="sunHalo" cx="50%" cy="50%" rx="50%" ry="50%">
                <Stop offset="0%" stopColor="#FFF0B8" stopOpacity="1" />
                <Stop offset="35%" stopColor="#F5B841" stopOpacity="0.88" />
                <Stop offset="70%" stopColor="#FF7A45" stopOpacity="0.28" />
                <Stop offset="100%" stopColor="#F5B841" stopOpacity="0" />
              </RadialGradient>
              <SvgLinearGradient id="morningArc" x1="0" y1="1" x2="1" y2="0">
                <Stop offset="0%" stopColor="#E65D3B" />
                <Stop offset="55%" stopColor="#FF8843" />
                <Stop offset="100%" stopColor="#F5B841" />
              </SvgLinearGradient>
              <SvgLinearGradient id="dayArc" x1="0" y1="0" x2="1" y2="1">
                <Stop offset="0%" stopColor="#FAD47A" />
                <Stop offset="55%" stopColor="#F5B841" />
                <Stop offset="100%" stopColor="#7C85FF" />
              </SvgLinearGradient>
              <SvgLinearGradient id="nightArc" x1="1" y1="0" x2="0" y2="1">
                <Stop offset="0%" stopColor="#5E6BFF" />
                <Stop offset="50%" stopColor="#3B49C8" />
                <Stop offset="100%" stopColor="#1E2754" />
              </SvgLinearGradient>
            </Defs>

            {/* Subtle Orbital Crosshair Guides */}
            <Circle
              cx={cx}
              cy={cy}
              r={ringR + 30}
              stroke="rgba(255,255,255,0.08)"
              strokeWidth="1"
              fill="none"
            />
            <Line
              x1={cx}
              y1={0}
              x2={cx}
              y2={dialSize}
              stroke="rgba(255,255,255,0.05)"
              strokeWidth="1"
            />
            <Line
              x1={0}
              y1={cy}
              x2={dialSize}
              y2={cy}
              stroke="rgba(255,255,255,0.05)"
              strokeWidth="1"
            />

            {/* Soft interior sphere glow */}
            <Circle cx={cx} cy={cy} r={ringR - 4} fill="url(#dialInnerGlow)" />

            {/* 72 Horological Tick Marks */}
            <G>
              {ticks.map((t) => (
                <Line
                  key={t.key}
                  x1={t.inner.x}
                  y1={t.inner.y}
                  x2={t.outer.x}
                  y2={t.outer.y}
                  stroke={t.isMajor ? 'rgba(255,255,255,0.34)' : 'rgba(255,255,255,0.14)'}
                  strokeWidth={t.isMajor ? 1.4 : 0.9}
                />
              ))}
            </G>

            {/* Base Dark Glass Ring Track */}
            <Circle
              cx={cx}
              cy={cy}
              r={ringR}
              stroke="rgba(255,255,255,0.07)"
              strokeWidth="10"
              fill="none"
            />

            {/* Dawn / Morning Sunlight Arc (250° to 360°) */}
            <Path
              d={describeArc(cx, cy, ringR, 245, 358)}
              stroke="url(#morningArc)"
              strokeWidth="9.5"
              strokeLinecap="round"
              fill="none"
            />

            {/* Peak Focus / Afternoon Solar Arc (0° to 112°) */}
            <Path
              d={describeArc(cx, cy, ringR, 0, 112)}
              stroke="url(#dayArc)"
              strokeWidth="9.5"
              strokeLinecap="round"
              fill="none"
            />

            {/* Twilight & Deep Sleep Arc (116° to 240°) */}
            <Path
              d={describeArc(cx, cy, ringR, 116, 240)}
              stroke="url(#nightArc)"
              strokeWidth="8.5"
              strokeLinecap="round"
              fill="none"
              opacity={0.92}
            />

            {/* Soft Outer Glow Halo behind active sun orb */}
            <Circle cx={sunPos.x} cy={sunPos.y} r={24} fill="url(#sunHalo)" />
            <Circle
              cx={sunPos.x}
              cy={sunPos.y}
              r={9.5}
              fill="#FAD87B"
              stroke="#FFF8E1"
              strokeWidth="2"
            />
          </Svg>

          {/* Center Readout Overlay */}
          <View style={styles.dialCenterOverlay} pointerEvents="box-none">
            <Text style={styles.alignmentNumber}>{todayAlignment}%</Text>
            <Text style={styles.alignmentLabel}>ALIGNED</Text>
            <Pressable
              onPress={cyclePreviewPhase}
              style={styles.phasePill}
              accessibilityLabel="Cycle solar time preview"
            >
              <View style={[styles.phaseDot, { backgroundColor: phase.color }]} />
              <Text style={styles.phasePillText}>
                {phase.name} · {phase.remainingText}
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Two Side-by-Side Liquid Glass Metric Cards */}
        <View style={styles.kpiRow}>
          <GlassCard
            style={styles.kpiCard}
            padding={14}
            radius={18}
            onPress={() => onNavigateTab('insights')}
          >
            <Text style={styles.kpiEyebrow}>SLEEP DEBT</Text>
            <Text style={styles.kpiValue}>{formatDurationHM(sleepStats.sleepDebtHours)}</Text>
            <StatusBadge
              label={sleepStats.sleepDebtLabel}
              tone={sleepStats.sleepDebtHours < 0.9 ? 'mint' : 'coral'}
            />
          </GlassCard>

          <GlassCard
            style={styles.kpiCard}
            padding={14}
            radius={18}
            onPress={() => onNavigateTab('energy')}
          >
            <Text style={styles.kpiEyebrow}>CAFFEINE CUTOFF</Text>
            <Text style={styles.kpiValue}>{formatHour(schedule.caffeineCutoffHour)}</Text>
            <StatusBadge
              label={cutoffText}
              tone={cutoffText === 'Cutoff Passed' ? 'indigo' : 'gold'}
            />
          </GlassCard>
        </View>

        {/* Today's Solar Anchors Checklist */}
        <View style={styles.anchorsSection}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionHeading}>Today’s Solar Anchors</Text>
            <Text style={styles.sectionMeta}>
              {state.anchors.filter((a) => a.completed).length}/{state.anchors.length} synced
            </Text>
          </View>

          <View style={styles.anchorsList}>
            {state.anchors.map((anchor) => (
              <GlassCard
                key={anchor.id}
                radius={16}
                padding={13}
                onPress={() => toggleAnchor(anchor.id)}
              >
                <View style={styles.anchorRow}>
                  <View
                    style={[
                      styles.anchorCheck,
                      anchor.completed ? styles.anchorCheckDone : styles.anchorCheckPending,
                    ]}
                  >
                    {anchor.completed && <CheckIcon size={12} color={Colors.obsidian} />}
                  </View>

                  <Text
                    style={[
                      styles.anchorTitle,
                      anchor.completed && styles.anchorTitleDone,
                    ]}
                    numberOfLines={1}
                  >
                    {anchor.title}
                  </Text>

                  <Text style={styles.anchorTime}>{formatHour(anchor.timeHour)}</Text>

                  {anchor.actionType === 'log_caffeine' && (
                    <Pressable
                      onPress={() => onNavigateTab('energy')}
                      style={styles.miniLogBtn}
                    >
                      <Text style={styles.miniLogBtnText}>+ Log</Text>
                    </Pressable>
                  )}
                </View>
              </GlassCard>
            ))}
          </View>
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
    paddingBottom: 112,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  dateText: {
    fontFamily: FontFamily,
    fontSize: 11,
    fontWeight: '600',
    color: '#BFA575',
    letterSpacing: 1.2,
    marginBottom: 2,
  },
  greetingText: {
    fontFamily: FontFamily,
    fontSize: 25,
    fontWeight: '700',
    color: Colors.textPrimary,
    letterSpacing: -0.5,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  proPill: {
    paddingHorizontal: 13,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(245, 184, 65, 0.55)',
    backgroundColor: 'rgba(245, 184, 65, 0.14)',
  },
  proPillActive: {
    backgroundColor: 'rgba(56, 217, 169, 0.16)',
    borderColor: 'rgba(56, 217, 169, 0.55)',
  },
  proPillText: {
    fontFamily: FontFamily,
    fontSize: 11.5,
    fontWeight: '700',
    color: Colors.solarGold,
    letterSpacing: 0.9,
  },
  profileCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.09)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dialContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 4,
    position: 'relative',
  },
  dialCenterOverlay: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  alignmentNumber: {
    fontFamily: FontFamily,
    fontSize: 52,
    fontWeight: '300',
    color: Colors.textPrimary,
    letterSpacing: -2,
    fontVariant: ['tabular-nums'],
    lineHeight: 56,
  },
  alignmentLabel: {
    fontFamily: FontFamily,
    fontSize: 11,
    fontWeight: '600',
    color: Colors.textSecondary,
    letterSpacing: 2.6,
    marginTop: 2,
    marginBottom: 10,
  },
  phasePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(24, 30, 48, 0.85)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.13)',
  },
  phaseDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  phasePillText: {
    fontFamily: FontFamily,
    fontSize: 11.5,
    fontWeight: '500',
    color: '#D8DFEE',
  },
  kpiRow: {
    flexDirection: 'row',
    gap: 11,
    marginTop: 6,
  },
  kpiCard: {
    flex: 1,
  },
  kpiEyebrow: {
    fontFamily: FontFamily,
    fontSize: 10.5,
    fontWeight: '600',
    color: Colors.textSecondary,
    letterSpacing: 1.1,
    marginBottom: 6,
  },
  kpiValue: {
    fontFamily: FontFamily,
    fontSize: 22,
    fontWeight: '700',
    color: Colors.textPrimary,
    fontVariant: ['tabular-nums'],
    marginBottom: 10,
    letterSpacing: -0.4,
  },
  anchorsSection: {
    marginTop: 18,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  sectionHeading: {
    fontFamily: FontFamily,
    fontSize: 16.5,
    fontWeight: '700',
    color: Colors.textPrimary,
    letterSpacing: -0.2,
  },
  sectionMeta: {
    fontFamily: FontFamily,
    fontSize: 12,
    color: Colors.textMuted,
  },
  anchorsList: {
    gap: 9,
  },
  anchorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  anchorCheck: {
    width: 21,
    height: 21,
    borderRadius: 10.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  anchorCheckDone: {
    backgroundColor: Colors.solarGold,
  },
  anchorCheckPending: {
    borderWidth: 1.8,
    borderColor: Colors.solarGold,
    backgroundColor: 'rgba(245, 184, 65, 0.08)',
  },
  anchorTitle: {
    flex: 1,
    fontFamily: FontFamily,
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  anchorTitleDone: {
    color: '#D5DCEB',
  },
  anchorTime: {
    fontFamily: FontFamily,
    fontSize: 12.5,
    color: Colors.textSecondary,
    fontVariant: ['tabular-nums'],
  },
  miniLogBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.09)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
  },
  miniLogBtnText: {
    fontFamily: FontFamily,
    fontSize: 11.5,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
});
