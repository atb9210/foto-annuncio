import { mkdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import { migrate } from "drizzle-orm/libsql/migrator";

const cartella = `${tmpdir()}/foto-annuncio-test`;

export default async function prepara() {
  rmSync(cartella, { recursive: true, force: true });
  mkdirSync(cartella, { recursive: true });
  await migrate(drizzle(createClient({ url: `file:${cartella}/prova.db` })), { migrationsFolder: "./migrazioni" });
}
