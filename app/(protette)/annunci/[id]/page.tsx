import Annuncio from "@/frontend/components/annuncio/Annuncio";
import { Guscio } from "@/frontend/components/comuni/Guscio";

export default async function PaginaAnnuncio({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Guscio>
      <Annuncio id={(await params).id} />
    </Guscio>
  );
}
