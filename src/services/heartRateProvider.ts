import { HeartRateZone, WorkoutType } from '../types';

export type HeartRateReading = {
  bpm: number;
  timestamp: string;
  source: 'apple_watch';
  mode: 'development_mock' | 'healthkit';
};

type NextReadingInput = {
  previousBpm: number;
  elapsedSeconds: number;
  workoutType: WorkoutType;
  maxHeartRate: number;
  zones: HeartRateZone[];
};

export function getAppleWatchProviderStatus() {
  return {
    source: 'apple_watch' as const,
    mode: 'development_mock' as const,
    label: 'Apple Watch',
    detail: '开发构建中预留 Apple HealthKit 接口，当前使用本地模拟心率流。'
  };
}

export function getNextAppleWatchReading(input: NextReadingInput): HeartRateReading {
  const zone2 = input.zones.find((zone) => zone.name === 'zone2');
  const hiitWork = input.elapsedSeconds % 120 < 30;
  const target =
    input.workoutType === 'zone2'
      ? zone2
        ? Math.round((zone2.minBpm + zone2.maxBpm) / 2)
        : 124
      : input.workoutType === 'hiit'
        ? hiitWork
          ? Math.round(input.maxHeartRate * 0.9)
          : 116
        : 96;
  const drift = Math.round((target - input.previousBpm) * 0.16 + (Math.random() * 6 - 3));
  const bpm = Math.max(82, Math.min(input.maxHeartRate, input.previousBpm + drift));

  return {
    bpm,
    timestamp: new Date().toISOString(),
    source: 'apple_watch',
    mode: 'development_mock'
  };
}

export function healthKitImplementationNote() {
  return [
    '上线 iOS 版需要添加 HealthKit entitlement。',
    '训练页将从 HKQuantityTypeIdentifier.heartRate 读取 Apple Watch 写入的心率样本。',
    '当前 Expo Go 无法直接访问 HealthKit，需使用 Expo development build 或原生 iOS target。'
  ];
}
