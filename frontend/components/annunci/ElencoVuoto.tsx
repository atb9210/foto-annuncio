import { Icona } from "@/frontend/components/comuni/Icona";

export default function ElencoVuoto() {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-bordo bg-white px-6 py-12 text-center">
      <Icona nome="cartellino" className="size-10 text-marca" />
      <h2 className="text-lg font-bold">Nessun annuncio</h2>
      <p className="max-w-xs text-sm text-tenue">
        Fotografa un oggetto da vendere, da 1 a 8 foto. L'app prepara titolo e descrizione per eBay, Subito e Vinted.
      </p>
    </div>
  );
}
