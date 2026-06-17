import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { colors, spacing } from '../theme';
import { Text } from './Text';

type Props = {
  title: string;
  values: number[];
  suffix?: string;
  color?: string;
};

export function LineChart({ title, values, suffix = '', color = colors.accent }: Props) {
  const width = 304;
  const height = 150;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const spread = Math.max(1, max - min);
  const points = values.map((value, index) => {
    const x = values.length === 1 ? width / 2 : (index / (values.length - 1)) * width;
    const y = height - ((value - min) / spread) * (height - 22) - 11;
    return { x, y, value };
  });
  const path = points.map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`).join(' ');
  const latest = values[values.length - 1] ?? 0;

  return (
    <View style={styles.wrap}>
      <View style={styles.header}>
        <Text variant="headline">{title}</Text>
        <Text variant="headline" style={{ color }}>
          {latest}
          {suffix}
        </Text>
      </View>
      <Svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`}>
        <Path d={path} stroke={color} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        {points.map((point, index) => (
          <Circle key={`${point.x}-${index}`} cx={point.x} cy={point.y} r={4.5} fill={colors.background} stroke={color} strokeWidth={3} />
        ))}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.md
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  }
});
