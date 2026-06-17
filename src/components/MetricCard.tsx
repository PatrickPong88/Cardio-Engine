import React from 'react';
import { StyleSheet } from 'react-native';

import { colors } from '../theme';
import { Card } from './Card';
import { Text } from './Text';

type Props = {
  label: string;
  value: string;
  accent?: string;
  compact?: boolean;
};

export function MetricCard({ label, value, accent = colors.accent, compact = false }: Props) {
  return (
    <Card variant="muted" style={[styles.card, compact && styles.compact]}>
      <Text variant="label">{label}</Text>
      <Text variant={compact ? 'headline' : 'section'} style={{ color: accent, marginTop: 8 }}>
        {value}
      </Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minHeight: 92,
    justifyContent: 'space-between'
  },
  compact: {
    minHeight: 78,
    padding: 14
  }
});
