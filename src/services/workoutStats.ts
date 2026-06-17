import { PlannedWorkout, WeekStats, WorkoutSession } from '../types';
import { todayKey, weekEndKey, weekStartKey } from '../utils/date';

export function getTodayWorkout(workouts: PlannedWorkout[], dateKey = todayKey()) {
  return workouts.find((workout) => workout.scheduledDate === dateKey);
}

export function buildRecoveryWorkout(dateKey = todayKey()): PlannedWorkout {
  return {
    id: `recovery_${dateKey}`,
    planId: 'virtual',
    weekNumber: 0,
    dayIndex: 0,
    scheduledDate: dateKey,
    type: 'recovery',
    title: '恢复日',
    description: '今天没有计划训练。散步、拉伸或完整休息都可以。',
    durationMinutes: 0,
    targetZone: 'zone1',
    status: 'planned'
  };
}

export function getTodayWorkoutOrRecovery(workouts: PlannedWorkout[], dateKey = todayKey()) {
  return getTodayWorkout(workouts, dateKey) ?? buildRecoveryWorkout(dateKey);
}

export function buildWeekStats(sessions: WorkoutSession[], date = new Date()): WeekStats {
  const start = weekStartKey(date);
  const end = weekEndKey(date);
  const weekSessions = sessions.filter((session) => session.date >= start && session.date <= end);

  return {
    completedCount: weekSessions.filter((session) => session.completedStatus === 'completed').length,
    zone2Minutes: Math.round(weekSessions.reduce((sum, session) => sum + session.zone2Seconds, 0) / 60),
    hiitCount: weekSessions.filter((session) => session.type === 'hiit' && session.completedStatus === 'completed').length
  };
}
