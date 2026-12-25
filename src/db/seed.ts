import { sql } from 'drizzle-orm';
import type { ExpoSQLiteDatabase } from 'drizzle-orm/expo-sqlite';

import { DRAWINGS } from '@/db/library/drawings';
import { EXERCISES } from '@/db/library/exercises';
import * as schema from '@/db/schema';
import { fingerprint } from '@/lib/fingerprint';

const exerciseRows = EXERCISES.map((exercise, position) => ({
  ...exercise,
  image: exercise.id in DRAWINGS ? exercise.id : null,
  position,
}));

/**
 * Copies the exercise library into the database, so plans and history can point to it.
 * Runs at every start, but only writes when this version of the app has a different library.
 */
export function seedLibrary(db: ExpoSQLiteDatabase<typeof schema>) {
  // user_version is a number SQLite keeps in the database file for apps to use as they like.
  const saved = db.get<{ user_version: number }>(sql`PRAGMA user_version`).user_version;
  const current = fingerprint(JSON.stringify(exerciseRows));
  if (saved === current) return;

  // All or nothing: if anything fails, the old library stays and the next start tries again.
  db.transaction((tx) => {
    tx.insert(schema.exercises)
      .values(exerciseRows)
      // Update the rows that exist. Deleting them would break the plans and history that use them.
      .onConflictDoUpdate({
        target: schema.exercises.id,
        set: {
          name: sql`excluded.name`,
          muscle: sql`excluded.muscle`,
          equipment: sql`excluded.equipment`,
          image: sql`excluded.image`,
          cues: sql`excluded.cues`,
          position: sql`excluded.position`,
        },
      })
      .run();

    tx.run(sql.raw(`PRAGMA user_version = ${current}`));
  });
}
