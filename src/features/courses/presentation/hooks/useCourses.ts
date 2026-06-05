import { useEffect, useMemo, useState } from 'react';

import { createCourseRepository } from '../../data/CourseRepository';
import { Course } from '../../domain/entities/Course';
import { database } from '../../../../core/db/database';
import { useFilterStore } from '../../../../store/useFilterStore';

export function useCourses(): { courses: Course[]; isLoading: boolean } {
  const search = useFilterStore((state) => state.search);
  const filterPremium = useFilterStore((state) => state.filterPremium);
  const filterEnrolled = useFilterStore((state) => state.filterEnrolled);
  const sort = useFilterStore((state) => state.sort);

  const repository = useMemo(() => createCourseRepository(database), []);

  const filters = useMemo(
    () => ({ search, filterPremium, filterEnrolled, sort }),
    [search, filterPremium, filterEnrolled, sort],
  );

  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    const subscription = repository.getAll(filters).subscribe({
      next: (data) => {
        setCourses(data);
        setIsLoading(false);
      },
      error: () => {
        setIsLoading(false);
      },
    });

    return () => subscription.unsubscribe();
  }, [repository, filters]);

  return { courses, isLoading };
}
