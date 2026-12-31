import { initializeDatabase, db } from '../app/db/database';

function run(sql: string): Promise<void> {
  return new Promise((resolve, reject) => {
    db.run(sql, (err) => (err ? reject(err) : resolve()));
  });
}

export default async function globalSetup(): Promise<void> {
  await run('DELETE FROM sessions');
  await run('DELETE FROM audit_logs');
  await run('DELETE FROM users');
  await initializeDatabase();
  await new Promise<void>((resolve, reject) => {
    db.close((err) => (err ? reject(err) : resolve()));
  });
}