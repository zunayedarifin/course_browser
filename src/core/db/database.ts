import { Database } from '@nozbe/watermelondb';
import SQLiteAdapter from '@nozbe/watermelondb/adapters/sqlite';

import { CourseModel } from '../../features/courses/data/local/CourseModel';
import { migrations } from './migrations';
import { schema } from './schema';

const adapter = new SQLiteAdapter({
  schema,
  migrations,
  jsi: false,
  dbName: 'courseBrowser',
});

export const database = new Database({
  adapter,
  modelClasses: [CourseModel],
});
