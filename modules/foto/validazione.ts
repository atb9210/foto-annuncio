import { z } from "zod";
import { idAnnuncio } from "@/modules/annunci/validazione";
import { TAGLIE } from "./tipi";

export const MASSIMO_FOTO = 8;

const id = z.string().min(1).max(64);

export const idFoto = z.object({ fotoId: id });
export const fotoETaglia = idFoto.extend({ taglia: z.enum(TAGLIE) });

export const ordine = idAnnuncio.extend({
  fotoIds: z.array(id).min(1).max(MASSIMO_FOTO).refine((ids) => new Set(ids).size === ids.length),
});
