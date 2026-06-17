import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Header, Screen } from '../components/Screen';
import { Text } from '../components/Text';
import { WorkoutCard } from '../components/WorkoutCard';
import { goalLabel } from '../services/planGenerator';
import { useApp } from '../state/AppContext';
import { colors, radii, spacing } from '../theme';
import { TrainingGoal } from '../types';

const goals: TrainingGoal[] = ['longevity', 'fat_loss', 'fitness', 'vo2max'];

export function PlanScreen() {
  const { planBundle, regeneratePlan } = useApp();
  const [selectedWeek, setSelectedWeek] = useState(1);
  const selected = planBundle?.weeks.find((week) => week.weekNumber === selectedWeek);
  const workouts = planBundle?.workouts.filter((workout) => workout.weekNumber === selectedWeek) ?? [];

  return (
    <Screen>
      <Header>
        <Text variant="caption">12 周自适应计划</Text>
        <Text variant="title">{planBundle ? goalLabel(planBundle.plan.goal) : '训练计划'}</Text>
      </Header>

      <View style={styles.goalRow}>
        {goals.map((goal) => (
          <Pressable
            key={goal}
            onPress={() => regeneratePlan(goal)}
            style={[styles.goal, planBundle?.plan.goal === goal && styles.goalActive]}
          >
            <Text style={[styles.goalText, planBundle?.plan.goal === goal && styles.goalTextActive]}>{goalLabel(goal)}</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.weekGrid}>
        {planBundle?.weeks.map((week) => (
          <Pressable
            key={week.id}
            onPress={() => setSelectedWeek(week.weekNumber)}
            style={[styles.weekPill, selectedWeek === week.weekNumber && styles.weekPillActive]}
          >
            <Text style={[styles.weekText, selectedWeek === week.weekNumber && styles.weekTextActive]}>
              W{week.weekNumber}
            </Text>
          </Pressable>
        ))}
      </View>

      {selected ? (
        <Card style={styles.summary}>
          <Text variant="headline">第 {selected.weekNumber} 周</Text>
          <Text variant="caption">{selected.summary}</Text>
          <View style={styles.stats}>
            <Stat label="总时长" value={`${selected.targetMinutes}分`} />
            <Stat label="Zone2" value={`${selected.zone2Minutes}分`} />
            <Stat label="HIIT" value={`${selected.hiitSessions}次`} />
          </View>
        </Card>
      ) : null}

      {workouts.map((workout) => (
        <WorkoutCard key={workout.id} workout={workout} />
      ))}

      <Button label="重新生成当前目标计划" icon="refresh" variant="secondary" onPress={() => planBundle && regeneratePlan(planBundle.plan.goal)} />
    </Screen>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View>
      <Text variant="caption">{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  goalRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm
  },
  goal: {
    paddingHorizontal: spacing.md,
    minHeight: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.pill,
    backgroundColor: colors.surface
  },
  goalActive: {
    backgroundColor: colors.accent
  },
  goalText: {
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: '800'
  },
  goalTextActive: {
    color: colors.background
  },
  weekGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm
  },
  weekPill: {
    width: 48,
    height: 38,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface
  },
  weekPillActive: {
    backgroundColor: colors.textPrimary
  },
  weekText: {
    color: colors.textSecondary,
    fontWeight: '800'
  },
  weekTextActive: {
    color: colors.background
  },
  summary: {
    gap: spacing.md
  },
  stats: {
    flexDirection: 'row',
    justifyContent: 'space-between'
  },
  statValue: {
    marginTop: 4,
    fontSize: 20,
    fontWeight: '800'
  }
});
