import { asc, eq } from 'drizzle-orm';

import { db } from '@/db/client';
import { exercises } from '@/db/schema';

export function getExercises() {
  return db.select().from(exercises).orderBy(asc(exercises.position)).all();
}

export function getExercise(id: string) {
  return db.select().from(exercises).where(eq(exercises.id, id)).get();
}
