export const ROUTES = {
  CourseList: 'CourseList',
  CourseDetail: 'CourseDetail',
} as const;

export type RootStackParamList = {
  [ROUTES.CourseList]: undefined;
  [ROUTES.CourseDetail]: { courseId: string };
};
