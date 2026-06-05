import { Database } from '@nozbe/watermelondb';

import { runSync } from '../core/sync/SyncService';
import { CourseLocalSource } from '../features/courses/data/local/CourseLocalSource';
import { courseRemoteSource } from '../features/courses/data/remote/CourseRemoteSource';

jest.mock('../features/courses/data/remote/CourseRemoteSource', () => ({
  courseRemoteSource: {
    fetchAll: jest.fn(),
  },
}));

jest.mock('../features/courses/data/local/CourseLocalSource');

describe('SyncService', () => {
  const mockDatabase = {} as Database;
  const mockFindByCourseId = jest.fn();
  const mockUpsertCourse = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();

    (CourseLocalSource as jest.Mock).mockImplementation(() => ({
      findByCourseId: mockFindByCourseId,
      upsertCourse: mockUpsertCourse,
    }));
  });

  it('merge does NOT overwrite is_enrolled', async () => {
    mockFindByCourseId.mockResolvedValue({
      courseId: 'course-1',
      isEnrolled: true,
    });

    (courseRemoteSource.fetchAll as jest.Mock).mockResolvedValue([
      {
        courseId: 'course-1',
        title: 'Updated React Native',
        descriptionShort: 'Updated description',
        instructorId: 'inst-1',
        instructorName: 'Anika Sharma',
        instructorExpertiseLevel: 'Expert',
        durationWeeks: 10,
        priceUsd: 149,
        isPremium: true,
        tags: ['react', 'mobile'],
        rating: 4.9,
        lastUpdated: '2026-01-01',
      },
    ]);

    await runSync(mockDatabase);

    expect(mockUpsertCourse).toHaveBeenCalledTimes(1);
    expect(mockUpsertCourse).toHaveBeenCalledWith(
      expect.objectContaining({
        courseId: 'course-1',
        title: 'Updated React Native',
      }),
      true,
      expect.any(Number),
    );
  });

  it('throws when Supabase fetch fails without touching local data', async () => {
    (courseRemoteSource.fetchAll as jest.Mock).mockRejectedValue(
      new Error('Network error'),
    );

    await expect(runSync(mockDatabase)).rejects.toThrow('Sync failed: Network error');
    expect(mockUpsertCourse).not.toHaveBeenCalled();
  });
});
