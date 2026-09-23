// Script untuk menjalankan migration SQL ke Supabase
// Jalankan: node scripts/run-migration.js

const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

const SUPABASE_URL = 'https://dcurormjmbbdxddcvlzd.supabase.co';
// Gunakan service role key jika tersedia, atau anonymous key untuk DDL yang diizinkan
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9'; // placeholder

const migrationFile = path.join(__dirname, '../supabase/migrations/202609160003_add_service_location_to_bookings.sql');
const sql = fs.readFileSync(migrationFile, 'utf8');

console.log('Migration SQL:');
console.log(sql);
console.log('\nUntuk menjalankan migration ini, copy SQL di atas ke:');
console.log('Supabase Dashboard → SQL Editor → New Query → Paste → Run');
