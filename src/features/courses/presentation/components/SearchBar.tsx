import debounce from 'lodash/debounce';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  StyleSheet,
  TextInput,
  useColorScheme,
  View,
} from 'react-native';

import { getTheme, Theme } from '../../../../constants/theme';
import { useFilterStore } from '../../../../store/useFilterStore';

export function SearchBar() {
  const colorScheme = useColorScheme();
  const theme = useMemo(() => getTheme(colorScheme), [colorScheme]);
  const styles = useMemo(() => createStyles(theme), [theme]);
  const setSearch = useFilterStore((state) => state.setSearch);
  const storeSearch = useFilterStore((state) => state.search);
  const [localSearch, setLocalSearch] = useState(storeSearch);

  const debouncedSetSearch = useMemo(
    () =>
      debounce((value: string) => {
        setSearch(value);
      }, 300),
    [setSearch],
  );

  useEffect(() => {
    return () => {
      debouncedSetSearch.cancel();
    };
  }, [debouncedSetSearch]);

  const handleChange = useCallback(
    (text: string) => {
      setLocalSearch(text);
      debouncedSetSearch(text);
    },
    [debouncedSetSearch],
  );

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder="Search courses, instructors, tags..."
        placeholderTextColor={theme.colors.textSecondary}
        value={localSearch}
        onChangeText={handleChange}
        autoCapitalize="none"
        autoCorrect={false}
        clearButtonMode="while-editing"
        accessibilityLabel="Search courses"
      />
    </View>
  );
}

function createStyles(theme: Theme) {
  return StyleSheet.create({
    container: {
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
    },
    input: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.borderRadius,
      borderWidth: 1,
      borderColor: theme.colors.border,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
      fontSize: theme.typography.body,
      color: theme.colors.text,
    },
  });
}
