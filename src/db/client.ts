import { drizzle } from 'drizzle-orm/expo-sqlite';
import { openDatabaseSync } from 'expo-sqlite';

import { isDemo } from '@/db/demoMode';
import * as schema from '@/db/schema';

/** The database file. Only prepare.ts needs it directly, everything else uses `db`. */
export const sqlite = openDatabaseSync(isDemo ? 'rizen-demo.db' : 'rizen.db');

export const db = drizzle(sqlite, { schema });

/** What `db.transaction()` hands you. Everything you do with it is saved together, or not at all. */
export type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];
