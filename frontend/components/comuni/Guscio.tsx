// Struttura delle pagine: navigazione a sinistra da 768 px, in basso sul telefono.
import type { ReactNode } from "react";
import BarraNavigazione from "./BarraNavigazione";

export const Guscio = ({ children }: { children: ReactNode }) => (
  <div className="flex h-full flex-col-reverse md:flex-row">
    <BarraNavigazione />
    <main className="flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto">{children}</main>
  </div>
);
