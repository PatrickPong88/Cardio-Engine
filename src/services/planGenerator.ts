import { PlannedWorkout, TrainingGoal, TrainingPlan, WeeklyPlan } from '../types';
import { addDaysKey, addDaysIso, isoToday, toDateKey } from '../utils/date';
import { createId } from '../utils/id';

const goalConfig: Record<TrainingGoal, { base: number; hiitStart: number; bias: string }> = {
  longevity: { base: 120, hiitStart: 2, bias: '稳定 Zone 2，少量高强度刺激' },
  fat_loss: { base: 140, hiitStart: 2, bias: '提高总有氧时间，控制压力' },
  fitness: { base: 130, hiitStart: 1, bias: '均衡提升耐力和速度' },
  vo2max: { base: 120, hiitStart: 1, bias: '更早加入 HIIT，提高摄氧上限' }
};

const zone2Options = ['快走', '骑车', '椭圆机', '慢跑'];

export function goalLabel(goal: TrainingGoal) {
  return {
    longevity: '健康长寿',
    fat_loss: '减脂',
    fitness: '提升体能',
    vo2max: '提升 VO2 Max'
  }[goal];
}

export function generateTrainingPlan(userId: string, goal: TrainingGoal) {
  const config = goalConfig[goal];
  const createdAt = isoToday();
  const startDate = toDateKey(createdAt);
  const plan: TrainingPlan = {
    id: createId('plan'),
    userId,
    goal,
    startDate,
    durationWeeks: 12,
    createdAt
  };

  const weeks: WeeklyPlan[] = [];
  const workouts: PlannedWorkout[] = [];

  for (let week = 1; week <= 12; week += 1) {
    const deload = week === 4 || week === 8;
    const progression = deload ? 0.88 : 1 + (week - 1) * 0.055;
    const targetMinutes = Math.round(config.base * progression);
    const hiitSessions = week >= config.hiitStart ? (week >= 7 && goal === 'vo2max' ? 2 : 1) : 0;
    const zone2Minutes = targetMinutes - hiitSessions * 18;

    weeks.push({
      id: createId('week'),
      planId: plan.id,
      weekNumber: week,
      targetMinutes,
      zone2Minutes,
      hiitSessions,
      summary: `${config.bias}。本周目标 ${targetMinutes} 分钟。`
    });

    const zone2SessionCount = week < 5 ? 3 : 4;
    const sessionMinutes = Math.max(35, Math.round(zone2Minutes / zone2SessionCount));
    const zone2Days = [1, 3, 5, 6].slice(0, zone2SessionCount);

    zone2Days.forEach((dayIndex, index) => {
      const activity = zone2Options[(week + index) % zone2Options.length];
      const scheduledDate = addDaysKey(startDate, (week - 1) * 7 + dayIndex - 1);
      workouts.push({
        id: createId('workout'),
        planId: plan.id,
        weekNumber: week,
        dayIndex,
        scheduledDate,
        type: 'zone2',
        title: `${sessionMinutes} 分钟 ${activity}`,
        description: `保持能说短句的强度，心率锁定 Zone 2。`,
        durationMinutes: sessionMinutes,
        targetZone: 'zone2',
        status: 'planned'
      });
    });

    if (hiitSessions > 0) {
      const hiitDays = hiitSessions === 2 ? [2, 4] : [2];
      hiitDays.forEach((dayIndex) => {
        const scheduledDate = addDaysKey(startDate, (week - 1) * 7 + dayIndex - 1);
        workouts.push({
          id: createId('workout'),
          planId: plan.id,
          weekNumber: week,
          dayIndex,
          scheduledDate,
          type: 'hiit',
          title: '30秒冲刺 / 90秒恢复 x 8',
          description: '充分热身后完成 8 组，恢复段一定放慢。',
          durationMinutes: 22,
          intervals: [{ workSeconds: 30, recoverySeconds: 90, rounds: 8 }],
          status: 'planned'
        });
      });
    }

    for (let dayIndex = 1; dayIndex <= 7; dayIndex += 1) {
      const hasPlannedWorkout = workouts.some(
        (workout) => workout.weekNumber === week && workout.dayIndex === dayIndex
      );
      if (!hasPlannedWorkout) {
        workouts.push({
          id: createId('workout'),
          planId: plan.id,
          weekNumber: week,
          dayIndex,
          scheduledDate: addDaysKey(startDate, (week - 1) * 7 + dayIndex - 1),
          type: 'recovery',
          title: '恢复日',
          description: '散步、拉伸或完整休息。让心肺适应真正发生。',
          durationMinutes: 0,
          targetZone: 'zone1',
          status: 'planned'
        });
      }
    }
  }

  return { plan, weeks, workouts, startsAt: addDaysIso(0) };
}
