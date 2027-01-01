import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';
import {
  CaffeineDrink,
  ChronotypeId,
  SleepRecord,
  SolarAnchor,
  SoltideState,
} from '../types/circadian';
import {
  CHRONOTYPES,
  computeSchedule,
  computeSleepStats,
  computeTodayAlignment,
  getBedtimeResidualCaffeine,
} from '../engine/circadianMath';
import { checkProEntitlement } from '../services/purchases';

const STORAGE_KEY = '@soltide/state_v1';

const createDefaultAnchors = (wakeHour: number, cutoffHour: number): SolarAnchor[] => [
  {
    id: 'anchor-sunlight',
    title: 'Morning Sunlight · 10 min',
    timeHour: wakeHour + 0.25,
    completed: true,
  },
  {
    id: 'anchor-hydration',
    title: 'Hydration & Electrolytes',
    timeHour: wakeHour + 0.5,
    completed: true,
  },
  {
    id: 'anchor-caffeine',
    title: 'Last Caffeine Cutoff',
    timeHour: cutoffHour,
    completed: false,
    actionType: 'log_caffeine',
  },
  {
    id: 'anchor-sunset',
    title: 'Sunset Dim Light & Wind-Down',
    timeHour: (wakeHour + 14.5) % 24,
    completed: false,
    actionType: 'start_ritual',
  },
];

const INITIAL_STATE: SoltideState = {
  profile: {
    name: 'Alex',
    chronotype: 'solar_balanced',
    targetWakeHour: 7.0,
    sleepTargetHours: 8.0,
    appleHealthSynced: true,
    onboarded: false,
    isPro: false,
    proPlan: null,
  },
  anchors: createDefaultAnchors(7.0, 14.5),
  drinks: [
    {
      id: 'drink-1',
      name: 'Double Espresso',
      mg: 126,
      hour: 8.17, // 8:10 AM
      icon: 'espresso',
    },
    {
      id: 'drink-2',
      name: 'Ceremonial Matcha',
      mg: 70,
      hour: 12.25, // 12:15 PM
      icon: 'matcha',
    },
  ],
  sleepHistory: [
    { id: 's-mon', day: 'Mon', bedtimeHour: 22.85, wakeHour: 6.45, durationHours: 7.6, quality: 4, sunlightMinutes: 12 },
    { id: 's-tue', day: 'Tue', bedtimeHour: 22.75, wakeHour: 6.6, durationHours: 7.85, quality: 4, sunlightMinutes: 15 },
    { id: 's-wed', day: 'Wed', bedtimeHour: 22.6, wakeHour: 6.55, durationHours: 7.95, quality: 5, sunlightMinutes: 10 },
    { id: 's-thu', day: 'Thu', bedtimeHour: 22.7, wakeHour: 6.9, durationHours: 8.2, quality: 5, sunlightMinutes: 18 },
    { id: 's-fri', day: 'Fri', bedtimeHour: 23.1, wakeHour: 6.7, durationHours: 7.6, quality: 4, sunlightMinutes: 8 },
    { id: 's-sat', day: 'Sat', bedtimeHour: 22.95, wakeHour: 6.85, durationHours: 7.9, quality: 4, sunlightMinutes: 20 },
    { id: 's-sun', day: 'Sun', bedtimeHour: 23.0, wakeHour: 6.5, durationHours: 7.5, quality: 4, sunlightMinutes: 14 },
  ],
  ritualsCompleted: 1,
};

interface SoltideContextValue {
  state: SoltideState;
  hydrated: boolean;
  currentHour: number;
  isSimulatingTime: boolean;
  setSimulatedHour: (hour: number | null) => void;
  schedule: ReturnType<typeof computeSchedule>;
  sleepStats: ReturnType<typeof computeSleepStats>;
  bedtimeCaffeineMg: number;
  todayAlignment: number;
  completeOnboarding: (chronotype: ChronotypeId, wakeHour: number) => void;
  updateProfile: (patch: Partial<SoltideState['profile']>) => void;
  toggleAnchor: (id: string) => void;
  addCaffeineDrink: (drink: Omit<CaffeineDrink, 'id'>) => void;
  removeCaffeineDrink: (id: string) => void;
  logSleepRecord: (record: Omit<SleepRecord, 'id'>) => void;
  incrementRituals: () => void;
  activatePro: (plan: 'annual' | 'monthly') => void;
  resetDemoState: () => void;
  triggerHaptic: (style?: 'light' | 'medium' | 'success') => void;
}

const SoltideContext = createContext<SoltideContextValue | null>(null);

export function SoltideProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<SoltideState>(INITIAL_STATE);
  const [hydrated, setHydrated] = useState(false);
  // Default to 2:15 PM (14.25) so the living solar dial matches the signature lookbook daylight phase;
  // user can switch to live real-time clock or scrub any hour 0..24!
  const [simulatedHour, setSimulatedHour] = useState<number | null>(14.25);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as SoltideState;
          if (parsed && parsed.profile && Array.isArray(parsed.anchors)) {
            setState(parsed);
          }
        }
      } catch {
        // Fallback to initial state
      } finally {
        try {
          const entitled = await checkProEntitlement();
          if (entitled) {
            setState((prev) => ({
              ...prev,
              profile: { ...prev.profile, isPro: true, proPlan: prev.profile.proPlan ?? 'annual' },
            }));
          }
        } catch {
          // Ignore entitlement sync failure offline
        }
        setHydrated(true);
      }
    })();
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => {});
  }, [state, hydrated]);

  const nowDate = new Date();
  const realHour = nowDate.getHours() + nowDate.getMinutes() / 60;
  const currentHour = simulatedHour !== null ? simulatedHour : realHour;

  const schedule = useMemo(() => computeSchedule(state.profile), [state.profile]);

  const sleepStats = useMemo(
    () => computeSleepStats(state.sleepHistory, state.profile.sleepTargetHours),
    [state.sleepHistory, state.profile.sleepTargetHours]
  );

  const bedtimeCaffeineMg = useMemo(
    () => getBedtimeResidualCaffeine(state.drinks, schedule.bedtimeHour),
    [state.drinks, schedule.bedtimeHour]
  );

  const todayAlignment = useMemo(
    () =>
      computeTodayAlignment(
        state.anchors,
        sleepStats.sleepDebtHours,
        bedtimeCaffeineMg,
        state.ritualsCompleted
      ),
    [state.anchors, sleepStats.sleepDebtHours, bedtimeCaffeineMg, state.ritualsCompleted]
  );

  const triggerHaptic = (style: 'light' | 'medium' | 'success' = 'light') => {
    if (Platform.OS === 'web') return;
    if (style === 'success') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } else if (style === 'medium') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    } else {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
  };

  const completeOnboarding = (chronotype: ChronotypeId, wakeHour: number) => {
    triggerHaptic('success');
    const cutoff = ((wakeHour - state.profile.sleepTargetHours + 24) % 24 - 8 + 24) % 24;
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        chronotype,
        targetWakeHour: wakeHour,
        onboarded: true,
      },
      anchors: createDefaultAnchors(wakeHour, cutoff),
    }));
  };

  const updateProfile = (patch: Partial<SoltideState['profile']>) => {
    triggerHaptic('light');
    setState((prev) => {
      const nextProfile = { ...prev.profile, ...patch };
      if (patch.chronotype && patch.targetWakeHour === undefined) {
        nextProfile.targetWakeHour = CHRONOTYPES[patch.chronotype].defaultWakeHour;
      }
      return { ...prev, profile: nextProfile };
    });
  };

  const toggleAnchor = (id: string) => {
    triggerHaptic('light');
    setState((prev) => ({
      ...prev,
      anchors: prev.anchors.map((a) =>
        a.id === id ? { ...a, completed: !a.completed } : a
      ),
    }));
  };

  const addCaffeineDrink = (drink: Omit<CaffeineDrink, 'id'>) => {
    triggerHaptic('medium');
    setState((prev) => ({
      ...prev,
      drinks: [
        ...prev.drinks,
        { ...drink, id: `drink-${Date.now()}-${Math.random().toString(36).slice(2, 6)}` },
      ].sort((a, b) => a.hour - b.hour),
    }));
  };

  const removeCaffeineDrink = (id: string) => {
    triggerHaptic('light');
    setState((prev) => ({
      ...prev,
      drinks: prev.drinks.filter((d) => d.id !== id),
    }));
  };

  const logSleepRecord = (record: Omit<SleepRecord, 'id'>) => {
    triggerHaptic('success');
    setState((prev) => {
      const existingIdx = prev.sleepHistory.findIndex((s) => s.day === record.day);
      const nextHistory = [...prev.sleepHistory];
      if (existingIdx >= 0) {
        nextHistory[existingIdx] = { ...record, id: nextHistory[existingIdx].id };
      } else {
        nextHistory.push({ ...record, id: `s-${Date.now()}` });
      }
      return { ...prev, sleepHistory: nextHistory.slice(-7) };
    });
  };

  const incrementRituals = () => {
    triggerHaptic('success');
    setState((prev) => ({
      ...prev,
      ritualsCompleted: prev.ritualsCompleted + 1,
    }));
  };

  const activatePro = (plan: 'annual' | 'monthly') => {
    triggerHaptic('success');
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        isPro: true,
        proPlan: plan,
      },
    }));
  };

  const resetDemoState = () => {
    triggerHaptic('medium');
    setState(INITIAL_STATE);
    AsyncStorage.removeItem(STORAGE_KEY).catch(() => {});
  };

  return (
    <SoltideContext.Provider
      value={{
        state,
        hydrated,
        currentHour,
        isSimulatingTime: simulatedHour !== null,
        setSimulatedHour,
        schedule,
        sleepStats,
        bedtimeCaffeineMg,
        todayAlignment,
        completeOnboarding,
        updateProfile,
        toggleAnchor,
        addCaffeineDrink,
        removeCaffeineDrink,
        logSleepRecord,
        incrementRituals,
        activatePro,
        resetDemoState,
        triggerHaptic,
      }}
    >
      {children}
    </SoltideContext.Provider>
  );
}

export function useSoltide(): SoltideContextValue {
  const ctx = useContext(SoltideContext);
  if (!ctx) throw new Error('useSoltide must be used within SoltideProvider');
  return ctx;
}
