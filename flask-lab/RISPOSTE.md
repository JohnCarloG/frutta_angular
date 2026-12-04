# Risposte — 04.04 Il primo server Flask e il collegamento con Angular

**1. Perché Flask si definisce un microframework? Quali pacchetti hai aggiunto e a che cosa serve ciascuno?**
Il nucleo di Flask è piccolo: routing, lettura della richiesta, costruzione della risposta JSON, gestione degli errori e server di sviluppo. Tutto il resto si aggiunge scegliendo le librerie. In questo laboratorio ho aggiunto:
- `flask` — il framework stesso (route, `jsonify`, server di sviluppo);
- `flask-cors` — aggiunge l'header `Access-Control-Allow-Origin` e risponde ai preflight `OPTIONS`, così il browser consegna le risposte ad Angular, che gira su un'altra origine;
- `pandas` — legge `dati.csv` in un DataFrame, lo ordina e lo raggruppa, e lo converte in una lista di dizionari da restituire come JSON.

**2. Che cosa succede davvero quando Angular fa la `GET` a `/api/profilo`? In quale punto interviene CORS?**
1. Il componente `Profilo` chiama `profiloService.getProfilo()`, che restituisce un `Observable`: finché nessuno si iscrive non parte niente.
2. Con `subscribe()` `HttpClient` costruisce la richiesta `GET {apiUrl}/profilo` e la passa al browser.
3. Il browser la invia a Flask aggiungendo l'header `Origin` (es. `http://localhost:4200`).
4. Flask trova la route `GET /api/profilo`, esegue la funzione, `jsonify` produce il JSON; `flask-cors` aggiunge `Access-Control-Allow-Origin`. Nel terminale compare `"GET /api/profilo HTTP/1.1" 200 -`.
5. **Qui interviene CORS**: il browser riceve la risposta e controlla l'header. Se manca, la blocca e ad Angular arriva un errore con stato `0`; se c'è, la consegna.
6. `HttpClient` trasforma il JSON in un oggetto `ProfiloUtente` e chiama `next`.
7. `next` esegue `this.profilo.set(dati)`: il signal avvisa Angular, che ridisegna la card del profilo.

**3. Perché con la proprietà semplice la pagina restava “In attesa dei dati” anche se la console mostrava il profilo? Perché premendo Ricarica il profilo compariva? Perché i signal risolvono il problema?**
Angular è zoneless e i componenti sono `OnPush`: ridisegna un componente solo quando qualcosa gli dice che è cambiato, cioè un signal letto dal template oppure un evento del template (un clic). L'arrivo di una risposta HTTP non è né l'uno né l'altro: `this.profilo = dati` cambia il valore in silenzio, la console lo stampa, ma la vista non viene aggiornata. Il clic su **Ricarica** è un evento del template, quindi Angular ridisegna il componente e trova il profilo arrivato con la richiesta *precedente* (dati “in ritardo di un clic”). Con un signal, `profilo.set(dati)` notifica Angular che tutto ciò che legge `profilo()` va ridisegnato, quindi la pagina si aggiorna appena arriva la risposta.

**4. Al Passo 8 il browser segnalava un errore, ma il terminale di Flask registrava `200`. Come si spiega? Che cosa dimostra su chi applica la regola CORS?**
La richiesta è arrivata a Flask e Flask ha risposto correttamente (200). Ma la risposta non conteneva `Access-Control-Allow-Origin`, quindi il **browser** l'ha ricevuta e poi l'ha nascosta al codice JavaScript della pagina, che viene da un'altra origine (porta 4200 invece di 5000). Dimostra che CORS è una regola del browser, non del server: il server non blocca nulla (e infatti `curl` funziona), dichiara solo chi può leggere le risposte. Per questo CORS non protegge il server: servono autenticazione e autorizzazione.

**5. Perché in Codespaces la porta 5000 deve essere Public, mentre la 4200 può restare privata?**
La pagina della porta 4200 la apro io nel mio browser, già autenticato su GitHub: per me la porta privata funziona. Le richieste alla porta 5000 invece le fa il codice Angular con `HttpClient`, da un'altra origine e senza i cookie di accesso di GitHub: il proxy dei Codespaces le respingerebbe (errore CORS o 401). Rendendo pubblica la 5000 l'API risponde a chiunque conosca l'URL — accettabile con dati finti.

**6. Perché l'indirizzo del backend sta nei file di environment e non direttamente nel servizio? Perché qui questi file possono andare su GitHub, mentre nel laboratorio 04.02 no?**
L'indirizzo cambia tra ambienti (Codespaces, PC, produzione) e quando si crea un nuovo codespace: tenendolo in un solo posto lo si cambia una volta e lo usano tutti i servizi (`ProfiloService`, `DatiService`, `MediaService`). Inoltre `ng serve` e `ng build` possono usare indirizzi diversi. Qui il file contiene solo un URL, che non è un segreto (chiunque lo vede comunque nella scheda Network); nel 04.02 conteneva una chiave API personale, cioè una credenziale, che non deve finire in un repository.

**7. Che cosa restituisce `df.to_dict(orient="records")`? Perché questa forma è comoda per il frontend?**
Una lista con un dizionario per riga, con i nomi delle colonne come chiavi: `[{"citta": "Roma", "regione": "Lazio", "popolazione": 2748000}, ...]`. `jsonify` la trasforma in un array JSON di oggetti, che Angular riceve direttamente come `Citta[]`: un oggetto per riga della tabella, da scorrere con `@for` e da descrivere con un'interfaccia TypeScript. Con `orient="list"` avrei invece un dizionario di colonne, da ricomporre a mano.

**8. Perché `cittaFiltrate` è un `computed` e non un metodo che modifica il signal `citta`?**
Perché è un valore **derivato** da due signal (`citta` e `filtro`): il `computed` si ricalcola da solo quando uno dei due cambia e memorizza il risultato. Se il filtro modificasse `citta`, le righe scartate andrebbero perse: cancellando il testo del filtro non tornerebbero più senza una nuova richiesta al server. Così `citta` conserva sempre tutte le righe ricevute e si può anche scrivere “2 città su 10”.

**9. Che cosa contiene il tuo `requirements.txt`? Comandi per ricreare l'ambiente dopo il clone.**
```
flask
flask-cors
pandas
```
Per ricreare l'ambiente:
```bash
cd backend
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

---

## Prova tu

- **Livello 1** — `GET /api/ora` restituisce `{"ora": datetime.now().isoformat(timespec="seconds")}`; `ProfiloService.getOra()`; pulsante *Che ore sono sul server?* nella pagina Profilo. L'ora è salvata in un **signal**, `ora = signal<string | null>(null)`: è un valore che arriva dalla rete in modo asincrono e cambia a ogni richiesta, quindi con una proprietà semplice la pagina mostrerebbe l'ora “in ritardo di un clic”.
- **Livello 2** — `POST /api/media` valida il body (oggetto JSON, lista non vuota, solo numeri, esclusi `true`/`false`) e risponde `{"media": 7.17, "quanti": 3}` oppure 400 con `{"errore": "..."}`. Pagina **Media** con `testo.split(',').map(Number)` e alert con `err.error.errore`.
- **Livello 3** — `/api/dati?ordina=...&verso=asc|desc` con `df.sort_values(ordina, ascending=(verso != "desc"))` e 400 se `ordina not in df.columns`; in Angular le intestazioni sono cliccabili, `HttpParams` passa i parametri, il secondo clic inverte il verso. `/api/regioni` usa `df.groupby("regione", as_index=False)["popolazione"].sum()` e la pagina Città mostra la tabella per regione.
