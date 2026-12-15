// Email e password, poi (solo se la 2FA è attiva) codice a 6 cifre o codice di recupero.
"use client";
import { useState } from "react";
import Codice2FA from "./Codice2FA";
import CodiceRecupero from "./CodiceRecupero";
import ModuloAccesso from "./ModuloAccesso";

export default function Accesso() {
  const [passo, setPasso] = useState<"login" | "codice" | "recupero">("login");
  if (passo === "codice") return <Codice2FA onIndietro={() => setPasso("login")} onRecupero={() => setPasso("recupero")} />;
  if (passo === "recupero") return <CodiceRecupero onIndietro={() => setPasso("codice")} />;
  return <ModuloAccesso onCodice={() => setPasso("codice")} />;
}
