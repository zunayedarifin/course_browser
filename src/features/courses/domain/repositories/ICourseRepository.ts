import { Observable } from '@nozbe/watermelondb/utils/rx';

import { FilterState } from '../../../../store/useFilterStore';
import { Course } from '../entities/Course';

export interface ICourseRepository {
  getAll(filters: FilterState): Observable<Course[]>;
  getByCourseId(courseId: string): Promise<Course | null>;
  toggleEnrollment(courseId: string): Promise<void>;
}
