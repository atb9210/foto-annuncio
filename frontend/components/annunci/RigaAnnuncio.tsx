import Link from "next/link";
import { EtichettaStato } from "@/frontend/components/comuni/EtichettaStato";
import { urlFoto } from "@/frontend/lib/foto";
import { euro } from "@/frontend/lib/prezzo";
import type { Riga } from "@/lib/contratto";

export default function RigaAnnuncio({ r }: { r: Riga }) {
  return (
    <li>
      <Link href={`/annunci/${r.id}`} className="flex items-center gap-3 rounded-xl border bg-white p-3 transition-colors hover:bg-white/60">
        {r.copertina
          ? <img src={urlFoto(r.copertina, "piccola")} alt="" className="size-18 shrink-0 rounded-lg bg-fondo object-cover" />
          : <span aria-hidden className="size-18 shrink-0 rounded-lg bg-fondo" />}
        <span className="min-w-0 flex-1">
          <span className={`line-clamp-2 font-semibold wrap-anywhere ${r.titolo ? "" : "text-tenue"}`}>
            {r.titolo ?? "Senza titolo"}
          </span>
          <span className="mt-1 block text-sm tabular-nums text-tenue">
            {r.prezzoCent === null ? "Prezzo non indicato" : <b className="text-marca">{euro(r.prezzoCent)}</b>}
          </span>
        </span>
        <EtichettaStato stato={r.stato} />
      </Link>
    </li>
  );
}
