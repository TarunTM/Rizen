import { migrate } from 'drizzle-orm/expo-sqlite/migrator';

import { db, sqlite } from '@/db/client';
import migrations from '@/db/migrations';
import { updateRewards } from '@/db/rewards';
import { updateSchedule } from '@/db/schedule';
import { seedLibrary } from '@/db/seed';
import { createUser } from '@/db/user';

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

  createUser();
  seedLibrary();
  // For a plan picked in an older version of the app, which didn't note its rest days yet.
  db.transaction((tx) => updateSchedule(tx));
  // For workouts from before the app knew XP, or if something went wrong last time.
  updateRewards();
}
