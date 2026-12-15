export const TAGLIE = ["piccola", "grande"] as const;
export type Taglia = (typeof TAGLIE)[number];

export type Foto = { id: string; ordine: number; larghezza: number; altezza: number };
