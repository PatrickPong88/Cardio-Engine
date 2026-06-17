import React from 'react';
import { Text as RNText, TextProps, StyleSheet } from 'react-native';

import { colors } from '../theme';

type Props = TextProps & {
  variant?: 'display' | 'title' | 'headline' | 'section' | 'body' | 'caption' | 'label' | 'metric' | 'timer';
};

export function Text({ style, variant = 'body', ...props }: Props) {
  return <RNText {...props} style={[styles.base, styles[variant], style]} />;
}

const styles = StyleSheet.create({
  base: {
    color: colors.textPrimary,
    letterSpacing: 0
  },
  display: {
    fontSize: 42,
    lineHeight: 48,
    fontWeight: '800'
  },
  title: {
    fontSize: 34,
    lineHeight: 40,
    fontWeight: '800'
  },
  headline: {
    fontSize: 21,
    lineHeight: 27,
    fontWeight: '700'
  },
  section: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '800'
  },
  body: {
    fontSize: 16,
    lineHeight: 23,
    fontWeight: '500'
  },
  caption: {
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
    fontWeight: '600'
  },
  label: {
    fontSize: 11,
    lineHeight: 15,
    color: colors.textMuted,
    fontWeight: '800',
    textTransform: 'uppercase'
  },
  metric: {
    fontSize: 40,
    lineHeight: 46,
    fontWeight: '800'
  },
  timer: {
    fontSize: 72,
    lineHeight: 78,
    fontWeight: '800'
  }
});
