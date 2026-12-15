// Note libere: finiscono nei testi insieme ai dati confermati.
export default function Note({ valore, onCambia, onSalva, disabled }: {
  valore: string; onCambia: (v: string) => void; onSalva?: () => void; disabled?: boolean;
}) {
  return (
    <div>
      <label htmlFor="note" className="block text-sm font-semibold">Note <span className="font-normal text-tenue">(facoltative)</span></label>
      <textarea id="note" value={valore} onChange={(e) => onCambia(e.target.value)} onBlur={onSalva} disabled={disabled}
        maxLength={2000} rows={3} placeholder="Es.: funziona, manca il caricatore" className="campo mt-1.5" />
    </div>
  );
}
