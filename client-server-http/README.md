# Client, server, HTTP e API REST

Progetto Angular per la dispensa **04.01**. Mette in pratica gli argomenti della dispensa con tre pagine:

- **Prova un'API** — un piccolo `curl` nel browser: scegli metodo (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`), URL e body JSON; vedi la richiesta come viaggia sulla rete, il comando `curl` equivalente, codice di stato, `Content-Type`, durata e body della risposta. Lo storico delle richieste imita la scheda **Network**. Gli esempi usano `catfact.ninja`, `jsonplaceholder.typicode.com` e PokeAPI.
- **Codici di stato** — la tabella dei codici con le famiglie 2xx/4xx/5xx e il quiz del *Prova tu* (situazioni a–e).
- **API biblioteca** — la progettazione REST dei *Prova tu* (risorse `libri` e `prenotazioni`) e alcuni endpoint non REST corretti.

Risposte alle domande di verifica e ai *Prova tu*: [RISPOSTE.md](RISPOSTE.md). Non servono chiavi API.

```bash
cd client-server-http
npm install
npm start                   # http://localhost:4206
npm test -- --watch=false
npm run build
```
