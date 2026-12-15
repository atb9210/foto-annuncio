// Annunci rimasti nel mese: numero e barra, solo dati veri del backend.
import type { Profilo } from "@/lib/contratto";

export default function QuotaMese({ p }: { p: Profilo }) {
  const rimasti = Math.max(0, p.limite - p.usate);
  const quota = p.limite ? Math.min(100, (p.usate / p.limite) * 100) : 100;
  return (
    <section className="rounded-xl border bg-white p-4">
      <p className="text-2xl font-bold tabular-nums">{rimasti} {rimasti === 1 ? "annuncio rimasto" : "annunci rimasti"}</p>
      <p className="mt-1 text-sm text-tenue">questo mese, su {p.limite}</p>
      <div role="img" aria-label={`Usati ${p.usate} su ${p.limite}`} className="mt-3 h-2 overflow-hidden rounded-full bg-linea">
        <div className="h-full rounded-full bg-marca" style={{ width: `${quota}%` }} />
      </div>
      <p className="mt-3 text-sm text-tenue">Un annuncio comprende l'analisi delle foto, i testi e 3 riscritture.</p>
      {rimasti === 0 && <p className="mt-2 text-sm font-semibold text-pericolo">Per questo mese sono finiti.</p>}
    </section>
  );
}
