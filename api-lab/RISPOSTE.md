# Risposte — 04.02 Angular chiama un'API

**1. A che cosa serve `provideHttpClient()` e in quale file si scrive?**
Registra `HttpClient` (e la sua configurazione: interceptor, opzioni) nell'iniettore dell'applicazione, così i servizi possono ottenerlo con `inject(HttpClient)`. Si scrive nell'array `providers` di `src/app/app.config.ts`.

**2. Perché `getFact()` restituisce un `Observable<CatFact>` e non direttamente un `CatFact`?**
Perché la risposta arriva in un momento futuro, quando il server risponde: il metodo non può restituire subito il dato. L'`Observable` è la "promessa" del dato. Gli Observable di `HttpClient` sono *cold*: la richiesta parte davvero solo quando qualcuno chiama `subscribe()` (nel componente, dentro `nuovoFatto()`).

**3. Perché `fatto`, `loading` ed `errore` sono signal? Che cosa rischieresti usando proprietà semplici?**
Sono valori che cambiano nel tempo, dentro una callback asincrona. Angular è zoneless e i componenti sono `OnPush`: è il signal che avvisa Angular di ridisegnare la vista. Con proprietà semplici il dato verrebbe salvato ma la pagina potrebbe restare vuota (o con lo spinner) fino a un aggiornamento successivo, per esempio un clic.

**4. Descrivi la richiesta a `catfact.ninja` vista nella scheda Network. Che cosa cambia in modalità Offline e che cosa significa lo stato 0?**
Metodo `GET`, URL `https://catfact.ninja/fact`, stato `200 OK`, `Content-Type: application/json`, durata di qualche centinaio di millisecondi. In modalità Offline la richiesta fallisce e compare l'alert `Http failure response for https://catfact.ninja/fact: 0 undefined`. Lo stato `0` non è un codice HTTP inviato da un server: significa che non è arrivata nessuna risposta (rete assente, DNS, CORS...).

**5. Perché `ng g environments` crea due file? Quale usa `ng serve` e quale `ng build`?**
Perché ci sono due configurazioni di build. `ng serve` usa la configurazione *development*, che grazie a `fileReplacements` in `angular.json` compila `environment.development.ts` al posto di `environment.ts`. `ng build` usa la configurazione *production* e quindi `environment.ts`. Nel codice si importa sempre `environment`.

**6. Perché i due file di environment sono nel `.gitignore` e `environment.example.ts` no? Che cosa deve fare chi clona?**
I due file contengono la chiave personale, che è una credenziale e non deve finire su GitHub. Il file di esempio non contiene segreti (solo `DEMO_KEY`) e serve a documentare quali valori servono. Chi clona copia l'esempio in `environment.ts` e `environment.development.ts` (comandi `cp` nel README) e inserisce la propria chiave.

**7. Che cosa fa `HttpParams` e perché si scrive `params = params.set(...)`?**
Costruisce la query string (`?api_key=...&date=...`) codificando i caratteri speciali. È immutabile: `set` non modifica l'oggetto ma ne restituisce uno nuovo. Scrivendo solo `params.set('date', data)` il nuovo oggetto andrebbe perso e la data non verrebbe inviata.

**8. Quali codici di stato gestisce la pagina NASA e quale situazione corrisponde a ciascuno?**
- `0`: nessuna risposta dal server (rete assente o richiesta bloccata);
- `400`: data non valida (prima del 16 giugno 1995, nel futuro o formato sbagliato);
- `403`: chiave API non valida;
- `404`: nessuna foto per quella data (non ancora pubblicata);
- `429`: troppe richieste, limite della chiave superato;
- tutti gli altri: messaggio generico con stato e testo dell'errore.

**9. Perché a scuola la `DEMO_KEY` si esaurisce molto prima che a casa?**
Il limite della `DEMO_KEY` è per indirizzo IP. A scuola tutti i computer escono su Internet con lo stesso IP pubblico, quindi le richieste di tutta la classe si sommano e il limite finisce in pochi minuti; a casa la usi da solo.

**10. La tua chiave è fuori da GitHub ma visibile nella scheda Network. È un problema? In quali casi sì e come si risolve?**
Tutto quello che arriva nel browser è leggibile da chi usa l'app: la chiave compare nell'URL della richiesta. Per una chiave gratuita con limite basso, usata in un esercizio, il rischio è accettabile (al massimo qualcuno consuma il limite). È un problema quando la chiave è a pagamento, dà accesso a dati privati o permette di scrivere: in quel caso la chiave deve restare su un **backend** che fa da intermediario (il browser chiama il nostro server, il server aggiunge la chiave e chiama l'API esterna), come spiegato nella dispensa 04.07.

---

## Prova tu

- **Livello 1** — pagina `Citazioni` con `QuoteService` (`src/app/services/quote-service.ts`), rotta `/citazioni`, link nella navbar, tre signal, citazione e autore in corsivo.
- **Livello 2** — nella pagina `Gatti`: signal `cronologia` aggiornato in `next` con `update(l => [dati, ...l].slice(0, 5))`, `list-group` con `@for`, `computed` `lunghezzaMedia`.
- **Livello 3** — `NasaService.getSettimana(inizio, fine)` restituisce `Observable<Apod[]>`; la pagina NASA mostra i sette giorni che finiscono con la data scelta in una griglia `row row-cols-1 row-cols-md-3 g-3`.
  *Domanda:* con `forkJoin` e sette chiamate a `getApod` si consumerebbero **sette** richieste dal limite della chiave invece di **una**.
