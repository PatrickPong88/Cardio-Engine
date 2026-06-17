import React from 'react';
import { StyleSheet, View, ViewProps } from 'react-native';

import { colors, radii, spacing } from '../theme';

type Props = ViewProps & {
  variant?: 'default' | 'elevated' | 'muted' | 'hero';
};

export function Card({ style, variant = 'default', ...props }: Props) {
  return <View {...props} style={[styles.card, styles[variant], style]} />;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: spacing.md
  },
  default: {},
  elevated: {
    backgroundColor: colors.surfaceElevated,
    borderColor: colors.borderSoft
  },
  muted: {
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.borderSoft
  },
  hero: {
    borderRadius: radii.xl,
    padding: spacing.lg,
    backgroundColor: colors.surfaceElevated,
    borderColor: colors.borderSoft
  }
});
