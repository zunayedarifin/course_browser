export interface Course {
  id: string;
  courseId: string;
  title: string;
  descriptionShort: string;
  instructorId: string;
  instructorName: string;
  instructorExpertiseLevel: string;
  durationWeeks: number;
  priceUsd: number;
  isPremium: boolean;
  tags: string[];
  rating: number;
  lastUpdated: string;
  isEnrolled: boolean;
  syncedAt: number;
}
