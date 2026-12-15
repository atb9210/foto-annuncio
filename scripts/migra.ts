import { chmodSync } from "node:fs";
import { sql } from "drizzle-orm";
import { migrate } from "drizzle-orm/libsql/migrator";
import { db } from "@/lib/db";
import { env } from "@/lib/env";

if (env.DATABASE_URL.startsWith("file:")) {
  chmodSync(new URL(env.DATABASE_URL), 0o600); // leggibile solo da questo utente
  await db.run(sql`pragma journal_mode = wal`);
}
await migrate(db, { migrationsFolder: "./migrazioni" });
console.log("Database aggiornato.");
