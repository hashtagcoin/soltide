import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Svg, {
  Circle,
  Defs,
  Line,
  LinearGradient as SvgLinearGradient,
  Path,
  Stop,
  Text as SvgText,
} from 'react-native-svg';
import { Colors, FontFamily } from '../theme/tokens';
import { useSoltide } from '../store/SoltideContext';
import {
  formatHour,
  getDrinkRemainingMg,
  getEnergyAtHour,
  getTotalCaffeineAtHour,
  QUICK_DRINKS,
} from '../engine/circadianMath';
import { AmbientBackdrop, AppOverlayModal, GlassCard, MoltenButton } from '../components/LiquidGlass';
import { CloseIcon, DrinkGlyph } from '../components/Icons';
import { CaffeineDrink } from '../types/circadian';

function buildSmoothPath(points: Array<{ x: number; y: number }>): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

export function EnergyLabScreen() {
  const {
    state,
    currentHour,
    schedule,
    bedtimeCaffeineMg,
    addCaffeineDrink,
    removeCaffeineDrink,
  } = useSoltide();

  const [modalOpen, setModalOpen] = useState(false);
  const [customName, setCustomName] = useState('Flat White');
  const [customMg, setCustomMg] = useState('130');
  const [customHour, setCustomHour] = useState<number>(Math.round(currentHour * 2) / 2);
  const [customIcon, setCustomIcon] = useState<CaffeineDrink['icon']>('espresso');

  const chartW = 320;
  const chartH = 166;
  const padL = 10;
  const padR = 14;
  const padT = 22;
  const padB = 24;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;
  const startH = 6; // 6 AM
  const endH = 24; // 12 AM

  const hourToX = (h: number) => padL + ((Math.max(startH, Math.min(endH, h)) - startH) / (endH - startH)) * plotW;

  const { energyPath, energyAreaPath, caffeinePath, peakPt, dipPt, bedX, bedCaffY } = useMemo(() => {
    const stepCount = 36;
    const energyPts: Array<{ x: number; y: number; h: number }> = [];
    const caffPts: Array<{ x: number; y: number; h: number }> = [];

    const maxCaffScale = Math.max(
      170,
      ...Array.from({ length: stepCount + 1 }, (_, i) => {
        const h = startH + (i / stepCount) * (endH - startH);
        return getTotalCaffeineAtHour(state.drinks, h);
      })
    );

    for (let i = 0; i <= stepCount; i++) {
      const h = startH + (i / stepCount) * (endH - startH);
      const x = hourToX(h);
      const energy = getEnergyAtHour(h, state.profile);
      const eY = padT + plotH - (energy / 100) * plotH;
      energyPts.push({ x, y: eY, h });

      const caff = getTotalCaffeineAtHour(state.drinks, h);
      const cY = padT + plotH - Math.min(1, caff / maxCaffScale) * (plotH * 0.94);
      caffPts.push({ x, y: cY, h });
    }

    const ePath = buildSmoothPath(energyPts);
    const eArea = `${ePath} L ${energyPts[energyPts.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(1)} L ${energyPts[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`;
    const cPath = buildSmoothPath(caffPts);

    const morningHour = state.profile.targetWakeHour + 3.3;
    const dipHour = state.profile.targetWakeHour + 7.3;
    const pkPt = {
      x: hourToX(morningHour),
      y: padT + plotH - (getEnergyAtHour(morningHour, state.profile) / 100) * plotH,
    };
    const dpPt = {
      x: hourToX(dipHour),
      y: padT + plotH - (getEnergyAtHour(dipHour, state.profile) / 100) * plotH,
    };

    const effectiveBed = schedule.bedtimeHour < 6 ? 23.5 : Math.min(23.5, schedule.bedtimeHour);
    const bx = hourToX(effectiveBed);
    const bCaff = getTotalCaffeineAtHour(state.drinks, effectiveBed);
    const bcy = padT + plotH - Math.min(1, bCaff / maxCaffScale) * (plotH * 0.94);

    return {
      energyPath: ePath,
      energyAreaPath: eArea,
      caffeinePath: cPath,
      peakPt: pkPt,
      dipPt: dpPt,
      bedX: bx,
      bedCaffY: bcy,
    };
  }, [state.drinks, state.profile, schedule.bedtimeHour]);

  const isBedtimeSafe = bedtimeCaffeineMg <= 50;

  const handleSaveCustom = () => {
    const parsedMg = Math.max(10, Math.min(500, parseInt(customMg, 10) || 80));
    addCaffeineDrink({
      name: customName.trim() || 'Coffee',
      mg: parsedMg,
      hour: customHour,
      icon: customIcon,
    });
    setModalOpen(false);
  };

  return (
    <View style={styles.root}>
      <AmbientBackdrop variant="energy" />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Energy Lab</Text>
          <MoltenButton label="+ Log Drink" compact onPress={() => setModalOpen(true)} />
        </View>

        {/* Hero Dual-Curve Chart Card */}
        <GlassCard radius={22} padding={16}>
          <Text style={styles.chartTitle}>24h Energy & Adenosine Curve</Text>
          <View style={styles.legendRow}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: Colors.solarGold }]} />
              <Text style={styles.legendText}>Energy Wave</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: Colors.dawnAmber }]} />
              <Text style={styles.legendText}>Caffeine mg</Text>
            </View>
          </View>

          <View style={styles.chartWrap}>
            <Svg width="100%" height={chartH} viewBox={`0 0 ${chartW} ${chartH}`}>
              <Defs>
                <SvgLinearGradient id="energyStroke" x1="0" y1="0" x2="1" y2="0">
                  <Stop offset="0%" stopColor="#F5B841" />
                  <Stop offset="76%" stopColor="#F5B841" />
                  <Stop offset="88%" stopColor="#7C85FF" />
                  <Stop offset="100%" stopColor="#5E6BFF" />
                </SvgLinearGradient>
                <SvgLinearGradient id="energyFill" x1="0" y1="0" x2="0" y2="1">
                  <Stop offset="0%" stopColor="#F5B841" stopOpacity="0.28" />
                  <Stop offset="65%" stopColor="#5E6BFF" stopOpacity="0.06" />
                  <Stop offset="100%" stopColor="#07090F" stopOpacity="0" />
                </SvgLinearGradient>
              </Defs>

              {/* Vertical Hour Gridlines */}
              {[6, 10, 14, 18, 22].map((h) => {
                const gx = hourToX(h);
                return (
                  <Line
                    key={h}
                    x1={gx}
                    y1={padT - 4}
                    x2={gx}
                    y2={padT + plotH}
                    stroke="rgba(255,255,255,0.07)"
                    strokeWidth="1"
                  />
                );
              })}

              {/* Baseline */}
              <Line
                x1={padL}
                y1={padT + plotH}
                x2={chartW - padR}
                y2={padT + plotH}
                stroke="rgba(255,255,255,0.12)"
                strokeWidth="1"
              />

              {/* Energy Area & Curve */}
              <Path d={energyAreaPath} fill="url(#energyFill)" />
              <Path
                d={energyPath}
                stroke="url(#energyStroke)"
                strokeWidth="2.6"
                fill="none"
                strokeLinecap="round"
              />

              {/* Caffeine Dashed Decay Curve */}
              {state.drinks.length > 0 && (
                <Path
                  d={caffeinePath}
                  stroke={Colors.dawnAmber}
                  strokeWidth="2.2"
                  strokeDasharray="5 4"
                  fill="none"
                  strokeLinecap="round"
                />
              )}

              {/* Bedtime Vertical Dashed Reference */}
              <Line
                x1={bedX}
                y1={padT - 6}
                x2={bedX}
                y2={padT + plotH}
                stroke="#7B86FF"
                strokeWidth="1.2"
                strokeDasharray="4 4"
                opacity={0.85}
              />
              <SvgText
                x={bedX > chartW - 76 ? bedX - 6 : bedX + 5}
                y={padT + 4}
                fill="#9FA8FF"
                fontSize="9.5"
                fontWeight="600"
                textAnchor={bedX > chartW - 76 ? 'end' : 'start'}
              >
                {formatHour(schedule.bedtimeHour)}
              </SvgText>
              <SvgText
                x={bedX > chartW - 76 ? bedX - 6 : bedX + 5}
                y={padT + 15}
                fill="#808AA8"
                fontSize="9"
                textAnchor={bedX > chartW - 76 ? 'end' : 'start'}
              >
                Bedtime
              </SvgText>

              {/* Morning Peak & Afternoon Dip Markers */}
              <Circle cx={peakPt.x} cy={peakPt.y} r="4.5" fill={Colors.solarGold} />
              <SvgText
                x={peakPt.x}
                y={Math.max(12, peakPt.y - 9)}
                fill={Colors.solarGoldLight}
                fontSize="10"
                fontWeight="600"
                textAnchor="middle"
              >
                Morning Peak
              </SvgText>

              <Circle cx={dipPt.x} cy={dipPt.y} r="4.2" fill={Colors.solarGold} />
              <SvgText
                x={dipPt.x}
                y={Math.min(padT + plotH - 6, dipPt.y + 16)}
                fill="#D4B26E"
                fontSize="9.5"
                fontWeight="600"
                textAnchor="middle"
              >
                Afternoon Dip
              </SvgText>

              {/* Bedtime Residual Marker */}
              <Circle cx={bedX} cy={bedCaffY} r="4.4" fill={Colors.dawnAmber} />
              <SvgText
                x={bedX > chartW - 60 ? bedX - 7 : bedX + 7}
                y={Math.max(padT + 26, bedCaffY - 6)}
                fill={Colors.dawnAmber}
                fontSize="10"
                fontWeight="700"
                textAnchor={bedX > chartW - 60 ? 'end' : 'start'}
              >
                {bedtimeCaffeineMg} mg
              </SvgText>

              {/* X Axis Labels */}
              {[
                { h: 6, label: '6 AM' },
                { h: 10, label: '10 AM' },
                { h: 14, label: '2 PM' },
                { h: 18, label: '6 PM' },
                { h: 21.5, label: '10 PM' },
                { h: 24, label: '12 AM' },
              ].map((tick) => (
                <SvgText
                  key={tick.label}
                  x={hourToX(tick.h)}
                  y={chartH - 5}
                  fill={Colors.textMuted}
                  fontSize="9"
                  textAnchor={tick.h === 6 ? 'start' : tick.h === 24 ? 'end' : 'middle'}
                >
                  {tick.label}
                </SvgText>
              ))}
            </Svg>
          </View>
        </GlassCard>

        {/* Smart Biological Status Banner */}
        <GlassCard radius={16} padding={13} style={styles.statusBanner}>
          <View style={styles.statusRow}>
            <View
              style={[
                styles.statusDot,
                { backgroundColor: isBedtimeSafe ? Colors.recoveryMint : Colors.coralAlert },
              ]}
            />
            <Text style={styles.statusText}>
              <Text style={styles.statusBold}>Bedtime Residual: {bedtimeCaffeineMg} mg</Text>
              {' — '}
              {isBedtimeSafe
                ? 'Safe for deep slow-wave sleep'
                : 'Above 50 mg threshold — deep sleep may fragment'}
            </Text>
          </View>
        </GlassCard>

        {/* Quick Log Grid */}
        <Text style={styles.sectionTitle}>Quick Log</Text>
        <View style={styles.quickGrid}>
          {QUICK_DRINKS.map((item) => (
            <GlassCard
              key={item.name}
              style={styles.quickTile}
              radius={16}
              padding={11}
              onPress={() =>
                addCaffeineDrink({
                  name: item.name,
                  mg: item.mg,
                  hour: currentHour,
                  icon: item.icon,
                })
              }
            >
              <View style={styles.quickInner}>
                <DrinkGlyph type={item.icon} size={28} />
                <Text style={styles.quickName} numberOfLines={1}>
                  {item.name}
                </Text>
                <Text style={styles.quickMg}>{item.mg} mg</Text>
              </View>
            </GlassCard>
          ))}
        </View>

        {/* Today's Intake List */}
        <View style={styles.intakeHeader}>
          <Text style={styles.sectionTitle}>Today’s Intake</Text>
          <Text style={styles.intakeTotal}>
            {state.drinks.reduce((s, d) => s + d.mg, 0)} mg total
          </Text>
        </View>

        <View style={styles.intakeList}>
          {state.drinks.length === 0 ? (
            <GlassCard radius={16} padding={16}>
              <Text style={styles.emptyText}>
                Zero caffeine logged today — pure natural adenosine rhythm.
              </Text>
            </GlassCard>
          ) : (
            state.drinks.map((drink) => {
              const remaining = getDrinkRemainingMg(drink, currentHour);
              return (
                <GlassCard key={drink.id} radius={16} padding={13}>
                  <View style={styles.intakeRow}>
                    <DrinkGlyph type={drink.icon} size={24} />
                    <View style={styles.intakeCopy}>
                      <Text style={styles.intakeName} numberOfLines={1}>
                        {drink.name}
                      </Text>
                      <Text style={styles.intakeMeta}>
                        {formatHour(drink.hour)} · {drink.mg} mg ·{' '}
                        <Text style={styles.intakeLeft}>{remaining} mg left</Text>
                      </Text>
                    </View>
                    <Pressable
                      onPress={() => removeCaffeineDrink(drink.id)}
                      style={styles.removeBtn}
                      accessibilityLabel={`Remove ${drink.name}`}
                    >
                      <CloseIcon size={13} color={Colors.textSecondary} />
                    </Pressable>
                  </View>
                </GlassCard>
              );
            })
          )}
        </View>
      </ScrollView>

      {/* Custom Drink Modal */}
      <AppOverlayModal visible={modalOpen} transparent onRequestClose={() => setModalOpen(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Log Caffeine</Text>
              <Pressable onPress={() => setModalOpen(false)} style={styles.modalClose}>
                <CloseIcon size={16} color={Colors.textPrimary} />
              </Pressable>
            </View>

            <Text style={styles.inputLabel}>DRINK NAME</Text>
            <TextInput
              value={customName}
              onChangeText={setCustomName}
              placeholder="e.g. Cortado, Matcha Latte"
              placeholderTextColor={Colors.textMuted}
              style={styles.input}
            />

            <Text style={styles.inputLabel}>CAFFEINE DOSE (MG)</Text>
            <TextInput
              value={customMg}
              onChangeText={setCustomMg}
              keyboardType="numeric"
              placeholder="120"
              placeholderTextColor={Colors.textMuted}
              style={styles.input}
            />

            <Text style={styles.inputLabel}>TIME CONSUMED</Text>
            <View style={styles.timeStepperRow}>
              <Pressable
                onPress={() => setCustomHour((h) => Math.max(5, h - 0.5))}
                style={styles.timeStepBtn}
              >
                <Text style={styles.timeStepText}>−30m</Text>
              </Pressable>
              <Text style={styles.timeValText}>{formatHour(customHour)}</Text>
              <Pressable
                onPress={() => setCustomHour((h) => Math.min(23, h + 0.5))}
                style={styles.timeStepBtn}
              >
                <Text style={styles.timeStepText}>+30m</Text>
              </Pressable>
            </View>

            <View style={styles.iconChoiceRow}>
              {(['espresso', 'pourover', 'matcha', 'coldbrew'] as const).map((ic) => (
                <Pressable
                  key={ic}
                  onPress={() => setCustomIcon(ic)}
                  style={[styles.iconChoice, customIcon === ic && styles.iconChoiceActive]}
                >
                  <DrinkGlyph type={ic} size={24} />
                </Pressable>
              ))}
            </View>

            <MoltenButton label="Add to Caffeine Curve" onPress={handleSaveCustom} />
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
    paddingBottom: 120,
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
  chartTitle: {
    fontFamily: FontFamily,
    fontSize: 15.5,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: 8,
  },
  legendRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 6,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    fontFamily: FontFamily,
    fontSize: 12,
    color: Colors.textSecondary,
  },
  chartWrap: {
    marginTop: 4,
  },
  statusBanner: {
    marginTop: 12,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  statusText: {
    flex: 1,
    fontFamily: FontFamily,
    fontSize: 12.5,
    color: '#D5DCEE',
    lineHeight: 17.5,
  },
  statusBold: {
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  sectionTitle: {
    fontFamily: FontFamily,
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginTop: 16,
    marginBottom: 10,
  },
  quickGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  quickTile: {
    flex: 1,
  },
  quickInner: {
    alignItems: 'center',
    gap: 5,
  },
  quickName: {
    fontFamily: FontFamily,
    fontSize: 11.5,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  quickMg: {
    fontFamily: FontFamily,
    fontSize: 10.5,
    color: Colors.textSecondary,
    fontVariant: ['tabular-nums'],
  },
  intakeHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  intakeTotal: {
    fontFamily: FontFamily,
    fontSize: 12,
    color: Colors.textMuted,
    fontVariant: ['tabular-nums'],
  },
  intakeList: {
    gap: 9,
  },
  intakeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  intakeCopy: {
    flex: 1,
  },
  intakeName: {
    fontFamily: FontFamily,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  intakeMeta: {
    fontWeight: '400',
    color: Colors.textSecondary,
    fontVariant: ['tabular-nums'],
  },
  intakeLeft: {
    fontWeight: '600',
    color: Colors.solarGoldLight,
    fontVariant: ['tabular-nums'],
  },
  removeBtn: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.06)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontFamily: FontFamily,
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: 'center',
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
    marginBottom: 4,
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
  inputLabel: {
    fontFamily: FontFamily,
    fontSize: 10.5,
    fontWeight: '600',
    letterSpacing: 1.2,
    color: Colors.textMuted,
  },
  input: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: Colors.textPrimary,
    fontFamily: FontFamily,
    fontSize: 15,
  },
  timeStepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 14,
    padding: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  timeStepBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  timeStepText: {
    fontFamily: FontFamily,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  timeValText: {
    fontFamily: FontFamily,
    fontSize: 16,
    fontWeight: '700',
    color: Colors.solarGold,
    fontVariant: ['tabular-nums'],
  },
  iconChoiceRow: {
    flexDirection: 'row',
    gap: 10,
    marginVertical: 4,
  },
  iconChoice: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
    backgroundColor: 'rgba(255,255,255,0.04)',
    alignItems: 'center',
  },
  iconChoiceActive: {
    borderColor: Colors.solarGold,
    backgroundColor: 'rgba(245, 184, 65, 0.14)',
  },
});
