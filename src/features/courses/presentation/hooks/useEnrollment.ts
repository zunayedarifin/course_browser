import { useCallback, useMemo, useState } from 'react';

import { database } from '../../../../core/db/database';
import { createCourseRepository } from '../../data/CourseRepository';

export function useEnrollment(): {
  toggleEnrollment: (courseId: string) => Promise<void>;
  isToggling: boolean;
  error: string | null;
} {
  const repository = useMemo(() => createCourseRepository(database), []);
  const [isToggling, setIsToggling] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleEnrollment = useCallback(
    async (courseId: string) => {
      setIsToggling(true);
      setError(null);

      try {
        await repository.toggleEnrollment(courseId);
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Failed to update enrollment';
        setError(message);
        throw err;
      } finally {
        setIsToggling(false);
      }
    },
    [repository],
  );

  return { toggleEnrollment, isToggling, error };
}
