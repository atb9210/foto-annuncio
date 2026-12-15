// Accesso. Nella demo pubblica non si scrive nessuna password.
import Accesso from "@/frontend/components/accesso/Accesso";
import { Pannello } from "@/frontend/components/accesso/Pannello";
import ProvaDemo from "@/frontend/components/accesso/ProvaDemo";
import { env } from "@/lib/env";

export default function PaginaAccesso() {
  return (
    <Pannello titolo="Foto annuncio" testo="Dalle foto di un oggetto ai testi per eBay, Subito e Vinted.">
      {env.DEMO ? <ProvaDemo /> : <Accesso />}
    </Pannello>
  );
}
