import React, { useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Header, Screen } from '../components/Screen';
import { Text } from '../components/Text';
import { useApp } from '../state/AppContext';
import { colors, radii, spacing } from '../theme';
import { Gender, TrainingGoal } from '../types';

const goals: Array<{ value: TrainingGoal; label: string }> = [
  { value: 'longevity', label: '健康长寿' },
  { value: 'fat_loss', label: '减脂' },
  { value: 'fitness', label: '提升体能' },
  { value: 'vo2max', label: '提升 VO2 Max' }
];

const genders: Array<{ value: Gender; label: string }> = [
  { value: 'male', label: '男' },
  { value: 'female', label: '女' },
  { value: 'other', label: '其他' }
];

export function OnboardingScreen() {
  const { createProfile } = useApp();
  const [age, setAge] = useState('42');
  const [gender, setGender] = useState<Gender>('male');
  const [heightCm, setHeightCm] = useState('172');
  const [weightKg, setWeightKg] = useState('72');
  const [restingHeartRate, setRestingHeartRate] = useState('62');
  const [goal, setGoal] = useState<TrainingGoal>('longevity');

  const valid = useMemo(
    () => [age, heightCm, weightKg, restingHeartRate].every((value) => Number(value) > 0),
    [age, heightCm, weightKg, restingHeartRate]
  );

  async function submit() {
    if (!valid) return;
    await createProfile({
      age: Number(age),
      gender,
      heightCm: Number(heightCm),
      weightKg: Number(weightKg),
      restingHeartRate: Number(restingHeartRate),
      goal
    });
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
      <Screen>
        <Header>
          <LinearGradient colors={['#45E6A4', '#5AC8FA']} style={styles.engine} />
          <Text variant="title">Cardio Engine</Text>
          <Text variant="caption">输入一次基础信息，APP 自动安排 12 周心肺训练。</Text>
        </Header>

        <Card style={styles.form}>
          <View style={styles.grid}>
            <Field label="年龄" value={age} onChangeText={setAge} suffix="岁" />
            <Field label="身高" value={heightCm} onChangeText={setHeightCm} suffix="cm" />
            <Field label="体重" value={weightKg} onChangeText={setWeightKg} suffix="kg" />
            <Field label="静息心率" value={restingHeartRate} onChangeText={setRestingHeartRate} suffix="bpm" />
          </View>
          <Text variant="caption">性别</Text>
          <View style={styles.segment}>
            {genders.map((item) => (
              <Chip key={item.value} active={gender === item.value} label={item.label} onPress={() => setGender(item.value)} />
            ))}
          </View>
          <Text variant="caption">首个训练目标</Text>
          <View style={styles.goalGrid}>
            {goals.map((item) => (
              <Chip key={item.value} active={goal === item.value} label={item.label} onPress={() => setGoal(item.value)} />
            ))}
          </View>
        </Card>

        <Button label="生成我的 12 周计划" icon="sparkles" onPress={submit} />
      </Screen>
    </KeyboardAvoidingView>
  );
}

function Field({
  label,
  value,
  suffix,
  onChangeText
}: {
  label: string;
  value: string;
  suffix: string;
  onChangeText: (value: string) => void;
}) {
  return (
    <View style={styles.field}>
      <Text variant="caption">{label}</Text>
      <View style={styles.inputWrap}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          keyboardType="number-pad"
          style={styles.input}
          placeholderTextColor={colors.textMuted}
        />
        <Text variant="caption">{suffix}</Text>
      </View>
    </View>
  );
}

function Chip({ active, label, onPress }: { active: boolean; label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[styles.chip, active && styles.chipActive]}>
      <Text style={[styles.chipLabel, active && styles.chipLabelActive]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1
  },
  engine: {
    width: 58,
    height: 58,
    borderRadius: 18,
    marginBottom: spacing.md
  },
  form: {
    gap: spacing.md
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm
  },
  field: {
    width: '48%',
    gap: spacing.xs
  },
  inputWrap: {
    height: 52,
    borderRadius: radii.sm,
    backgroundColor: colors.surfaceElevated,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.xs
  },
  input: {
    flex: 1,
    color: colors.textPrimary,
    fontSize: 20,
    fontWeight: '800',
    padding: 0
  },
  segment: {
    flexDirection: 'row',
    gap: spacing.sm
  },
  goalGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm
  },
  chip: {
    minHeight: 40,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceElevated,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center'
  },
  chipActive: {
    backgroundColor: colors.accent
  },
  chipLabel: {
    color: colors.textSecondary,
    fontSize: 14,
    fontWeight: '700'
  },
  chipLabelActive: {
    color: colors.background
  }
});
