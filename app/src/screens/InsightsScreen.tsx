import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  Line,
  LinearGradient as SvgLinearGradient,
  Rect,
  Stop,
  Text as SvgText,
} from 'react-native-svg';
import { Colors, FontFamily } from '../theme/tokens';
import { useSoltide } from '../store/SoltideContext';
import { CHRONOTYPES, formatDurationHM, formatHour } from '../engine/circadianMath';
import { AmbientBackdrop, AppOverlayModal, GlassCard, MoltenButton, StatusBadge } from '../components/LiquidGlass';
import { CloseIcon, EnergyWaveIcon, SunIcon, TrendUpIcon } from '../components/Icons';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function InsightsScreen() {
  const { state, sleepStats, logSleepRecord, triggerHaptic } = useSoltide();
  const [selectedDay, setSelectedDay] = useState<string>('Thu');
  const [modalOpen, setModalOpen] = useState(false);
  const [logDay, setLogDay] = useState('Thu');
  const [logDuration, setLogDuration] = useState(8.2);
  const [logBedtime, setLogBedtime] = useState(22.75);

  const selectedRecord =
    state.sleepHistory.find((s) => s.day === selectedDay) ||
    state.sleepHistory[3] ||
    state.sleepHistory[0];

  const chartW = 320;
  const chartH = 174;
  const maxHours = 9.5;
  const barTopPad = 42;
  const barBottomPad = 24;
  const usableH = chartH - barTopPad - barBottomPad;
  const goalY = barTopPad + usableH * (1 - state.profile.sleepTargetHours / maxHours);
  const colW = chartW / Math.max(1, state.sleepHistory.length);

  const handleSaveSleep = () => {
    const wakeHour = (logBedtime + logDuration) % 24;
    logSleepRecord({
      day: logDay,
      bedtimeHour: logBedtime,
      wakeHour,
      durationHours: Number(logDuration.toFixed(2)),
      quality: logDuration >= state.profile.sleepTargetHours ? 5 : 4,
      sunlightMinutes: 15,
    });
    setSelectedDay(logDay);
    setModalOpen(false);
  };

  const chronoMeta = CHRONOTYPES[state.profile.chronotype];

  return (
    <View style={styles.root}>
      <AmbientBackdrop variant="insights" />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Insights</Text>
          <Pressable
            onPress={() => setModalOpen(true)}
            style={styles.logSleepBtn}
          >
            <Text style={styles.logSleepBtnText}>+ Log Sleep</Text>
          </Pressable>
        </View>

        {/* KPI Row */}
        <View style={styles.kpiRow}>
          <GlassCard style={styles.kpiCard} radius={18} padding={14}>
            <Text style={styles.kpiEyebrow}>7-DAY ALIGNMENT</Text>
            <Text style={styles.kpiValue}>{sleepStats.weeklyAlignment}%</Text>
            <StatusBadge
              label="+6% vs last wk"
              tone="mint"
              leftIcon={<TrendUpIcon size={13} color={Colors.recoveryMint} />}
            />
          </GlassCard>

          <GlassCard style={styles.kpiCard} radius={18} padding={14}>
            <Text style={styles.kpiEyebrow}>AVG SLEEP</Text>
            <Text style={styles.kpiValue}>{formatDurationHM(sleepStats.avgSleepHours)}</Text>
            <StatusBadge
              label={`Target ${formatDurationHM(state.profile.sleepTargetHours)}`}
              tone="gold"
            />
          </GlassCard>
        </View>

        {/* Weekly Sleep & Target Chart */}
        <GlassCard radius={22} padding={16} style={styles.chartCard}>
          <View style={styles.chartHeader}>
            <Text style={styles.chartTitle}>Weekly Sleep & Target</Text>
            <Text style={styles.chartSubtitle}>Last 7 Nights</Text>
          </View>

          <View style={styles.chartBox}>
            <Svg width="100%" height={chartH} viewBox={`0 0 ${chartW} ${chartH}`}>
              <Defs>
                <SvgLinearGradient id="sleepBarGrad" x1="0" y1="0" x2="0" y2="1">
                  <Stop offset="0%" stopColor="#F5B841" />
                  <Stop offset="48%" stopColor="#C9A25B" />
                  <Stop offset="100%" stopColor="#5E6BFF" />
                </SvgLinearGradient>
              </Defs>

              {/* Dotted Goal Reference Line */}
              <Line
                x1="4"
                y1={goalY}
                x2={chartW - 4}
                y2={goalY}
                stroke={Colors.solarGold}
                strokeWidth="1.2"
                strokeDasharray="3 4"
                opacity={0.7}
              />
              <SvgText
                x={chartW - 4}
                y={goalY - 6}
                fill={Colors.solarGold}
                fontSize="10.5"
                fontWeight="600"
                textAnchor="end"
              >
                {state.profile.sleepTargetHours.toFixed(0)}h Goal
              </SvgText>

              {/* Capsule Bars */}
              {state.sleepHistory.map((item, idx) => {
                const isSelected = selectedRecord?.id === item.id;
                const barW = 20;
                const cx = idx * colW + colW / 2;
                const x = cx - barW / 2;
                const hRatio = Math.min(1, item.durationHours / maxHours);
                const barH = Math.max(24, usableH * hRatio);
                const y = barTopPad + usableH - barH;

                return (
                  <React.Fragment key={item.id}>
                    {isSelected && (
                      <>
                        {/* Floating Tooltip Capsule */}
                        <Rect
                          x={Math.max(4, Math.min(chartW - 68, cx - 32))}
                          y={Math.max(4, y - 34)}
                          width={64}
                          height={24}
                          rx={9}
                          fill="rgba(26, 33, 52, 0.96)"
                          stroke="rgba(255,255,255,0.22)"
                          strokeWidth="1"
                        />
                        <SvgText
                          x={Math.max(36, Math.min(chartW - 36, cx))}
                          y={Math.max(20, y - 18)}
                          fill={Colors.textPrimary}
                          fontSize="11"
                          fontWeight="700"
                          textAnchor="middle"
                        >
                          {formatDurationHM(item.durationHours)}
                        </SvgText>
                      </>
                    )}

                    <Rect
                      x={x}
                      y={y}
                      width={barW}
                      height={barH}
                      rx={10}
                      fill="url(#sleepBarGrad)"
                      opacity={isSelected ? 1 : 0.84}
                    />

                    {isSelected && (
                      <Circle cx={cx} cy={y + 10} r="4.5" fill="#FFE6A3" />
                    )}

                    <SvgText
                      x={cx}
                      y={chartH - 6}
                      fill={isSelected ? Colors.textPrimary : Colors.textMuted}
                      fontSize="10.5"
                      fontWeight={isSelected ? '700' : '500'}
                      textAnchor="middle"
                    >
                      {item.day}
                    </SvgText>
                  </React.Fragment>
                );
              })}
            </Svg>

            {/* Interactive Tap Overlays for Each Bar */}
            <View style={styles.barTapRow}>
              {state.sleepHistory.map((item) => (
                <Pressable
                  key={item.id}
                  onPress={() => {
                    triggerHaptic('light');
                    setSelectedDay(item.day);
                  }}
                  style={styles.barTapTarget}
                  accessibilityLabel={`Inspect ${item.day} sleep: ${formatDurationHM(item.durationHours)}`}
                />
              ))}
            </View>
          </View>
        </GlassCard>

        {/* Insight Cards */}
        <GlassCard radius={20} padding={16} style={styles.insightCard}>
          <View style={styles.insightRow}>
            <View style={[styles.insightIconBox, { backgroundColor: Colors.mintBg }]}>
              <EnergyWaveIcon size={22} color={Colors.recoveryMint} />
            </View>
            <View style={styles.insightCopy}>
              <Text style={styles.insightTitle}>
                Circadian Drift · {sleepStats.circadianDriftMins} min
              </Text>
              <Text style={styles.insightBody}>
                {sleepStats.circadianDriftMins <= 20
                  ? 'Top 8% consistency — your melatonin onset is locked in.'
                  : 'Keep bedtime within ±20 min to deepen slow-wave recovery.'}
              </Text>
            </View>
          </View>
        </GlassCard>

        <GlassCard radius={20} padding={16} style={styles.insightCard}>
          <View style={styles.insightRow}>
            <View style={[styles.insightIconBox, { backgroundColor: Colors.goldBadgeBg }]}>
              <SunIcon size={22} color={Colors.solarGold} />
            </View>
            <View style={styles.insightCopy}>
              <Text style={styles.insightTitle}>
                Chronotype Profile · {chronoMeta.title}
              </Text>
              <Text style={styles.insightBody}>
                Optimal sleep window {chronoMeta.optimalWindow}.
              </Text>
            </View>
          </View>
        </GlassCard>
      </ScrollView>

      {/* Log Sleep Sheet */}
      <AppOverlayModal visible={modalOpen} transparent onRequestClose={() => setModalOpen(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Log Night’s Sleep</Text>
              <Pressable onPress={() => setModalOpen(false)} style={styles.modalClose}>
                <CloseIcon size={16} color={Colors.textPrimary} />
              </Pressable>
            </View>

            <Text style={styles.fieldLabel}>NIGHT</Text>
            <View style={styles.daysRow}>
              {DAYS.map((d) => (
                <Pressable
                  key={d}
                  onPress={() => setLogDay(d)}
                  style={[styles.dayPill, logDay === d && styles.dayPillActive]}
                >
                  <Text style={[styles.dayPillText, logDay === d && styles.dayPillTextActive]}>
                    {d}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.fieldLabel}>SLEEP DURATION</Text>
            <View style={styles.stepperRow}>
              <Pressable
                onPress={() => setLogDuration((v) => Math.max(4, Number((v - 0.25).toFixed(2))))}
                style={styles.stepBtn}
              >
                <Text style={styles.stepBtnText}>−15m</Text>
              </Pressable>
              <Text style={styles.stepValue}>{formatDurationHM(logDuration)}</Text>
              <Pressable
                onPress={() => setLogDuration((v) => Math.min(11, Number((v + 0.25).toFixed(2))))}
                style={styles.stepBtn}
              >
                <Text style={styles.stepBtnText}>+15m</Text>
              </Pressable>
            </View>

            <Text style={styles.fieldLabel}>BEDTIME ONSET</Text>
            <View style={styles.stepperRow}>
              <Pressable
                onPress={() => setLogBedtime((b) => (b - 0.25 + 24) % 24)}
                style={styles.stepBtn}
              >
                <Text style={styles.stepBtnText}>−15m</Text>
              </Pressable>
              <Text style={styles.stepValue}>{formatHour(logBedtime)}</Text>
              <Pressable
                onPress={() => setLogBedtime((b) => (b + 0.25) % 24)}
                style={styles.stepBtn}
              >
                <Text style={styles.stepBtnText}>+15m</Text>
              </Pressable>
            </View>

            <MoltenButton label="Save Sleep Record" onPress={handleSaveSleep} />
          </View>
        </View>
      </AppOverlayModal>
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
    marginBottom: 14,
  },
  title: {
    fontFamily: FontFamily,
    fontSize: 28,
    fontWeight: '700',
    color: Colors.textPrimary,
    letterSpacing: -0.6,
  },
  logSleepBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(245, 184, 65, 0.55)',
    backgroundColor: 'rgba(245, 184, 65, 0.14)',
  },
  logSleepBtnText: {
    fontFamily: FontFamily,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.solarGold,
  },
  kpiRow: {
    flexDirection: 'row',
    gap: 11,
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
    fontSize: 24,
    fontWeight: '700',
    color: Colors.textPrimary,
    fontVariant: ['tabular-nums'],
    marginBottom: 10,
    letterSpacing: -0.4,
  },
  chartCard: {
    marginTop: 13,
  },
  chartHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  chartTitle: {
    fontFamily: FontFamily,
    fontSize: 16,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  chartSubtitle: {
    fontFamily: FontFamily,
    fontSize: 12,
    color: Colors.textSecondary,
  },
  chartBox: {
    position: 'relative',
  },
  barTapRow: {
    ...StyleSheet.absoluteFillObject,
    flexDirection: 'row',
  },
  barTapTarget: {
    flex: 1,
  },
  insightCard: {
    marginTop: 11,
  },
  insightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
  },
  insightIconBox: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  insightCopy: {
    flex: 1,
    gap: 3,
  },
  insightTitle: {
    fontFamily: FontFamily,
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  insightBody: {
    fontFamily: FontFamily,
    fontSize: 12.5,
    color: Colors.textSecondary,
    lineHeight: 17.5,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(3, 5, 10, 0.78)',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  modalSheet: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#0E1322',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    padding: 22,
    gap: 12,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  modalTitle: {
    fontFamily: FontFamily,
    fontSize: 20,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  modalClose: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fieldLabel: {
    fontFamily: FontFamily,
    fontSize: 10.5,
    fontWeight: '600',
    letterSpacing: 1.3,
    color: Colors.textMuted,
  },
  daysRow: {
    flexDirection: 'row',
    gap: 6,
  },
  dayPill: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
  },
  dayPillActive: {
    borderColor: Colors.solarGold,
    backgroundColor: 'rgba(245, 184, 65, 0.16)',
  },
  dayPillText: {
    fontFamily: FontFamily,
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  dayPillTextActive: {
    color: Colors.solarGold,
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 14,
    padding: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  stepBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  stepBtnText: {
    fontFamily: FontFamily,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  stepValue: {
    fontFamily: FontFamily,
    fontSize: 16,
    fontWeight: '700',
    color: Colors.solarGold,
    fontVariant: ['tabular-nums'],
  },
});
