# Foto → annuncio

Da 1 a 8 foto a un annuncio per eBay, Subito e Vinted. Backend e frontend (pagine per telefono e computer).

- Cosa fa e perché: [PIANO.md](PIANO.md)
- Differenze dal progetto di riferimento: [ARCHITETTURA.md](ARCHITETTURA.md)
- Aspetto, colori e componenti: [DESIGN.md](DESIGN.md)

## Moduli

| Cartella | Cosa fa |
|---|---|
| `modules/accessi` | tabelle di login (Better Auth) |
| `modules/annunci` | annunci, testi per sito, limiti dei siti, un lavoro dell'AI alla volta |
| `modules/foto` | caricamento, ricodifica, file su disco, ordine |
| `modules/analisi` | chiamate all'AI (`ai.ts` è l'unico che la chiama), istruzioni, risposte simulate |
| `modules/consumi` | unità del mese e token spesi |
| `modules/profilo` | stile dei testi e limite mensile |

## Pagine

| Percorso | Cosa c'è |
|---|---|
| `/accedi` | password, poi codice o codice di recupero se la 2FA è attiva |
| `/annunci` | elenco con foto, titolo, stato e prezzo; «Nuovo annuncio» |
| `/annunci/nuovo` | da 1 a 8 foto e note |
| `/annunci/<id>` | senza dati: foto e analisi; poi schede «Dati» (conferma, domande, prezzo, note) e «Testi» (un sito alla volta, Copia, Scarica foto, stato, elimina) |
| `/profilo` | annunci rimasti, stile dei testi, 2FA facoltativa, uscita |

Le pagine stanno in `app/`, i componenti in `frontend/components/<area>/`, hook e funzioni in `frontend/lib/`, il carattere in `frontend/fonts/`. Tailwind 4 è installato (stesse versioni di Seguito).

## Comandi

| Comando | Effetto |
|---|---|
| `npm run utente` | crea un utente, la password si scrive da terminale |
| `npm run dev` | avvia su `localhost:3110` |
| `npm run build`, poi `npm start` | versione di produzione |
| `npm test` e `npm run tipi` | test (anche il limite di 80 righe) e tipi |
| `npm run db:genera`, poi `npm run db:migra` | dopo una modifica agli schemi |
| `npm run db:semina -- email` | carica 3 annunci finti per quell'utente |

## Variabili

In `~/.local/share/foto-annuncio/env` (permessi 600), insieme a database e foto: **mai in questa cartella**.

| Variabile | Valore |
|---|---|
| `DATABASE_URL` | `file:/percorso/assoluto/app.db` |
| `CARTELLA_FOTO` | percorso assoluto |
| `BETTER_AUTH_SECRET` | almeno 32 caratteri casuali |
| `BETTER_AUTH_URL` | indirizzo usato nel browser; con `https` i cookie sono `Secure` |
| `AI_MODELLO` | facoltativa, iniziale `claude-opus-5-5` |
| `AI_SIMULATA` | `1` = risposte finte, nessuna spesa |
| `ANTHROPIC_API_KEY` | obbligatoria senza `AI_SIMULATA=1` |

## Per il frontend

Usa solo `@/lib/contratto`, `@/lib/auth-client` e le rotte `/api/foto`. Ogni funzione restituisce `{ ok: true, dati }` oppure `{ ok: false, errore }` e non lancia errori dell'app.
Tailwind 4 è installato; `app/stile.css` ha i colori (vedi DESIGN.md).

### Accesso

- `authClient.signIn.email`. Se la risposta contiene `twoFactorRedirect: true` manca il codice: `twoFactor.verifyTotp` o `verifyBackupCode`.
- La 2FA si attiva dal profilo con `twoFactor.enable`, poi `verifyTotp`. Chi non l'attiva entra lo stesso. La registrazione è chiusa.
- Nelle pagine protette: `richiediUtente()` di `@/lib/sessione`, che manda a `/accedi`.
- Apri l'app all'indirizzo esatto di `BETTER_AUTH_URL` (`localhost`, non `127.0.0.1`), altrimenti accesso e caricamento sono rifiutati.

### Foto

- Caricare: `fetch("/api/foto?annuncioId=" + id, { method: "POST", body: file })`. Il corpo è il file, **non** un `FormData`. Una foto per richiesta; risponde `Risultato<Foto>`.
- JPEG, PNG o WebP, 10 MB e 40 megapixel al massimo, 8 per annuncio. HEIC è rifiutato: va convertito prima o spiegato.
- Mostrare: `/api/foto/<id>?taglia=piccola` (lato 400) o `grande` (lato 2048), sempre JPEG. `taglia` è obbligatoria. Per scaricare usa `<a download>` su `grande`.
- `Riga.copertina` è l'id di una foto. La copertina è la prima foto dell'ordine.
- `ordinaFoto` vuole **tutti** gli id dell'annuncio, una volta ciascuno.

### Dati dell'oggetto

- Ogni voce è `{ valore, confermato }`, **anche `difetti` e `incluso`**. `domande` è un elenco semplice.
- L'AI scrive sempre `confermato: false`. Quando l'utente conferma o corregge, rimanda l'`oggetto` intero con `confermato: true`.
- `valore: null` con `confermato: true` vuol dire «non lo so o non c'è»: l'AI non lo propone più.
- Si può creare l'oggetto anche a mano, senza analisi.
- Nei testi entrano solo i dati confermati e le note. **Avvisa se restano voci non confermate**, soprattutto i difetti: non compariranno nell'annuncio.

### Analisi, testi e stati

- `analizzaFoto` vuole almeno una foto. `scriviTesti` vuole `oggetto.tipo` con un valore confermato. Altrimenti `dati_non_validi`.
- Durano fino a 2 minuti: mostra l'attesa. Intanto `oggetto` e testi non si modificano (`gia_in_corso`); note, prezzo e stato sì.
- Un'unità comprende un'analisi, la prima scrittura e 3 riscritture. Poi `scriviTesti` ne usa un'altra, che comprende altre 3 riscritture.
- `scriviTesti` sostituisce i testi di tutti e tre i siti, anche quelli corretti a mano: chiedi conferma.
- `LIMITI[sito]` dà le lunghezze massime di titolo e descrizione, da usare anche nei campi.
- Lo stato (`bozza`, `pronto`, `pubblicato`) lo cambia solo l'utente, con `aggiornaAnnuncio`.
- Prezzo in centesimi interi, o `null`. Note fino a 2000 caratteri, stile fino a 500, voci dell'oggetto fino a 200 e 20 per elenco.
- I testi si mostrano come testo, mai come HTML. Prima dell'analisi va detto che le foto vanno al fornitore AI.

### Errori

| Codice | HTTP | Quando |
|---|---|---|
| `non_autorizzato` | 401 | sessione assente, oppure caricamento da un altro indirizzo |
| `dati_non_validi` | 400 | input sbagliato o manca qualcosa per procedere |
| `non_trovato` | 404 | non esiste o è di un altro utente |
| `foto_non_valida` | 422 | formato, peso o dimensioni non ammessi, file rovinato |
| `troppe_foto` | 409 | già 8 foto |
| `limite_raggiunto` | 429 | unità del mese finite |
| `gia_in_corso` | 409 | l'AI sta lavorando su questo annuncio |
| `troppe_richieste` | 429 | 10 tentativi AI falliti nell'ultima ora |
| `servizio_non_disponibile` | 500 | errore dell'AI o del server: l'unità non è stata usata |

Il codice HTTP vale solo per le rotte. Il login risponde 429 dopo 5 tentativi in un minuto.
