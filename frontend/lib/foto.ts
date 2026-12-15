import type { Foto, Risultato } from "@/lib/contratto";

export const MASSIMO = 8;
const TIPI = ["image/jpeg", "image/png", "image/webp"];

/** Controllo prima del caricamento; restituisce la spiegazione per l'utente o null. */
export const controlla = (f: File) => {
  if (/hei[cf]/i.test(f.type) || /\.hei[cf]$/i.test(f.name))
    return `«${f.name}» è in formato HEIC, che qui non si può caricare. Sull'iPhone: Impostazioni, Fotocamera, Formati, «Più compatibile»; poi rifai la foto.`;
  if (!TIPI.includes(f.type)) return `«${f.name}» non è una foto JPEG, PNG o WebP.`;
  if (f.size > 10 * 1024 * 1024) return `«${f.name}» pesa più di 10 MB.`;
  return null;
};

/** Una foto per richiesta; il corpo è il file. Restituisce il testo d'errore o null. */
export const carica = async (annuncioId: string, f: File) => {
  const r = await fetch(`/api/foto?annuncioId=${annuncioId}`, { method: "POST", body: f }).catch(() => null);
  if (!r) return "Connessione assente: riprova tra poco.";
  const corpo = (await r.json().catch(() => null)) as Risultato<Foto> | null;
  if (corpo?.ok) return null;
  if (corpo?.errore === "troppe_foto") return "Ci sono già 8 foto.";
  if (corpo?.errore === "non_autorizzato") { location.assign("/accedi"); return "Sessione scaduta."; }
  return `«${f.name}» non è stata caricata: la foto non è valida.`;
};

export const urlFoto = (id: string, taglia: "piccola" | "grande") => `/api/foto/${id}?taglia=${taglia}`;
