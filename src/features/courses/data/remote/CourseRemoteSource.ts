import { supabase } from '../../../../core/network/supabaseClient';
import { Course } from '../../domain/entities/Course';
import { mapSupabaseRowToCourse, SupabaseCourseRow } from '../mappers/courseMapper';

export class CourseRemoteSource {
  async fetchAll(): Promise<Omit<Course, 'id' | 'isEnrolled' | 'syncedAt'>[]> {
    try {
      const { data, error } = await supabase.from('courses').select('*');

      if (error) {
        throw new Error(`Failed to fetch courses from Supabase: ${error.message}`);
      }

      if (!data || !Array.isArray(data)) {
        throw new Error('Invalid Supabase response: expected an array of courses');
      }

      return (data as SupabaseCourseRow[]).map(mapSupabaseRowToCourse);
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Unknown error fetching courses from Supabase');
    }
  }
}

export const courseRemoteSource = new CourseRemoteSource();
