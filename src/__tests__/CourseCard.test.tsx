import { render } from '@testing-library/react-native';
import React from 'react';

import { CourseCard } from '../features/courses/presentation/components/CourseCard';
import { Course } from '../features/courses/domain/entities/Course';

const baseCourse: Course = {
  id: '1',
  courseId: 'course-1',
  title: 'React Native Fundamentals',
  descriptionShort: 'Learn React Native from scratch',
  instructorId: 'inst-1',
  instructorName: 'Anika Sharma',
  instructorExpertiseLevel: 'Expert',
  durationWeeks: 8,
  priceUsd: 99,
  isPremium: false,
  tags: ['react', 'mobile'],
  rating: 4.7,
  lastUpdated: '2026-01-01',
  isEnrolled: false,
  syncedAt: Date.now(),
};

describe('CourseCard', () => {
  it('renders correctly', async () => {
    const onPress = jest.fn();
    const { getByText, rerender } = await render(
      <CourseCard course={baseCourse} onPress={onPress} />,
    );

    expect(getByText('React Native Fundamentals')).toBeTruthy();
    expect(getByText(/Anika Sharma/)).toBeTruthy();

    await rerender(<CourseCard course={{ ...baseCourse, priceUsd: 0 }} onPress={onPress} />);
    expect(getByText('Free')).toBeTruthy();

    await rerender(
      <CourseCard course={{ ...baseCourse, isEnrolled: true }} onPress={onPress} />,
    );
    expect(getByText('Enrolled')).toBeTruthy();

    await rerender(
      <CourseCard course={{ ...baseCourse, isPremium: true }} onPress={onPress} />,
    );
    expect(getByText('Premium')).toBeTruthy();
  });
});
