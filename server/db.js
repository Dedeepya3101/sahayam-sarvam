import pg from 'pg';
import { readFile } from 'node:fs/promises';

const { Pool } = pg;
export let databaseMode = process.env.DATABASE_URL ? 'postgres' : 'memory';
let pool;
export async function query(text, values) {
  if (databaseMode !== 'postgres' || !pool) throw new Error('PostgreSQL is not active.');
  const result = await pool.query(text, values);
  return result.rows;
}
export async function initializeDatabase(seed) {
  if (!process.env.DATABASE_URL?.trim()) {
    databaseMode = 'memory';
    console.log('Database mode: In-Memory (DATABASE_URL is not configured).');
    return;
  }
  pool = new Pool({ connectionString: process.env.DATABASE_URL, connectionTimeoutMillis: 4000, max: 8, idleTimeoutMillis: 30000, ssl: process.env.PGSSL === 'true' ? { rejectUnauthorized: false } : undefined });
  try {
    let connected = false;
    for (let attempt = 1; attempt <= 3 && !connected; attempt++) {
      try { await pool.query('SELECT 1'); connected = true; }
      catch (error) {
        console.error(`PostgreSQL connection attempt ${attempt}/3 failed: ${error.message}`);
        if (attempt < 3) await new Promise(resolve => setTimeout(resolve, attempt * 700));
        else throw error;
      }
    }
    const schema = await readFile(new URL('./schema.sql', import.meta.url), 'utf8');
    await pool.query(schema);
    await pool.query(`ALTER TABLE reports
      ADD COLUMN IF NOT EXISTS person_photo_data TEXT,
      ADD COLUMN IF NOT EXISTS consent_confirmed BOOLEAN DEFAULT FALSE,
      ADD COLUMN IF NOT EXISTS doc_type TEXT,
      ADD COLUMN IF NOT EXISTS doc_last4 TEXT,
      ADD COLUMN IF NOT EXISTS doc_eligibility_hint TEXT`);
    const { rows } = await pool.query('SELECT COUNT(*)::int AS count FROM shelters');
    if (!rows[0].count) {
      for (const s of seed) await pool.query(`INSERT INTO shelters(id,name,category,free_treatment,city,district,lat,lng,languages,phone,open_beds,meal_capacity,verified,updated_at) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,NOW()) ON CONFLICT(id) DO NOTHING`, [s.id,s.name,s.category,s.free_treatment||false,s.city||'Vijayawada',s.district||'NTR',s.lat,s.lng,s.languages||[],s.phone||null,s.open_beds??null,s.meal_capacity??null,s.verified]);
    }
    databaseMode = 'postgres';
    console.log('Database mode: PostgreSQL connected.');
  } catch (error) {
    console.error(`PostgreSQL unavailable; using In-Memory mode: ${error.message}`);
    databaseMode = 'memory';
    await pool.end().catch(()=>{});
    pool = null;
  }
}
