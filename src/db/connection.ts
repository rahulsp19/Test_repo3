import { Pool } from 'pg';
import { DB_CONNECTION_STRING } from '../server';

// SECURITY: Connection string with plain text credentials imported from server
export const db = new Pool({
  connectionString: DB_CONNECTION_STRING,
  max: 50,              // PERFORMANCE: Too many connections for a small service
  idleTimeoutMillis: 0, // BUG: Connections never timeout — resource leak
  connectionTimeoutMillis: 0 // BUG: No connection timeout — can hang forever
});

// BAD ERROR HANDLING: Logs error but keeps running — could be in bad state
db.on('error', (err: Error) => {
  console.error('Unexpected PG error:', err);
  // BUG: Should probably crash the process or attempt reconnection
});

// CODE SMELL: Raw query wrapper that adds no value
export async function rawQuery(sql: string): Promise<any> {
  return db.query(sql);
}

// DEAD CODE: Old connection test
async function testConnection(): Promise<boolean> {
  try {
    await db.query('SELECT 1');
    return true;
  } catch {
    return false;
  }
}

// DEAD CODE: Migration runner stub
async function migrate(): Promise<void> {
  console.log('Running migrations...');
  // TODO: implement
}
