import { WeeklyProgress, WorkoutSession } from '../types';
import { weekStart } from '../utils/date';
import { createId } from '../utils/id';

export function buildWeeklyProgress(userId: string, sessions: WorkoutSession[]): WeeklyProgress[] {
  const byWeek = new Map<string, WorkoutSession[]>();
  sessions.forEach((session) => {
    const key = weekStart(new Date(session.startedAt));
    byWeek.set(key, [...(byWeek.get(key) ?? []), session]);
  });

  return Array.from(byWeek.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([week, items], index) => {
      const totalTrainingMinutes = Math.round(
        items.reduce((sum, item) => sum + item.durationSeconds, 0) / 60
      );
      const zone2Minutes = Math.round(items.reduce((sum, item) => sum + item.zone2Seconds, 0) / 60);
      const hiitCount = items.filter((item) => item.type === 'hiit').length;
      const cardioScore = Math.min(100, 52 + zone2Minutes * 0.12 + hiitCount * 5 + index * 1.2);
      const estimatedVo2Max = Number((30 + cardioScore * 0.22).toFixed(1));

      return {
        id: createId('progress'),
        userId,
        weekStartDate: week,
        totalTrainingMinutes,
        zone2Minutes,
        hiitCount,
        estimatedVo2Max,
        cardioScore: Math.round(cardioScore)
      };
    });
}

export function demoProgress(userId: string): WeeklyProgress[] {
  return Array.from({ length: 8 }).map((_, index) => ({
    id: createId('progress'),
    userId,
    weekStartDate: weekStart(new Date(Date.now() - (7 - index) * 86400000 * 7)),
    totalTrainingMinutes: 90 + index * 16,
    zone2Minutes: 72 + index * 13,
    hiitCount: index > 1 ? 1 + (index > 5 ? 1 : 0) : 0,
    estimatedVo2Max: Number((36 + index * 0.8).toFixed(1)),
    cardioScore: 58 + index * 4
  }));
}
