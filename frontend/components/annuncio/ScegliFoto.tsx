// Pulsante «Aggiungi foto»: apre la scelta (anche la fotocamera) e consegna i file validi; spiega quelli scartati.
import { Icona } from "@/frontend/components/comuni/Icona";
import { controlla } from "@/frontend/lib/foto";

type Props = { posti: number; onScelte: (file: File[]) => void; onErrore: (testo: string) => void; disabled?: boolean };

export default function ScegliFoto({ posti, onScelte, onErrore, disabled }: Props) {
  return (
    <label className={`pulsante pulsante-giusto w-full ${disabled || posti < 1 ? "pointer-events-none opacity-55" : ""}`}>
      <Icona nome="foto" />Aggiungi foto
      <input type="file" accept="image/*" multiple className="sr-only" disabled={disabled || posti < 1}
        onChange={(e) => {
          const tutte = [...(e.target.files ?? [])];
          e.target.value = ""; // la stessa foto si può scegliere di nuovo
          const errori = tutte.map(controlla).filter(Boolean);
          const buone = tutte.filter((f) => !controlla(f));
          onErrore(errori.join(" ") + (buone.length > posti ? ` Ne entrano solo ${posti}: le altre sono state ignorate.` : ""));
          onScelte(buone.slice(0, posti));
        }} />
    </label>
  );
}
