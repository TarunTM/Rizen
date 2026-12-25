import { db } from '@/db/client';
import { users, type User } from '@/db/schema';

/** You. prepare.ts makes sure the row exists. */
export function getUser(): User {
  return db.select().from(users).limit(1).get()!;
}

export function updateUser(changes: Partial<Omit<User, 'id'>>) {
  // There is only one row, so this needs no `where`.
  db.update(users).set(changes).run();
}

export function createUser() {
  if (!db.select({ id: users.id }).from(users).limit(1).get()) {
    db.insert(users).values({}).run();
  }
}
