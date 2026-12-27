/**
 * Minimal SQL migration runner.
 *  - Creates a `migrations` bookkeeping table on first run.
 *  - Applies any .sql file in /migrations that hasn't been applied yet.
 *  - Each migration runs inside a transaction.
 *
 * Usage:
 *   npm run migrate            # apply pending migrations
 *   npm run migrate:status     # show applied/pending without applying
 */
import pg from "pg";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import "dotenv/config";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MIGRATIONS_DIR = path.join(__dirname, "..", "migrations");

const { Pool } = pg;
const pool = new Pool(
  process.env.DATABASE_URL
    ? { connectionString: process.env.DATABASE_URL }
    : {
        host: process.env.PGHOST ?? "localhost",
        port: Number(process.env.PGPORT ?? 5432),
        user: process.env.PGUSER ?? "azlingo",
        password: process.env.PGPASSWORD ?? "azlingo",
        database: process.env.PGDATABASE ?? "azlingo",
      },
);

async function ensureMigrationsTable(client) {
  await client.query(`
    CREATE TABLE IF NOT EXISTS migrations (
      id          SERIAL PRIMARY KEY,
      name        TEXT NOT NULL UNIQUE,
      applied_at  TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `);
}

function listMigrationFiles() {
  if (!fs.existsSync(MIGRATIONS_DIR)) return [];
  return fs
    .readdirSync(MIGRATIONS_DIR)
    .filter((f) => f.endsWith(".sql"))
    .sort();
}

async function main() {
  const statusOnly = process.argv.includes("--status");
  const client = await pool.connect();

  try {
    await ensureMigrationsTable(client);
    const { rows } = await client.query("SELECT name FROM migrations");
    const applied = new Set(rows.map((r) => r.name));
    const files = listMigrationFiles();

    const pending = files.filter((f) => !applied.has(f));

    console.log(`Found ${files.length} migration(s), ${applied.size} applied, ${pending.length} pending.`);

    if (statusOnly) {
      for (const f of files) {
        console.log(`  [${applied.has(f) ? "x" : " "}] ${f}`);
      }
      return;
    }

    for (const file of pending) {
      const sql = fs.readFileSync(path.join(MIGRATIONS_DIR, file), "utf8");
      console.log(`→ applying ${file} ...`);
      try {
        await client.query("BEGIN");
        await client.query(sql);
        await client.query("INSERT INTO migrations (name) VALUES ($1)", [file]);
        await client.query("COMMIT");
        console.log(`  ✓ ${file}`);
      } catch (err) {
        await client.query("ROLLBACK");
        console.error(`  ✗ ${file} failed: ${err.message}`);
        process.exitCode = 1;
        break;
      }
    }

    if (pending.length === 0) console.log("Database is up to date.");
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch((err) => {
  console.error("Migration failed:", err.message);
  process.exit(1);
});
