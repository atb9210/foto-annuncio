import "server-only";

const codice = (e: unknown) =>
  e instanceof Error && "code" in e && typeof e.code === "string" ? e.code : "";

// Il messaggio dell'errore non si scrive mai: quelli del database contengono note e testi.
export const registra = (e: unknown) => {
  if (!(e instanceof Error)) return console.error("Errore sconosciuto");
  const righe = e.stack?.split("\n").filter((r) => /^\s+at .*:\d+:\d+\)?$/.test(r)) ?? [];
  console.error([`${e.name} ${codice(e) || codice(e.cause)}`.trim(), ...righe.slice(0, 8)].join("\n"));
};
