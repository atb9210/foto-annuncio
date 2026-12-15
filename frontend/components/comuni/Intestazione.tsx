// Barra in alto: titolo con il cartellino, freccia indietro se serve, spazio a destra per i comandi.
import Link from "next/link";
import type { ReactNode } from "react";
import { Icona } from "./Icona";

export const Intestazione = ({ titolo, indietro, largo = false, children }: { titolo: string; indietro?: string; largo?: boolean; children?: ReactNode }) => (
  <header className="sticky top-0 z-10 border-b bg-white">
    <div className={`mx-auto flex min-h-16 items-center gap-2 px-4 md:px-8 ${largo ? "max-w-5xl" : "max-w-3xl"}`}>
      {indietro && (
        <Link href={indietro} aria-label="Indietro" className="-ml-3 flex size-11 items-center justify-center rounded-lg hover:bg-fondo">
          <Icona nome="indietro" className="size-6" />
        </Link>
      )}
      <h1 className="min-w-0 flex-1 truncate text-xl font-bold tracking-tight">{titolo}</h1>
      <Icona nome="cartellino" className="size-5 text-marca" />
      {children}
    </div>
  </header>
);
