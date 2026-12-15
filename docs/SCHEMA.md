# Dati e contratto

Date salvate come numero (millisecondi UTC), importi in centesimi. Architettura: [ARCHITETTURA.md](ARCHITETTURA.md).

## Tabelle

Eliminare un utente elimina tutto il suo; eliminare un annuncio elimina testi, foto e file.

### `annuncio`

| Campo | Tipo | Note |
|---|---|---|
| `id` | testo | chiave |
| `utente_id` | testo | proprietario |
| `stato` | testo | `bozza`, `pronto`, `pubblicato`: lo cambia solo l'utente |
| `note` | testo | fino a 2000 caratteri |
| `oggetto` | JSON, facoltativo | dati dell'oggetto, vedi sotto |
| `prezzo_cent` | intero, facoltativo | lo mette l'utente |
| `scritture_rimaste` | intero | riscritture comprese nell'unità pagata |
| `lavoro`, `lavoro_dal` | testo e data, facoltativi | lavoro dell'AI in corso |
| `creato_il`, `aggiornato_il` | data | |

### `testo`

`annuncio_id` + `sito` (chiave), `titolo`, `descrizione`.

### `foto` e `foto_file`

`foto`: `id`, `annuncio_id`, `ordine` (la prima è la copertina), `larghezza`, `altezza`, `creato_il`.
`foto_file`: `foto_id` + `taglia` (chiave), `dati`. Taglie: `piccola` (lato 400) e `grande` (lato 2048), sempre JPEG.

### `consumo`

Una riga per ogni chiamata all'AI, senza contenuti: `id`, `utente_id`, `mese`, `unita` (1 se scala dal mese, 0 se è compresa), `esito`, `token_ingresso`, `token_uscita`, `creato_il`.

### `profilo`

`utente_id`, `stile` (fino a 500 caratteri), `limite_mese` (30 all'inizio).

### Login

`user`, `session`, `account`, `verification`, `two_factor`, `rate_limit`: le definisce Better Auth.

## Contratto: `lib/contratto.ts`

Ogni funzione restituisce `{ ok: true, dati }` oppure `{ ok: false, errore }`.

```ts
type Dato<T> = { valore: T; confermato: boolean };   // false = dedotto dall'AI
type Campo = Dato<string | null>;
type Oggetto = {
  tipo: Campo; marca: Campo; modello: Campo; colore: Campo; misure: Campo;
  condizione: Dato<"nuovo" | "come_nuovo" | "buono" | "usato" | "da_riparare" | null>;
  difetti: Dato<string[]>; incluso: Dato<string[]>;
  domande: string[];
};
```

`valore: null` con `confermato: true` vuol dire «non lo so o non c'è»: l'AI non lo propone più.

| Funzione | Input | Restituisce |
|---|---|---|
| `elencoAnnunci` | `{ stato? }` | `Riga[]`, dal più recente |
| `leggiAnnuncio` | `{ annuncioId }` | `Annuncio` |
| `creaAnnuncio` | `{ note }` | `Annuncio` |
| `aggiornaAnnuncio` | `{ annuncioId, note?, oggetto?, prezzoCent?, stato? }` | `Annuncio` |
| `eliminaAnnuncio` | `{ annuncioId }` | `null` |
| `ordinaFoto` | `{ annuncioId, fotoIds }`, tutti gli id | `Annuncio` |
| `eliminaFoto` | `{ fotoId }` | `Annuncio` |
| `analizzaFoto` | `{ annuncioId }` | `Annuncio` con i dati da confermare |
| `scriviTesti` | `{ annuncioId }` | `Annuncio` con i testi, che sostituiscono i precedenti |
| `salvaTesto` | `{ annuncioId, sito, titolo, descrizione }` | `Annuncio` |
| `leggiProfilo`, `salvaProfilo` | nessuno, `{ stile }` | `{ stile, usate, limite }` |

**Unità del mese:** una comprende un'analisi, la prima scrittura e 3 riscritture. `scriviTesti` richiede `tipo` confermato.

### Rotte

- `POST /api/foto?annuncioId=…`: il corpo è il file, uno per richiesta.
- `GET /api/foto/<id>?taglia=piccola|grande`: solo per il proprietario.

### Errori

| Codice | HTTP | Quando |
|---|---|---|
| `non_autorizzato` | 401 | sessione assente, o caricamento da un altro sito |
| `dati_non_validi` | 400 | input sbagliato o manca qualcosa per procedere |
| `non_trovato` | 404 | non esiste o è di un altro utente |
| `foto_non_valida` | 422 | formato, peso o dimensioni non ammessi |
| `troppe_foto` | 409 | già 8 foto |
| `limite_raggiunto` | 429 | unità del mese finite |
| `gia_in_corso` | 409 | l'AI sta lavorando su questo annuncio |
| `troppe_richieste` | 429 | 10 tentativi AI falliti nell'ultima ora |
| `servizio_non_disponibile` | 500 | errore dell'AI o del server: l'unità non è stata usata |
