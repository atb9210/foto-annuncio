/** Copia negli appunti; se il browser non lo permette prova il vecchio metodo. */
export async function copia(testo: string) {
  try {
    await navigator.clipboard.writeText(testo);
    return true;
  } catch {
    const t = document.createElement("textarea");
    t.value = testo;
    document.body.append(t);
    t.select();
    const ok = document.execCommand("copy");
    t.remove();
    return ok;
  }
}

/** Scarica una foto alla volta: più download insieme verrebbero bloccati dal browser. */
export async function scaricaTutte(url: (i: number) => string, quante: number) {
  for (let i = 0; i < quante; i++) {
    const l = document.createElement("a");
    l.href = url(i);
    l.download = `foto-${i + 1}.jpg`;
    document.body.append(l);
    l.click();
    l.remove();
    await new Promise((r) => setTimeout(r, 400));
  }
}
