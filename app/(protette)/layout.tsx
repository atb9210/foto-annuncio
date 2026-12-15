import type { ReactNode } from "react";
import { richiediUtente } from "@/lib/sessione";

// Annunci e profilo: senza accesso (e codice 2FA, se attivo) non si entra.
export default async function Layout({ children }: { children: ReactNode }) {
  await richiediUtente();
  return children;
}
