# ASCA TT Stories Generator

Web app per creare in pochi secondi la grafica social di una società di tennistavolo: la **storia** del matchday prima delle partite e il **post** con i risultati dopo. Un solo elenco di partite per entrambi.

Realizzata per i social della società ASD ASCA TT.

## Come si usa

1. Le squadre sono già presenti: per ognuna si scrivono avversario, luogo, data e ora. Chi non gioca si spegne con l'interruttore.
2. Con **Storia** si scaricano le immagini del weekend.
3. Dopo le partite si passa a **Post**, si inseriscono i punteggi e si scaricano i risultati.
4. **Nuova giornata** aumenta il numero e svuota avversari, date, orari e punteggi. Squadre e impostazioni restano.

## Cosa fa

- **Anteprima in tempo reale** di tutte le immagini, disegnate dallo stesso motore dei PNG, e un solo tasto per scaricarle.
- **Storie** 1080 × 1920 px: fino a 4 partite maschili in un'immagine, altrimenti C2, D1 e D2 da una parte e D3 dall'altra. Femminile sempre a parte.
- **Post** 2160 × 2700 px: un'immagine per il maschile e una per il femminile. ASCA TT è sempre a sinistra, con un pallino verde se vince e una X rossa se perde.
- **Controllo dei dati mancanti** prima di scaricare: senza punteggio, o in caso di pareggio, non compare nessun simbolo.
- **Temi grafici:** chiaro e scuro (blu e verde fluo della società), comuni a storie e post.
- **Logo della società:** quello di ASCA TT è già incluso (`public/logo-asca.png`) e si può sostituire caricandone un altro.
- **Dati in locale:** tutto resta nel browser (`localStorage`), niente server e niente account.

Le squadre si aggiornano a inizio stagione in `src/constants/teams.ts`.

> I dati salvati dipendono dall'indirizzo, porta compresa: per questo `npm run dev` usa sempre la 5173 e, se è occupata, si ferma con un errore.

## Stack

React, TypeScript, Vite, Tailwind CSS, lucide-react. La grafica viene disegnata su `canvas` con il font Inter, incluso nel progetto.

## Avvio

```bash
npm install
npm run dev       # sviluppo
npm run build     # build di produzione in dist/
npm run preview   # prova della build
npm run lint      # controllo del codice
npm test          # test automatici
```

Servono Node.js e npm.

## Struttura

```
src/
├── App.tsx            composizione della pagina
├── canvas/            motore grafico: renderStory per le storie, renderPost per il post
├── export/            elenco delle immagini, generazione e download dei PNG
├── hooks/             stato della storia, logo e font
├── components/        editor, anteprima e campi riutilizzabili
├── constants/         squadre, valori di default, diciture e chiavi di salvataggio
├── types/             tipi
└── utils/             divisione in immagini, nuova giornata, esiti, salvataggio e conversione dei dati
```

## Verificare che il PNG non cambi

Con l'app avviata, `scripts/compare-png.mjs` esporta una serie di storie e le confronta con PNG di riferimento. Serve Chromium per Playwright (`npx playwright install chromium`).

```bash
node scripts/compare-png.mjs capture <cartella-fuori-dal-repo>   # prima della modifica
node scripts/compare-png.mjs compare <cartella-fuori-dal-repo>   # dopo la modifica
```
