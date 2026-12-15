// Funzioni per gli altri moduli, che hanno già verificato il proprietario: mai nel contratto.
import "server-only";
import { leggiFile } from "./file";
import { perAi } from "./immagine";
import { elenco } from "./query";

export { eliminaFile } from "./file";
export { elenco as fotoDi } from "./query";

export const fotoPerAi = async (annuncioId: string) => {
  const immagini: string[] = [];
  for (const { id } of await elenco(annuncioId)) immagini.push(await perAi(await leggiFile(id, "grande")));
  return immagini;
};
