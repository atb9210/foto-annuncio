# Architettura

Idea e mercato: [PRODOTTO.md](PRODOTTO.md). Tabelle e contratto: [SCHEMA.md](SCHEMA.md). Comandi: [README](../README.md).

## In 30 secondi

- Ogni funzione dell'app è un **modulo**: una cartella con tutto il suo dentro.
- Nel modulo, **controller** e **query** stanno in file separati.
- File corti: massimo 80 righe, controllato da un test.
- Il frontend usa solo `lib/contratto.ts`, `lib/auth-client.ts` e le rotte `/api/foto`.

```
Pagina → contratto → controller → query → SQLite
                         └→ AI
```

## Stack

| Pezzo | Scelta e perché | Si guadagna | Si perde |
|---|---|---|---|
| Database | SQLite con `@libsql/client`: un file in locale, Turso online | Stesso codice in entrambi i casi | Una scrittura alla volta |
| Foto | Dentro il database, in una tabella a parte | Si salvano e si cancellano insieme all'annuncio | Da spostare in un archivio di file quando superano qualche GB |
| Auth | Better Auth: utenti e sessioni restano da noi | 2FA inclusa, nessun servizio esterno | Aggiornamenti e recupero accessi a carico nostro |
| API | Server Actions, più due rotte per le foto | Tipi condivisi, poco codice | Non adatta ad app esterne |
| Immagini | `sharp` | Raddrizza, riduce, toglie i dati nascosti | Non legge HEIC |
| AI | SDK Anthropic, un solo file la chiama | Risposta in JSON con schema, modello sostituibile | Costo a consumo, foto inviate al fornitore |

## Moduli

| Cartella | Cosa fa |
|---|---|
| `modules/accessi` | tabelle di login |
| `modules/annunci` | annunci, testi, limiti dei siti, un lavoro dell'AI alla volta |
| `modules/foto` | caricamento, ricodifica, ordine |
| `modules/analisi` | chiamate all'AI, istruzioni, risposte simulate |
| `modules/consumi` | unità del mese e token spesi |
| `modules/profilo` | stile dei testi e limite mensile |
| `modules/demo` | utenti di prova e annunci finti |

Un modulo non usa le query di un altro: passa da `interno.ts`, che non entra nel contratto.

## Regole che contano

- **Proprietà dei dati.** `lib/azione.ts` passa a ogni funzione l'id dell'utente e le query filtrano con quello. `test/proprieta.test.ts` prova ogni funzione con due utenti e fallisce se ne manca una.
- **Controlli in una sola istruzione SQL.** Numero di foto e limite mensile si contano mentre si inserisce: due richieste insieme non passano.
- **Un lavoro dell'AI alla volta.** `annuncio.lavoro` contiene un codice casuale e scrive il risultato solo chi ha ancora quel codice. Dopo 5 minuti il lavoro è considerato morto; la chiamata dura al massimo 2.
- **Limite prima della spesa.** L'unità si prenota prima di chiamare l'AI e si restituisce se fallisce.
- **Log senza contenuti.** `lib/registro.ts` scrive tipo e posizione dell'errore, mai il messaggio.

## Sicurezza

- **Foto:** tipo riconosciuto dal contenuto, solo JPEG, PNG e WebP, 10 MB e 40 megapixel al massimo. Si ricodificano sempre.
- **Testo nelle foto e nelle note:** sono dati, non istruzioni. L'AI non ha strumenti e i suoi testi si mostrano come testo, mai come HTML.
- **Accesso:** registrazione chiusa, 2FA facoltativa, limite ai tentativi, cookie `HttpOnly`.
- **Caricamento:** accettato solo dalle pagine dell'app (`Origin`).

## Demo pubblica

Con `DEMO=1`, che pretende l'AI simulata, ogni visitatore riceve un utente usa e getta con i suoi annunci finti: nessuno vede le foto caricate dagli altri. Tetto di 100 visitatori in 24 ore e 500 foto in tutto. Ogni notte `/api/pulizia`, protetta da `CRON_SECRET`, elimina gli utenti con più di un giorno.

## Limiti aperti

- Nessun limite al numero di annunci per utente: va messo prima di aprire la registrazione.
- Su Vercel una richiesta non supera circa 4,5 MB: il browser riduce prima le foto più pesanti.
- I limiti di Subito e Vinted in `modules/annunci/limiti.ts` sono da verificare: nessuna fonte ufficiale trovata.
