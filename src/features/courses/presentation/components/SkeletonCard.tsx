import React, { useMemo } from 'react';
import { StyleSheet, useColorScheme, View } from 'react-native';

import { getTheme, Theme } from '../../../../constants/theme';

export function SkeletonCard() {
  const colorScheme = useColorScheme();
  const theme = useMemo(() => getTheme(colorScheme), [colorScheme]);
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <View style={styles.card} accessibilityLabel="Loading course">
      <View style={[styles.line, styles.titleLine]} />
      <View style={[styles.line, styles.subtitleLine]} />
      <View style={styles.metaRow}>
        <View style={[styles.line, styles.metaLine]} />
        <View style={[styles.line, styles.metaLine]} />
      </View>
      <View style={styles.tagRow}>
        <View style={[styles.line, styles.tagLine]} />
        <View style={[styles.line, styles.tagLine]} />
      </View>
    </View>
  );
}

function createStyles(theme: Theme) {
  return StyleSheet.create({
    card: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.borderRadius,
      padding: theme.spacing.md,
      marginHorizontal: theme.spacing.md,
      marginBottom: theme.spacing.sm,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    line: {
      backgroundColor: theme.colors.skeleton,
      borderRadius: 4,
    },
    titleLine: {
      height: 18,
      width: '80%',
    },
    subtitleLine: {
      height: 14,
      width: '60%',
      marginTop: theme.spacing.sm,
    },
    metaRow: {
      flexDirection: 'row',
      gap: theme.spacing.md,
      marginTop: theme.spacing.md,
    },
    metaLine: {
      height: 14,
      width: 60,
    },
    tagRow: {
      flexDirection: 'row',
      gap: theme.spacing.sm,
      marginTop: theme.spacing.md,
    },
    tagLine: {
      height: 24,
      width: 70,
      borderRadius: 6,
    },
  });
}
