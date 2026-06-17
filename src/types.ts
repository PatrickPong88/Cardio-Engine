export type Gender = 'male' | 'female' | 'other';
export type TrainingGoal = 'longevity' | 'fat_loss' | 'fitness' | 'vo2max';
export type HeartRateZoneName = 'zone1' | 'zone2' | 'zone3' | 'zone4' | 'zone5';
export type WorkoutType = 'zone2' | 'hiit' | 'recovery';
export type WorkoutStatus = 'planned' | 'completed' | 'partial' | 'skipped';
export type CompletionStatus = 'completed' | 'partial' | 'skipped';
export type TrainingRuntimeState = 'idle' | 'running' | 'paused' | 'completed';
export type HeartRateSourceType = 'apple_watch';
export type ConnectionStatus = 'not_connected' | 'ready' | 'unavailable';

export type UserProfile = {
  id: string;
  age: number;
  gender: Gender;
  heightCm: number;
  weightKg: number;
  restingHeartRate: number;
  maxHeartRate: number;
  createdAt: string;
  updatedAt: string;
};

export type HeartRateZone = {
  id: string;
  userId: string;
  name: HeartRateZoneName;
  label: string;
  minBpm: number;
  maxBpm: number;
  color: string;
};

export type HIITInterval = {
  workSeconds: number;
  recoverySeconds: number;
  rounds: number;
};

export type TrainingPlan = {
  id: string;
  userId: string;
  goal: TrainingGoal;
  startDate: string;
  durationWeeks: number;
  createdAt: string;
};

export type WeeklyPlan = {
  id: string;
  planId: string;
  weekNumber: number;
  targetMinutes: number;
  zone2Minutes: number;
  hiitSessions: number;
  summary: string;
};

export type PlannedWorkout = {
  id: string;
  planId: string;
  weekNumber: number;
  dayIndex: number;
  scheduledDate: string;
  type: WorkoutType;
  title: string;
  description: string;
  durationMinutes: number;
  targetZone?: HeartRateZoneName;
  intervals?: HIITInterval[];
  status: WorkoutStatus;
};

export type WorkoutSession = {
  id: string;
  userId: string;
  plannedWorkoutId?: string;
  date: string;
  scheduledDate?: string;
  type: WorkoutType;
  plannedDurationMinutes: number;
  completedStatus: CompletionStatus;
  startedAt: string;
  endedAt: string;
  durationSeconds: number;
  calories: number;
  averageHeartRate: number;
  maxHeartRate: number;
  zone2Seconds: number;
  zone4And5Seconds: number;
};

export type HeartRateSample = {
  id: string;
  sessionId: string;
  timestamp: string;
  bpm: number;
  zone: HeartRateZoneName;
};

export type WeeklyProgress = {
  id: string;
  userId: string;
  weekStartDate: string;
  totalTrainingMinutes: number;
  zone2Minutes: number;
  hiitCount: number;
  estimatedVo2Max: number;
  cardioScore: number;
};

export type EducationArticle = {
  id: string;
  title: string;
  subtitle: string;
  category: 'zone2' | 'hiit' | 'vo2max' | 'mitochondria';
  readTimeMinutes: number;
  content: string;
};

export type AppleHealthConnection = {
  source: HeartRateSourceType;
  status: ConnectionStatus;
  authorizedAt?: string;
  lastSyncAt?: string;
};

export type WeekStats = {
  completedCount: number;
  zone2Minutes: number;
  hiitCount: number;
};

export type ActiveWorkoutState = {
  plannedWorkoutId?: string;
  type: WorkoutType;
  startedAtMs: number;
  pausedAtMs: number | null;
  accumulatedPausedMs: number;
  trainingState: TrainingRuntimeState;
  lastElapsedSeconds: number;
  savedAt: string;
};
