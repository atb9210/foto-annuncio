import Annuncio from "@/frontend/components/annuncio/Annuncio";
import { Guscio } from "@/frontend/components/comuni/Guscio";

// Analisi e testi durano fino a 2 minuti: senza questo l'hosting li interromperebbe.
export const maxDuration = 150;

export default async function PaginaAnnuncio({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Guscio>
      <Annuncio id={(await params).id} />
    </Guscio>
  );
}
