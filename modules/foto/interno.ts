// Funzioni per gli altri moduli, che hanno già verificato il proprietario: mai nel contratto.
import "server-only";
import { perAi, prepara } from "./immagine";
import { elenco, inserisci, leggiFile } from "./query";

export { elenco as fotoDi } from "./query";

export const fotoPerAi = async (annuncioId: string) => {
  const immagini: string[] = [];
  for (const { id } of await elenco(annuncioId)) {
    const file = await leggiFile(id, "grande");
    if (file) immagini.push(await perAi(file)); // manca solo se la foto è stata eliminata in questo istante
  }
  return immagini;
};

export const salvaFoto = async (utenteId: string, annuncioId: string, originale: Buffer) =>
  inserisci(utenteId, annuncioId, { id: crypto.randomUUID(), ...(await prepara(originale)) });
