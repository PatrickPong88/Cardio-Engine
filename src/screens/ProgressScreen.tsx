import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { Card } from '../components/Card';
import { Header, Screen } from '../components/Screen';
import { Text } from '../components/Text';
import { LineChart } from '../components/LineChart';
import { MetricCard } from '../components/MetricCard';
import { buildWeeklyProgress, demoProgress } from '../services/progress';
import { useApp } from '../state/AppContext';
import { colors, spacing } from '../theme';

export function ProgressScreen() {
  const { profile, sessions } = useApp();
  const progress = useMemo(() => {
    if (!profile) return [];
    const actual = buildWeeklyProgress(profile.id, sessions);
    return actual.length >= 2 ? actual : demoProgress(profile.id);
  }, [profile, sessions]);

  const latest = progress[progress.length - 1];
  const recentSessions = [...sessions]
    .sort((a, b) => b.startedAt.localeCompare(a.startedAt))
    .slice(0, 7);

  return (
    <Screen>
      <Header>
        <Text variant="caption">心肺能力成长曲线</Text>
        <Text variant="title">VO2 Max 趋势</Text>
      </Header>

      <Card>
        <LineChart
          title="估算 VO2 Max"
          values={progress.map((item) => item.estimatedVo2Max)}
          color={colors.accent}
        />
      </Card>

      <View style={styles.metrics}>
        <MetricCard label="本周训练" value={`${latest?.totalTrainingMinutes ?? 0}分`} accent={colors.accentBlue} />
        <MetricCard label="Zone2" value={`${latest?.zone2Minutes ?? 0}分`} />
      </View>
      <View style={styles.metrics}>
        <MetricCard label="HIIT" value={`${latest?.hiitCount ?? 0}次`} accent={colors.danger} />
        <MetricCard label="心肺分" value={`${latest?.cardioScore ?? 0}`} accent={colors.warning} />
      </View>

      <Card>
        <LineChart title="Zone 2 累积" values={progress.map((item) => item.zone2Minutes)} suffix="分" color={colors.accentBlue} />
      </Card>

      <Card style={styles.note}>
        <Text variant="headline">趋势解读</Text>
        <Text variant="caption">
          曲线来自训练时长、Zone2 时间和 HIIT 次数的本地估算。真实 VO2 Max 可在后续版本优先读取 Apple Health，本 APP 用它帮助你观察方向。
        </Text>
      </Card>

      <Card style={styles.note}>
        <Text variant="headline">最近 7 次训练</Text>
        {recentSessions.length === 0 ? (
          <Text variant="caption">完成一次训练后，这里会显示记录。</Text>
        ) : (
          recentSessions.map((session) => (
            <View key={session.id} style={styles.historyRow}>
              <View>
                <Text style={styles.historyType}>{session.type === 'zone2' ? 'Zone 2' : session.type === 'hiit' ? 'HIIT' : 'Recovery'}</Text>
                <Text variant="caption">{session.date}</Text>
              </View>
              <View style={styles.historyMeta}>
                <Text style={styles.historyType}>{Math.round(session.durationSeconds / 60)}分</Text>
                <Text variant="caption">{session.completedStatus}</Text>
              </View>
            </View>
          ))
        )}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  metrics: {
    flexDirection: 'row',
    gap: spacing.md
  },
  note: {
    gap: spacing.sm
  },
  historyRow: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.borderSoft
  },
  historyType: {
    fontWeight: '800'
  },
  historyMeta: {
    alignItems: 'flex-end'
  }
});
