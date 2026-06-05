import React, { useMemo } from 'react';
import { StyleSheet, Text, useColorScheme, View } from 'react-native';

import { getTheme, Theme } from '../../../../constants/theme';

export function OfflineBanner() {
  const colorScheme = useColorScheme();
  const theme = useMemo(() => getTheme(colorScheme), [colorScheme]);
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <View style={styles.banner} accessibilityRole="alert">
      <Text style={styles.text}>You are offline. Showing cached courses.</Text>
    </View>
  );
}

function createStyles(theme: Theme) {
  return StyleSheet.create({
    banner: {
      backgroundColor: theme.colors.error,
      paddingVertical: theme.spacing.sm,
      paddingHorizontal: theme.spacing.md,
    },
    text: {
      color: theme.colors.primaryText,
      fontSize: theme.typography.body,
      fontWeight: theme.typography.weightSemiBold,
      textAlign: 'center',
    },
  });
}
