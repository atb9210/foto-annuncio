# Foto → annuncio: piano

Data: 15/12/2026. Stato: backend scritto e revisionato (passi 1 e 2). Prossimo: mockup (passo 3). Nome provvisorio.

## In breve

Fotografi un oggetto, l'app prepara titolo, descrizione e foto per **eBay, Subito e Vinted**. Tu controlli, copi e pubblichi.
Primo utente: Achraf, che gli annunci li fa già. Poi si prova a venderla in abbonamento.

## Flusso

1. Carichi da 1 a 8 foto e, se vuoi, due righe di note («funziona, manca il caricatore»).
2. L'AI dice che oggetto è, in che stato sembra, e **cosa non riesce a sapere**.
3. Rispondi alle domande o correggi.
4. L'app scrive un testo per ogni sito, nei limiti di quel sito.
5. Copi i testi e scarichi le foto sistemate.

## Regole del prodotto

- **Solo dati confermati.** Ciò che l'AI deduce è segnato «da confermare». Marca, modello, misure e difetti non si inventano.
- **Foto vere.** Si raddrizzano, ritagliano e schiariscono. Nessuna immagine generata: l'oggetto deve restare quello.
- **Il prezzo lo mette l'utente.** L'AI non conosce il mercato di oggi e un prezzo inventato fa danni.
- **L'app non pubblica e non chiede le password dei siti.**

## Schermate (3)

1. **Annunci:** elenco con foto, titolo, stato (bozza, pronto, pubblicato) e il pulsante «Nuovo annuncio».
2. **Annuncio:** foto, dati dell'oggetto da confermare, testi per sito con «Copia», «Scarica foto».
3. **Profilo:** analisi rimaste nel mese, stile dei testi, account e uscita.

Più accesso e 2FA. Prima il telefono, poi il computer.

## Struttura

```
app/        solo le pagine e le rotte richieste da Next
frontend/   components/<area>/ e lib/
modules/    annunci  foto  analisi  consumi  profilo  accessi
lib/        db  auth  env  sessione  azione  risultato  contratto
scripts/  migrazioni/  test/
```

- Stesso stack e stesse regole di Seguito (`~/condivisa/seguito/docs/ARCHITETTURA.md`): Next.js 16, TypeScript, SQLite, Drizzle, Better Auth, Zod.
- In ogni modulo `controller.ts` decide e `query.ts` parla con il database. Massimo 80 righe per file, con test.
- Un modulo non usa le query di un altro: passa da `interno.ts`.
- Il frontend usa solo `lib/contratto.ts`, `lib/auth-client.ts` e le rotte delle foto.
- Librerie in più rispetto al CRM: `sharp` per le foto e `@anthropic-ai/sdk` per l'AI. Nessun'altra senza motivo scritto.

## Tabelle

| Tabella | Campi principali |
|---|---|
| `annuncio` | `id`, `utente_id`, `stato`, `note`, `oggetto` (JSON validato), `prezzo_cent`, `scritture_rimaste`, `lavoro`, `lavoro_dal`, `creato_il`, `aggiornato_il` |
| `foto` | `id`, `annuncio_id`, `ordine`, `larghezza`, `altezza`, `creato_il` |
| `testo` | `annuncio_id` + `sito` (unici insieme), `titolo`, `descrizione` |
| `consumo` | `id`, `utente_id`, `mese`, `unita`, `esito`, `token_ingresso`, `token_uscita`, `creato_il` |
| `profilo` | `utente_id`, `stile`, `limite_mese` |
| login | quelle di Better Auth |

Eliminare un annuncio elimina testi, righe delle foto e **file**. I consumi restano, senza contenuti.

## Contratto

```ts
type Sito = "ebay" | "subito" | "vinted";
type StatoAnnuncio = "bozza" | "pronto" | "pubblicato";
type Condizione = "nuovo" | "come_nuovo" | "buono" | "usato" | "da_riparare";

type Dato<T> = { valore: T; confermato: boolean };
type Campo = Dato<string | null>;
type Oggetto = {
  tipo: Campo; marca: Campo; modello: Campo; colore: Campo; misure: Campo;
  condizione: Dato<Condizione | null>;
  difetti: Dato<string[]>; incluso: Dato<string[]>;
  domande: string[];             // cosa manca, in parole semplici
};
type Foto = { id: string; ordine: number; larghezza: number; altezza: number };
type Testo = { sito: Sito; titolo: string; descrizione: string };
type Annuncio = {
  id: string; stato: StatoAnnuncio; note: string; oggetto: Oggetto | null;
  prezzoCent: number | null; foto: Foto[]; testi: Testo[]; aggiornatoIl: string;
};
type Riga = { id: string; stato: StatoAnnuncio; titolo: string | null; prezzoCent: number | null;
  copertina: string | null; aggiornatoIl: string };
type Errore = "non_autorizzato" | "dati_non_validi" | "non_trovato" | "foto_non_valida"
  | "troppe_foto" | "limite_raggiunto" | "gia_in_corso" | "troppe_richieste" | "servizio_non_disponibile";
type Risultato<T> = { ok: true; dati: T } | { ok: false; errore: Errore };
```

| Funzione | Input | Restituisce |
|---|---|---|
| `elencoAnnunci` | `{ stato? }` | `Riga[]`, dal più recente |
| `leggiAnnuncio` | `{ annuncioId }` | `Annuncio` |
| `creaAnnuncio` | `{ note }` | `Annuncio` |
| `aggiornaAnnuncio` | `{ annuncioId, note?, oggetto?, prezzoCent?, stato? }` | `Annuncio` |
| `eliminaAnnuncio` | `{ annuncioId }` | `null` |
| `ordinaFoto` | `{ annuncioId, fotoIds }` | `Annuncio` |
| `eliminaFoto` | `{ fotoId }` | `Annuncio` |
| `analizzaFoto` | `{ annuncioId }` | `Annuncio` con `oggetto` da confermare |
| `scriviTesti` | `{ annuncioId }` | `Annuncio` con `testi` |
| `salvaTesto` | `{ annuncioId, sito, titolo, descrizione }` | `Annuncio` |
| `leggiProfilo` / `salvaProfilo` | nessuno / `{ stile }` | `{ stile, usate, limite }` |

Rotte, perché trasportano file:

- `POST /api/foto?annuncioId=…`: una foto per richiesta, risponde `Risultato<Foto>`.
- `GET /api/foto/<id>?taglia=piccola|grande`: solo per chi possiede l'annuncio, `Cache-Control: private`.

Analisi e testi usano insieme **una** unità del limite mensile. Riscrivere i testi è compreso fino a 3 volte, poi ne consuma un'altra, che comprende altre 3 riscritture.
`scriviTesti` richiede `oggetto.tipo` confermato e usa solo dati confermati e note.
Dopo 10 chiamate all'AI fallite in un'ora si risponde `troppe_richieste`: un fallimento non scala il limite ma può costare.
Il limite iniziale è 30 unità al mese, da decidere.

## AI

- SDK ufficiale Anthropic, un solo file che la chiama. Risposta in JSON con schema, validata di nuovo con Zod. Si controlla `stop_reason` prima di leggere.
- Modello nella variabile `AI_MODELLO`, valore iniziale `claude-opus-5-5`.
- **Costo, stima da misurare:** con 4 foto da 1024 px circa 7.000 token in ingresso e 2.000 in uscita. Sono circa 0,07 $ ad analisi con Opus 5.5, 0,035 $ con Sonnet 5.5, meno di 0,01 $ con Haiku 5.5. Il modello si sceglie dopo la prova delle 20 foto.
- `AI_SIMULATA=1` usa risposte finte fisse: si sviluppa e si prova senza chiave e senza spesa. Se manca sia la chiave sia `AI_SIMULATA`, l'app non parte.

## Sicurezza

1. **Ogni dato ha un proprietario.** Qui gli utenti sono tanti: ogni query filtra per `utente_id` e l'annuncio di un altro risponde `non_trovato`. Test dedicato per ogni funzione e rotta.
2. **Foto caricate:** tipo riconosciuto dal contenuto e non dal nome, solo JPEG, PNG, WebP; massimo 10 MB e 40 megapixel. Si ricodificano sempre: spariscono posizione GPS e dati nascosti. Nome casuale, cartella fuori dalla condivisa, mai un percorso preso dall'utente. HEIC: il frontend converte o spiega.
3. **Testo dentro le foto e note:** sono dati, non istruzioni. L'AI non ha strumenti, quindi può solo produrre testo.
4. **Limite prima della spesa:** l'unità si prenota in modo atomico prima di chiamare l'AI e si restituisce se fallisce. Una sola analisi alla volta per annuncio.
5. **Accesso:** Better Auth, registrazione chiusa all'inizio, limite ai tentativi, cookie `HttpOnly` e `Secure`. 2FA disponibile ma **facoltativa**, perché è un prodotto per il pubblico.
6. **Output:** i testi dell'AI si mostrano come testo, mai come HTML.
7. **Chiavi** in `~/.local/share/foto-annuncio/env`, permessi 600. Mai nel codice, nei log o nella condivisa.
8. **Privacy:** le foto vanno al fornitore AI, va detto all'utente. Nei log niente foto, note o testi.

## Lavoro

| Passo | Chi | Finito quando |
|---|---|---|
| 1. Backend | sotto-agente Opus | tipi, test e build puliti con AI simulata |
| 2. Revisione backend | sessione principale | sicurezza e proprietà dei dati controllate |
| 3. Mockup | sotto-agente Sonnet con Gemini | 3 schermate su telefono, approvate da Achraf |
| 4. Frontend | lo stesso Sonnet | schermate uguali ai mockup, provate su telefono e computer |
| 5. Prova vera | Achraf | 20 oggetti veri: quanti testi si usano senza riscriverli |
| 6. Online | sessione principale, con OK | solo su Tailscale |

- **Mockup:** Gemini li disegna, l'agente li critica con `impeccable` e `frontend-design`. Nei mockup di Gemini i testi possono essere sbagliati: valgono quelli di questo piano.
- **Regola:** chi riceve codice fatto da un altro agente lo corregge, non lo riscrive.

## Dopo la prima versione

Pagamenti e piani, registrazione aperta, sfondo rimosso, prezzo suggerito da vendite reali, altri siti.

## Correzioni fatte scrivendo il backend (15/12/2026)

- `difetti` e `incluso` hanno anche loro `confermato`: come semplici elenchi, un difetto dedotto dall'AI finiva nei testi come certo e una nuova analisi cancellava quelli corretti dall'utente.
- Le foto si raddrizzano e si ridimensionano. Ritaglio e schiaritura, previsti nelle regole del prodotto, **non ci sono ancora**.
- I limiti di Subito e Vinted in `modules/annunci/limiti.ts` sono **da verificare**: nessuna fonte ufficiale trovata.
