// Ogni foto si ricodifica: spariscono posizione GPS e dati nascosti.
import "server-only";
import sharp, { type Sharp } from "sharp";
import { ErroreApp } from "@/lib/risultato";

const MEGAPIXEL = 40_000_000;
const LATO_GRANDE = 2048;
const LATO_PICCOLA = 400;
const LATO_AI = 1024;

// Primi byte di JPEG, PNG e WebP: il nome e il tipo dichiarato non contano.
const ammessa = (b: Buffer) =>
  b.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))
  || b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
  || (b.toString("latin1", 0, 4) === "RIFF" && b.toString("latin1", 8, 12) === "WEBP");

const riduci = (immagine: Sharp, lato: number) =>
  immagine.resize({ width: lato, height: lato, fit: "inside", withoutEnlargement: true });

export const prepara = async (originale: Buffer) => {
  if (!ammessa(originale)) throw new ErroreApp("foto_non_valida");
  try {
    const dritta = sharp(originale, { limitInputPixels: MEGAPIXEL, failOn: "error" }).autoOrient();
    const { data: grande, info } = await riduci(dritta, LATO_GRANDE)
      .flatten({ background: "#fff" }).jpeg({ quality: 88 }).toBuffer({ resolveWithObject: true });
    const piccola = await riduci(sharp(grande), LATO_PICCOLA).jpeg({ quality: 80 }).toBuffer();
    return { file: { grande, piccola }, larghezza: info.width, altezza: info.height };
  } catch {
    throw new ErroreApp("foto_non_valida");
  }
};

export const perAi = async (grande: Buffer) =>
  (await riduci(sharp(grande), LATO_AI).jpeg({ quality: 80 }).toBuffer()).toString("base64");
