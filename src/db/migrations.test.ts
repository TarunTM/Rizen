import migrations from '@/db/migrations';

const { readdirSync, readFileSync } = jest.requireActual('fs');

// The phone only gets index.ts. If this fails, run: npm run db:generate
test('index.ts holds the same SQL as the .sql files', () => {
  const folder = 'src/db/migrations/';
  const allFiles: string[] = readdirSync(folder);
  const sqlFiles = allFiles.filter((name) => name.endsWith('.sql')).sort();

  expect(migrations.journal.entries.map((entry) => `${entry.tag}.sql`)).toEqual(sqlFiles);
  expect(Object.values(migrations.migrations)).toEqual(
    sqlFiles.map((name) => readFileSync(folder + name, 'utf8')),
  );
});
