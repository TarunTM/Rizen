import { migrate } from 'drizzle-orm/expo-sqlite/migrator';

import { db, sqlite } from '@/db/client';
import migrations from '@/db/migrations';
import { seedLibrary } from '@/db/seed';

/**
 * Creates or updates the tables, then the exercises and starter plans. Runs at every app start,
 * before any screen reads data.
 */
export async function prepareDatabase() {
  // WAL makes saving faster, and lets the app read while it writes.
  sqlite.execSync('PRAGMA journal_mode = WAL');

  // Some updates replace a table: copy it, then delete the old one. With foreign keys on, SQLite
  // would also delete every row that points to it, for example all sets when workouts is replaced.
  sqlite.execSync('PRAGMA foreign_keys = OFF');
  await migrate(db, migrations);
  sqlite.execSync('PRAGMA foreign_keys = ON');

  seedLibrary();
}
