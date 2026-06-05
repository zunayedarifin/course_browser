import { Database, Q } from '@nozbe/watermelondb';

import { Course } from '../../domain/entities/Course';
import { CourseModel } from './CourseModel';

export class CourseLocalSource {
  constructor(private readonly database: Database) {}

  getCollection() {
    return this.database.get<CourseModel>('courses');
  }

  async findByCourseId(courseId: string): Promise<CourseModel | null> {
    const results = await this.getCollection()
      .query(Q.where('course_id', courseId))
      .fetch();

    return results[0] ?? null;
  }

  async upsertCourse(
    course: Omit<Course, 'id' | 'isEnrolled' | 'syncedAt'>,
    isEnrolled: boolean,
    syncedAt: number,
  ): Promise<void> {
    const existing = await this.findByCourseId(course.courseId);

    await this.database.write(async () => {
      if (existing) {
        await existing.update((record) => {
          record.courseId = course.courseId;
          record.title = course.title;
          record.descriptionShort = course.descriptionShort;
          record.instructorId = course.instructorId;
          record.instructorName = course.instructorName;
          record.instructorExpertiseLevel = course.instructorExpertiseLevel;
          record.durationWeeks = course.durationWeeks;
          record.priceUsd = course.priceUsd;
          record.isPremium = course.isPremium;
          record.tags = JSON.stringify(course.tags);
          record.rating = course.rating;
          record.lastUpdated = course.lastUpdated;
          record.isEnrolled = isEnrolled;
          record.syncedAt = syncedAt;
        });
      } else {
        await this.getCollection().create((record) => {
          record.courseId = course.courseId;
          record.title = course.title;
          record.descriptionShort = course.descriptionShort;
          record.instructorId = course.instructorId;
          record.instructorName = course.instructorName;
          record.instructorExpertiseLevel = course.instructorExpertiseLevel;
          record.durationWeeks = course.durationWeeks;
          record.priceUsd = course.priceUsd;
          record.isPremium = course.isPremium;
          record.tags = JSON.stringify(course.tags);
          record.rating = course.rating;
          record.lastUpdated = course.lastUpdated;
          record.isEnrolled = isEnrolled;
          record.syncedAt = syncedAt;
        });
      }
    });
  }

  async toggleEnrollment(courseId: string): Promise<void> {
    const existing = await this.findByCourseId(courseId);

    if (!existing) {
      throw new Error(`Course not found: ${courseId}`);
    }

    await this.database.write(async () => {
      await existing.update((record) => {
        record.isEnrolled = !record.isEnrolled;
      });
    });
  }
}
