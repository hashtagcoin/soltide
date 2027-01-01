import {
  BreathProtocol,
  CaffeineDrink,
  ChronotypeId,
  CircadianSchedule,
  CurrentPhaseInfo,
  SleepRecord,
  SolarAnchor,
  UserProfile,
} from '../types/circadian';
import { Colors } from '../theme/tokens';

export const CAFFEINE_HALF_LIFE_HOURS = 5.5;

export const CHRONOTYPES: Record<
  ChronotypeId,
  {
    title: string;
    subtitle: string;
    defaultWakeHour: number;
    optimalWindow: string;
  }
> = {
  early_lark: {
    title: 'Early Lark',
    subtitle: 'Natural wake 5:30–6:30 AM · Peak focus morning',
    defaultWakeHour: 6.0,
    optimalWindow: '9:45 PM – 5:45 AM',
  },
  solar_balanced: {
    title: 'Solar Balanced',
    subtitle: 'Natural wake 6:30–7:30 AM · Steady daytime curve',
    defaultWakeHour: 7.0,
    optimalWindow: '10:45 PM – 6:45 AM',
  },
  night_owl: {
    title: 'Night Owl',
    subtitle: 'Natural wake 8:00–9:30 AM · Peak creativity evening',
    defaultWakeHour: 8.5,
    optimalWindow: '12:15 AM – 8:15 AM',
  },
};

export const BREATH_PROTOCOLS: BreathProtocol[] = [
  {
    id: 'physiological_sigh',
    label: 'Physiological Sigh',
    subtitle: 'Cortisol Reset',
    totalCycles: 6,
    steps: [
      { phase: 'INHALE', seconds: 4, targetScale: 1.08 },
      { phase: 'INHALE TOP-UP', seconds: 2, targetScale: 1.18 },
      { phase: 'EXHALE', seconds: 6, targetScale: 0.78 },
    ],
  },
  {
    id: 'sleep_478',
    label: '4-7-8 Sleep',
    subtitle: 'Melatonin Descent',
    totalCycles: 5,
    steps: [
      { phase: 'INHALE', seconds: 4, targetScale: 1.14 },
      { phase: 'HOLD', seconds: 7, targetScale: 1.16 },
      { phase: 'EXHALE', seconds: 8, targetScale: 0.76 },
    ],
  },
  {
    id: 'box_focus',
    label: 'Box Focus',
    subtitle: 'Prefrontal Clarity',
    totalCycles: 6,
    steps: [
      { phase: 'INHALE', seconds: 4, targetScale: 1.14 },
      { phase: 'HOLD', seconds: 4, targetScale: 1.14 },
      { phase: 'EXHALE', seconds: 4, targetScale: 0.78 },
      { phase: 'REST', seconds: 4, targetScale: 0.78 },
    ],
  },
  {
    id: 'nsdr_10m',
    label: 'NSDR 10m',
    subtitle: 'Deep Dopamine Recovery',
    totalCycles: 12,
    steps: [
      { phase: 'INHALE', seconds: 5, targetScale: 1.12 },
      { phase: 'EXHALE', seconds: 7, targetScale: 0.78 },
    ],
  },
];

export const QUICK_DRINKS: Array<{
  name: string;
  mg: number;
  icon: CaffeineDrink['icon'];
}> = [
  { name: 'Espresso', mg: 63, icon: 'espresso' },
  { name: 'Pour Over', mg: 120, icon: 'pourover' },
  { name: 'Matcha', mg: 70, icon: 'matcha' },
  { name: 'Cold Brew', mg: 200, icon: 'coldbrew' },
];

export function formatHour(decimalHour: number): string {
  const normalized = ((decimalHour % 24) + 24) % 24;
  const totalMinutes = Math.round(normalized * 60);
  const h24 = Math.floor(totalMinutes / 60) % 24;
  const m = totalMinutes % 60;
  const suffix = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${m.toString().padStart(2, '0')} ${suffix}`;
}

export function formatHourPadded(decimalHour: number): string {
  const normalized = ((decimalHour % 24) + 24) % 24;
  const totalMinutes = Math.round(normalized * 60);
  const h24 = Math.floor(totalMinutes / 60) % 24;
  const m = totalMinutes % 60;
  const suffix = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')} ${suffix}`;
}

export function formatDurationHM(hours: number): string {
  const clamped = Math.max(0, hours);
  const totalMins = Math.round(clamped * 60);
  const h = Math.floor(totalMins / 60);
  const m = totalMins % 60;
  return `${h}h ${m.toString().padStart(2, '0')}m`;
}

export function computeSchedule(profile: UserProfile): CircadianSchedule {
  const wake = profile.targetWakeHour;
  const bedtime = (wake - profile.sleepTargetHours + 24) % 24;
  return {
    wakeHour: wake,
    sunlightStart: wake,
    sunlightEnd: wake + 1.5,
    peakFocusStart: wake + 2.5,
    peakFocusEnd: wake + 9.5,
    afternoonDipStart: wake + 7.0,
    afternoonDipEnd: wake + 9.0,
    caffeineCutoffHour: (bedtime - 8.0 + 24) % 24,
    windDownStart: (bedtime - 1.5 + 24) % 24,
    bedtimeHour: bedtime,
  };
}

export function getGreeting(hour: number): string {
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  return 'Good Evening';
}

export function getCurrentPhase(hour: number, schedule: CircadianSchedule): CurrentPhaseInfo {
  const h = ((hour % 24) + 24) % 24;
  const diffHours = (end: number) => {
    const raw = (end - h + 24) % 24;
    const mins = Math.round(raw * 60);
    const hrs = Math.floor(mins / 60);
    const rem = mins % 60;
    return hrs > 0 ? `${hrs}h ${rem}m left` : `${rem}m left`;
  };

  if (h >= schedule.sunlightStart && h < schedule.sunlightEnd) {
    return {
      name: 'Morning Sunlight',
      remainingText: diffHours(schedule.sunlightEnd),
      color: Colors.dawnAmber,
      description: 'Anchor your cortisol awakening response with outdoor light.',
    };
  }
  if (h >= schedule.sunlightEnd && h < schedule.peakFocusEnd) {
    return {
      name: 'Peak Focus',
      remainingText: diffHours(schedule.peakFocusEnd),
      color: Colors.solarGold,
      description: 'Highest prefrontal alertness and dopamine stability.',
    };
  }
  if (h >= schedule.peakFocusEnd && h < schedule.windDownStart) {
    return {
      name: 'Second Wind',
      remainingText: diffHours(schedule.windDownStart),
      color: Colors.solarGoldLight,
      description: 'Optimal window for strength training and creative synthesis.',
    };
  }
  if (h >= schedule.windDownStart && h < schedule.bedtimeHour) {
    return {
      name: 'Melatonin Wind-Down',
      remainingText: diffHours(schedule.bedtimeHour),
      color: Colors.twilightIndigo,
      description: 'Dim overhead lighting and cool core body temperature.',
    };
  }
  return {
    name: 'Deep Recovery Sleep',
    remainingText: diffHours(schedule.wakeHour),
    color: Colors.twilightIndigo,
    description: 'Slow-wave cellular repair and memory consolidation.',
  };
}

/**
 * Computes predicted circadian energy (0..100) at any hour of the day.
 * Captures the classic bimodal ultradian curve: Morning Peak -> Afternoon Dip -> Evening Rise -> Melatonin Drop.
 */
export function getEnergyAtHour(hour: number, profile: UserProfile): number {
  const wake = profile.targetWakeHour;
  const elapsed = ((hour - wake) + 24) % 24;

  // Sleeping hours
  if (elapsed >= 24 - profile.sleepTargetHours + 0.5) {
    return 18;
  }

  // Morning peak around wake + 3.5h, afternoon dip around wake + 7.5h, evening crest around wake + 11.5h
  const morningPeak = 52 * Math.exp(-Math.pow((elapsed - 3.3) / 2.7, 2));
  const afternoonDip = -22 * Math.exp(-Math.pow((elapsed - 7.3) / 1.85, 2));
  const secondWind = 34 * Math.exp(-Math.pow((elapsed - 11.2) / 2.8, 2));
  const baseline = elapsed < 14.5 ? 36 : Math.max(18, 36 - (elapsed - 14.5) * 6.5);

  return Math.max(14, Math.min(96, baseline + morningPeak + afternoonDip + secondWind));
}

/**
 * Calculates active caffeine concentration (mg) from a single drink at targetHour,
 * using a 30-minute linear absorption ramp and 5.5-hour biological half-life.
 */
export function getDrinkCaffeineAtHour(drink: CaffeineDrink, targetHour: number): number {
  const delta = targetHour - drink.hour;
  if (delta < 0) return 0;
  if (delta < 0.45) {
    return drink.mg * (delta / 0.45);
  }
  const decayHours = delta - 0.45;
  return drink.mg * Math.pow(0.5, decayHours / CAFFEINE_HALF_LIFE_HOURS);
}

export function getDrinkRemainingMg(drink: CaffeineDrink, currentHour: number): number {
  const delta = currentHour - drink.hour;
  if (delta < 0) return 0;
  if (delta < 0.45) return drink.mg;
  return Math.round(drink.mg * Math.pow(0.5, (delta - 0.45) / CAFFEINE_HALF_LIFE_HOURS));
}

export function getTotalCaffeineAtHour(drinks: CaffeineDrink[], targetHour: number): number {
  return drinks.reduce((sum, d) => sum + getDrinkCaffeineAtHour(d, targetHour), 0);
}

export function getBedtimeResidualCaffeine(drinks: CaffeineDrink[], bedtimeHour: number): number {
  // Normalize bedtime after 12:00 PM into 22..26 range so decay works past midnight
  const effectiveBed = bedtimeHour < 6 ? bedtimeHour + 24 : bedtimeHour;
  return Math.round(getTotalCaffeineAtHour(drinks, effectiveBed));
}

export function computeSleepStats(sleepHistory: SleepRecord[], sleepTargetHours: number) {
  if (sleepHistory.length === 0) {
    return {
      avgSleepHours: sleepTargetHours,
      sleepDebtHours: 0,
      sleepDebtLabel: 'Restored',
      circadianDriftMins: 12,
      weeklyAlignment: 90,
    };
  }

  const avgSleepHours =
    sleepHistory.reduce((acc, s) => acc + s.durationHours, 0) / sleepHistory.length;

  // Rolling 5-night weighted sleep debt (capped cleanly)
  const recent = sleepHistory.slice(-5);
  const rawDebt = recent.reduce((acc, s) => acc + Math.max(0, sleepTargetHours - s.durationHours), 0);
  const sleepDebtHours = Math.max(0, Math.min(8, rawDebt * 0.45));

  let sleepDebtLabel = 'Low & Restored';
  if (sleepDebtHours >= 2.0) sleepDebtLabel = 'Elevated Debt';
  else if (sleepDebtHours >= 0.9) sleepDebtLabel = 'Moderate';

  // Calculate bedtime variance (Circadian Drift in minutes)
  const bedtimes = sleepHistory.map((s) => (s.bedtimeHour < 12 ? s.bedtimeHour + 24 : s.bedtimeHour));
  const meanBed = bedtimes.reduce((a, b) => a + b, 0) / bedtimes.length;
  const avgAbsDevHours =
    bedtimes.reduce((a, b) => a + Math.abs(b - meanBed), 0) / bedtimes.length;
  const circadianDriftMins = Math.max(4, Math.round(avgAbsDevHours * 60));

  const consistencyScore = Math.max(60, 100 - circadianDriftMins * 0.45);
  const durationScore = Math.min(100, (avgSleepHours / sleepTargetHours) * 100);
  const weeklyAlignment = Math.round(consistencyScore * 0.55 + durationScore * 0.45);

  return {
    avgSleepHours,
    sleepDebtHours,
    sleepDebtLabel,
    circadianDriftMins,
    weeklyAlignment,
  };
}

export function computeTodayAlignment(
  anchors: SolarAnchor[],
  sleepDebtHours: number,
  bedtimeCaffeineMg: number,
  ritualsCompleted: number
): number {
  const completedCount = anchors.filter((a) => a.completed).length;
  const anchorBoost = (completedCount / Math.max(1, anchors.length)) * 12;
  const debtPenalty = Math.min(18, sleepDebtHours * 4.8);
  const caffeinePenalty = bedtimeCaffeineMg > 50 ? Math.min(14, (bedtimeCaffeineMg - 50) * 0.16) : 0;
  const ritualBonus = Math.min(4, ritualsCompleted * 2);

  const score = Math.round(86 + anchorBoost - debtPenalty - caffeinePenalty + ritualBonus);
  return Math.max(48, Math.min(99, score));
}

export function formatCutoffCountdown(currentHour: number, cutoffHour: number): string {
  const diff = cutoffHour - currentHour;
  if (diff <= 0) {
    return 'Cutoff Passed';
  }
  const mins = Math.round(diff * 60);
  if (mins < 60) return `In ${mins} mins`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m > 0 ? `In ${h}h ${m}m` : `In ${h}h`;
}
