import React from 'react';
import { StyleSheet, View } from 'react-native';

import { HeartRateZone } from '../types';
import { colors, radii, spacing } from '../theme';
import { Card } from './Card';
import { Text } from './Text';

export function ZoneChart({ zones }: { zones: HeartRateZone[] }) {
  return (
    <Card style={styles.card}>
      <Text variant="headline">心率区间</Text>
      <View style={styles.stack}>
        {zones.map((zone) => (
          <View key={zone.name} style={styles.row}>
            <View style={[styles.dot, { backgroundColor: zone.color }]} />
            <View style={styles.labelWrap}>
              <Text style={styles.zoneName}>{zone.name.replace('zone', 'Zone ')}</Text>
              <Text variant="caption">{zone.label}</Text>
            </View>
            <Text style={styles.range}>
              {zone.minBpm}-{zone.maxBpm}
            </Text>
          </View>
        ))}
      </View>
      <View style={styles.bar}>
        {zones.map((zone) => (
          <View key={zone.id} style={[styles.segment, { backgroundColor: zone.color }]} />
        ))}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md
  },
  stack: {
    gap: spacing.sm
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 40
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: radii.pill,
    marginRight: spacing.sm
  },
  labelWrap: {
    flex: 1
  },
  zoneName: {
    fontSize: 15,
    fontWeight: '700'
  },
  range: {
    color: colors.textPrimary,
    fontWeight: '800'
  },
  bar: {
    flexDirection: 'row',
    height: 10,
    borderRadius: radii.pill,
    overflow: 'hidden'
  },
  segment: {
    flex: 1
  }
});
