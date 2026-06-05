import React, { useCallback, useMemo } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useColorScheme,
  View,
} from 'react-native';

import { getTheme, Theme } from '../../../../constants/theme';
import {
  EnrolledFilter,
  PremiumFilter,
  SortOption,
  useFilterStore,
} from '../../../../store/useFilterStore';

interface ChipOption<T extends string> {
  label: string;
  value: T;
}

const PREMIUM_OPTIONS: ChipOption<PremiumFilter>[] = [
  { label: 'All', value: 'all' },
  { label: 'Premium', value: 'premium' },
  { label: 'Free', value: 'free' },
];

const ENROLLED_OPTIONS: ChipOption<EnrolledFilter>[] = [
  { label: 'All', value: 'all' },
  { label: 'Enrolled', value: 'enrolled' },
  { label: 'Not Enrolled', value: 'not_enrolled' },
];

const SORT_OPTIONS: ChipOption<SortOption>[] = [
  { label: 'Rating', value: 'rating' },
  { label: 'Price', value: 'price' },
  { label: 'Duration', value: 'duration' },
];

export function FilterBar() {
  const colorScheme = useColorScheme();
  const theme = useMemo(() => getTheme(colorScheme), [colorScheme]);
  const styles = useMemo(() => createStyles(theme), [theme]);

  const filterPremium = useFilterStore((state) => state.filterPremium);
  const filterEnrolled = useFilterStore((state) => state.filterEnrolled);
  const sort = useFilterStore((state) => state.sort);
  const setFilterPremium = useFilterStore((state) => state.setFilterPremium);
  const setFilterEnrolled = useFilterStore((state) => state.setFilterEnrolled);
  const setSort = useFilterStore((state) => state.setSort);

  const renderChips = useCallback(
    <T extends string>(
      options: ChipOption<T>[],
      activeValue: T,
      onSelect: (value: T) => void,
    ) =>
      options.map((option) => {
        const isActive = option.value === activeValue;
        return (
          <TouchableOpacity
            key={option.value}
            style={[styles.chip, isActive && styles.chipActive]}
            onPress={() => onSelect(option.value)}
            accessibilityRole="button"
            accessibilityState={{ selected: isActive }}
          >
            <Text style={[styles.chipText, isActive && styles.chipTextActive]}>
              {option.label}
            </Text>
          </TouchableOpacity>
        );
      }),
    [styles],
  );

  return (
    <View style={styles.container}>
      <Text style={styles.sectionLabel}>Type</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.row}>
        {renderChips(PREMIUM_OPTIONS, filterPremium, setFilterPremium)}
      </ScrollView>

      <Text style={styles.sectionLabel}>Enrollment</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.row}>
        {renderChips(ENROLLED_OPTIONS, filterEnrolled, setFilterEnrolled)}
      </ScrollView>

      <Text style={styles.sectionLabel}>Sort by</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.row}>
        {renderChips(SORT_OPTIONS, sort, setSort)}
      </ScrollView>
    </View>
  );
}

function createStyles(theme: Theme) {
  return StyleSheet.create({
    container: {
      paddingBottom: theme.spacing.sm,
    },
    sectionLabel: {
      fontSize: theme.typography.caption,
      color: theme.colors.textSecondary,
      marginLeft: theme.spacing.md,
      marginBottom: theme.spacing.xs,
      marginTop: theme.spacing.xs,
      fontWeight: theme.typography.weightSemiBold,
    },
    row: {
      paddingHorizontal: theme.spacing.md,
      marginBottom: theme.spacing.xs,
    },
    chip: {
      backgroundColor: theme.colors.chipBackground,
      borderRadius: 20,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
      marginRight: theme.spacing.sm,
    },
    chipActive: {
      backgroundColor: theme.colors.chipActiveBackground,
    },
    chipText: {
      fontSize: theme.typography.body,
      color: theme.colors.chipText,
    },
    chipTextActive: {
      color: theme.colors.chipActiveText,
      fontWeight: theme.typography.weightSemiBold,
    },
  });
}
