import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Header, Screen } from '../components/Screen';
import { Text } from '../components/Text';
import { healthKitImplementationNote } from '../services/heartRateProvider';
import { useApp } from '../state/AppContext';
import { colors, spacing } from '../theme';

export function ConnectScreen() {
  const { appleHealthConnection, connectAppleHealth } = useApp();
  const ready = appleHealthConnection.status === 'ready';

  return (
    <Screen>
      <Header>
        <Text variant="caption">唯一硬件来源</Text>
        <Text variant="title">Apple Watch</Text>
      </Header>

      <Card style={styles.statusCard}>
        <View style={[styles.watchIcon, ready && styles.watchIconReady]}>
          <Ionicons name="watch-outline" size={34} color={ready ? colors.background : colors.textPrimary} />
        </View>
        <Text variant="headline">{ready ? 'Apple Health 已准备' : '连接 Apple Health'}</Text>
        <Text variant="caption" style={styles.centerText}>
          {ready
            ? '训练时将优先使用 Apple Watch 写入 Apple Health 的心率数据。当前开发构建使用同一接口的模拟心率流。'
            : 'Cardio Engine 只保留 Apple Watch 心率读取。授权后，训练页会从 Apple Health 读取心率样本。'}
        </Text>
        <Button
          label={ready ? '已连接 Apple Watch' : '连接 Apple Watch'}
          icon={ready ? 'checkmark-circle' : 'watch'}
          onPress={connectAppleHealth}
          variant={ready ? 'secondary' : 'primary'}
        />
      </Card>

      <Card style={styles.note}>
        <Text variant="headline">上线边界</Text>
        {healthKitImplementationNote().map((item) => (
          <View key={item} style={styles.noteRow}>
            <View style={styles.dot} />
            <Text variant="caption" style={styles.noteText}>
              {item}
            </Text>
          </View>
        ))}
      </Card>

      <Card style={styles.note}>
        <Text variant="headline">已砍掉</Text>
        <Text variant="caption">
          Garmin、Whoop、蓝牙心率带、Wear OS 和多设备管理都不进入首版。第一版只服务 Apple Watch 用户。
        </Text>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  statusCard: {
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.xl
  },
  watchIcon: {
    width: 86,
    height: 86,
    borderRadius: 43,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border
  },
  watchIconReady: {
    backgroundColor: colors.accent
  },
  centerText: {
    textAlign: 'center'
  },
  note: {
    gap: spacing.md
  },
  noteRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'flex-start'
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.accent,
    marginTop: 6
  },
  noteText: {
    flex: 1
  }
});
