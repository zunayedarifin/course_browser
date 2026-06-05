import { Model } from '@nozbe/watermelondb';
import { field, text } from '@nozbe/watermelondb/decorators';

export class CourseModel extends Model {
  static table = 'courses';

  @text('course_id') courseId!: string;
  @text('title') title!: string;
  @text('description_short') descriptionShort!: string;
  @text('instructor_id') instructorId!: string;
  @text('instructor_name') instructorName!: string;
  @text('instructor_expertise_level') instructorExpertiseLevel!: string;
  @field('duration_weeks') durationWeeks!: number;
  @field('price_usd') priceUsd!: number;
  @field('is_premium') isPremium!: boolean;
  @text('tags') tags!: string;
  @field('rating') rating!: number;
  @text('last_updated') lastUpdated!: string;
  @field('is_enrolled') isEnrolled!: boolean;
  @field('synced_at') syncedAt!: number;
}
