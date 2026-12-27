import pg from "pg";
import "dotenv/config";

const { Pool } = pg;

/**
 * Central PostgreSQL connection pool.
 * Uses DATABASE_URL if present, otherwise the individual PG* vars.
 */
export const pool = new Pool(
  process.env.DATABASE_URL
    ? { connectionString: process.env.DATABASE_URL }
    : {
        host: process.env.PGHOST ?? "localhost",
        port: Number(process.env.PGPORT ?? 5432),
        user: process.env.PGUSER ?? "azlingo",
        password: process.env.PGPASSWORD ?? "azlingo",
        database: process.env.PGDATABASE ?? "azlingo",
        max: 10,
        idleTimeoutMillis: 30_000,
        connectionTimeoutMillis: 5_000,
      },
);

pool.on("error", (err) => {
  console.error("[pg] unexpected pool error:", err.message);
});

/** Run a parameterised query. */
export async function query(text, params) {
  return pool.query(text, params);
}

/** Run work inside a transaction. */
export async function withTransaction(fn) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await fn(client);
    await client.query("COMMIT");
    return result;
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

export async function closePool() {
  await pool.end();
}
