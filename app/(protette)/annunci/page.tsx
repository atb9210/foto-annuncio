import ElencoAnnunci from "@/frontend/components/annunci/ElencoAnnunci";
import { Guscio } from "@/frontend/components/comuni/Guscio";
import { Intestazione } from "@/frontend/components/comuni/Intestazione";

export default function PaginaAnnunci() {
  return (
    <Guscio>
      <Intestazione titolo="Annunci" />
      <ElencoAnnunci />
    </Guscio>
  );
}
