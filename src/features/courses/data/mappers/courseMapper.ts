import { Course } from '../../domain/entities/Course';
import { CourseModel } from '../local/CourseModel';

export interface SupabaseCourseRow {
  course_id: string;
  title: string;
  description_short: string;
  instructor_id: string;
  instructor_name: string;
  instructor_expertise_level: string;
  duration_weeks: number;
  price_usd: number;
  is_premium: boolean;
  tags: string[] | string;
  rating: number;
  last_updated: string;
}

export function courseModelToEntity(model: CourseModel): Course {
  let tags: string[] = [];

  try {
    tags = JSON.parse(model.tags) as string[];
  } catch {
    tags = [];
  }

  return {
    id: model.id,
    courseId: model.courseId,
    title: model.title,
    descriptionShort: model.descriptionShort,
    instructorId: model.instructorId,
    instructorName: model.instructorName,
    instructorExpertiseLevel: model.instructorExpertiseLevel,
    durationWeeks: model.durationWeeks,
    priceUsd: model.priceUsd,
    isPremium: model.isPremium,
    tags,
    rating: model.rating,
    lastUpdated: model.lastUpdated,
    isEnrolled: model.isEnrolled,
    syncedAt: model.syncedAt,
  };
}

export function mapSupabaseRowToCourse(
  row: SupabaseCourseRow,
): Omit<Course, 'id' | 'isEnrolled' | 'syncedAt'> {
  let tags: string[] = [];

  if (Array.isArray(row.tags)) {
    tags = row.tags;
  } else if (typeof row.tags === 'string') {
    try {
      tags = JSON.parse(row.tags) as string[];
    } catch {
      tags = [];
    }
  }

  return {
    courseId: row.course_id,
    title: row.title,
    descriptionShort: row.description_short,
    instructorId: row.instructor_id,
    instructorName: row.instructor_name,
    instructorExpertiseLevel: row.instructor_expertise_level,
    durationWeeks: row.duration_weeks,
    priceUsd: row.price_usd,
    isPremium: row.is_premium,
    tags,
    rating: row.rating,
    lastUpdated: row.last_updated,
  };
}

export function entityToCourseFields(
  course: Omit<Course, 'id' | 'isEnrolled' | 'syncedAt'>,
  isEnrolled: boolean,
  syncedAt: number,
): Record<string, string | number | boolean> {
  return {
    course_id: course.courseId,
    title: course.title,
    description_short: course.descriptionShort,
    instructor_id: course.instructorId,
    instructor_name: course.instructorName,
    instructor_expertise_level: course.instructorExpertiseLevel,
    duration_weeks: course.durationWeeks,
    price_usd: course.priceUsd,
    is_premium: course.isPremium,
    tags: JSON.stringify(course.tags),
    rating: course.rating,
    last_updated: course.lastUpdated,
    is_enrolled: isEnrolled,
    synced_at: syncedAt,
  };
}
