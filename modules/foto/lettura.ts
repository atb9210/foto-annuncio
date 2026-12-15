import "server-only";
import { ErroreApp } from "@/lib/risultato";

const MASSIMO_BYTE = 10 * 1024 * 1024;

// Conta i byte mentre arrivano: la dimensione dichiarata può essere falsa.
export const leggiCorpo = async (richiesta: Request) => {
  if (!richiesta.body) throw new ErroreApp("foto_non_valida");
  const pezzi: Uint8Array[] = [];
  let totale = 0;
  for await (const pezzo of richiesta.body as unknown as AsyncIterable<Uint8Array>) {
    totale += pezzo.byteLength;
    if (totale > MASSIMO_BYTE) throw new ErroreApp("foto_non_valida");
    pezzi.push(pezzo);
  }
  return Buffer.concat(pezzi);
};
