import { z } from "zod";

export const nessunInput = z.void();
export const salvataggio = z.object({ stile: z.string().trim().max(500) });
