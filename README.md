![Foto annuncio: dalle foto di un oggetto ai testi per eBay, Subito e Vinted](docs/immagini/copertina.png)

# Foto annuncio

**Dalle foto di un oggetto usato all'annuncio per eBay, Subito e Vinted.** L'AI propone, tu confermi: nei testi entra solo ciò che hai confermato.

## Prova la demo

**[foto-annuncio.vercel.app](https://foto-annuncio.vercel.app)**

Si entra senza registrarsi: ogni visitatore riceve un account di prova con annunci di esempio. LAI è simulata, quindi i testi sono desempio. **Non caricare foto con dati personali.** I dati di prova vengono cancellati ogni notte.

| | |
|---|---|
| **Problema** | Scrivere lo stesso annuncio tre volte, ogni sito con i suoi limiti |
| **Soluzione** | Da 1 a 8 foto, un controllo dei dati, tre testi pronti da copiare |
| **Stato** | Prototipo funzionante. Nella demo l'AI è simulata |
| **Tecnologie** | Next.js 16, TypeScript, SQLite, Drizzle, Better Auth, Tailwind 4, Claude |

![Annunci, controllo dei dati, testi e profilo sul telefono](docs/immagini/telefono.png)

## Come funziona

1. **Foto:** ne carichi da 1 a 8 e, se vuoi, aggiungi due righe di note.
2. **Dati:** l'AI dice che oggetto è e cosa non riesce a sapere. Per ogni voce tocchi «Giusto» o «Correggi».
3. **Testi:** titolo e descrizione per ogni sito, nei suoi limiti. Li copi, scarichi le foto e pubblichi tu.

**Non fa, per scelta:** non suggerisce prezzi, non ritocca gli oggetti nelle foto, non pubblica e non chiede le password dei siti.

**Da fare:** prova con l'AI vera su 20 oggetti, verifica dei limiti di Subito e Vinted.

## Com'è fatto

```mermaid
flowchart LR
  P[Pagine] --> C[Contratto] --> A[Controller<br>sessione, input, decisioni] --> Q[Query] --> D[(SQLite)]
  A --> I[AI]
```

Ogni funzione è un modulo con la sua cartella. Il frontend conosce solo `lib/contratto.ts` e le rotte delle foto.

| Scelta | Perché |
|---|---|
| Ogni dato dell'AI nasce «da confermare» | Un difetto o una marca inventati fanno danni a chi vende |
| L'AI restituisce solo dati controllati, senza strumenti | Una scritta dentro una foto non può farle fare altro |
| Foto ricodificate all'arrivo | Spariscono posizione GPS e dati nascosti |
| Ogni query filtra per proprietario | Un test prova tutte le funzioni con due utenti |
| Massimo 80 righe per file | Lo controlla un test: ogni file si legge in 30 secondi |

## Provalo

Serve Node.js 24. L'AI parte simulata: nessuna chiave e nessuna spesa.

```bash
npm ci
npm run prepara                          # crea .env e database
npm run utente                           # crea il tuo accesso
npm run db:semina -- nome@esempio.it     # annunci finti, facoltativo
npm run dev                              # http://localhost:3110
```

Controlli: `npm test` e `npm run tipi`. Per l'AI vera servono `AI_SIMULATA=0` e `ANTHROPIC_API_KEY` in `.env`.

## Approfondire

- [Scheda in PDF](docs/Foto-annuncio-scheda.pdf): il progetto in una pagina
- [Prodotto](docs/PRODOTTO.md): idea, mercato, cosa resta da dimostrare
- [Architettura](docs/ARCHITETTURA.md) e [dati](docs/SCHEMA.md)
- [Design](docs/DESIGN.md) e [marchio](docs/MARCHIO.md)

---

Progetto indipendente, non affiliato a eBay, Subito o Vinted. Annunci e foto nelle immagini sono inventati.
