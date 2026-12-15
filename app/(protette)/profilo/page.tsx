import { Guscio } from "@/frontend/components/comuni/Guscio";
import { Intestazione } from "@/frontend/components/comuni/Intestazione";
import Profilo from "@/frontend/components/profilo/Profilo";

export default function PaginaProfilo() {
  return (
    <Guscio>
      <Intestazione titolo="Profilo" />
      <Profilo />
    </Guscio>
  );
}
