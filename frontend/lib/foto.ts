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

const GRANDE = 4 * 1024 * 1024;
const LATO = 2048; // lo stesso che salva il server

// L'hosting accetta circa 4,5 MB per richiesta: le foto più pesanti si riducono prima dell'invio.
const alleggerisci = async (f: File): Promise<Blob> => {
  if (f.size <= GRANDE) return f;
  const foto = await createImageBitmap(f);
  const scala = Math.min(1, LATO / Math.max(foto.width, foto.height));
  const tela = document.createElement("canvas");
  tela.width = Math.round(foto.width * scala);
  tela.height = Math.round(foto.height * scala);
  const c = tela.getContext("2d")!;
  c.fillStyle = "#fff"; // i PNG trasparenti diventano bianchi, come sul server
  c.fillRect(0, 0, tela.width, tela.height);
  c.drawImage(foto, 0, 0, tela.width, tela.height);
  foto.close();
  return new Promise((ok, no) => tela.toBlob((b) => (b ? ok(b) : no()), "image/jpeg", 0.9));
};

/** Una foto per richiesta; il corpo è il file. Restituisce il testo d'errore o null. */
export const carica = async (annuncioId: string, f: File) => {
  const corpoFoto = await alleggerisci(f).catch(() => null);
  if (!corpoFoto) return `«${f.name}» non si apre: prova con un'altra foto.`;
  const r = await fetch(`/api/foto?annuncioId=${annuncioId}`, { method: "POST", body: corpoFoto }).catch(() => null);
  if (!r) return "Connessione assente: riprova tra poco.";
  const corpo = (await r.json().catch(() => null)) as Risultato<Foto> | null;
  if (corpo?.ok) return null;
  if (corpo?.errore === "troppe_foto") return "Ci sono già 8 foto.";
  if (corpo?.errore === "non_autorizzato") { location.assign("/accedi"); return "Sessione scaduta."; }
  return `«${f.name}» non è stata caricata: la foto non è valida.`;
};

export const urlFoto = (id: string, taglia: "piccola" | "grande") => `/api/foto/${id}?taglia=${taglia}`;
