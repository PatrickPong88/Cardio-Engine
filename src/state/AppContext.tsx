import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import {
  getPlan,
  getProfile,
  getWorkoutSessions,
  getZones,
  initDatabase,
  replacePlan,
  getAppleHealthConnection,
  getActiveWorkoutState,
  saveProfile,
  saveAppleHealthConnection,
  saveWorkoutSession,
  updatePlannedWorkoutStatus,
  saveActiveWorkoutState,
  clearActiveWorkoutState
} from '../db/database';
import { calculateMaxHeartRate, calculateZones } from '../services/heartRate';
import { generateTrainingPlan } from '../services/planGenerator';
import { buildWeekStats, getTodayWorkoutOrRecovery } from '../services/workoutStats';
import {
  Gender,
  AppleHealthConnection,
  ActiveWorkoutState,
  HeartRateZone,
  PlannedWorkout,
  TrainingGoal,
  TrainingPlan,
  UserProfile,
  WeeklyPlan,
  WeekStats,
  WorkoutSession
} from '../types';
import { isoToday } from '../utils/date';
import { createId } from '../utils/id';

type CreateProfileInput = {
  age: number;
  gender: Gender;
  heightCm: number;
  weightKg: number;
  restingHeartRate: number;
  goal: TrainingGoal;
};

type PlanBundle = {
  plan: TrainingPlan;
  weeks: WeeklyPlan[];
  workouts: PlannedWorkout[];
};

type AppContextValue = {
  hydrated: boolean;
  profile: UserProfile | null;
  zones: HeartRateZone[];
  planBundle: PlanBundle | null;
  sessions: WorkoutSession[];
  appleHealthConnection: AppleHealthConnection;
  todayWorkout: PlannedWorkout | null;
  weekStats: WeekStats;
  activeWorkoutState: ActiveWorkoutState | null;
  createProfile: (input: CreateProfileInput) => Promise<void>;
  regeneratePlan: (goal: TrainingGoal) => Promise<void>;
  addSession: (session: WorkoutSession) => Promise<void>;
  completeWorkout: (session: WorkoutSession) => Promise<void>;
  saveActiveWorkout: (state: ActiveWorkoutState) => Promise<void>;
  clearActiveWorkout: () => Promise<void>;
  connectAppleHealth: () => Promise<void>;
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [zones, setZones] = useState<HeartRateZone[]>([]);
  const [planBundle, setPlanBundle] = useState<PlanBundle | null>(null);
  const [sessions, setSessions] = useState<WorkoutSession[]>([]);
  const [appleHealthConnection, setAppleHealthConnection] = useState<AppleHealthConnection>({
    source: 'apple_watch',
    status: 'not_connected'
  });
  const [activeWorkoutState, setActiveWorkoutState] = useState<ActiveWorkoutState | null>(null);
  const todayWorkout = useMemo(
    () => (planBundle ? getTodayWorkoutOrRecovery(planBundle.workouts) : null),
    [planBundle]
  );
  const weekStats = useMemo(() => buildWeekStats(sessions), [sessions]);

  const refresh = useCallback(async () => {
    const [storedProfile, storedConnection, storedActiveWorkout] = await Promise.all([
      getProfile(),
      getAppleHealthConnection(),
      getActiveWorkoutState()
    ]);
    setAppleHealthConnection(storedConnection);
    setActiveWorkoutState(storedActiveWorkout);
    setProfile(storedProfile ?? null);
    if (!storedProfile) {
      setZones([]);
      setPlanBundle(null);
      setSessions([]);
      return;
    }
    const [storedZones, storedPlan, storedSessions] = await Promise.all([
      getZones(storedProfile.id),
      getPlan(storedProfile.id),
      getWorkoutSessions(storedProfile.id)
    ]);
    setZones(storedZones);
    setPlanBundle(storedPlan);
    setSessions(storedSessions);
  }, []);

  useEffect(() => {
    initDatabase()
      .then(refresh)
      .finally(() => setHydrated(true));
  }, [refresh]);

  const createProfile = useCallback(async (input: CreateProfileInput) => {
    const now = isoToday();
    const nextProfile: UserProfile = {
      id: createId('user'),
      age: input.age,
      gender: input.gender,
      heightCm: input.heightCm,
      weightKg: input.weightKg,
      restingHeartRate: input.restingHeartRate,
      maxHeartRate: calculateMaxHeartRate(input.age),
      createdAt: now,
      updatedAt: now
    };
    const nextZones = calculateZones(nextProfile);
    const generated = generateTrainingPlan(nextProfile.id, input.goal);
    await saveProfile(nextProfile, nextZones);
    await replacePlan(generated.plan, generated.weeks, generated.workouts);
    setProfile(nextProfile);
    setZones(nextZones);
    setPlanBundle({ plan: generated.plan, weeks: generated.weeks, workouts: generated.workouts });
  }, []);

  const regeneratePlan = useCallback(
    async (goal: TrainingGoal) => {
      if (!profile) return;
      const generated = generateTrainingPlan(profile.id, goal);
      await replacePlan(generated.plan, generated.weeks, generated.workouts);
      setPlanBundle({ plan: generated.plan, weeks: generated.weeks, workouts: generated.workouts });
    },
    [profile]
  );

  const addSession = useCallback(async (session: WorkoutSession) => {
    await saveWorkoutSession(session);
    setSessions((current) => [...current, session]);
  }, []);

  const completeWorkout = useCallback(async (session: WorkoutSession) => {
    await saveWorkoutSession(session);
    await clearActiveWorkoutState();
    setActiveWorkoutState(null);
    if (session.plannedWorkoutId) {
      const plannedStatus = session.completedStatus;
      await updatePlannedWorkoutStatus(session.plannedWorkoutId, plannedStatus);
      setPlanBundle((current) => {
        if (!current) return current;
        return {
          ...current,
          workouts: current.workouts.map((workout) =>
            workout.id === session.plannedWorkoutId
              ? { ...workout, status: plannedStatus }
              : workout
          )
        };
      });
    }
    setSessions((current) => [...current, session]);
  }, []);

  const saveActiveWorkout = useCallback(async (state: ActiveWorkoutState) => {
    await saveActiveWorkoutState(state);
    setActiveWorkoutState(state);
  }, []);

  const clearActiveWorkout = useCallback(async () => {
    await clearActiveWorkoutState();
    setActiveWorkoutState(null);
  }, []);

  const connectAppleHealth = useCallback(async () => {
    const connection: AppleHealthConnection = {
      source: 'apple_watch',
      status: 'ready',
      authorizedAt: isoToday(),
      lastSyncAt: isoToday()
    };
    await saveAppleHealthConnection(connection);
    setAppleHealthConnection(connection);
  }, []);

  const value = useMemo(
    () => ({
      hydrated,
      profile,
      zones,
      planBundle,
      sessions,
      appleHealthConnection,
      todayWorkout,
      weekStats,
      activeWorkoutState,
      createProfile,
      regeneratePlan,
      addSession,
      completeWorkout,
      saveActiveWorkout,
      clearActiveWorkout,
      connectAppleHealth
    }),
    [
      hydrated,
      profile,
      zones,
      planBundle,
      sessions,
      appleHealthConnection,
      todayWorkout,
      weekStats,
      activeWorkoutState,
      createProfile,
      regeneratePlan,
      addSession,
      completeWorkout,
      saveActiveWorkout,
      clearActiveWorkout,
      connectAppleHealth
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used inside AppProvider');
  return context;
}
