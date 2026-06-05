import { FlashList } from '@shopify/flash-list';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useCallback, useMemo, useState } from 'react';
import {
  RefreshControl,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useIsOnline } from '../../../../core/network/connectivity';
import { getTheme, Theme } from '../../../../constants/theme';
import { RootStackParamList, ROUTES } from '../../../../navigation/routes';
import { Course } from '../../domain/entities/Course';
import { CourseCard } from '../components/CourseCard';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';
import { FilterBar } from '../components/FilterBar';
import { OfflineBanner } from '../components/OfflineBanner';
import { SearchBar } from '../components/SearchBar';
import { SkeletonCard } from '../components/SkeletonCard';
import { useCourses } from '../hooks/useCourses';
import { formatLastSynced, useSync } from '../hooks/useSync';

type Props = NativeStackScreenProps<RootStackParamList, typeof ROUTES.CourseList>;

const SKELETON_COUNT = 5;

export default function CourseListScreen({ navigation }: Props) {
  const colorScheme = useColorScheme();
  const theme = useMemo(() => getTheme(colorScheme), [colorScheme]);
  const styles = useMemo(() => createStyles(theme), [theme]);

  const isOnline = useIsOnline();
  const { courses, isLoading } = useCourses();
  const { refetch, isSyncing, isError, lastSynced } = useSync();
  const [refreshError, setRefreshError] = useState<string | null>(null);

  const hasCachedData = courses.length > 0;
  const showInitialLoading = isLoading && !hasCachedData;
  const showError = !hasCachedData && isError && !isLoading;

  const handleCoursePress = useCallback(
    (courseId: string) => {
      navigation.navigate(ROUTES.CourseDetail, { courseId });
    },
    [navigation],
  );

  const handleRefresh = useCallback(async () => {
    setRefreshError(null);
    try {
      await refetch();
    } catch {
      setRefreshError('Sync failed. Showing cached data.');
    }
  }, [refetch]);

  const handleRetry = useCallback(() => {
    void handleRefresh();
  }, [handleRefresh]);

  const renderItem = useCallback(
    ({ item }: { item: Course }) => (
      <CourseCard course={item} onPress={handleCoursePress} />
    ),
    [handleCoursePress],
  );

  const keyExtractor = useCallback((item: Course) => item.id, []);

  const listHeader = useMemo(
    () => (
      <View>
        {!isOnline ? <OfflineBanner /> : null}
        <SearchBar />
        <Text style={styles.syncText}>
          Last synced: {formatLastSynced(lastSynced)}
        </Text>
        <FilterBar />
        {isError && hasCachedData ? (
          <View style={styles.syncFailedBanner}>
            <Text style={styles.syncFailedText}>Sync failed. Showing cached data.</Text>
          </View>
        ) : null}
        {refreshError ? (
          <View style={styles.syncFailedBanner}>
            <Text style={styles.syncFailedText}>{refreshError}</Text>
          </View>
        ) : null}
      </View>
    ),
    [hasCachedData, isError, isOnline, lastSynced, refreshError, styles],
  );

  if (showError) {
    return (
      <SafeAreaView style={styles.container} edges={['bottom']}>
        {!isOnline ? <OfflineBanner /> : null}
        <ErrorState onRetry={handleRetry} />
      </SafeAreaView>
    );
  }

  if (showInitialLoading) {
    return (
      <SafeAreaView style={styles.container} edges={['bottom']}>
        {listHeader}
        {Array.from({ length: SKELETON_COUNT }).map((_, index) => (
          <SkeletonCard key={`skeleton-${index}`} />
        ))}
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <FlashList
        data={courses}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        // @ts-expect-error estimatedItemSize required by spec; supported at runtime for layout hints
        estimatedItemSize={120}
        ListHeaderComponent={listHeader}
        ListEmptyComponent={EmptyState}
        refreshControl={
          <RefreshControl
            refreshing={isSyncing}
            onRefresh={() => {
              void handleRefresh();
            }}
            tintColor={theme.colors.primary}
          />
        }
        contentContainerStyle={courses.length === 0 ? styles.emptyList : undefined}
      />
    </SafeAreaView>
  );
}

function createStyles(theme: Theme) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    syncText: {
      fontSize: theme.typography.caption,
      color: theme.colors.textSecondary,
      paddingHorizontal: theme.spacing.md,
      paddingBottom: theme.spacing.xs,
    },
    syncFailedBanner: {
      backgroundColor: theme.colors.errorBackground,
      paddingVertical: theme.spacing.sm,
      paddingHorizontal: theme.spacing.md,
      marginHorizontal: theme.spacing.md,
      marginBottom: theme.spacing.sm,
      borderRadius: theme.borderRadius,
    },
    syncFailedText: {
      color: theme.colors.error,
      fontSize: theme.typography.body,
      textAlign: 'center',
    },
    emptyList: {
      flexGrow: 1,
    },
  });
}
