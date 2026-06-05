import { Database } from '@nozbe/watermelondb';

import { CourseLocalSource } from '../../features/courses/data/local/CourseLocalSource';
import { courseRemoteSource } from '../../features/courses/data/remote/CourseRemoteSource';

export async function runSync(database: Database): Promise<void> {
  let remoteCourses;

  try {
    remoteCourses = await courseRemoteSource.fetchAll();
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Unknown error during Supabase fetch';
    throw new Error(`Sync failed: ${message}`);
  }

  if (!Array.isArray(remoteCourses)) {
    throw new Error('Sync failed: invalid response from Supabase');
  }

  const localSource = new CourseLocalSource(database);
  const syncedAt = Date.now();

  for (const remoteCourse of remoteCourses) {
    const existing = await localSource.findByCourseId(remoteCourse.courseId);
    const isEnrolled = existing?.isEnrolled ?? false;

    await localSource.upsertCourse(remoteCourse, isEnrolled, syncedAt);
  }
}
