// Scelta tra poche schede (Dati/Testi, eBay/Subito/Vinted): una sola attiva, da 44 px.
type Scheda = { id: string; testo: string; disabled?: boolean };

export default function Schede({ voci, attiva, onScelta, nome, tenue, radio }: {
  voci: Scheda[]; attiva: string; onScelta: (id: string) => void; nome: string; tenue?: boolean; radio?: boolean;
}) {
  return (
    <div role={radio ? "radiogroup" : "tablist"} aria-label={nome} className="flex rounded-xl border border-bordo bg-white p-1">
      {voci.map((v) => (
        <button key={v.id} role={radio ? "radio" : "tab"} {...(radio ? { "aria-checked": attiva === v.id } : { "aria-selected": attiva === v.id })} disabled={v.disabled} onClick={() => onScelta(v.id)}
          className={`flex-1 rounded-lg text-sm font-semibold transition-colors disabled:opacity-55 ${attiva === v.id
            ? tenue ? "bg-marca-tenue text-marca ring-1 ring-marca" : "bg-marca text-white" : "text-inchiostro hover:bg-fondo"}`}>
          {v.testo}
        </button>
      ))}
    </div>
  );
}
