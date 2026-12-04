# Risposte — 04.03 Flask: il backend in Python

**1. Perché Flask si definisce un “microframework”? Tre cose incluse e tre da aggiungere.**
Perché il suo nucleo è piccolo: fa poche cose, bene, e lascia scegliere tutto il resto. **Incluse:** server di sviluppo con ricaricamento e debugger; routing da metodo + URL a funzione; lettura della richiesta (parametri, query string, body JSON) e costruzione della risposta (JSON, codici, header); gestione degli errori. **Da aggiungere:** accesso al database (PyMySQL), CORS (`flask-cors`), lettura delle credenziali da file (`python-dotenv`), autenticazione con token (`PyJWT`).

**2. A che cosa serve un ambiente virtuale? Comandi per crearlo e attivarlo.**
È una cartella (di solito `.venv`) con una copia di Python e le librerie di un solo progetto: così progetti diversi possono usare versioni diverse senza conflitti, e non si sporca il Python del sistema.
```bash
python -m venv .venv
source .venv/bin/activate          # Codespaces, Linux, macOS
.venv\Scripts\activate             # Windows (PowerShell o Prompt dei comandi)
source .venv/Scripts/activate      # Windows con Git Bash
```

**3. Che cosa contiene `requirements.txt` e perché si committa questo file invece della cartella `.venv`?**
L'elenco delle dipendenze del progetto (es. `flask`, `flask-cors`), eventualmente con le versioni esatte (`pip freeze > requirements.txt`). Si committa perché è un piccolo file di testo da cui chiunque ricrea l'ambiente con `pip install -r requirements.txt`. La `.venv` invece è pesante, piena di file binari e dipende dal sistema operativo: non funzionerebbe su un altro computer.

**4. Che cosa fa il decoratore `@app.get("/api/studenti")`? Forma equivalente con `@app.route`.**
Registra la funzione sottostante come gestore delle richieste `GET` al percorso `/api/studenti` (una *route*): quando arriva quella richiesta Flask chiama la funzione e usa il suo valore di ritorno come risposta.
```python
@app.route("/api/studenti", methods=["GET"])
def elenco_studenti():
    ...
```

**5. Come si leggono un parametro del percorso, uno della query string e il body JSON?**
- Percorso: `@app.get("/api/studenti/<int:id_studente>")` → `def dettaglio_studente(id_studente)`; `/api/studenti/3` dà `id_studente == 3`.
- Query string: `request.args.get("classe")`; con `/api/studenti?classe=5A` vale `"5A"`, `None` se manca. Con conversione: `request.args.get("a", type=int)`.
- Body JSON: `dati = request.get_json(silent=True)`; con `POST /api/studenti` e body `{"nome": "Linus", "classe": "5C"}` si ottiene il dizionario Python corrispondente.

**6. Differenza tra `request.get_json()` e `request.get_json(silent=True)`. Quando conviene la seconda?**
`get_json()` è severa: se manca `Content-Type: application/json` risponde da sola `415 Unsupported Media Type`, se il JSON è malformato `400 Bad Request`, in entrambi i casi con una pagina HTML. Con `silent=True` restituisce `None` invece di interrompere, così posso controllare io e rispondere con il formato dell'API, `{"errore": "il body deve essere un oggetto JSON"}`, 400. Conviene in un'API, perché il frontend trova sempre l'errore nello stesso formato.

**7. `return` di una route che ha creato un elemento e di una che lo ha cancellato.**
```python
return jsonify(studente), 201   # creato: 201 Created + l'oggetto con il suo id
return "", 204                  # cancellato: 204 No Content, body vuoto
```
201 dice che una risorsa nuova è stata creata e restituirla permette al client di conoscere l'`id` assegnato dal server. Dopo una cancellazione non c'è niente da restituire: 204 indica il successo senza body.

**8. Perché la modalità debug è utile in sviluppo e pericolosa in produzione?**
In sviluppo riavvia il server a ogni salvataggio e, in caso di errore, mostra la traccia con un debugger interattivo nel browser. In produzione quel debugger permetterebbe a chiunque lo veda di eseguire codice Python sul server, e la traccia rivela dettagli interni. Il server di sviluppo inoltre non è fatto per il carico reale: in produzione si usa un server WSGI come `gunicorn`, senza debug.

**9. Perché una route che valida il body deve controllare anche il tipo dei campi? Che cosa succede se non lo fa?**
Il body arriva dal client, che può mandare qualsiasi cosa (anche con `curl`, saltando il frontend): `{"nome": 42}`, `{"nome": null}`, una lista invece di un oggetto. Se controllo solo che il campo esista, poi `dati["nome"].strip()` su un numero solleva un'eccezione e il server risponde **500** invece di un 400 comprensibile; oppure salva dati del tipo sbagliato che romperanno il frontend più avanti. Controllando `isinstance(nome, str)` rispondo 400 con un messaggio che dice cosa correggere.

**10. Che cos'è CORS? Perché una richiesta funziona con `curl` ma non da Angular? Come si configura `flask-cors`?**
CORS (Cross-Origin Resource Sharing) è la regola del browser per cui una pagina di un'origine (es. `http://localhost:4200`) non può leggere le risposte di un server di un'altra origine (`http://localhost:5000`) se il server non lo permette con l'header `Access-Control-Allow-Origin`. Per le richieste non semplici (POST con JSON, PUT, PATCH, DELETE) il browser manda prima un preflight `OPTIONS`. `curl` non è un browser e non applica CORS, quindi “funziona con curl”; in Angular la risposta arriva ma il browser la nasconde e `HttpClient` riceve stato 0.
```python
from flask_cors import CORS
CORS(app)                                              # sviluppo: qualunque origine
CORS(app, origins=["https://spesa.example.com"])       # produzione: solo l'origine dell'app
```

**11. Che cosa succede quando un componente Angular fa una `GET` a un'API Flask?**
1. Il servizio restituisce un `Observable`: finché nessuno chiama `subscribe()` non parte nulla.
2. Con `subscribe()` `HttpClient` costruisce la richiesta e la affida al browser.
3. Il browser la invia a Flask aggiungendo l'header `Origin`.
4. Flask trova la route (`GET` + `/api/studenti`), esegue la funzione e con `jsonify` produce il JSON; `flask-cors` aggiunge l'header CORS.
5. Il browser riceve la risposta e controlla l'header CORS: se manca la blocca e Angular riceve un errore con stato 0.
6. `HttpClient` trasforma il JSON in oggetti TypeScript e chiama `next`.
7. Il componente salva i dati in un **signal**; Angular sa quali parti del template lo leggono e le ridisegna. Con una proprietà semplice Angular non riceverebbe alcun avviso e la pagina potrebbe restare vuota.

**12. Un'API usa `{"error": "..."}` in alcune route e `{"message": "..."}` in altre. Quali problemi crea al frontend? Come riscriveresti la regola?**
Il frontend non sa dove cercare il messaggio: deve controllare più chiavi in ogni gestore di errore (`err.error.error ?? err.error.message`), e se ne dimentica una mostra un messaggio vuoto o tecnico. Il codice si duplica ed è fragile a ogni nuova route. Regola per tutto il progetto: **ogni risposta di errore ha il codice di stato corretto e il body `{"errore": "messaggio leggibile"}`**, anche per 404 e 405 (con `@app.errorhandler`), e il messaggio dice all'utente che cosa correggere. Così nel frontend basta `err.error?.errore`.

---

## Prova tu

- **`GET /api/ora`** → `{"ora": datetime.now().isoformat(timespec="seconds")}`.
- **`GET /api/somma?a=3&b=4`** → `{"somma": 7}`; con `?a=3` → 400 `{"errore": "servono i parametri a e b"}` (con `type=int` anche `a=tre` dà `None` e quindi 400).
- **`PATCH /api/studenti/<id>`** → modifica solo i campi presenti nel body e valida solo quelli; 400 se il body non contiene né `nome` né `classe`, 404 se lo studente non esiste. Nel frontend è il pulsante **Cambia** accanto alla classe.
- **`prova_api.py`** → contiene i tre `assert` richiesti (GET inesistente → 404, POST senza classe → 400, GET dopo DELETE → 404) e altri controlli su validazione, PATCH, somma e 405.
