import "server-only";
import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import { env } from "./env";

// Uno script aperto insieme all'app può tenere il database occupato: si aspetta fino a 5 secondi.
export const db = drizzle(createClient({ url: env.DATABASE_URL, timeout: 5000 }));
