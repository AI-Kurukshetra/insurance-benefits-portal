const fs = require("fs");
const path = require("path");
const { Client } = require("pg");
require("dotenv").config({ path: path.join(__dirname, "..", ".env.local") });

function resolveConnectionString() {
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL;

  const txtPath = path.join(__dirname, "..", "subabase.txt");
  if (!fs.existsSync(txtPath)) {
    throw new Error("subabase.txt was not found and DATABASE_URL is not set.");
  }

  const raw = fs.readFileSync(txtPath, "utf8").trim();
  if (!raw) {
    throw new Error("subabase.txt is empty.");
  }

  if (!raw.includes("[YOUR-PASSWORD]")) {
    return raw;
  }

  const password = process.env.SUPABASE_DB_PASSWORD;
  if (!password) {
    throw new Error("Database password is missing. Put the real password in subabase.txt or set SUPABASE_DB_PASSWORD in .env.local.");
  }

  return raw.replace("[YOUR-PASSWORD]", encodeURIComponent(password));
}

async function run() {
  const sqlPath = path.join(__dirname, "..", "database", "migrations", "20260314_fix_auth_profile_trigger.sql");
  const sql = fs.readFileSync(sqlPath, "utf8");
  const connectionString = resolveConnectionString();

  const client = new Client({ connectionString, ssl: { rejectUnauthorized: false } });
  await client.connect();

  try {
    console.log("Applying Supabase auth/profile trigger fix...");
    await client.query(sql);
    console.log("Auth/profile trigger fix applied successfully.");
  } finally {
    await client.end();
  }
}

run().catch((error) => {
  console.error("Failed to apply auth/profile trigger fix.");
  console.error(error.message || error);
  process.exit(1);
});
