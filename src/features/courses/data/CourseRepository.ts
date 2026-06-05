import { Database, Q, Query } from '@nozbe/watermelondb';
import { Observable } from '@nozbe/watermelondb/utils/rx';
import { map } from 'rxjs/operators';

import { FilterState } from '../../../store/useFilterStore';
import { Course } from '../domain/entities/Course';
import { ICourseRepository } from '../domain/repositories/ICourseRepository';
import { CourseLocalSource } from './local/CourseLocalSource';
import { CourseModel } from './local/CourseModel';
import { courseModelToEntity } from './mappers/courseMapper';

export class CourseRepository implements ICourseRepository {
  private readonly localSource: CourseLocalSource;

  constructor(database: Database) {
    this.localSource = new CourseLocalSource(database);
  }

  getAll(filters: FilterState): Observable<Course[]> {
    const query = this.buildQuery(filters);

    return query.observe().pipe(
      map((models: CourseModel[]) => models.map(courseModelToEntity)),
    );
  }

  async getByCourseId(courseId: string): Promise<Course | null> {
    const model = await this.localSource.findByCourseId(courseId);
    return model ? courseModelToEntity(model) : null;
  }

  async toggleEnrollment(courseId: string): Promise<void> {
    await this.localSource.toggleEnrollment(courseId);
  }

  buildQuery(filters: FilterState): Query<CourseModel> {
    const conditions: Q.Where[] = [];

    const trimmedSearch = filters.search.trim();
    if (trimmedSearch.length > 0) {
      const searchPattern = `%${Q.sanitizeLikeString(trimmedSearch)}%`;
      conditions.push(
        Q.or(
          Q.where('title', Q.like(searchPattern)),
          Q.where('instructor_name', Q.like(searchPattern)),
          Q.where('tags', Q.like(searchPattern)),
        ),
      );
    }

    if (filters.filterPremium === 'premium') {
      conditions.push(Q.where('is_premium', true));
    } else if (filters.filterPremium === 'free') {
      conditions.push(Q.where('is_premium', false));
    }

    if (filters.filterEnrolled === 'enrolled') {
      conditions.push(Q.where('is_enrolled', true));
    } else if (filters.filterEnrolled === 'not_enrolled') {
      conditions.push(Q.where('is_enrolled', false));
    }

    const sortColumn =
      filters.sort === 'price'
        ? 'price_usd'
        : filters.sort === 'duration'
          ? 'duration_weeks'
          : 'rating';

    const collection = this.localSource.getCollection();

    if (conditions.length === 0) {
      return collection.query(Q.sortBy(sortColumn, Q.desc));
    }

    return collection.query(Q.and(...conditions), Q.sortBy(sortColumn, Q.desc));
  }
}

export function createCourseRepository(database: Database): CourseRepository {
  return new CourseRepository(database);
}
