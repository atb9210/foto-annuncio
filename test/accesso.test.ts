import { createHmac } from "node:crypto";
import { beforeEach, expect, test, vi } from "vitest";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { rateLimit, user } from "@/modules/accessi/schema";
import { ORIGINE } from "./aiuti";

vi.mock("@/lib/sessione", () => ({ utente: vi.fn() }));
vi.mock("next/headers", () => ({ cookies: async () => ({ set: () => {} }), headers: async () => new Headers() }));

const email = "chi@prova.it";
const password = "una-password-lunga";
let cookie = "";

const chiama = async (percorso: string, corpo: object) => {
  const r = await auth.handler(new Request(`${ORIGINE}/api/auth${percorso}`, {
    method: "POST", body: JSON.stringify(corpo),
    headers: { "content-type": "application/json", origin: ORIGINE, cookie, "x-forwarded-for": "10.0.0.1" },
  }));
  const nuovi = r.headers.getSetCookie().map((c) => c.split(";")[0]!);
  if (nuovi.length) cookie = nuovi.join("; ");
  return { stato: r.status, corpo: await r.json() };
};
const sessione = () => auth.api.getSession({ headers: new Headers({ cookie }) });

// Codice TOTP standard: 6 cifre, 30 secondi, SHA-1.
const codice = (uri: string) => {
  const cifre = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  const bit = [...new URL(uri).searchParams.get("secret")!].map((c) => cifre.indexOf(c).toString(2).padStart(5, "0")).join("");
  const chiave = Buffer.from(bit.match(/.{8}/g)!.map((b) => parseInt(b, 2)));
  const tempo = Buffer.alloc(8);
  tempo.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30000)));
  const h = createHmac("sha1", chiave).update(tempo).digest();
  return String((h.readUInt32BE(h[19]! & 15) & 0x7fffffff) % 1e6).padStart(6, "0");
};

beforeEach(async () => {
  cookie = "";
  await db.delete(rateLimit);
  await db.delete(user);
  const { internalAdapter, password: cifra } = await auth.$context;
  const u = await internalAdapter.createUser({ name: "Chi", email, emailVerified: true }, { method: "email-password" });
  await internalAdapter.linkAccount({
    userId: u.id, accountId: u.id, providerId: "credential", password: await cifra.hash(password),
  });
});

test("registrazione chiusa", async () => {
  const r = await chiama("/sign-up/email", { name: "x", email: "x@prova.it", password });
  expect(r.stato).toBe(400);
  expect(await db.select().from(user)).toHaveLength(1);
});

test("senza 2FA si entra, con la 2FA attiva serve il codice", async () => {
  await chiama("/sign-in/email", { email, password });
  expect((await sessione())?.user.email).toBe(email);
  const { corpo } = await chiama("/two-factor/enable", { password });
  expect((await chiama("/two-factor/verify-totp", { code: codice(corpo.totpURI) })).stato).toBe(200);

  cookie = "";
  expect((await chiama("/sign-in/email", { email, password })).corpo.twoFactorRedirect).toBe(true);
  expect(await sessione()).toBeNull();
  expect((await chiama("/two-factor/verify-totp", { code: "000000" })).stato).toBe(401);
  expect(await sessione()).toBeNull();
  await chiama("/two-factor/verify-totp", { code: codice(corpo.totpURI) });
  expect((await sessione())?.user.email).toBe(email);
});

test("dopo 5 tentativi si aspetta, con il conteggio nel database", async () => {
  const stati = [];
  for (let i = 0; i < 6; i++) stati.push((await chiama("/sign-in/email", { email, password: "sbagliata" })).stato);
  expect(stati).toEqual([401, 401, 401, 401, 401, 429]);
  expect((await db.select().from(rateLimit)).length).toBeGreaterThan(0);
});
