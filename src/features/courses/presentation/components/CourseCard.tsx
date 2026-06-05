import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useColorScheme,
  View,
} from 'react-native';

import { getTheme, Theme } from '../../../../constants/theme';
import { Course } from '../../domain/entities/Course';

export interface CourseCardProps {
  course: Course;
  onPress: (courseId: string) => void;
}

function CourseCardComponent({ course, onPress }: CourseCardProps) {
  const colorScheme = useColorScheme();
  const theme = useMemo(() => getTheme(colorScheme), [colorScheme]);
  const styles = useMemo(() => createStyles(theme), [theme]);

  const handlePress = useCallback(() => {
    onPress(course.courseId);
  }, [course.courseId, onPress]);

  const visibleTags = course.tags.slice(0, 3);

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={handlePress}
      activeOpacity={0.7}
      accessibilityRole="button"
    >
      <View style={styles.headerRow}>
        <Text style={styles.title} numberOfLines={2}>
          {course.title}
        </Text>
        <View style={styles.badgeRow}>
          {course.isPremium ? (
            <View style={styles.premiumBadge}>
              <Text style={styles.premiumText}>Premium</Text>
            </View>
          ) : null}
          {course.isEnrolled ? (
            <View style={styles.enrolledBadge}>
              <Text style={styles.enrolledText}>Enrolled</Text>
            </View>
          ) : null}
        </View>
      </View>

      <Text style={styles.instructor}>
        {course.instructorName} · {course.instructorExpertiseLevel}
      </Text>

      <View style={styles.metaRow}>
        <Text style={styles.rating}>★ {course.rating.toFixed(1)}</Text>
        <Text style={styles.meta}>{course.durationWeeks} weeks</Text>
        {course.priceUsd === 0 ? (
          <View style={styles.freeBadge}>
            <Text style={styles.freeText}>Free</Text>
          </View>
        ) : (
          <Text style={styles.price}>${course.priceUsd.toFixed(2)}</Text>
        )}
      </View>

      {visibleTags.length > 0 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tagsScroll}>
          {visibleTags.map((tag) => (
            <View key={tag} style={styles.tag}>
              <Text style={styles.tagText}>{tag}</Text>
            </View>
          ))}
        </ScrollView>
      ) : null}
    </TouchableOpacity>
  );
}

export const CourseCard = memo(CourseCardComponent);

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
    headerRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      gap: theme.spacing.sm,
    },
    title: {
      flex: 1,
      fontSize: theme.typography.subtitle,
      fontWeight: theme.typography.weightSemiBold,
      color: theme.colors.text,
    },
    badgeRow: {
      flexDirection: 'row',
      gap: theme.spacing.xs,
    },
    premiumBadge: {
      backgroundColor: theme.colors.premium,
      borderRadius: 6,
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: 2,
    },
    premiumText: {
      color: theme.colors.primaryText,
      fontSize: theme.typography.caption,
      fontWeight: theme.typography.weightSemiBold,
    },
    enrolledBadge: {
      backgroundColor: theme.colors.enrolled,
      borderRadius: 6,
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: 2,
    },
    enrolledText: {
      color: theme.colors.primaryText,
      fontSize: theme.typography.caption,
      fontWeight: theme.typography.weightSemiBold,
    },
    instructor: {
      marginTop: theme.spacing.xs,
      fontSize: theme.typography.body,
      color: theme.colors.textSecondary,
    },
    metaRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.md,
      marginTop: theme.spacing.sm,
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
    price: {
      fontSize: theme.typography.body,
      color: theme.colors.text,
      fontWeight: theme.typography.weightSemiBold,
    },
    freeBadge: {
      backgroundColor: theme.colors.free,
      borderRadius: 6,
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: 2,
    },
    freeText: {
      color: theme.colors.primaryText,
      fontSize: theme.typography.caption,
      fontWeight: theme.typography.weightSemiBold,
    },
    tagsScroll: {
      marginTop: theme.spacing.sm,
    },
    tag: {
      backgroundColor: theme.colors.chipBackground,
      borderRadius: 6,
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: 4,
      marginRight: theme.spacing.xs,
    },
    tagText: {
      fontSize: theme.typography.caption,
      color: theme.colors.chipText,
    },
  });
}
