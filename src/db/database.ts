import * as SQLite from 'expo-sqlite';

import {
  HeartRateZone,
  PlannedWorkout,
  TrainingPlan,
  UserProfile,
  WeeklyPlan,
  WorkoutSession,
  AppleHealthConnection,
  ActiveWorkoutState
} from '../types';
import { addDaysKey, toDateKey } from '../utils/date';

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

function db() {
  if (!dbPromise) dbPromise = SQLite.openDatabaseAsync('cardio-engine.db');
  return dbPromise;
}

async function addColumnIfMissing(database: SQLite.SQLiteDatabase, table: string, definition: string) {
  try {
    await database.execAsync(`ALTER TABLE ${table} ADD COLUMN ${definition};`);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (!message.toLowerCase().includes('duplicate column')) throw error;
  }
}

export async function initDatabase() {
  const database = await db();
  await database.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY NOT NULL,
      age INTEGER NOT NULL,
      gender TEXT NOT NULL,
      heightCm REAL NOT NULL,
      weightKg REAL NOT NULL,
      restingHeartRate INTEGER NOT NULL,
      maxHeartRate INTEGER NOT NULL,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS heart_rate_zones (
      id TEXT PRIMARY KEY NOT NULL,
      userId TEXT NOT NULL,
      name TEXT NOT NULL,
      label TEXT NOT NULL,
      minBpm INTEGER NOT NULL,
      maxBpm INTEGER NOT NULL,
      color TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS training_plans (
      id TEXT PRIMARY KEY NOT NULL,
      userId TEXT NOT NULL,
      goal TEXT NOT NULL,
      startDate TEXT NOT NULL,
      durationWeeks INTEGER NOT NULL,
      createdAt TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS weekly_plans (
      id TEXT PRIMARY KEY NOT NULL,
      planId TEXT NOT NULL,
      weekNumber INTEGER NOT NULL,
      targetMinutes INTEGER NOT NULL,
      zone2Minutes INTEGER NOT NULL,
      hiitSessions INTEGER NOT NULL,
      summary TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS planned_workouts (
      id TEXT PRIMARY KEY NOT NULL,
      planId TEXT NOT NULL,
      weekNumber INTEGER NOT NULL,
      dayIndex INTEGER NOT NULL,
      scheduledDate TEXT NOT NULL DEFAULT '',
      type TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      durationMinutes INTEGER NOT NULL,
      targetZone TEXT,
      intervals TEXT,
      status TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS workout_sessions (
      id TEXT PRIMARY KEY NOT NULL,
      userId TEXT NOT NULL,
      plannedWorkoutId TEXT,
      date TEXT NOT NULL DEFAULT '',
      scheduledDate TEXT,
      type TEXT NOT NULL,
      plannedDurationMinutes INTEGER NOT NULL DEFAULT 0,
      completedStatus TEXT NOT NULL DEFAULT 'completed',
      startedAt TEXT NOT NULL,
      endedAt TEXT NOT NULL,
      durationSeconds INTEGER NOT NULL,
      calories INTEGER NOT NULL,
      averageHeartRate INTEGER NOT NULL,
      maxHeartRate INTEGER NOT NULL,
      zone2Seconds INTEGER NOT NULL,
      zone4And5Seconds INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS app_settings (
      key TEXT PRIMARY KEY NOT NULL,
      value TEXT NOT NULL
    );
  `);
  await addColumnIfMissing(database, 'planned_workouts', "scheduledDate TEXT NOT NULL DEFAULT ''");
  await addColumnIfMissing(database, 'workout_sessions', "date TEXT NOT NULL DEFAULT ''");
  await addColumnIfMissing(database, 'workout_sessions', 'scheduledDate TEXT');
  await addColumnIfMissing(database, 'workout_sessions', 'plannedDurationMinutes INTEGER NOT NULL DEFAULT 0');
  await addColumnIfMissing(database, 'workout_sessions', "completedStatus TEXT NOT NULL DEFAULT 'completed'");
}

export async function getProfile() {
  const database = await db();
  return database.getFirstAsync<UserProfile>('SELECT * FROM users LIMIT 1');
}

export async function saveProfile(profile: UserProfile, zones: HeartRateZone[]) {
  const database = await db();
  await database.runAsync('DELETE FROM users');
  await database.runAsync('DELETE FROM heart_rate_zones');
  await database.runAsync(
    `INSERT INTO users VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    profile.id,
    profile.age,
    profile.gender,
    profile.heightCm,
    profile.weightKg,
    profile.restingHeartRate,
    profile.maxHeartRate,
    profile.createdAt,
    profile.updatedAt
  );
  for (const zone of zones) {
    await database.runAsync(
      `INSERT INTO heart_rate_zones VALUES (?, ?, ?, ?, ?, ?, ?)`,
      zone.id,
      zone.userId,
      zone.name,
      zone.label,
      zone.minBpm,
      zone.maxBpm,
      zone.color
    );
  }
}

export async function getZones(userId: string) {
  const database = await db();
  return database.getAllAsync<HeartRateZone>(
    'SELECT * FROM heart_rate_zones WHERE userId = ? ORDER BY minBpm ASC',
    userId
  );
}

export async function replacePlan(plan: TrainingPlan, weeks: WeeklyPlan[], workouts: PlannedWorkout[]) {
  const database = await db();
  await database.runAsync('DELETE FROM training_plans WHERE userId = ?', plan.userId);
  await database.runAsync('DELETE FROM weekly_plans');
  await database.runAsync('DELETE FROM planned_workouts');
  await database.runAsync(
    `INSERT INTO training_plans VALUES (?, ?, ?, ?, ?, ?)`,
    plan.id,
    plan.userId,
    plan.goal,
    plan.startDate,
    plan.durationWeeks,
    plan.createdAt
  );
  for (const week of weeks) {
    await database.runAsync(
      `INSERT INTO weekly_plans VALUES (?, ?, ?, ?, ?, ?, ?)`,
      week.id,
      week.planId,
      week.weekNumber,
      week.targetMinutes,
      week.zone2Minutes,
      week.hiitSessions,
      week.summary
    );
  }
  for (const workout of workouts) {
    await database.runAsync(
      `INSERT INTO planned_workouts (
        id,
        planId,
        weekNumber,
        dayIndex,
        scheduledDate,
        type,
        title,
        description,
        durationMinutes,
        targetZone,
        intervals,
        status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      workout.id,
      workout.planId,
      workout.weekNumber,
      workout.dayIndex,
      workout.scheduledDate,
      workout.type,
      workout.title,
      workout.description,
      workout.durationMinutes,
      workout.targetZone ?? null,
      workout.intervals ? JSON.stringify(workout.intervals) : null,
      workout.status
    );
  }
}

export async function getPlan(userId: string) {
  const database = await db();
  const plan = await database.getFirstAsync<TrainingPlan>(
    'SELECT * FROM training_plans WHERE userId = ? LIMIT 1',
    userId
  );
  if (!plan) return null;
  const weeks = await database.getAllAsync<WeeklyPlan>(
    'SELECT * FROM weekly_plans WHERE planId = ? ORDER BY weekNumber ASC',
    plan.id
  );
  const rows = await database.getAllAsync<PlannedWorkout & { intervals: string | null }>(
    'SELECT * FROM planned_workouts WHERE planId = ? ORDER BY weekNumber ASC, dayIndex ASC',
    plan.id
  );
  const planStartDate = toDateKey(plan.startDate);
  const workouts = rows.map((row) => ({
    ...row,
    scheduledDate:
      row.scheduledDate || addDaysKey(planStartDate, (row.weekNumber - 1) * 7 + row.dayIndex - 1),
    intervals: row.intervals ? JSON.parse(row.intervals) : undefined
  }));
  return { plan, weeks, workouts };
}

export async function saveWorkoutSession(session: WorkoutSession) {
  const database = await db();
  await database.runAsync(
    `INSERT INTO workout_sessions (
      id,
      userId,
      plannedWorkoutId,
      date,
      scheduledDate,
      type,
      plannedDurationMinutes,
      completedStatus,
      startedAt,
      endedAt,
      durationSeconds,
      calories,
      averageHeartRate,
      maxHeartRate,
      zone2Seconds,
      zone4And5Seconds
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    session.id,
    session.userId,
    session.plannedWorkoutId ?? null,
    session.date,
    session.scheduledDate ?? null,
    session.type,
    session.plannedDurationMinutes,
    session.completedStatus,
    session.startedAt,
    session.endedAt,
    session.durationSeconds,
    session.calories,
    session.averageHeartRate,
    session.maxHeartRate,
    session.zone2Seconds,
    session.zone4And5Seconds
  );
}

export async function updatePlannedWorkoutStatus(id: string, status: PlannedWorkout['status']) {
  const database = await db();
  await database.runAsync('UPDATE planned_workouts SET status = ? WHERE id = ?', status, id);
}

export async function getWorkoutSessions(userId: string) {
  const database = await db();
  const sessions = await database.getAllAsync<WorkoutSession>(
    'SELECT * FROM workout_sessions WHERE userId = ? ORDER BY startedAt ASC',
    userId
  );
  return sessions.map((session) => ({
    ...session,
    date: session.date || toDateKey(session.startedAt),
    scheduledDate: session.scheduledDate || session.date || toDateKey(session.startedAt),
    plannedDurationMinutes: session.plannedDurationMinutes || Math.round(session.durationSeconds / 60),
    completedStatus: session.completedStatus || 'completed'
  }));
}

export async function getAppleHealthConnection() {
  const database = await db();
  const row = await database.getFirstAsync<{ value: string }>(
    'SELECT value FROM app_settings WHERE key = ? LIMIT 1',
    'appleHealthConnection'
  );
  if (!row) {
    return {
      source: 'apple_watch',
      status: 'not_connected'
    } satisfies AppleHealthConnection;
  }
  return JSON.parse(row.value) as AppleHealthConnection;
}

export async function saveAppleHealthConnection(connection: AppleHealthConnection) {
  const database = await db();
  await database.runAsync(
    'INSERT OR REPLACE INTO app_settings (key, value) VALUES (?, ?)',
    'appleHealthConnection',
    JSON.stringify(connection)
  );
}

export async function getActiveWorkoutState() {
  const database = await db();
  const row = await database.getFirstAsync<{ value: string }>(
    'SELECT value FROM app_settings WHERE key = ? LIMIT 1',
    'activeWorkoutState'
  );
  return row ? (JSON.parse(row.value) as ActiveWorkoutState) : null;
}

export async function saveActiveWorkoutState(state: ActiveWorkoutState) {
  const database = await db();
  await database.runAsync(
    'INSERT OR REPLACE INTO app_settings (key, value) VALUES (?, ?)',
    'activeWorkoutState',
    JSON.stringify(state)
  );
}

export async function clearActiveWorkoutState() {
  const database = await db();
  await database.runAsync('DELETE FROM app_settings WHERE key = ?', 'activeWorkoutState');
}
