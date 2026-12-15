import { Corpo } from "@/frontend/components/comuni/Corpo";
import { Guscio } from "@/frontend/components/comuni/Guscio";
import { Intestazione } from "@/frontend/components/comuni/Intestazione";
import ModuloNuovo from "@/frontend/components/annunci/ModuloNuovo";

export default function PaginaNuovo() {
  return (
    <Guscio>
      <Intestazione titolo="Nuovo annuncio" indietro="/annunci" />
      <Corpo><ModuloNuovo /></Corpo>
    </Guscio>
  );
}
