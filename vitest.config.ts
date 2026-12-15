import { tmpdir } from "node:os";
import { defineConfig } from "vitest/config";

const cartella = `${tmpdir()}/foto-annuncio-test`;

export default defineConfig({
  resolve: {
    alias: {
      "@": import.meta.dirname,
      "server-only": `${import.meta.dirname}/test/vuoto.ts`,
    },
  },
  test: {
    // Database e foto temporanei, AI simulata: i test non toccano mai quelli veri.
    env: {
      DATABASE_URL: `file:${cartella}/prova.db`,
      CARTELLA_FOTO: `${cartella}/foto`,
      BETTER_AUTH_SECRET: "solo-per-i-test-solo-per-i-test-00",
      BETTER_AUTH_URL: "http://localhost:3110",
      AI_SIMULATA: "1",
      ANTHROPIC_API_KEY: "",
    },
    globalSetup: "./test/prepara.ts",
    fileParallelism: false,
    testTimeout: 20_000, // hash delle password e foto sono lenti se il computer è occupato
  },
});
