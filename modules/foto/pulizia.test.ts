import { sql } from "drizzle-orm";
import { beforeEach, expect, test, vi } from "vitest";
import { eliminaAnnuncio, eliminaFoto, ordinaFoto } from "@/lib/contratto";
import { db } from "@/lib/db";
import { carica, conFoto, daCapo, dati, file, nuovo, scatto } from "@/test/aiuti";
import { foto } from "./schema";

vi.mock("@/lib/sessione", () => ({ utente: vi.fn() }));
beforeEach(daCapo);

test("se il secondo file non si salva non resta niente", async () => {
  const { id } = await nuovo();
  const log = vi.spyOn(console, "error").mockImplementation(() => {});
  await db.run(sql`create trigger guasto before insert on foto_file when new.taglia = 'grande'
    begin select raise(abort, 'disco pieno: nota segreta'); end`);
  const r = await carica(id, new Uint8Array(await scatto()));
  await db.run(sql`drop trigger guasto`);
  expect([r.status, await file(), await db.select().from(foto)]).toEqual([500, [], []]);
  expect(JSON.stringify(log.mock.calls)).not.toContain("segreta");
  log.mockRestore();
});

test("annuncio eliminato durante il caricamento: nessun file resta", async () => {
  const { id } = await nuovo();
  const corpo = new Uint8Array(await scatto());
  const [r] = await Promise.all([carica(id, new ReadableStream({
    async start(c) {
      c.enqueue(corpo);
      dati(await eliminaAnnuncio({ annuncioId: id }));
      c.close();
    },
  })), null]);
  expect([r.status, await file()]).toEqual([404, []]);
});

test("ordinare vuole tutte le foto una volta sola, eliminare toglie i file", async () => {
  const a = await nuovo();
  const [uno, due] = [await conFoto(a), await conFoto(a)];
  const ordina = (...fotoIds: string[]) => ordinaFoto({ annuncioId: a.id, fotoIds });
  expect(dati(await ordina(due.id, uno.id)).foto.map((f) => f.id)).toEqual([due.id, uno.id]);
  expect(await ordina(uno.id)).toMatchObject({ errore: "dati_non_validi" });
  expect(await ordina(uno.id, uno.id)).toMatchObject({ errore: "dati_non_validi" });
  expect(dati(await eliminaFoto({ fotoId: due.id })).foto.map((f) => f.id)).toEqual([uno.id]);
  expect(await file()).toHaveLength(2);
});
