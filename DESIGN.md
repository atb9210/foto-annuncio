# Design

App di lavoro, usata soprattutto dal telefono: da 1 a 8 foto a titolo e descrizione per eBay, Subito e Vinted. Solo tema chiaro. Mockup approvati: `~/condivisa/foto-annuncio-design/` (PROPOSTA.md vale più delle immagini).

**Idea: il cartellino.** Il giallo evidenziatore segna ciò che va ancora controllato, il blu ciò che è confermato. Il segno riconoscibile è il cartellino a linea (`Icona cartellino`), nel logo e accanto a ogni titolo di pagina.

## Colori (`app/stile.css`)

| Token | Codice | Uso |
|---|---|---|
| `marca` | `#2740c9` | pulsante pieno, «Giusto», voci confermate, voce attiva |
| `marca-scura` | `#14206b` | navigazione da 768 px, pulsante premuto |
| `marca-tenue` | `#e8ecfc` | stato scelto, attesa dell'AI |
| `giallo` | `#ffd23f` | **solo «da confermare»** (barra del gruppo e sottolineatura). Mai bozza, avvisi o decorazione |
| `giallo-tenue` | `#fff4cc` | note e avvertenze (es. voci che restano fuori dai testi) |
| `inchiostro`, `tenue` | `#14181f`, `#5b6573` | testo principale e secondario (contrasto oltre 4,5:1) |
| `fondo`, `linea`, `bordo` | `#f6f7f9`, `#e1e5eb`, `#8a93a1` | sfondo, divisori, contorno dei campi e dei pulsanti |
| `pericolo` (+ `-tenue`) | `#b42318` | errori ed eliminazione |

Stati dell'annuncio (`EtichettaStato`): bozza grigia con contorno, pronto blu con contorno, pubblicato grigio pieno.

## Forma

- **Carattere:** Hanken Grotesk, ospitato in `frontend/fonts/` con la sua licenza OFL (`next/font/local`). Titolo pagina 20 px, testo 16, secondario 14, etichette 12. Cifre con `tabular-nums`.
- **Spazi:** multipli di 4 px; margine di pagina 16 px, 32 da 768 px. Colonna di 768 px, 1024 px per i dati.
- **Raggi:** pulsanti e campi 10, riquadri 12. **Ombre:** nessuna.
- **Icone:** solo `Icona`, a linea, spessore 1,75. Niente emoji.

## Componenti

- `campo`, `pulsante`, `pulsante-pieno`, `pulsante-giusto` sono classi in `stile.css`. Un solo pulsante pieno per area: «Giusto» e «Copia» hanno solo il contorno blu.
- **Dati:** gruppo «Da confermare» (giallo), «Cosa manca» (domande, la risposta va nelle note come «domanda: risposta»), «Confermato» (blu). Confermare costa un tocco; una voce confermata si tocca per correggerla.
- Ciò che non è confermato non entra nei testi: lo dicono la barra in fondo ai dati e l'avviso nei testi.
- L'eliminazione sta in fondo, come testo rosso, e chiede conferma sul posto (niente finestre). Anche riscrivere i testi chiede conferma.
- Attesa dell'AI: riquadro con barra, secondi passati e «fino a 2 minuti»; i pulsanti restano bloccati.

## Struttura

- `Guscio`: navigazione a sinistra da 768 px, in basso sul telefono (Annunci, Profilo). Il pulsante «Nuovo annuncio» è uno solo, nell'elenco.
- Telefono: tutto in colonna, barra dei testi fissa in fondo ai dati. Da 1024 px i dati hanno le foto a sinistra.

## Accessibilità

Contrasto AA, tocco di almeno 44 px, campi da 16 px, fuoco visibile, etichette su ogni campo, zone sicure di iPhone, `prefers-reduced-motion`. I testi dell'AI sono sempre testo, mai HTML.
