import { expect, test, vi } from "vitest";

const carica = async (simulata: string, chiave: string) => {
  vi.resetModules();
  vi.stubEnv("AI_SIMULATA", simulata);
  vi.stubEnv("ANTHROPIC_API_KEY", chiave);
  return (await import("@/lib/env")).env;
};

test("senza chiave e senza simulazione l'app non parte", async () => {
  await expect(carica("", "")).rejects.toThrow();
  await expect(carica("0", "")).rejects.toThrow();
  expect((await carica("1", "")).AI_SIMULATA).toBe(true);
  expect(await carica("", "finta")).toMatchObject({ AI_SIMULATA: false, AI_MODELLO: "claude-opus-5-5" });
});
