import Link from "next/link";
import { Icona } from "@/frontend/components/comuni/Icona";

export default function PulsanteNuovo() {
  return (
    <Link href="/annunci/nuovo" className="pulsante pulsante-pieno w-full text-base md:w-auto">
      <Icona nome="piu" />Nuovo annuncio
    </Link>
  );
}
