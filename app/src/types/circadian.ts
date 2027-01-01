export type ChronotypeId = 'early_lark' | 'solar_balanced' | 'night_owl';

export type AppTab = 'today' | 'energy' | 'rituals' | 'insights';

export type SoundscapeId = 'brown_noise' | 'warm_rain' | 'solar_drone' | 'delta_waves';

export type ProtocolId = 'physiological_sigh' | 'sleep_478' | 'box_focus' | 'nsdr_10m';

export interface UserProfile {
  name: string;
  chronotype: ChronotypeId;
  targetWakeHour: number; // e.g. 7.0 = 7:00 AM
  sleepTargetHours: number; // e.g. 8.0
  appleHealthSynced: boolean;
  onboarded: boolean;
  isPro: boolean;
  proPlan: 'annual' | 'monthly' | null;
}

export interface SolarAnchor {
  id: string;
  title: string;
  timeHour: number;
  completed: boolean;
  actionType?: 'log_caffeine' | 'start_ritual';
}

export interface CaffeineDrink {
  id: string;
  name: string;
  mg: number;
  hour: number; // 0-24 decimal hour, e.g. 8.17 = 8:10 AM
  icon: 'espresso' | 'pourover' | 'matcha' | 'coldbrew' | 'tea';
}

export interface SleepRecord {
  id: string;
  day: string; // Mon, Tue, Wed, Thu, Fri, Sat, Sun
  bedtimeHour: number; // e.g. 22.75 = 10:45 PM
  wakeHour: number; // e.g. 6.75 = 6:45 AM
  durationHours: number; // e.g. 8.2
  quality: number; // 1-5
  sunlightMinutes: number;
}

export interface BreathStep {
  phase: 'INHALE' | 'INHALE TOP-UP' | 'HOLD' | 'EXHALE' | 'REST';
  seconds: number;
  targetScale: number; // 0.72 to 1.18
}

export interface BreathProtocol {
  id: ProtocolId;
  label: string;
  subtitle: string;
  totalCycles: number;
  steps: BreathStep[];
}

export interface CircadianSchedule {
  wakeHour: number;
  sunlightStart: number;
  sunlightEnd: number;
  peakFocusStart: number;
  peakFocusEnd: number;
  afternoonDipStart: number;
  afternoonDipEnd: number;
  caffeineCutoffHour: number;
  windDownStart: number;
  bedtimeHour: number;
}

export interface CurrentPhaseInfo {
  name: string;
  remainingText: string;
  color: string;
  description: string;
}

export interface SoltideState {
  profile: UserProfile;
  anchors: SolarAnchor[];
  drinks: CaffeineDrink[];
  sleepHistory: SleepRecord[];
  ritualsCompleted: number;
}
