import type { StatoAnnuncio } from "@/lib/contratto";

export const NOMI_STATO: Record<StatoAnnuncio, string> = { bozza: "Bozza", pronto: "Pronto", pubblicato: "Pubblicato" };

// Il giallo è solo «da confermare»: la bozza è grigia.
const STILE: Record<StatoAnnuncio, string> = {
  bozza: "border border-bordo text-tenue",
  pronto: "border border-marca text-marca",
  pubblicato: "bg-linea text-inchiostro",
};

export const EtichettaStato = ({ stato }: { stato: StatoAnnuncio }) => (
  <span className={`rounded-md px-2 py-1 text-xs font-semibold ${STILE[stato]}`}>{NOMI_STATO[stato]}</span>
);
