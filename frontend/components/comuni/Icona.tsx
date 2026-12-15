// Tutte le icone dell'app: a linea, 24x24, stesso spessore. Decorative: il testo lo dà chi le usa.
const DISEGNI = {
  cartellino: "M12.6 3.5H4.5a1 1 0 0 0-1 1v8.1a1 1 0 0 0 .3.7l8.1 8.1a1 1 0 0 0 1.4 0l7.6-7.6a1 1 0 0 0 0-1.4L13.3 3.8a1 1 0 0 0-.7-.3zM8 8h.01",
  annunci: "M4 6h16M4 12h16M4 18h10",
  piu: "M12 5v14M5 12h14",
  persona: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20a7.5 7.5 0 0 1 15 0",
  indietro: "M19 12H5M11 6l-6 6 6 6",
  sinistra: "M15 6l-6 6 6 6",
  destra: "M9 6l6 6-6 6",
  spunta: "M5 12.5l4.5 4.5L19 7",
  matita: "M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19zM14 7l3 3",
  cestino: "M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13M10 11v5M14 11v5",
  copia: "M9 9h11v11H9zM5 15V4h11",
  scarica: "M12 4v11M7 11l5 5 5-5M5 20h14",
  chiudi: "M6 6l12 12M18 6L6 18",
  attenzione: "M12 4l9 16H3zM12 10v4M12 17v.1",
  foto: "M3 7h4l2-3h6l2 3h4v12H3zM12 16.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z",
  esci: "M10 4H5v16h5M15 8l4 4-4 4M19 12H9",
} as const;

export type NomeIcona = keyof typeof DISEGNI;

export const Icona = ({ nome, className = "size-5" }: { nome: NomeIcona; className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round"
    strokeLinejoin="round" aria-hidden className={`shrink-0 ${className}`}>
    <path d={DISEGNI[nome]} />
  </svg>
);
