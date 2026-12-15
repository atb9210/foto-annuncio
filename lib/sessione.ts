import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "./auth";

// 2FA facoltativa: chi l'ha attivata non riceve una sessione finché non supera il codice.
export const utente = async () =>
  (await auth.api.getSession({ headers: await headers() }))?.user ?? null;

// Per le pagine: chi non ha una sessione va all'accesso.
export const richiediUtente = async () => (await utente()) ?? redirect("/accedi");
