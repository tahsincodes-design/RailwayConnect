import { createHash } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import pool from "../src/config/db.ts";

/**
 * Applies every pending SQL migration in apps/api/db/migrations exactly once.
 *
 * Reuses the existing pg Pool from src/config/db.ts, which reads apps/api/.env.
 * Each file runs inside one transaction and is recorded in
 * public.schema_migrations with a SHA-256 checksum. A changed applied file is
 * rejected rather than re-run.
 *
 * Checksums are computed over LF-normalized text so a Git checkout that
 * converts line endings cannot invalidate an applied migration.
 *
 * Run from apps/api:
 *   npm run db:migrate
 */

const MIGRATIONS_DIR = resolve(
  dirname(fileURLToPath(import.meta.url)),
  "../db/migrations",
);

const LOCK_KEY = "railconnect.schema_migrations";

function checksumOf(content: string): string {
  return createHash("sha256").update(content.replace(/\r\n/g, "\n")).digest("hex");
}

async function ensureMigrationTable(): Promise<void> {
  const ddl = `
    CREATE TABLE IF NOT EXISTS public.schema_migrations (
      version     text        NOT NULL PRIMARY KEY,
      checksum    text        NOT NULL,
      applied_at  timestamptz NOT NULL DEFAULT now(),
      applied_by  text        NOT NULL DEFAULT current_user
    );
    REVOKE ALL PRIVILEGES ON TABLE public.schema_migrations FROM PUBLIC;
  `;

  try {
    await pool.query(ddl);
  } catch (error) {
    // Two runners starting together can race inside CREATE TABLE IF NOT
    // EXISTS. If the relation now exists, treat the race as success.
    const code =
      error !== null && typeof error === "object" && "code" in error
        ? String((error as { code?: unknown }).code)
        : "";

    if (code !== "23505" && code !== "42P07") {
      throw error;
    }
  }
}

async function main(): Promise<void> {
  await ensureMigrationTable();

  const files = (await readdir(MIGRATIONS_DIR))
    .filter((file) => file.endsWith(".sql"))
    .sort((left, right) => (left < right ? -1 : left > right ? 1 : 0));

  const appliedResult = await pool.query<{
    version: string;
    checksum: string;
  }>("SELECT version, checksum FROM public.schema_migrations");

  const applied = new Map(
    appliedResult.rows.map((row) => [row.version, row.checksum]),
  );

  let appliedNow = 0;

  for (const file of files) {
    const path = join(MIGRATIONS_DIR, file);
    const sql = await readFile(path, "utf8");
    const checksum = checksumOf(sql);
    const previousChecksum = applied.get(file);

    if (previousChecksum !== undefined) {
      if (previousChecksum !== checksum) {
        throw new Error(
          `Checksum mismatch for ${file}. The file changed after it was applied; create a new migration instead of editing it.`,
        );
      }
      console.log(`skip    ${file} (already applied)`);
      continue;
    }

    const client = await pool.connect();

    try {
      await client.query("BEGIN");

      // Serialize concurrent runners. The lock is released at COMMIT/ROLLBACK.
      await client.query(
        "SELECT pg_advisory_xact_lock(hashtext($1))",
        [LOCK_KEY],
      );

      // Another runner may have applied this file while we waited.
      const recheck = await client.query<{ checksum: string }>(
        "SELECT checksum FROM public.schema_migrations WHERE version = $1",
        [file],
      );

      if (recheck.rowCount !== null && recheck.rowCount > 0) {
        await client.query("ROLLBACK");
        console.log(`skip    ${file} (applied by another runner)`);
        continue;
      }

      await client.query(sql);
      await client.query(
        "INSERT INTO public.schema_migrations (version, checksum) VALUES ($1, $2)",
        [file, checksum],
      );
      await client.query("COMMIT");
      appliedNow += 1;
      console.log(`applied ${file}`);
    } catch (error) {
      try {
        await client.query("ROLLBACK");
      } catch {
        // The connection may already be broken; keep the original error.
      }
      const reason = error instanceof Error ? error.message : String(error);
      throw new Error(`Failed to apply ${file}: ${reason}`);
    } finally {
      client.release();
    }
  }

  console.log(
    `Migrations complete. Applied ${appliedNow} new file(s); ${files.length} total.`,
  );
}

main()
  .catch((error: unknown) => {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`Migration failed: ${message}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
