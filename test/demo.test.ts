import { eq } from "drizzle-orm";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

vi.mock("next/headers", () => ({ cookies: async () => ({ set: () => {} }), headers: async () => new Headers() }));

const ORIGINE = "http://localhost:3110";
const CHIAVE = "chiave-di-prova-chiave-di-prova-00";

const avvia = async (demo: "0" | "1") => {
  vi.resetModules();
  vi.stubEnv("DEMO", demo);
  vi.stubEnv("CRON_SECRET", CHIAVE);
  const [{ POST }, { GET }, { db }, { user }, { annuncio }, { fotoFile }] = await Promise.all([
    import("@/app/api/demo/route"), import("@/app/api/pulizia/route"), import("@/lib/db"),
    import("@/modules/accessi/schema"), import("@/modules/annunci/schema"), import("@/modules/foto/schema"),
  ]);
  return {
    db, user, annuncio, fotoFile,
    entra: (origin = ORIGINE) => POST(new Request(`${ORIGINE}/api/demo`, { method: "POST", headers: { origin } })),
    pulisci: (chiave = CHIAVE) => GET(new Request(`${ORIGINE}/api/pulizia`, { headers: { authorization: `Bearer ${chiave}` } })),
  };
};
beforeEach(async () => {
  const { db, user } = await avvia("1");
  await db.delete(user);
});
afterEach(() => vi.unstubAllEnvs());

test("ogni visitatore ha il suo utente con i suoi annunci finti", async () => {
  const a = await avvia("1");
  for (let i = 0; i < 2; i++) {
    const r = await a.entra();
    expect([r.status, r.headers.getSetCookie().some((c) => c.includes("session_token"))]).toEqual([200, true]);
  }
  const annunci = await a.db.select({ di: a.annuncio.utenteId }).from(a.annuncio);
  expect([annunci.length, new Set(annunci.map((x) => x.di)).size]).toEqual([8, 2]);
});

test("la pulizia toglie solo gli utenti di prova vecchi, con le loro foto", async () => {
  const a = await avvia("1");
  await a.entra();
  const date = { createdAt: new Date(0), updatedAt: new Date(0) };
  await a.db.insert(a.user).values({ id: "vero", name: "Vero", email: "vero@prova.it", ...date });
  expect(await (await a.pulisci()).json()).toEqual({ eliminati: 0 });
  await a.db.update(a.user).set({ createdAt: new Date(0) }).where(eq(a.user.name, "Visitatore"));
  expect((await a.pulisci("sbagliata")).status).toBe(404);
  expect(await (await a.pulisci()).json()).toEqual({ eliminati: 1 });
  expect((await a.db.select().from(a.user)).map((u) => u.id)).toEqual(["vero"]);
  expect(await a.db.select({ id: a.fotoFile.fotoId }).from(a.fotoFile)).toEqual([]);
});

test("si entra solo nella demo, dalle nostre pagine e fino al limite del giorno", async () => {
  const a = await avvia("1");
  expect((await a.entra("https://altro.it")).status).toBe(404);
  const ora = { createdAt: new Date(), updatedAt: new Date() };
  await a.db.insert(a.user).values(Array.from({ length: 100 }, (_, i) =>
    ({ id: `d${i}`, name: "Visitatore", email: `${i}@demo.invalid`, ...ora })));
  expect((await a.entra()).status).toBe(429);
  const spenta = await avvia("0");
  expect([(await spenta.entra()).status, (await spenta.pulisci()).status]).toEqual([404, 404]);
});
