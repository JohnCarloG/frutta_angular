# Flask: il backend in Python

Progetto per la dispensa **04.03**. Contiene l'esempio completo della dispensa, l'API CRUD degli studenti "in memoria", con tutti i *Prova tu*, e un frontend Angular che la usa.

```
flask-backend/
├── backend/
│   ├── .gitignore        .venv/, .env, __pycache__/
│   ├── app.py            le route
│   ├── prova_api.py      prove con il test client di Flask (print + assert)
│   └── requirements.txt
├── frontend/             app Angular: elenco, filtro, POST, PUT, PATCH, DELETE
└── RISPOSTE.md           risposte alle domande di verifica
```

## Endpoint

| Metodo | Percorso | Azione | Risposte |
|---|---|---|---|
| GET | `/` | “Il server funziona” | 200 |
| GET | `/api/ora` | ora del server (Prova tu) | 200 |
| GET | `/api/somma?a=3&b=4` | somma (Prova tu) | 200, 400 |
| GET | `/api/studenti` | elenco, filtrabile con `?classe=5A` | 200 |
| GET | `/api/studenti/<id>` | dettaglio | 200, 404 |
| POST | `/api/studenti` | crea (body: `nome`, `classe`) | 201, 400 |
| PUT | `/api/studenti/<id>` | sostituisce | 200, 400, 404 |
| PATCH | `/api/studenti/<id>` | modifica solo i campi inviati (Prova tu) | 200, 400, 404 |
| DELETE | `/api/studenti/<id>` | cancella | 204, 404 |

Gli errori hanno sempre la forma `{"errore": "messaggio leggibile"}`, anche per 404 e 405.

## Avvio

```bash
cd flask-backend/backend
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements.txt
python app.py                      # oppure: flask --app app run --debug
```

In un secondo terminale:

```bash
cd flask-backend/frontend
npm install
npx ng serve --open
```

Prove da terminale:

```bash
curl http://localhost:5000/api/studenti
curl "http://localhost:5000/api/studenti?classe=5a"
curl -i http://localhost:5000/api/studenti/99
curl -i -X POST -H "Content-Type: application/json" -d '{"nome": "Linus", "classe": "5c"}' http://localhost:5000/api/studenti
curl -i -X PATCH -H "Content-Type: application/json" -d '{"classe": "5B"}' http://localhost:5000/api/studenti/1
curl -i -X DELETE http://localhost:5000/api/studenti/4
```

```bash
cd flask-backend/backend && python prova_api.py
cd flask-backend/frontend && npx ng test --watch=false
```
