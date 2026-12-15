// Colonna del contenuto: margine 16 px sul telefono, 32 da 768 px.
import type { ReactNode } from "react";

export const Corpo = ({ children, largo = false }: { children: ReactNode; largo?: boolean }) => (
  <div className={`mx-auto w-full flex-1 px-4 py-5 md:px-8 ${largo ? "max-w-5xl" : "max-w-3xl"}`}>{children}</div>
);
