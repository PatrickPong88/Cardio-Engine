import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { PlannedWorkout } from '../types';
import { colors, spacing } from '../theme';
import { Card } from './Card';
import { Text } from './Text';

export function WorkoutCard({ workout }: { workout: PlannedWorkout }) {
  const isHiit = workout.type === 'hiit';
  const completed = workout.status === 'completed';
  return (
    <Card style={styles.card}>
      <View style={[styles.icon, { backgroundColor: isHiit ? colors.danger : colors.accent }]}>
        <Ionicons name={completed ? 'checkmark' : isHiit ? 'flash' : workout.type === 'recovery' ? 'leaf' : 'walk'} size={18} color={colors.background} />
      </View>
      <View style={styles.body}>
        <Text style={styles.title}>{workout.title}</Text>
        <Text variant="caption">{workout.scheduledDate} · {completed ? '已完成' : workout.description}</Text>
      </View>
      <Text style={styles.minutes}>{workout.durationMinutes} 分</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md
  },
  icon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center'
  },
  body: {
    flex: 1,
    gap: 3
  },
  title: {
    fontWeight: '800'
  },
  minutes: {
    color: colors.textSecondary,
    fontWeight: '800'
  }
});
