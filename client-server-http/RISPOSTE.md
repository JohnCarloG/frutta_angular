# Risposte — 04.01 Client, server, HTTP e API REST

## Domande di verifica

**1. Modello client-server con il registro elettronico.**
Il client è l'app (o la pagina web) del registro sul telefono o nel browser: mostra voti e assenze e raccoglie i comandi (es. giustificare un'assenza). Il server è il backend della scuola/fornitore: verifica chi sei, legge i voti dal database, registra la giustificazione. I dati stanno nel database sul server, non sul telefono: reinstallando l'app i voti ci sono ancora.

**2. Che cos'è HTTP? Parti di richiesta e risposta.**
HTTP (HyperText Transfer Protocol) è il protocollo testuale a richiesta e risposta del web: il client apre la conversazione, il server risponde una volta e la conversazione finisce. Richiesta: **metodo**, **URL**, **header**, **body** (solo con alcuni metodi). Risposta: **codice di stato**, **header**, **body**.

**3. Che cosa significa che HTTP è “senza stato”?**
Ogni richiesta è indipendente dalle precedenti e il server non si ricorda del client. Per farsi riconoscere il client deve allegare a **ogni** richiesta qualcosa che lo identifichi: un cookie di sessione o un token nell'header `Authorization`.

**4. Metodi HTTP e CRUD.**
| Metodo | CRUD | Esempio |
|---|---|---|
| `POST` | Create | `POST /api/studenti` |
| `GET` | Read | `GET /api/studenti/5` |
| `PUT` | Update (sostituisce tutto) | `PUT /api/studenti/5` |
| `PATCH` | Update (modifica in parte) | `PATCH /api/studenti/5` |
| `DELETE` | Delete | `DELETE /api/studenti/5` |

**5. `PUT` vs `PATCH`; 401 vs 403.**
Con `PUT` si invia la risorsa completa e il server la sostituisce; con `PATCH` si inviano solo i campi da cambiare (es. `{"classe": "5B"}`). `401 Unauthorized` = “non so chi sei” (manca il token o non è valido); `403 Forbidden` = “so chi sei, ma non hai il permesso”.

**6. API REST e sostantivi al plurale.**
Un'API REST usa HTTP con convenzioni comuni: le **risorse** sono identificate da URL, l'operazione è data dalla coppia **metodo + endpoint**, i dati viaggiano in JSON e i codici di stato hanno il loro significato standard. Gli endpoint usano sostantivi al plurale (la collezione, es. `/api/studenti`) perché l'azione è già indicata dal metodo HTTP: un verbo nell'URL sarebbe ridondante e porterebbe a URL diversi per ogni azione.

**7. `curl` per creare un elemento.**
```bash
curl -i -X POST -H "Content-Type: application/json" -d '{"elemento": "pane"}' http://localhost:5000/api/spesa
```
(`-X POST` si può omettere perché con `-d` il metodo predefinito è già `POST`.)

**8. Dal click alla tabella aggiornata.**
1. L'utente apre la pagina o preme un pulsante; il componente chiama il metodo del servizio (es. `getStudenti()`).
2. Il servizio usa `HttpClient.get<Studente[]>('/api/studenti')` e restituisce un `Observable`; il componente si iscrive con `subscribe()` e accende lo spinner (`loading`).
3. Il browser invia la richiesta HTTP `GET /api/studenti` (con eventuale header `Authorization`).
4. Il server Flask riceve la richiesta, controlla identità e permessi, interroga il database (SQL), trasforma le righe in JSON.
5. Il server risponde `200 OK` con `Content-Type: application/json` e la lista nel body.
6. `HttpClient` converte il JSON in oggetti TypeScript; nella callback `next` il componente salva la lista in un signal e spegne lo spinner.
7. Il signal cambia, Angular aggiorna il template e la tabella mostra gli studenti. Se qualcosa va storto entra la callback `error` e si mostra un messaggio.

**9. 404 su `GET /api/studenti/12` e 500 su `GET /api/studenti`.**
Il **500** è un problema del server: la richiesta all'elenco è corretta, ma il codice del backend è andato in errore. Il 404 può essere normale (lo studente 12 non esiste o è stato cancellato). Per indagare: nella scheda **Network** si controllano URL, metodo, stato e body della risposta (spesso contiene un messaggio di errore); poi si leggono i **log del server**, dove compaiono l'eccezione e la riga di codice che l'ha generata (es. query sbagliata, database irraggiungibile).

**10. `POST /api/cancellaStudente?id=5` non è REST.**
Usa un verbo nell'URL, il metodo sbagliato (`POST` serve a creare) e passa l'id nella query string invece che nel percorso della risorsa. L'alternativa corretta è `DELETE /api/studenti/5`, che risponde `204 No Content` se la cancellazione riesce (oppure `404 Not Found` se lo studente non esiste).

**11. Ripetere `DELETE` sì, `POST` no.**
Un'operazione è idempotente se ripeterla produce lo stesso risultato di farla una volta. `DELETE /api/studenti/5` è idempotente: dopo la prima volta lo studente non c'è più, e ripeterla lascia il sistema nello stesso stato (al massimo risponde 404). `POST` non lo è: se il primo `POST` era arrivato al server ma la risposta è andata persa nel timeout, ripeterlo crea un **secondo** elemento duplicato.

**12. Un'API pubblica risponde 429 dopo una ventina di richieste.**
Cause: si è superato il limite della chiave (es. la `DEMO_KEY` ha un limite basso), più persone condividono la stessa chiave o lo stesso indirizzo IP (tutta la scuola esce con un unico IP), il codice fa richieste inutili (ricaricamenti continui, chiamate in un ciclo, richieste duplicate).
Soluzioni lato client: fare richieste solo quando servono (al click e non a ogni tasto), non ripetere chiamate per dati già ricevuti (cache), usare endpoint che restituiscono più dati in una volta, rispettare l'header `Retry-After`/`X-RateLimit-Remaining` e riprovare più tardi. Lato organizzazione: ogni studente/progetto usa una **chiave personale** invece della chiave dimostrativa condivisa, eventualmente con un piano dai limiti più alti o un backend che fa da intermediario e memorizza le risposte.

## Prova tu

**Tre applicazioni quotidiane.**
| App | Il client… | Il server… | Dato che non è sul telefono |
|---|---|---|---|
| WhatsApp | mostra le chat; registra e invia un messaggio vocale | consegna il messaggio al destinatario; conserva i messaggi non ancora consegnati | la rubrica degli utenti registrati al servizio |
| Spotify | riproduce il brano; mostra le playlist | cerca nel catalogo; controlla l'abbonamento | il catalogo completo dei brani |
| Instagram | mostra il feed; scatta e carica una foto | calcola il feed; salva foto e like | i like e i commenti di tutti gli utenti |

**Codici di stato (anche nel quiz dell'app, pagina *Codici di stato*).**
(a) `404 Not Found`; (b) `400 Bad Request`; (c) `401 Unauthorized`; (d) `500 Internal Server Error`; (e) `204 No Content` (oppure `200 OK` se restituisce un body).

**API REST della biblioteca (pagina *API biblioteca*).**
| Operazione | Metodo + endpoint | Risposta |
|---|---|---|
| Elenco dei libri disponibili | `GET /api/libri?disponibile=true` | 200 + lista JSON |
| Dettaglio di un libro | `GET /api/libri/12` | 200 + oggetto, oppure 404 |
| Nuova prenotazione | `POST /api/prenotazioni` (body `{"libroId": 12, "studenteId": 3}`) | 201 + prenotazione con `id`; 400 se mancano dati; 409 se il libro è già prenotato |
| Annullamento di una prenotazione | `DELETE /api/prenotazioni/7` | 204, oppure 404 |
| Prenotazioni di un libro | `GET /api/libri/12/prenotazioni` | 200 + lista JSON |

**Provare un'API.**
1. `curl -i https://catfact.ninja/fact` → stato `HTTP/2 200`, header `content-type: application/json`, body come `{"fact":"...","length":109}`.
2. Nella pagina *Prova un'API* (o nella PokeAPI), scheda Network con filtro Fetch/XHR: per esempio `GET https://pokeapi.co/api/v2/pokemon/25` → `200`; `GET https://jsonplaceholder.typicode.com/posts/999` → `404`; `POST https://jsonplaceholder.typicode.com/posts` → `201`.
