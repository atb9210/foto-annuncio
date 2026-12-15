import sharp from "sharp";
import { beforeEach, expect, test, vi } from "vitest";
import { GET } from "@/app/api/foto/[id]/route";
import { leggiAnnuncio } from "@/lib/contratto";
import { carica, conFoto, daCapo, dati, file, nuovo, ORIGINE, scatto } from "@/test/aiuti";

vi.mock("@/lib/sessione", () => ({ utente: vi.fn() }));
beforeEach(daCapo);

const errore = async (r: Response) => [r.status, (await r.json()).errore];
const bytes = async () => new Uint8Array(await scatto());
const vuoto = { width: 10, height: 10, channels: 3, background: "#fff" } as const;

test("la foto si raddrizza, perde GPS e dati nascosti e ha due taglie", async () => {
  expect((await sharp(await scatto()).metadata()).exif?.includes("Segreta")).toBe(true);
  const f = await conFoto(await nuovo());
  expect(f).toMatchObject({ ordine: 0, larghezza: 40, altezza: 60 });
  for (const taglia of ["piccola", "grande"]) {
    const r = await GET(new Request(`${ORIGINE}/x?taglia=${taglia}`), { params: Promise.resolve({ id: f.id }) });
    expect(r.headers.get("cache-control")).toContain("private");
    const meta = await sharp(Buffer.from(await r.arrayBuffer())).metadata();
    expect([meta.format, meta.width, meta.exif, meta.orientation, meta.xmp]).toEqual(["jpeg", 40, undefined, undefined, undefined]);
  }
  const storta = await GET(new Request(`${ORIGINE}/x?taglia=../env`), { params: Promise.resolve({ id: f.id }) });
  expect(await errore(storta)).toEqual([400, "dati_non_validi"]);
});

test("si accettano solo JPEG, PNG e WebP veri, entro byte e pixel", async () => {
  const { id } = await nuovo();
  const troppiPixel = sharp({ create: { ...vuoto, width: 8000, height: 5001 } }).png();
  const rifiutati = [
    "<svg xmlns='http://www.w3.org/2000/svg' width='9' height='9'/>", "",
    new Uint8Array(await sharp({ create: vuoto }).gif().toBuffer()),
    (await bytes()).slice(0, 200), new Uint8Array(await troppiPixel.toBuffer()), new Uint8Array(10 * 1024 * 1024 + 1),
  ];
  for (const corpo of rifiutati) expect(await errore(await carica(id, corpo))).toEqual([422, "foto_non_valida"]);
  for (const buona of [sharp({ create: vuoto }).png(), sharp({ create: vuoto }).webp()]) {
    expect((await carica(id, new Uint8Array(await buona.toBuffer()))).status).toBe(200);
  }
  expect(await file()).toHaveLength(4);
});

test("un corpo senza fine si interrompe al limite", async () => {
  let letti = 0;
  const corpo = new ReadableStream({ pull: (c) => { letti++; c.enqueue(new Uint8Array(1024 * 1024)); } });
  expect(await errore(await carica((await nuovo()).id, corpo))).toEqual([422, "foto_non_valida"]);
  expect(letti).toBeLessThan(15);
});

test("senza Origin o da un altro sito non si carica", async () => {
  const { id } = await nuovo();
  for (const origine of [null, "https://altro.it", "null"]) {
    expect(await errore(await carica(id, await bytes(), origine))).toEqual([401, "non_autorizzato"]);
  }
});

test("massimo 8 foto anche con caricamenti contemporanei", async () => {
  const { id } = await nuovo();
  const corpo = await bytes();
  const esiti = await Promise.all(Array.from({ length: 12 }, async () => (await carica(id, corpo)).status));
  expect(esiti.sort()).toEqual([...Array(8).fill(200), ...Array(4).fill(409)]);
  const { foto: righe } = dati(await leggiAnnuncio({ annuncioId: id }));
  expect(righe.map((f) => f.ordine)).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
  expect(await file()).toHaveLength(16);
});
