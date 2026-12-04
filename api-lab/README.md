# api-lab — Angular chiama un'API

Laboratorio **04.02**: un'app Angular con due pagine principali che chiamano API pubbliche con `HttpClient`.

- **Gatti** — un fatto curioso da `https://catfact.ninja/fact`, con pulsante *Nuovo fatto*, cronologia degli ultimi cinque fatti e lunghezza media (Prova tu livello 2).
- **NASA** — la foto astronomica del giorno (APOD) da `https://api.nasa.gov/planetary/apod`, con scelta della data, errori 0/400/403/404/429 tradotti in italiano e una settimana di foto con `start_date`/`end_date` (Prova tu livello 3).
- **Citazioni** — una citazione casuale da `https://dummyjson.com/quotes/random` (Prova tu livello 1).

Risposte alle domande del laboratorio: [RISPOSTE.md](RISPOSTE.md).

## Primo avvio dopo il clone

La chiave della NASA **non** è nel repository: i file `environment.ts` e `environment.development.ts` sono nel `.gitignore`. Creali partendo dall'esempio:

```bash
cd api-lab
cp src/environments/environment.example.ts src/environments/environment.ts
cp src/environments/environment.example.ts src/environments/environment.development.ts
```

Poi, in **entrambi** i file, sostituisci `DEMO_KEY` con la tua chiave personale presa su https://api.nasa.gov (con `DEMO_KEY` funziona lo stesso, ma il limite di richieste all'ora per indirizzo IP finisce presto).

```bash
npm install
npm start          # http://localhost:4205
```

In Codespaces, se compare `Blocked request. This host (...) is not allowed.`, usa `npx ng serve --host 0.0.0.0 --allowed-hosts`.

## Altri comandi

```bash
npm test -- --watch=false   # test con HttpTestingController, senza rete
npm run build
```
