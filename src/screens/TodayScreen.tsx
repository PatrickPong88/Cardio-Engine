import React from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Header, Screen } from '../components/Screen';
import { Text } from '../components/Text';
import { MetricCard } from '../components/MetricCard';
import { WorkoutCard } from '../components/WorkoutCard';
import { ZoneChart } from '../components/ZoneChart';
import { useApp } from '../state/AppContext';
import { colors, radii, spacing } from '../theme';

export function TodayScreen({ onStart }: { onStart: () => void }) {
  const { zones, todayWorkout, weekStats, appleHealthConnection } = useApp();
  const zone2 = zones.find((zone) => zone.name === 'zone2');
  const completed = todayWorkout?.status === 'completed';
  const isHiit = todayWorkout?.type === 'hiit';
  const typeLabel = todayWorkout?.type === 'zone2' ? 'Zone 2' : todayWorkout?.type === 'hiit' ? 'HIIT' : 'Recovery';
  const goalLabel = todayWorkout?.type === 'recovery' ? '恢复与适应' : todayWorkout?.targetZone === 'zone2' ? '心率锁定 Zone 2' : '提升摄氧上限';

  return (
    <Screen>
      <Header>
        <Text variant="label">Cardio Engine</Text>
        <Text variant="title">今天的训练</Text>
      </Header>

      <LinearGradient colors={['#111A21', '#0B0F14']} style={styles.hero}>
        <View style={styles.heroTop}>
          <View style={[styles.typeBadge, { backgroundColor: isHiit ? colors.danger : colors.accent }]}>
            <Ionicons name={isHiit ? 'flash' : todayWorkout?.type === 'recovery' ? 'leaf' : 'walk'} size={18} color={colors.background} />
            <Text style={styles.typeText}>{typeLabel}</Text>
          </View>
          <Text variant="caption" style={{ color: completed ? colors.accent : colors.textSecondary }}>
            {completed ? '已完成' : todayWorkout?.scheduledDate ?? '今日'}
          </Text>
        </View>

        <View style={styles.heroBody}>
          <Text variant="display">{todayWorkout?.title ?? '40 分钟快走'}</Text>
          <Text variant="caption">{goalLabel}</Text>
          <Text variant="headline" style={{ color: colors.accent }}>
            {zone2 ? `${zone2.minBpm}-${zone2.maxBpm} bpm` : '目标心率待计算'}
          </Text>
        </View>

        <View style={styles.targetRow}>
          <View>
            <Text variant="label">今日目标</Text>
            <Text variant="section">{todayWorkout?.description ?? '保持 Zone 2，完成比完美更重要。'}</Text>
          </View>
          <View style={styles.durationPill}>
            <Text variant="label">计划</Text>
            <Text variant="headline">{todayWorkout?.durationMinutes ?? 40}分</Text>
          </View>
        </View>

        <Button
          label={completed ? '查看训练' : todayWorkout?.type === 'recovery' ? '进入训练' : '开始训练'}
          icon={completed ? 'checkmark-circle' : 'play'}
          onPress={onStart}
          style={styles.button}
          variant={completed ? 'secondary' : 'primary'}
          size="large"
        />
      </LinearGradient>

      <View style={styles.sectionHeader}>
        <Text variant="section">Weekly Stats</Text>
        <Text variant="caption">本周训练完成情况</Text>
      </View>
      <View style={styles.metrics}>
        <MetricCard compact label="训练次数" value={`${weekStats.completedCount}`} accent={colors.warning} />
        <MetricCard compact label="Zone2 分钟" value={`${weekStats.zone2Minutes}`} />
        <MetricCard compact label="HIIT 次数" value={`${weekStats.hiitCount}`} accent={colors.danger} />
      </View>

      {todayWorkout ? <WorkoutCard workout={todayWorkout} /> : null}
      <ZoneChart zones={zones} />

      <Card>
        <Text variant="headline">引擎原则</Text>
        <Text variant="caption" style={{ marginTop: spacing.sm }}>
          大多数日子保持舒服的 Zone 2。少数日子用 HIIT 拉高上限。你不用计算，照着今天的卡片做即可。
        </Text>
      </Card>

      <Card variant="muted" style={styles.connection}>
        <View>
          <Text variant="label">心率来源</Text>
          <Text variant="headline">Apple Watch</Text>
        </View>
        <Text
          variant="caption"
          style={{ color: appleHealthConnection.status === 'ready' ? colors.accent : colors.warning }}
        >
          {appleHealthConnection.status === 'ready' ? '已准备' : '待连接'}
        </Text>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    borderRadius: radii.xl,
    padding: spacing.lg,
    minHeight: 330,
    justifyContent: 'space-between',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md
  },
  typeBadge: {
    minHeight: 36,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs
  },
  typeText: {
    color: colors.background,
    fontSize: 13,
    fontWeight: '800'
  },
  heroBody: {
    gap: spacing.sm,
    marginTop: spacing.lg
  },
  targetRow: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'flex-end',
    marginTop: spacing.lg
  },
  durationPill: {
    minWidth: 82,
    borderRadius: radii.lg,
    backgroundColor: colors.surfaceGlass,
    padding: spacing.md,
    alignItems: 'center'
  },
  button: {
    marginTop: spacing.lg
  },
  sectionHeader: {
    marginTop: spacing.sm,
    gap: 2
  },
  metrics: {
    flexDirection: 'row',
    gap: spacing.md
  },
  connection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  }
});
