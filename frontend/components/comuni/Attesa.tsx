// Caricamento: sagome con la forma del contenuto vero, non un cerchio che gira.
export const Attesa = ({ testo }: { testo: string }) => (
  <div className="mx-auto w-full max-w-3xl px-4 py-5 md:px-8">
    <p role="status" className="pb-3 text-sm text-tenue">{testo}</p>
    {[..."1234"].map((n) => (
      <div key={n} aria-hidden className="flex animate-pulse gap-3 rounded-xl border bg-white p-3 mb-3">
        <span className="size-18 rounded-lg bg-fondo" />
        <span className="flex-1 space-y-2 pt-2">
          <span className="block h-4 w-4/5 rounded bg-fondo" />
          <span className="block h-4 w-2/5 rounded bg-fondo" />
        </span>
      </div>
    ))}
  </div>
);
