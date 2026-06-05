import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useColorScheme,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { database } from '../../../../core/db/database';
import { getTheme, Theme } from '../../../../constants/theme';
import { RootStackParamList, ROUTES } from '../../../../navigation/routes';
import { createCourseRepository } from '../../data/CourseRepository';
import { Course } from '../../domain/entities/Course';
import { ErrorState } from '../components/ErrorState';
import { useEnrollment } from '../hooks/useEnrollment';

type Props = NativeStackScreenProps<RootStackParamList, typeof ROUTES.CourseDetail>;

export default function CourseDetailScreen({ route }: Props) {
  const { courseId } = route.params;
  const colorScheme = useColorScheme();
  const theme = useMemo(() => getTheme(colorScheme), [colorScheme]);
  const styles = useMemo(() => createStyles(theme), [theme]);

  const repository = useMemo(() => createCourseRepository(database), []);
  const { toggleEnrollment, isToggling } = useEnrollment();

  const [course, setCourse] = useState<Course | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const loadCourse = async () => {
      setIsLoading(true);
      setLoadError(null);

      try {
        const result = await repository.getByCourseId(courseId);
        if (isMounted) {
          setCourse(result);
        }
      } catch (error) {
        if (isMounted) {
          const message =
            error instanceof Error ? error.message : 'Failed to load course';
          setLoadError(message);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    void loadCourse();

    const subscription = repository.getAll({
      search: '',
      filterPremium: 'all',
      filterEnrolled: 'all',
      sort: 'rating',
    }).subscribe({
      next: (courses) => {
        const updated = courses.find((item) => item.courseId === courseId);
        if (updated && isMounted) {
          setCourse(updated);
        }
      },
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [courseId, repository]);

  const handleToggleEnrollment = useCallback(async () => {
    try {
      await toggleEnrollment(courseId);
    } catch {
      // Error surfaced via useEnrollment state if needed
    }
  }, [courseId, toggleEnrollment]);

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </SafeAreaView>
    );
  }

  if (loadError || !course) {
    return (
      <SafeAreaView style={styles.container}>
        <ErrorState
          message={loadError ?? 'Course not found in local database.'}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.badgeRow}>
          {course.isPremium ? (
            <View style={styles.premiumBadge}>
              <Text style={styles.badgeText}>Premium</Text>
            </View>
          ) : (
            <View style={styles.freeBadge}>
              <Text style={styles.badgeText}>Free</Text>
            </View>
          )}
          {course.isEnrolled ? (
            <View style={styles.enrolledBadge}>
              <Text style={styles.badgeText}>Enrolled</Text>
            </View>
          ) : null}
        </View>

        <Text style={styles.title}>{course.title}</Text>
        <Text style={styles.description}>{course.descriptionShort}</Text>

        <Text style={styles.instructor}>
          {course.instructorName} · {course.instructorExpertiseLevel}
        </Text>

        <View style={styles.metaRow}>
          <Text style={styles.rating}>★ {course.rating.toFixed(1)}</Text>
          <Text style={styles.meta}>{course.durationWeeks} weeks</Text>
          <Text style={styles.meta}>
            {course.priceUsd === 0 ? 'Free' : `$${course.priceUsd.toFixed(2)}`}
          </Text>
        </View>

        <View style={styles.tagsWrap}>
          {course.tags.map((tag) => (
            <View key={tag} style={styles.tag}>
              <Text style={styles.tagText}>{tag}</Text>
            </View>
          ))}
        </View>

        <TouchableOpacity
          style={[styles.button, course.isEnrolled && styles.buttonSecondary]}
          onPress={() => {
            void handleToggleEnrollment();
          }}
          disabled={isToggling}
          accessibilityRole="button"
        >
          {isToggling ? (
            <ActivityIndicator color={theme.colors.primaryText} />
          ) : (
            <Text style={styles.buttonText}>
              {course.isEnrolled ? 'Remove Enrollment' : 'Enroll'}
            </Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

function createStyles(theme: Theme) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    content: {
      padding: theme.spacing.lg,
    },
    badgeRow: {
      flexDirection: 'row',
      gap: theme.spacing.sm,
      marginBottom: theme.spacing.md,
    },
    premiumBadge: {
      backgroundColor: theme.colors.premium,
      borderRadius: 6,
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: 4,
    },
    freeBadge: {
      backgroundColor: theme.colors.free,
      borderRadius: 6,
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: 4,
    },
    enrolledBadge: {
      backgroundColor: theme.colors.enrolled,
      borderRadius: 6,
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: 4,
    },
    badgeText: {
      color: theme.colors.primaryText,
      fontSize: theme.typography.caption,
      fontWeight: theme.typography.weightSemiBold,
    },
    title: {
      fontSize: 24,
      fontWeight: theme.typography.weightBold,
      color: theme.colors.text,
      marginBottom: theme.spacing.sm,
    },
    description: {
      fontSize: theme.typography.body,
      color: theme.colors.textSecondary,
      lineHeight: 22,
      marginBottom: theme.spacing.md,
    },
    instructor: {
      fontSize: theme.typography.subtitle,
      color: theme.colors.text,
      marginBottom: theme.spacing.md,
    },
    metaRow: {
      flexDirection: 'row',
      gap: theme.spacing.lg,
      marginBottom: theme.spacing.lg,
    },
    rating: {
      fontSize: theme.typography.body,
      color: theme.colors.star,
      fontWeight: theme.typography.weightSemiBold,
    },
    meta: {
      fontSize: theme.typography.body,
      color: theme.colors.textSecondary,
    },
    tagsWrap: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.spacing.sm,
      marginBottom: theme.spacing.xl,
    },
    tag: {
      backgroundColor: theme.colors.chipBackground,
      borderRadius: 6,
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: 4,
    },
    tagText: {
      fontSize: theme.typography.caption,
      color: theme.colors.chipText,
    },
    button: {
      backgroundColor: theme.colors.primary,
      borderRadius: theme.borderRadius,
      paddingVertical: theme.spacing.md,
      alignItems: 'center',
    },
    buttonSecondary: {
      backgroundColor: theme.colors.error,
    },
    buttonText: {
      color: theme.colors.primaryText,
      fontSize: theme.typography.subtitle,
      fontWeight: theme.typography.weightSemiBold,
    },
  });
}
