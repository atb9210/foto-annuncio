import { globSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";

const MASSIMO = 80;

test(`nessun file supera ${MASSIMO} righe`, () => {
  const lunghi = globSync("{app,lib,modules,frontend,scripts,test}/**/*.{ts,tsx,css}")
    .filter((f) => readFileSync(f, "utf8").trimEnd().split("\n").length > MASSIMO);
  expect(lunghi).toEqual([]);
});
