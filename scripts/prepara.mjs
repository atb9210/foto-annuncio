// Primo avvio: crea .env con un segreto casuale. Se .env esiste già non lo tocca.
import { randomBytes } from "node:crypto";
import { existsSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

if (existsSync(".env")) {
  console.log(".env esiste già: lo lascio com'è.");
} else {
  writeFileSync(".env", [
    `DATABASE_URL=${pathToFileURL("foto-annuncio.db").href}`,
    `BETTER_AUTH_SECRET=${randomBytes(32).toString("hex")}`,
    "BETTER_AUTH_URL=http://localhost:3110",
    "AI_SIMULATA=1",
    "",
  ].join("\n"), { mode: 0o600, flag: "wx" });
  console.log("Creato .env");
}
