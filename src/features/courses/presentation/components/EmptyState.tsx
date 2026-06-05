import React, { useMemo } from 'react';
import { StyleSheet, Text, useColorScheme, View } from 'react-native';

import { getTheme, Theme } from '../../../../constants/theme';

export function EmptyState() {
  const colorScheme = useColorScheme();
  const theme = useMemo(() => getTheme(colorScheme), [colorScheme]);
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>No courses found</Text>
      <Text style={styles.subtitle}>Try adjusting your search or filters.</Text>
    </View>
  );
}

function createStyles(theme: Theme) {
  return StyleSheet.create({
    container: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: theme.spacing.xl,
    },
    title: {
      fontSize: theme.typography.title,
      fontWeight: theme.typography.weightBold,
      color: theme.colors.text,
      marginBottom: theme.spacing.sm,
    },
    subtitle: {
      fontSize: theme.typography.body,
      color: theme.colors.textSecondary,
      textAlign: 'center',
    },
  });
}
