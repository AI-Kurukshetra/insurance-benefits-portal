/*
  Initialization script for local/migrated DB.
  Behavior:
  - If `DATABASE_URL` is provided, uses `pg` to run SQL files in database/schema then seeds.
  - Otherwise prints instructions for running SQL in Supabase SQL Editor.

  Usage: node scripts/init-db.js
*/
const fs = require('fs')
const path = require('path')

async function run() {
  const databaseUrl = process.env.DATABASE_URL
  const schemaDir = path.join(__dirname, '..', 'database', 'schema')
  const seedDir = path.join(__dirname, '..', 'database', 'seed')

  let files = fs.readdirSync(schemaDir).filter(f => f.endsWith('.sql'))
  // Prefer a safe order for files that have FK dependencies which don't match numeric prefixes
  const priority = [
    '01_profiles.sql',
    '02_employer_groups.sql',
    '03_open_enrollment_windows.sql',
    '04_plans.sql',
    '05_dependents.sql',
    '07_enrollments.sql', // ensure enrollments before beneficiaries
    '06_beneficiaries.sql',
    // ensure any create_* helper files that define users/policies run early
    'create_users_table.sql',
    'create_policies_table.sql',
    'create_claims_table.sql',
  ]

  const ordered = []
  for (const p of priority) {
    const idx = files.indexOf(p)
    if (idx !== -1) {
      ordered.push(p)
      files.splice(idx, 1)
    }
  }

  files = ordered.concat(files.sort((a, b) => {
    const numA = (a.match(/^(\d+)_/) || [])[1]
    const numB = (b.match(/^(\d+)_/) || [])[1]
    if (numA && numB) return Number(numA) - Number(numB)
    if (numA) return -1
    if (numB) return 1
    return a.localeCompare(b)
  }))

  if (!databaseUrl) {
    console.log('No DATABASE_URL detected.');
    console.log('To initialize the Supabase project run the SQL files in database/schema/*.sql in the Supabase SQL Editor.');
    console.log('Then run the seed files in database/seed/*.sql.');
    console.log('Alternatively set DATABASE_URL and rerun this script to run locally.');
    console.log('\nFiles:')
    files.forEach(f => console.log(' - ' + path.join('database','schema', f)))
    return
  }

  const { Client } = require('pg')
  const client = new Client({ connectionString: databaseUrl })
  await client.connect()

  try {
    for (const f of files) {
      const sql = fs.readFileSync(path.join(schemaDir, f), 'utf8')
      console.log('Running', f)
      try {
        await client.query(sql)
      } catch (err) {
        const msg = err && err.message ? err.message : String(err)
        if (/already exists/i.test(msg)) {
          console.warn('Skipping - already exists:', f)
          continue
        }
        throw err
      }
    }

    const seeds = fs.readdirSync(seedDir).filter(f => f.endsWith('.sql'))
      .sort((a, b) => {
        const numA = (a.match(/^(\d+)_/) || [])[1];
        const numB = (b.match(/^(\d+)_/) || [])[1];
        if (numA && numB) return Number(numA) - Number(numB);
        if (numA) return -1;
        if (numB) return 1;
        return a.localeCompare(b);
      })

    for (const f of seeds) {
      const sql = fs.readFileSync(path.join(seedDir, f), 'utf8')
      console.log('Seeding', f)
      try {
        await client.query(sql)
      } catch (err) {
        const msg = err && err.message ? err.message : String(err)
        if (/already exists|duplicate key|violates unique constraint/i.test(msg)) {
          console.warn('Skipping seed - likely already applied:', f)
          continue
        }
        throw err
      }
    }

    console.log('DB initialization complete.')
  } catch (err) {
    console.error('Error running SQL:', err)
  } finally {
    await client.end()
  }
}

run().catch(err => {
  console.error(err);
  process.exit(1)
})
