import React from 'react';
import { Pressable, StyleSheet, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { colors, radii, spacing } from '../theme';
import { Text } from './Text';

type Props = {
  label: string;
  onPress: () => void;
  icon?: keyof typeof Ionicons.glyphMap;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'regular' | 'large';
  style?: ViewStyle;
};

export function Button({ label, onPress, icon, variant = 'primary', size = 'regular', style }: Props) {
  const foreground = variant === 'primary' ? colors.background : colors.textPrimary;
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.base, styles[size], styles[variant], pressed && styles.pressed, style]}>
      {icon ? <Ionicons name={icon} size={size === 'large' ? 22 : 19} color={foreground} /> : null}
      <Text style={[styles.label, variant === 'primary' && styles.primaryLabel]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg
  },
  regular: {
    minHeight: 52
  },
  large: {
    minHeight: 64,
    paddingHorizontal: spacing.xl
  },
  primary: {
    backgroundColor: colors.accent
  },
  secondary: {
    backgroundColor: colors.surfaceElevated,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border
  },
  ghost: {
    backgroundColor: 'transparent'
  },
  danger: {
    backgroundColor: colors.danger
  },
  pressed: {
    opacity: 0.72,
    transform: [{ scale: 0.99 }]
  },
  label: {
    fontSize: 16,
    fontWeight: '700'
  },
  primaryLabel: {
    color: colors.background
  }
});
