import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AppState, Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Header, Screen } from '../components/Screen';
import { Text } from '../components/Text';
import { useApp } from '../state/AppContext';
import { estimateCalories, getZone2Cue, getZoneForBpm } from '../services/heartRate';
import { getAppleWatchProviderStatus, getNextAppleWatchReading } from '../services/heartRateProvider';
import { colors, radii, spacing } from '../theme';
import { ActiveWorkoutState, CompletionStatus, TrainingRuntimeState, WorkoutSession, WorkoutType } from '../types';
import { todayKey } from '../utils/date';
import { createId } from '../utils/id';

type HiitPhase = 'warmup' | 'work' | 'recovery' | 'cooldown' | 'done';

export function TrainScreen({ onBackToday }: { onBackToday: () => void }) {
  const {
    profile,
    zones,
    completeWorkout,
    appleHealthConnection,
    todayWorkout,
    planBundle,
    activeWorkoutState,
    saveActiveWorkout,
    clearActiveWorkout
  } = useApp();
  const [type, setType] = useState<WorkoutType>('zone2');
  const [trainingState, setTrainingState] = useState<TrainingRuntimeState>('idle');
  const [lastSummary, setLastSummary] = useState<null | { durationSeconds: number; type: WorkoutType; completionRate: number }>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [seconds, setSeconds] = useState(0);
  const [bpm, setBpm] = useState(118);
  const [samples, setSamples] = useState<number[]>([]);
  const startedAt = useRef<string | null>(null);
  const startedAtMs = useRef<number | null>(null);
  const pausedAtMs = useRef<number | null>(null);
  const accumulatedPausedMs = useRef(0);
  const provider = getAppleWatchProviderStatus();

  const currentZone = useMemo(() => getZoneForBpm(bpm, zones), [bpm, zones]);
  const cue =
    type === 'recovery'
      ? '保持轻松'
      : type === 'zone2'
        ? getZone2Cue(bpm, zones)
        : currentZone.name === 'zone5'
          ? '保持冲刺'
          : '准备下一组';
  const avg = samples.length ? Math.round(samples.reduce((sum, value) => sum + value, 0) / samples.length) : bpm;
  const calories = profile ? estimateCalories(profile.weightKg, seconds, avg) : 0;
  const restoredWorkout = activeWorkoutState?.plannedWorkoutId
    ? planBundle?.workouts.find((workout) => workout.id === activeWorkoutState.plannedWorkoutId)
    : undefined;
  const currentWorkout = restoredWorkout ?? todayWorkout;
  const plannedWorkout = currentWorkout?.planId === 'virtual' ? undefined : currentWorkout ?? undefined;
  const plannedDurationMinutes = currentWorkout?.durationMinutes ?? 0;
  const completionRate = plannedDurationMinutes > 0 ? Math.min(100, Math.round((seconds / (plannedDurationMinutes * 60)) * 100)) : 100;
  const timeLabel = formatDuration(seconds);
  const hiitProgress = getHiitProgress(seconds);

  function calculateElapsedSeconds(now = Date.now()) {
    if (!startedAtMs.current) return 0;
    const activePausedMs =
      trainingState === 'paused' && pausedAtMs.current ? now - pausedAtMs.current : 0;
    const elapsedMs = now - startedAtMs.current - accumulatedPausedMs.current - activePausedMs;
    return Math.max(0, Math.floor(elapsedMs / 1000));
  }

  function syncElapsed(now = Date.now()) {
    setSeconds(calculateElapsedSeconds(now));
  }

  function buildActiveWorkoutState(
    nextState: TrainingRuntimeState,
    elapsed = calculateElapsedSeconds()
  ): ActiveWorkoutState | null {
    if (!startedAtMs.current || nextState === 'idle' || nextState === 'completed') return null;
    return {
      plannedWorkoutId: plannedWorkout?.id,
      type,
      startedAtMs: startedAtMs.current,
      pausedAtMs: pausedAtMs.current,
      accumulatedPausedMs: accumulatedPausedMs.current,
      trainingState: nextState,
      lastElapsedSeconds: elapsed,
      savedAt: new Date().toISOString()
    };
  }

  function persistActiveWorkout(nextState: TrainingRuntimeState, elapsed = calculateElapsedSeconds()) {
    const state = buildActiveWorkoutState(nextState, elapsed);
    if (state) void saveActiveWorkout(state);
  }

  useEffect(() => {
    if (activeWorkoutState) return;
    if (currentWorkout?.type === 'zone2' || currentWorkout?.type === 'hiit') {
      setType(currentWorkout.type);
    } else if (currentWorkout?.type === 'recovery') {
      setType('recovery');
    }
  }, [activeWorkoutState, currentWorkout?.id, currentWorkout?.type]);

  useEffect(() => {
    if (!activeWorkoutState || trainingState !== 'idle') return;
    startedAtMs.current = activeWorkoutState.startedAtMs;
    pausedAtMs.current = activeWorkoutState.pausedAtMs;
    accumulatedPausedMs.current = activeWorkoutState.accumulatedPausedMs;
    startedAt.current = new Date(activeWorkoutState.startedAtMs).toISOString();
    setType(activeWorkoutState.type);
    setTrainingState(activeWorkoutState.trainingState);
    const now = Date.now();
    const activePausedMs =
      activeWorkoutState.trainingState === 'paused' && activeWorkoutState.pausedAtMs
        ? now - activeWorkoutState.pausedAtMs
        : 0;
    const restoredElapsedMs =
      now - activeWorkoutState.startedAtMs - activeWorkoutState.accumulatedPausedMs - activePausedMs;
    setSeconds(Math.max(0, Math.floor(restoredElapsedMs / 1000)));
  }, [activeWorkoutState, trainingState]);

  useEffect(() => {
    if (trainingState !== 'running') return undefined;
    const interval = setInterval(() => {
      const elapsed = calculateElapsedSeconds();
      setSeconds(elapsed);
      if (elapsed % 5 === 0) persistActiveWorkout('running', elapsed);
      setBpm((value) => {
        const reading = getNextAppleWatchReading({
          previousBpm: value,
          elapsedSeconds: elapsed,
          workoutType: type,
          maxHeartRate: profile?.maxHeartRate ?? 180,
          zones
        });
        setSamples((items) => [...items.slice(-240), reading.bpm]);
        return reading.bpm;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [trainingState, profile?.maxHeartRate, type, zones]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        syncElapsed();
      } else if (trainingState === 'running' || trainingState === 'paused') {
        persistActiveWorkout(trainingState);
      }
    });
    return () => subscription.remove();
  });

  function start() {
    setNotice(null);
    startedAt.current = new Date().toISOString();
    startedAtMs.current = Date.now();
    pausedAtMs.current = null;
    accumulatedPausedMs.current = 0;
    setSeconds(0);
    setSamples([]);
    setLastSummary(null);
    setTrainingState('running');
    persistActiveWorkout('running', 0);
  }

  function pause() {
    pausedAtMs.current = Date.now();
    syncElapsed(pausedAtMs.current);
    setTrainingState('paused');
    persistActiveWorkout('paused');
  }

  function resume() {
    setNotice(null);
    if (pausedAtMs.current) {
      const now = Date.now();
      accumulatedPausedMs.current += now - pausedAtMs.current;
      pausedAtMs.current = null;
      setSeconds(calculateElapsedSeconds(now));
    }
    setTrainingState('running');
    persistActiveWorkout('running');
  }

  async function finish() {
    if (!profile) return;
    const finalElapsedSeconds = calculateElapsedSeconds();
    setSeconds(finalElapsedSeconds);
    if (finalElapsedSeconds < 10) {
      setTrainingState('idle');
      setSeconds(0);
      setSamples([]);
      setLastSummary(null);
      startedAtMs.current = null;
      pausedAtMs.current = null;
      accumulatedPausedMs.current = 0;
      await clearActiveWorkout();
      setNotice('训练时间太短，已放弃本次训练');
      return;
    }
    setTrainingState('completed');
    const max = Math.max(...samples, bpm);
    const zone2 = zones.find((zone) => zone.name === 'zone2');
    const zone2Seconds = zone2
      ? samples.filter((value) => value >= zone2.minBpm && value <= zone2.maxBpm).length
      : 0;
    const zone4And5Seconds = samples.filter((value) => ['zone4', 'zone5'].includes(getZoneForBpm(value, zones).name)).length;
    const completedStatus: CompletionStatus =
      type === 'recovery'
        ? 'completed'
        : plannedDurationMinutes > 0 && finalElapsedSeconds < plannedDurationMinutes * 60 * 0.8
          ? 'partial'
          : 'completed';
    const date = todayKey();
    const session: WorkoutSession = {
      id: createId('session'),
      userId: profile.id,
      plannedWorkoutId: plannedWorkout?.id,
      date,
      scheduledDate: todayWorkout?.scheduledDate ?? date,
      type,
      plannedDurationMinutes,
      completedStatus,
      startedAt: startedAt.current ?? new Date().toISOString(),
      endedAt: new Date().toISOString(),
      durationSeconds: finalElapsedSeconds,
      calories,
      averageHeartRate: avg,
      maxHeartRate: max,
      zone2Seconds,
      zone4And5Seconds
    };
    await completeWorkout(session);
    await clearActiveWorkout();
    const finalCompletionRate = plannedDurationMinutes > 0
      ? Math.min(100, Math.round((finalElapsedSeconds / (plannedDurationMinutes * 60)) * 100))
      : 100;
    setLastSummary({ durationSeconds: finalElapsedSeconds, type, completionRate: finalCompletionRate });
  }

  if (trainingState === 'completed' && lastSummary) {
    return (
      <Screen>
        <View style={styles.summaryScreen}>
          <View style={styles.summaryIcon}>
            <Ionicons name="checkmark" size={42} color={colors.background} />
          </View>
          <Text variant="display">训练完成</Text>
          <Text variant="caption">Cardio Engine 已记录本次训练</Text>
          <Text variant="caption" style={styles.summaryFeedback}>{summaryFeedback(lastSummary.type)}</Text>

          <Card variant="hero" style={styles.summaryCard}>
            <SummaryMetric label="完成时长" value={formatDuration(lastSummary.durationSeconds)} />
            <SummaryMetric label="训练类型" value={typeLabel(lastSummary.type)} />
            <SummaryMetric label="完成率" value={`${lastSummary.completionRate}%`} />
          </Card>

          <Button label="回到今日" icon="arrow-back" size="large" variant="secondary" onPress={onBackToday} />
        </View>
      </Screen>
    );
  }

  return (
    <View style={styles.trainRoot}>
      <View style={styles.trainTop}>
        <View>
          <Text variant="label">Training</Text>
          <Text variant="headline">
            {trainingState === 'running'
              ? cue
              : trainingState === 'paused'
                ? '已暂停'
                : todayWorkout?.status === 'completed'
                  ? '今日已完成'
                  : typeLabel(type)}
          </Text>
        </View>
        <View style={styles.source}>
          <Ionicons name="watch-outline" size={16} color={colors.accent} />
          <Text variant="caption">
            {provider.label} · {appleHealthConnection.status === 'ready' ? '已准备' : '待连接'}
          </Text>
        </View>
      </View>

      <View style={styles.modeRow}>
        <Mode active={type === 'zone2'} label="Zone 2" icon="walk" onPress={() => setType('zone2')} />
        <Mode active={type === 'hiit'} label="HIIT" icon="flash" onPress={() => setType('hiit')} />
      </View>

      <View style={styles.timerStage}>
        <Text variant="timer">{timeLabel}</Text>
        <Text variant="caption">{currentWorkout?.scheduledDate ?? todayKey()} · 计划 {plannedDurationMinutes} 分钟 · {completionRate}%</Text>
        {notice ? <Text variant="caption" style={{ color: colors.warning }}>{notice}</Text> : null}
        {type === 'hiit' ? (
          <View style={styles.hiitPanel}>
            <Text variant="label">HIIT 阶段</Text>
            <Text variant="headline">{hiitProgress.label}</Text>
            <Text variant="caption">
              阶段剩余 {formatDuration(hiitProgress.phaseRemainingSeconds)} · 第 {hiitProgress.round} 组 / 8
            </Text>
            <Text variant="caption">
              已用 {formatDuration(seconds)} · 剩余 {formatDuration(hiitProgress.totalRemainingSeconds)}
            </Text>
          </View>
        ) : null}
      </View>

      <View style={styles.heartPanel}>
        <View style={[styles.hrDot, { backgroundColor: currentZone.color }]} />
        <View>
          <Text variant="label">Heart Rate</Text>
          <Text variant="display" style={{ color: currentZone.color }}>
            {bpm} <Text variant="headline" style={{ color: colors.textSecondary }}>bpm</Text>
          </Text>
        </View>
        <View style={styles.zoneBlock}>
          <Text variant="label">Zone</Text>
          <Text variant="section">{currentZone.name.replace('zone', 'Z')}</Text>
        </View>
      </View>

      <View style={styles.trainStats}>
        <Mini label="平均心率" value={`${avg}`} />
        <Mini label="热量" value={`${calories}`} color={colors.warning} />
        <Mini label="提示" value={cue} color={cue === '降低速度' ? colors.warning : colors.accent} />
      </View>

      <View style={styles.bottomControls}>
        {trainingState === 'idle' ? (
          <Button label="开始训练" icon="play" size="large" onPress={start} />
        ) : trainingState === 'running' ? (
          <>
            <Button label="暂停" icon="pause" size="large" variant="secondary" onPress={pause} style={styles.controlButton} />
            <Button label="结束训练" icon="checkmark" size="large" variant="danger" onPress={finish} style={styles.controlButton} />
          </>
        ) : (
          <>
            <Button label="继续" icon="play" size="large" variant="secondary" onPress={resume} style={styles.controlButton} />
            <Button label="结束训练" icon="checkmark" size="large" variant="danger" onPress={finish} style={styles.controlButton} />
          </>
        )}
      </View>
    </View>
  );
}

function formatDuration(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
  const seconds = (totalSeconds % 60).toString().padStart(2, '0');
  return `${minutes}:${seconds}`;
}

function typeLabel(type: WorkoutType) {
  if (type === 'hiit') return 'HIIT';
  if (type === 'recovery') return 'Recovery';
  return 'Zone 2';
}

function summaryFeedback(type: WorkoutType) {
  if (type === 'hiit') {
    return '干得漂亮，这次高强度间歇会刺激最大摄氧量和心脏输出能力。';
  }
  if (type === 'recovery') {
    return '恢复日完成。聪明训练不是每天硬冲，而是让身体持续进步。';
  }
  return '很好，你完成了一次有氧基础训练。长期坚持会提升线粒体效率和脂肪代谢能力。';
}

function getHiitProgress(elapsedSeconds: number): {
  phase: HiitPhase;
  label: string;
  round: number;
  phaseRemainingSeconds: number;
  totalRemainingSeconds: number;
} {
  const warmup = 300;
  const work = 30;
  const recovery = 90;
  const rounds = 8;
  const cooldown = 180;
  const intervalLength = work + recovery;
  const total = warmup + intervalLength * rounds + cooldown;
  const capped = Math.min(elapsedSeconds, total);
  const totalRemainingSeconds = Math.max(0, total - capped);

  if (capped < warmup) {
    return {
      phase: 'warmup',
      label: 'Warm up',
      round: 1,
      phaseRemainingSeconds: warmup - capped,
      totalRemainingSeconds
    };
  }

  const afterWarmup = capped - warmup;
  const intervalsTotal = intervalLength * rounds;
  if (afterWarmup < intervalsTotal) {
    const roundIndex = Math.floor(afterWarmup / intervalLength);
    const insideRound = afterWarmup % intervalLength;
    if (insideRound < work) {
      return {
        phase: 'work',
        label: 'Work',
        round: roundIndex + 1,
        phaseRemainingSeconds: work - insideRound,
        totalRemainingSeconds
      };
    }
    return {
      phase: 'recovery',
      label: 'Recovery',
      round: roundIndex + 1,
      phaseRemainingSeconds: intervalLength - insideRound,
      totalRemainingSeconds
    };
  }

  const insideCooldown = afterWarmup - intervalsTotal;
  if (insideCooldown < cooldown) {
    return {
      phase: 'cooldown',
      label: 'Cool down',
      round: rounds,
      phaseRemainingSeconds: cooldown - insideCooldown,
      totalRemainingSeconds
    };
  }

  return {
    phase: 'done',
    label: 'Done',
    round: rounds,
    phaseRemainingSeconds: 0,
    totalRemainingSeconds: 0
  };
}

function SummaryMetric({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.summaryMetric}>
      <Text variant="label">{label}</Text>
      <Text variant="headline">{value}</Text>
    </View>
  );
}

function Mode({ active, label, icon, onPress }: { active: boolean; label: string; icon: keyof typeof Ionicons.glyphMap; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[styles.mode, active && styles.modeActive]}>
      <Ionicons name={icon} size={18} color={active ? colors.background : colors.textSecondary} />
      <Text style={[styles.modeText, active && styles.modeTextActive]}>{label}</Text>
    </Pressable>
  );
}

function Mini({ label, value, color = colors.textPrimary }: { label: string; value: string; color?: string }) {
  return (
    <Card style={styles.mini}>
      <Text variant="caption">{label}</Text>
      <Text variant="headline" style={{ color }}>{value}</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  trainRoot: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
    justifyContent: 'space-between'
  },
  trainTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.md
  },
  modeRow: {
    flexDirection: 'row',
    gap: spacing.sm
  },
  mode: {
    flex: 1,
    height: 48,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs
  },
  modeActive: {
    backgroundColor: colors.accent
  },
  modeText: {
    color: colors.textSecondary,
    fontWeight: '800'
  },
  modeTextActive: {
    color: colors.background
  },
  timerStage: {
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.xl
  },
  hiitPanel: {
    width: '100%',
    borderRadius: radii.lg,
    backgroundColor: colors.surfaceMuted,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.borderSoft,
    padding: spacing.md,
    alignItems: 'center',
    gap: spacing.xs
  },
  source: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs
  },
  heartPanel: {
    minHeight: 132,
    borderRadius: radii.xl,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.borderSoft,
    padding: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md
  },
  hrDot: {
    width: 12,
    height: 64,
    borderRadius: radii.pill
  },
  zoneBlock: {
    marginLeft: 'auto',
    alignItems: 'flex-end'
  },
  trainStats: {
    flexDirection: 'row',
    gap: spacing.md
  },
  mini: {
    flex: 1,
    minHeight: 94,
    justifyContent: 'space-between'
  },
  bottomControls: {
    flexDirection: 'row',
    gap: spacing.md
  },
  controlButton: {
    flex: 1
  },
  summaryScreen: {
    minHeight: 700,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.lg
  },
  summaryIcon: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center'
  },
  summaryCard: {
    width: '100%',
    gap: spacing.md
  },
  summaryFeedback: {
    textAlign: 'center',
    color: colors.textSecondary
  },
  summaryMetric: {
    minHeight: 60,
    justifyContent: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.borderSoft
  }
});
