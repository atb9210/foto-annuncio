# Architettura: solo le differenze

Stack, struttura e regole sono quelli di `../seguito/docs/ARCHITETTURA.md`. Qui cambia questo:

- **Proprietà dei dati.** `lib/azione.ts` passa a ogni funzione l'id dell'utente. Le query filtrano per utente; quelle che ricevono solo l'id di un annuncio lo dicono nel commento e si chiamano dopo il controllo. `test/proprieta.test.ts` prova ogni funzione del contratto con due utenti e fallisce se ne manca una.
- **2FA facoltativa.** Chi l'ha attivata non riceve una sessione finché non supera il codice.
- **Rotte delle foto.** La logica è in `modules/foto/rotte.ts`. Il caricamento controlla `Origin`.
- **Controlli in una sola istruzione SQL.** Numero di foto e limite mensile si contano mentre si inserisce: due richieste insieme non passano.
- **Lavoro dell'AI.** `annuncio.lavoro` contiene un codice casuale. Scrive il risultato solo chi ha ancora quel codice. Dopo 5 minuti il lavoro è considerato morto; la chiamata all'AI dura al massimo 2.
- **Consumi.** Una riga per ogni chiamata all'AI: `unita` 1 se scala dal mese, 0 se è una riscrittura compresa. Si prenota prima e si chiude dopo. Se l'annuncio viene eliminato durante l'analisi, l'unità resta contata perché la spesa c'è stata.
- **Log.** `lib/registro.ts` scrive tipo, codice e posizione dell'errore, mai il messaggio: quelli del database contengono note e testi.
- **Librerie in più:** `sharp` e `@anthropic-ai/sdk`.

## Limiti noti

- Se il processo muore tra la scrittura dei file e della riga, resta un file orfano.
- Non c'è un limite al numero di annunci per utente: va messo prima di aprire la registrazione.
- Il limite ai tentativi di accesso conta per indirizzo IP, letto da `X-Forwarded-For`: il proxy davanti all'app deve impostarlo lui.
