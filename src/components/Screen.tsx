import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { spacing } from '../theme';

export function Screen({ children }: { children: React.ReactNode }) {
  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      {children}
    </ScrollView>
  );
}

export function Header({ children }: { children: React.ReactNode }) {
  return <View style={styles.header}>{children}</View>;
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxl,
    gap: spacing.md
  },
  header: {
    gap: spacing.xs,
    marginBottom: spacing.sm
  }
});
