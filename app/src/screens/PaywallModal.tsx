import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, FontFamily } from '../theme/tokens';
import { useSoltide } from '../store/SoltideContext';
import { AmbientBackdrop, AppOverlayModal, GlassCard, MoltenButton } from '../components/LiquidGlass';
import { BellIcon, CloseIcon, LockOpenIcon, StarIcon, SunIcon } from '../components/Icons';
import {
  fetchStorePlans,
  purchasePlan,
  restoreStorePurchases,
} from '../services/purchases';
import { FALLBACK_PLANS, PlanPeriod, StorePlanInfo } from '../services/purchases.types';

interface PaywallModalProps {
  visible: boolean;
  onClose: () => void;
}

export function PaywallModal({ visible, onClose }: PaywallModalProps) {
  const { state, activatePro, triggerHaptic } = useSoltide();
  const [plan, setPlan] = useState<PlanPeriod>('annual');
  const [plans, setPlans] = useState<Record<PlanPeriod, StorePlanInfo>>(FALLBACK_PLANS);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ text: string; isError?: boolean } | null>(null);

  useEffect(() => {
    if (!visible) return;
    let mounted = true;
    fetchStorePlans().then((loaded) => {
      if (mounted) setPlans(loaded);
    });
    return () => {
      mounted = false;
    };
  }, [visible]);

  const activePlanInfo = plans[plan];

  const handleStartTrial = async () => {
    if (busy) return;
    setBusy(true);
    setNotice(null);
    try {
      const result = await purchasePlan(plan, activePlanInfo);
      if (result.cancelled) {
        setNotice({ text: result.message });
      } else if (result.success && result.isPro) {
        activatePro(plan);
        setNotice({ text: result.message });
        setTimeout(() => {
          setNotice(null);
          onClose();
        }, 1400);
      } else {
        setNotice({ text: result.message, isError: true });
      }
    } finally {
      setBusy(false);
    }
  };

  const handleRestore = async () => {
    if (busy) return;
    triggerHaptic('light');
    setBusy(true);
    setNotice(null);
    try {
      const result = await restoreStorePurchases();
      if (result.success && result.isPro) {
        activatePro('annual');
        setNotice({ text: result.message });
        setTimeout(() => {
          setNotice(null);
          onClose();
        }, 1300);
      } else if (state.profile.isPro) {
        setNotice({ text: 'Soltide Pro is already active on this device.' });
      } else {
        setNotice({ text: result.message });
      }
    } finally {
      setBusy(false);
    }
  };

  const openExternal = (url: string, fallbackText: string) => {
    Linking.openURL(url).catch(() => setNotice({ text: fallbackText }));
  };

  return (
    <AppOverlayModal visible={visible} transparent={false} onRequestClose={onClose}>
      <View style={styles.root}>
        <AmbientBackdrop variant="paywall" />

        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          {/* Top Bar */}
          <View style={styles.topRow}>
            <View style={{ width: 34 }} />
            <View style={styles.brandBadgeRow}>
              <SunIcon size={24} color={Colors.solarGold} />
              <View style={styles.proWordBadge}>
                <Text style={styles.proWordBadgeText}>SOLTIDE PRO</Text>
              </View>
            </View>
            <Pressable
              onPress={onClose}
              style={styles.closeBtn}
              accessibilityLabel="Close paywall"
            >
              <CloseIcon size={16} color={Colors.textPrimary} />
            </Pressable>
          </View>

          {/* Hero Heading */}
          <View style={styles.heroBlock}>
            <Text style={styles.heroTitle}>Unlock Your Peak Biology</Text>
            <Text style={styles.heroSub}>7-day free trial · Cancel anytime</Text>

            <View style={styles.ratingPill}>
              <View style={styles.starsRow}>
                {[0, 1, 2, 3, 4].map((i) => (
                  <StarIcon key={i} size={13} color={Colors.solarGold} />
                ))}
              </View>
              <Text style={styles.ratingText}>Science-Backed Chronobiology · iOS</Text>
            </View>
          </View>

          {/* 3-Step Trial Timeline Card */}
          <GlassCard radius={22} padding={16} style={styles.timelineCard}>
            <View style={styles.timelineWrap}>
              <LinearGradient
                colors={['#F5B841', '#FF7A45', '#5E6BFF']}
                style={styles.timelineLine}
              />

              <View style={styles.timelineStep}>
                <View style={[styles.nodeCircle, styles.nodeGold]}>
                  <LockOpenIcon size={17} color={Colors.solarGold} />
                </View>
                <View style={styles.stepCopy}>
                  <Text style={styles.stepTitle}>Today</Text>
                  <Text style={styles.stepSub}>
                    Full access to Solar Dial, Caffeine Lab & Soundscapes
                  </Text>
                </View>
              </View>

              <View style={styles.timelineStep}>
                <View style={[styles.nodeCircle, styles.nodeAmber]}>
                  <BellIcon size={17} color={Colors.dawnAmber} />
                </View>
                <View style={styles.stepCopy}>
                  <Text style={styles.stepTitle}>Day 5</Text>
                  <Text style={styles.stepSub}>Friendly reminder before your trial ends</Text>
                </View>
              </View>

              <View style={styles.timelineStep}>
                <View style={[styles.nodeCircle, styles.nodeIndigo]}>
                  <StarIcon size={16} color="#9BA6FF" />
                </View>
                <View style={styles.stepCopy}>
                  <Text style={styles.stepTitle}>Day 7</Text>
                  <Text style={styles.stepSub}>
                    {plan === 'annual'
                      ? `Annual membership begins (${plans.annual.priceString})`
                      : `Monthly membership begins (${plans.monthly.priceString})`}
                  </Text>
                </View>
              </View>
            </View>
          </GlassCard>

          {/* Pricing Cards */}
          <View style={styles.planStack}>
            <View style={styles.annualWrapper}>
              <View style={styles.bestValuePill}>
                <Text style={styles.bestValueText}>SAVE 61% · BEST VALUE</Text>
              </View>
              <GlassCard
                selected={plan === 'annual'}
                radius={18}
                padding={15}
                onPress={() => {
                  triggerHaptic('light');
                  setPlan('annual');
                }}
              >
                <View style={styles.planRow}>
                  <View style={[styles.radioOuter, plan === 'annual' && styles.radioOuterSelected]}>
                    {plan === 'annual' && <View style={styles.radioInner} />}
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.planName}>{plans.annual.title}</Text>
                    <Text style={styles.planPriceSub}>{plans.annual.priceString}</Text>
                  </View>
                  <Text style={styles.planMonthlyGold}>{plans.annual.monthlyEquivalent}</Text>
                </View>
              </GlassCard>
            </View>

            <GlassCard
              selected={plan === 'monthly'}
              radius={18}
              padding={15}
              onPress={() => {
                triggerHaptic('light');
                setPlan('monthly');
              }}
            >
              <View style={styles.planRow}>
                <View style={[styles.radioOuter, plan === 'monthly' && styles.radioOuterSelected]}>
                  {plan === 'monthly' && <View style={styles.radioInner} />}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.planName}>{plans.monthly.title}</Text>
                  <Text style={styles.planPriceSub}>{plans.monthly.priceString}</Text>
                </View>
                <Text style={styles.planMonthlyMuted}>{plans.monthly.monthlyEquivalent}</Text>
              </View>
            </GlassCard>
          </View>

          {notice && (
            <View style={[styles.noticeBanner, notice.isError && styles.noticeBannerWarn]}>
              <Text style={[styles.noticeText, notice.isError && styles.noticeTextWarn]}>
                {notice.text}
              </Text>
            </View>
          )}

          {/* CTA & Apple Guideline 3.1.2 Auto-Renewal Disclosure */}
          <View style={styles.ctaBlock}>
            {busy ? (
              <View style={styles.busyPill}>
                <ActivityIndicator color={Colors.obsidian} />
                <Text style={styles.busyText}>Connecting to App Store…</Text>
              </View>
            ) : (
              <MoltenButton
                label={
                  state.profile.isPro
                    ? 'Soltide Pro Active ✓'
                    : plan === 'annual'
                      ? 'Start 7-Day Free Trial'
                      : 'Subscribe Monthly'
                }
                onPress={handleStartTrial}
              />
            )}

            <Text style={styles.appleDisclosure}>
              {plan === 'annual'
                ? `7-day free trial, then ${plans.annual.priceString}. Auto-renews unless canceled at least 24 hours before period end in Apple ID Settings.`
                : `Billed at ${plans.monthly.priceString}. Auto-renews monthly unless canceled at least 24 hours before period end in Apple ID Settings.`}
            </Text>

            <View style={styles.legalRow}>
              <Pressable onPress={handleRestore}>
                <Text style={styles.legalLink}>Restore Purchases</Text>
              </Pressable>
              <Text style={styles.legalDot}>·</Text>
              <Pressable
                onPress={() =>
                  openExternal(
                    'https://hashtagcoin.github.io/soltide/terms.html',
                    'Terms: https://hashtagcoin.github.io/soltide/terms.html'
                  )
                }
              >
                <Text style={styles.legalLink}>Terms (EULA)</Text>
              </Pressable>
              <Text style={styles.legalDot}>·</Text>
              <Pressable
                onPress={() =>
                  openExternal(
                    'https://hashtagcoin.github.io/soltide/privacy.html',
                    'Privacy: https://hashtagcoin.github.io/soltide/privacy.html'
                  )
                }
              >
                <Text style={styles.legalLink}>Privacy Policy</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </View>
    </AppOverlayModal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.obsidian,
  },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 28,
    maxWidth: 430,
    width: '100%',
    alignSelf: 'center',
    justifyContent: 'space-between',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  proWordBadge: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: 'rgba(245, 184, 65, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(245, 184, 65, 0.45)',
  },
  proWordBadgeText: {
    fontFamily: FontFamily,
    fontSize: 11.5,
    fontWeight: '700',
    color: Colors.solarGold,
    letterSpacing: 1.2,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroBlock: {
    alignItems: 'center',
    marginTop: 12,
    gap: 6,
  },
  heroTitle: {
    fontFamily: FontFamily,
    fontSize: 26,
    fontWeight: '700',
    color: Colors.textPrimary,
    textAlign: 'center',
    letterSpacing: -0.6,
  },
  heroSub: {
    fontFamily: FontFamily,
    fontSize: 13.5,
    color: Colors.textSecondary,
  },
  ratingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  starsRow: {
    flexDirection: 'row',
    gap: 2,
  },
  ratingText: {
    fontFamily: FontFamily,
    fontSize: 12,
    fontWeight: '600',
    color: '#D5DCEE',
  },
  timelineCard: {
    marginTop: 14,
  },
  timelineWrap: {
    gap: 15,
    position: 'relative',
  },
  timelineLine: {
    position: 'absolute',
    left: 17,
    top: 22,
    bottom: 22,
    width: 2.5,
    borderRadius: 2,
  },
  timelineStep: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
  },
  nodeCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
  },
  nodeGold: {
    backgroundColor: '#241E14',
    borderColor: Colors.solarGold,
  },
  nodeAmber: {
    backgroundColor: '#251914',
    borderColor: Colors.dawnAmber,
  },
  nodeIndigo: {
    backgroundColor: '#181B30',
    borderColor: Colors.twilightIndigo,
  },
  stepCopy: {
    flex: 1,
    gap: 2,
  },
  stepTitle: {
    fontFamily: FontFamily,
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  stepSub: {
    fontFamily: FontFamily,
    fontSize: 12,
    color: Colors.textSecondary,
    lineHeight: 16.5,
  },
  planStack: {
    marginTop: 14,
    gap: 10,
  },
  annualWrapper: {
    position: 'relative',
    paddingTop: 10,
  },
  bestValuePill: {
    position: 'absolute',
    top: 0,
    right: 16,
    zIndex: 10,
    backgroundColor: '#F5BE4F',
    paddingHorizontal: 10,
    paddingVertical: 3.5,
    borderRadius: 999,
  },
  bestValueText: {
    fontFamily: FontFamily,
    fontSize: 10,
    fontWeight: '800',
    color: Colors.obsidian,
    letterSpacing: 0.6,
  },
  planRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
  },
  radioOuter: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.8,
    borderColor: 'rgba(255,255,255,0.32)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuterSelected: {
    borderColor: Colors.solarGold,
  },
  radioInner: {
    width: 11,
    height: 11,
    borderRadius: 5.5,
    backgroundColor: Colors.solarGold,
  },
  planName: {
    fontFamily: FontFamily,
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  planPriceSub: {
    fontFamily: FontFamily,
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 1,
  },
  planMonthlyGold: {
    fontFamily: FontFamily,
    fontSize: 16,
    fontWeight: '700',
    color: Colors.solarGold,
    fontVariant: ['tabular-nums'],
  },
  planMonthlyMuted: {
    fontFamily: FontFamily,
    fontSize: 12.5,
    fontWeight: '600',
    color: Colors.textMuted,
  },
  noticeBanner: {
    marginTop: 10,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 12,
    backgroundColor: 'rgba(56, 217, 169, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(56, 217, 169, 0.4)',
  },
  noticeBannerWarn: {
    backgroundColor: 'rgba(245, 184, 65, 0.14)',
    borderColor: 'rgba(245, 184, 65, 0.45)',
  },
  noticeText: {
    fontFamily: FontFamily,
    fontSize: 12,
    fontWeight: '600',
    color: Colors.recoveryMint,
    textAlign: 'center',
  },
  noticeTextWarn: {
    color: Colors.solarGoldLight,
  },
  ctaBlock: {
    marginTop: 14,
    gap: 10,
  },
  busyPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 15,
    borderRadius: 999,
    backgroundColor: Colors.solarGold,
  },
  busyText: {
    fontFamily: FontFamily,
    fontSize: 15,
    fontWeight: '700',
    color: Colors.obsidian,
  },
  appleDisclosure: {
    fontFamily: FontFamily,
    fontSize: 10.5,
    color: Colors.textMuted,
    textAlign: 'center',
    lineHeight: 14.5,
    paddingHorizontal: 6,
  },
  legalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  legalLink: {
    fontFamily: FontFamily,
    fontSize: 11.5,
    color: Colors.textSecondary,
    textDecorationLine: 'underline',
  },
  legalDot: {
    color: Colors.textMuted,
    fontSize: 12,
  },
});
