import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const migrationFile = path.join(
  scriptDirectory,
  '../supabase/migrations/202609160003_add_service_location_to_bookings.sql',
);
const sql = fs.readFileSync(migrationFile, 'utf8');

console.log('Migration SQL:');
console.log(sql);
console.log('\nUntuk menerapkan migration, gunakan prosedur deployment Supabase yang disetujui.');
