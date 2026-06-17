import { colors } from '../theme';
import { HeartRateZone, HeartRateZoneName, UserProfile } from '../types';
import { createId } from '../utils/id';

const zonePercents: Array<[HeartRateZoneName, string, number, number, string]> = [
  ['zone1', '恢复', 0.5, 0.6, colors.zone1],
  ['zone2', '有氧燃脂', 0.6, 0.7, colors.zone2],
  ['zone3', '节奏', 0.7, 0.8, colors.zone3],
  ['zone4', '阈值', 0.8, 0.9, colors.zone4],
  ['zone5', '冲刺', 0.9, 1, colors.zone5]
];

export function calculateMaxHeartRate(age: number) {
  return Math.round(220 - age);
}

export function calculateZones(profile: UserProfile): HeartRateZone[] {
  const reserve = profile.maxHeartRate - profile.restingHeartRate;
  return zonePercents.map(([name, label, min, max, color]) => ({
    id: createId('zone'),
    userId: profile.id,
    name,
    label,
    minBpm: Math.round(profile.restingHeartRate + reserve * min),
    maxBpm: Math.round(profile.restingHeartRate + reserve * max),
    color
  }));
}

export function getZoneForBpm(bpm: number, zones: HeartRateZone[]): HeartRateZone {
  const sorted = [...zones].sort((a, b) => a.minBpm - b.minBpm);
  return (
    sorted.find((zone) => bpm >= zone.minBpm && bpm <= zone.maxBpm) ??
    (bpm < sorted[0].minBpm ? sorted[0] : sorted[sorted.length - 1])
  );
}

export function getZone2Cue(bpm: number, zones: HeartRateZone[]) {
  const zone2 = zones.find((zone) => zone.name === 'zone2');
  if (!zone2) return '保持节奏';
  if (bpm > zone2.maxBpm) return '降低速度';
  if (bpm < zone2.minBpm) return '提高速度';
  return '保持 Zone 2';
}

export function estimateCalories(weightKg: number, durationSeconds: number, averageHeartRate: number) {
  const minutes = durationSeconds / 60;
  const intensity = averageHeartRate < 120 ? 5.2 : averageHeartRate < 145 ? 7.2 : 9.5;
  return Math.round((intensity * 3.5 * weightKg * minutes) / 200);
}
