// Attesa dell'AI (fino a 2 minuti): dice cosa succede e da quanto tempo, senza spinner infinito.
import { useEffect, useState } from "react";

export default function AttesaAI({ testo }: { testo: string }) {
  const [secondi, setSecondi] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setSecondi((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, []);
  return (
    <div role="status" className="rounded-xl border border-marca bg-marca-tenue p-4">
      <p className="font-semibold">{testo}</p>
      <div aria-hidden className="mt-3 h-1.5 overflow-hidden rounded-full bg-white">
        <div className="h-full w-2/5 animate-pulse rounded-full bg-marca" />
      </div>
      <p className="mt-3 text-sm text-tenue tabular-nums">
        Può volerci fino a 2 minuti. Resta su questa pagina. Sono passati {secondi} s.
      </p>
    </div>
  );
}
