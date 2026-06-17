import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Modal, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { AppProvider, useApp } from './src/state/AppContext';
import { OnboardingScreen } from './src/screens/OnboardingScreen';
import { TodayScreen } from './src/screens/TodayScreen';
import { PlanScreen } from './src/screens/PlanScreen';
import { TrainScreen } from './src/screens/TrainScreen';
import { ProgressScreen } from './src/screens/ProgressScreen';
import { LearnScreen } from './src/screens/LearnScreen';
import { ConnectScreen } from './src/screens/ConnectScreen';
import { Text } from './src/components/Text';
import { colors, spacing } from './src/theme';

type TabKey = 'today' | 'plan' | 'train' | 'progress' | 'connect' | 'learn';

const tabs: Array<{ key: TabKey; label: string; icon: keyof typeof Ionicons.glyphMap }> = [
  { key: 'today', label: '今日', icon: 'pulse-outline' },
  { key: 'plan', label: '计划', icon: 'calendar-outline' },
  { key: 'train', label: '训练', icon: 'play-circle-outline' },
  { key: 'progress', label: '趋势', icon: 'analytics-outline' },
  { key: 'connect', label: '连接', icon: 'watch-outline' },
  { key: 'learn', label: '学习', icon: 'library-outline' }
];

function Shell() {
  const { hydrated, profile, activeWorkoutState, clearActiveWorkout } = useApp();
  const [activeTab, setActiveTab] = useState<TabKey>('today');
  const [restorePromptDismissed, setRestorePromptDismissed] = useState(false);

  useEffect(() => {
    if (!profile) setActiveTab('today');
  }, [profile]);

  const screen = useMemo(() => {
    if (!profile) return <OnboardingScreen />;
    if (activeTab === 'today') return <TodayScreen onStart={() => setActiveTab('train')} />;
    if (activeTab === 'plan') return <PlanScreen />;
    if (activeTab === 'train') return <TrainScreen onBackToday={() => setActiveTab('today')} />;
    if (activeTab === 'progress') return <ProgressScreen />;
    if (activeTab === 'connect') return <ConnectScreen />;
    return <LearnScreen />;
  }, [activeTab, profile]);

  if (!hydrated) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.accent} />
        <Text variant="caption" style={{ marginTop: spacing.md }}>
          正在启动 Cardio Engine
        </Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <StatusBar style="light" />
      <View style={styles.screen}>{screen}</View>
      {profile && activeWorkoutState && activeTab !== 'train' && !restorePromptDismissed ? (
        <Modal transparent animationType="fade" visible>
          <View style={styles.modalBackdrop}>
            <View style={styles.modalCard}>
              <Text variant="headline">检测到未完成训练</Text>
              <Text variant="caption">是否继续上一次训练？</Text>
              <View style={styles.modalActions}>
                <Text
                  onPress={async () => {
                    await clearActiveWorkout();
                    setRestorePromptDismissed(true);
                  }}
                  style={styles.modalSecondary}
                >
                  放弃训练
                </Text>
                <Text
                  onPress={() => {
                    setRestorePromptDismissed(true);
                    setActiveTab('train');
                  }}
                  style={styles.modalPrimary}
                >
                  继续训练
                </Text>
              </View>
            </View>
          </View>
        </Modal>
      ) : null}
      {profile ? (
        <View style={styles.tabBar}>
          {tabs.map((tab) => {
            const focused = activeTab === tab.key;
            return (
              <Text
                key={tab.key}
                onPress={() => setActiveTab(tab.key)}
                style={[styles.tabItem, focused && styles.tabItemActive]}
              >
                <Ionicons
                  name={tab.icon}
                  size={22}
                  color={focused ? colors.textPrimary : colors.textMuted}
                />
                {'\n'}
                <Text style={[styles.tabLabel, focused && styles.tabLabelActive]}>{tab.label}</Text>
              </Text>
            );
          })}
        </View>
      ) : null}
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <Shell />
      </AppProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background
  },
  screen: {
    flex: 1
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background
  },
  tabBar: {
    flexDirection: 'row',
    borderTopColor: colors.border,
    borderTopWidth: StyleSheet.hairlineWidth,
    backgroundColor: colors.surfaceGlass,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs
  },
  tabItem: {
    flex: 1,
    textAlign: 'center',
    color: colors.textMuted,
    fontSize: 11,
    lineHeight: 20
  },
  tabItemActive: {
    color: colors.textPrimary
  },
  tabLabel: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '600'
  },
  tabLabelActive: {
    color: colors.textPrimary
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.72)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg
  },
  modalCard: {
    width: '100%',
    borderRadius: 22,
    backgroundColor: colors.surfaceElevated,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md
  },
  modalActions: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.sm
  },
  modalSecondary: {
    flex: 1,
    minHeight: 48,
    borderRadius: 24,
    textAlign: 'center',
    textAlignVertical: 'center',
    paddingTop: 14,
    color: colors.textPrimary,
    backgroundColor: colors.surface
  },
  modalPrimary: {
    flex: 1,
    minHeight: 48,
    borderRadius: 24,
    textAlign: 'center',
    textAlignVertical: 'center',
    paddingTop: 14,
    color: colors.background,
    fontWeight: '800',
    backgroundColor: colors.accent
  }
});
