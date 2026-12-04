# flask-lab — Il primo server Flask e il collegamento con Angular

Laboratorio **04.04**. Backend e frontend nello stesso progetto, in due cartelle:

```
flask-lab/
├── .gitignore        esclude .venv, __pycache__ e .env
├── README.md
├── RISPOSTE.md       risposte alle domande del laboratorio
├── backend/          server Flask (porta 5000)
│   ├── app.py
│   ├── dati.csv
│   ├── requirements.txt
│   └── test_app.py   test con il test client di Flask
└── frontend/         app Angular (porta 4200)
```

## Endpoint del backend

| Metodo | Percorso | Risposta |
|---|---|---|
| GET | `/api/profilo` | profilo fisso (nome, ruolo, linguaggi) |
| GET | `/api/saluto/<nome>` | `{"messaggio": "Ciao, <nome>!"}` |
| GET | `/api/ora` | ora del server (Prova tu livello 1) |
| GET | `/api/dati?ordina=popolazione&verso=desc` | città del CSV letto con pandas; ordinamento facoltativo, 400 se la colonna non esiste (livello 3) |
| GET | `/api/regioni` | popolazione totale per regione (livello 3) |
| POST | `/api/media` | body `{"voti": [7, 8, 6.5]}` → `{"media": 7.17, "quanti": 3}`; 400 con `{"errore": "..."}` se i voti non vanno bene (livello 2) |

## Avvio (due terminali)

**Terminale 1 — backend**

```bash
cd flask-lab/backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

**Terminale 2 — frontend**

```bash
cd flask-lab/frontend
npm install
npx ng serve --open
```

Sul PC `apiUrl` vale `http://localhost:5000/api` (già impostato in `src/environments/`). In **Codespaces** rendi **Public** la porta 5000 dalla scheda PORTS e, in entrambi i file di environment, metti `https://<nome-del-codespace>-5000.app.github.dev/api`.

## Test

```bash
cd flask-lab/backend && python test_app.py       # oppure: python -m pytest
cd flask-lab/frontend && npx ng test --watch=false
```
