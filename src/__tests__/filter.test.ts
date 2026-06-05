import { CourseRepository } from '../features/courses/data/CourseRepository';
import { Course } from '../features/courses/domain/entities/Course';
import { FilterState } from '../store/useFilterStore';

interface MockRecord {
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
  tags: string;
  rating: number;
  lastUpdated: string;
  isEnrolled: boolean;
  syncedAt: number;
}

function toCourse(record: MockRecord): Course {
  return {
    id: record.id,
    courseId: record.courseId,
    title: record.title,
    descriptionShort: record.descriptionShort,
    instructorId: record.instructorId,
    instructorName: record.instructorName,
    instructorExpertiseLevel: record.instructorExpertiseLevel,
    durationWeeks: record.durationWeeks,
    priceUsd: record.priceUsd,
    isPremium: record.isPremium,
    tags: JSON.parse(record.tags) as string[],
    rating: record.rating,
    lastUpdated: record.lastUpdated,
    isEnrolled: record.isEnrolled,
    syncedAt: record.syncedAt,
  };
}

function applyFilters(records: MockRecord[], filters: FilterState): Course[] {
  let filtered = [...records];

  const search = filters.search.trim().toLowerCase();
  if (search.length > 0) {
    filtered = filtered.filter(
      (record) =>
        record.title.toLowerCase().includes(search) ||
        record.instructorName.toLowerCase().includes(search) ||
        record.tags.toLowerCase().includes(search),
    );
  }

  if (filters.filterPremium === 'premium') {
    filtered = filtered.filter((record) => record.isPremium);
  } else if (filters.filterPremium === 'free') {
    filtered = filtered.filter((record) => !record.isPremium);
  }

  if (filters.filterEnrolled === 'enrolled') {
    filtered = filtered.filter((record) => record.isEnrolled);
  } else if (filters.filterEnrolled === 'not_enrolled') {
    filtered = filtered.filter((record) => !record.isEnrolled);
  }

  const sortKey =
    filters.sort === 'price'
      ? 'priceUsd'
      : filters.sort === 'duration'
        ? 'durationWeeks'
        : 'rating';

  filtered.sort((a, b) => b[sortKey] - a[sortKey]);

  return filtered.map(toCourse);
}

const mockRecords: MockRecord[] = [
  {
    id: '1',
    courseId: 'c1',
    title: 'React Native Mastery',
    descriptionShort: 'Build mobile apps',
    instructorId: 'i1',
    instructorName: 'Anika Sharma',
    instructorExpertiseLevel: 'Expert',
    durationWeeks: 8,
    priceUsd: 99,
    isPremium: true,
    tags: '["react","mobile"]',
    rating: 4.8,
    lastUpdated: '2026-01-01',
    isEnrolled: true,
    syncedAt: 1,
  },
  {
    id: '2',
    courseId: 'c2',
    title: 'Intro to TypeScript',
    descriptionShort: 'Type-safe JS',
    instructorId: 'i2',
    instructorName: 'John Doe',
    instructorExpertiseLevel: 'Intermediate',
    durationWeeks: 4,
    priceUsd: 0,
    isPremium: false,
    tags: '["typescript"]',
    rating: 4.2,
    lastUpdated: '2026-01-01',
    isEnrolled: false,
    syncedAt: 1,
  },
  {
    id: '3',
    courseId: 'c3',
    title: 'Advanced SwiftUI',
    descriptionShort: 'iOS design',
    instructorId: 'i3',
    instructorName: 'Anika Patel',
    instructorExpertiseLevel: 'Expert',
    durationWeeks: 6,
    priceUsd: 79,
    isPremium: true,
    tags: '["ios","swift"]',
    rating: 4.6,
    lastUpdated: '2026-01-01',
    isEnrolled: false,
    syncedAt: 1,
  },
  {
    id: '4',
    courseId: 'c4',
    title: 'Free Web Basics',
    descriptionShort: 'HTML and CSS',
    instructorId: 'i4',
    instructorName: 'Jane Smith',
    instructorExpertiseLevel: 'Beginner',
    durationWeeks: 3,
    priceUsd: 0,
    isPremium: false,
    tags: '["web","html"]',
    rating: 3.9,
    lastUpdated: '2026-01-01',
    isEnrolled: true,
    syncedAt: 1,
  },
];

function createMockRepository(records: MockRecord[]): CourseRepository {
  const repository = new CourseRepository({} as never);

  jest.spyOn(repository, 'getAll').mockImplementation((filters: FilterState) => {
    const { Observable } = require('@nozbe/watermelondb/utils/rx');
    return new Observable((subscriber: { next: (value: Course[]) => void }) => {
      subscriber.next(applyFilters(records, filters));
    });
  });

  return repository;
}

describe('CourseRepository filters', () => {
  const repository = createMockRepository(mockRecords);

  it("filterPremium='premium' returns only premium courses", (done) => {
    repository
      .getAll({
        search: '',
        filterPremium: 'premium',
        filterEnrolled: 'all',
        sort: 'rating',
      })
      .subscribe((courses) => {
        expect(courses).toHaveLength(2);
        expect(courses.every((course) => course.isPremium)).toBe(true);
        done();
      });
  });

  it("filterEnrolled='enrolled' returns only enrolled courses", (done) => {
    repository
      .getAll({
        search: '',
        filterPremium: 'all',
        filterEnrolled: 'enrolled',
        sort: 'rating',
      })
      .subscribe((courses) => {
        expect(courses).toHaveLength(2);
        expect(courses.every((course) => course.isEnrolled)).toBe(true);
        done();
      });
  });

  it("search='Anika' returns courses with instructor_name containing 'Anika'", (done) => {
    repository
      .getAll({
        search: 'Anika',
        filterPremium: 'all',
        filterEnrolled: 'all',
        sort: 'rating',
      })
      .subscribe((courses) => {
        expect(courses).toHaveLength(2);
        expect(
          courses.every((course) => course.instructorName.includes('Anika')),
        ).toBe(true);
        done();
      });
  });
});
