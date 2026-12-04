from datetime import datetime

from flask import Flask, abort, jsonify, request
from flask_cors import CORS

app = Flask(__name__)
CORS(app)  # sviluppo: qualunque origine può leggere le risposte
# In produzione: CORS(app, origins=["https://scuola.example.com"])

# "Database" in memoria: una lista di dizionari che sparisce quando il server si ferma
studenti = [
    {"id": 1, "nome": "Ada", "classe": "5A"},
    {"id": 2, "nome": "Alan", "classe": "5B"},
    {"id": 3, "nome": "Grace", "classe": "5A"},
]


def trova_studente(id_studente):
    for studente in studenti:
        if studente["id"] == id_studente:
            return studente
    return None


def nuovo_id():
    return max((s["id"] for s in studenti), default=0) + 1


def valida_nome(nome):
    if not isinstance(nome, str) or not nome.strip():
        return "il campo 'nome' è obbligatorio"
    if len(nome.strip()) > 50:
        return "il nome non può superare i 50 caratteri"
    return None


def valida_classe(classe):
    if not isinstance(classe, str) or not classe.strip():
        return "il campo 'classe' è obbligatorio"
    return None


def valida_studente(dati):
    """Restituisce un messaggio di errore, oppure None se i dati vanno bene."""
    if not isinstance(dati, dict):
        return "il body deve essere un oggetto JSON"
    return valida_nome(dati.get("nome")) or valida_classe(dati.get("classe"))


@app.get("/")
def home():
    return jsonify({"messaggio": "Il server funziona"})


# Prova tu: l'ora del server
@app.get("/api/ora")
def ora():
    return jsonify({"ora": datetime.now().isoformat(timespec="seconds")})


# Prova tu: somma di due numeri dalla query string
@app.get("/api/somma")
def somma():
    a = request.args.get("a", type=int)
    b = request.args.get("b", type=int)
    if a is None or b is None:
        return jsonify({"errore": "servono i parametri a e b"}), 400
    return jsonify({"somma": a + b})


@app.get("/api/studenti")
def elenco_studenti():
    classe = request.args.get("classe")
    if classe:
        return jsonify([s for s in studenti if s["classe"] == classe.upper()])
    return jsonify(studenti)


@app.get("/api/studenti/<int:id_studente>")
def dettaglio_studente(id_studente):
    studente = trova_studente(id_studente)
    if studente is None:
        abort(404)
    return jsonify(studente)


@app.post("/api/studenti")
def crea_studente():
    dati = request.get_json(silent=True)
    errore = valida_studente(dati)
    if errore:
        return jsonify({"errore": errore}), 400
    studente = {
        "id": nuovo_id(),
        "nome": dati["nome"].strip(),
        "classe": dati["classe"].strip().upper(),
    }
    studenti.append(studente)
    return jsonify(studente), 201


@app.put("/api/studenti/<int:id_studente>")
def sostituisci_studente(id_studente):
    studente = trova_studente(id_studente)
    if studente is None:
        abort(404)
    dati = request.get_json(silent=True)
    errore = valida_studente(dati)
    if errore:
        return jsonify({"errore": errore}), 400
    studente["nome"] = dati["nome"].strip()
    studente["classe"] = dati["classe"].strip().upper()
    return jsonify(studente)


# Prova tu: PATCH modifica solo i campi presenti nel body
@app.patch("/api/studenti/<int:id_studente>")
def modifica_studente(id_studente):
    studente = trova_studente(id_studente)
    if studente is None:
        abort(404)
    dati = request.get_json(silent=True)
    if not isinstance(dati, dict):
        return jsonify({"errore": "il body deve essere un oggetto JSON"}), 400
    if "nome" not in dati and "classe" not in dati:
        return jsonify({"errore": "indica almeno uno dei campi 'nome' e 'classe'"}), 400
    errore = None
    if "nome" in dati:
        errore = valida_nome(dati["nome"])
    if not errore and "classe" in dati:
        errore = valida_classe(dati["classe"])
    if errore:
        return jsonify({"errore": errore}), 400
    if "nome" in dati:
        studente["nome"] = dati["nome"].strip()
    if "classe" in dati:
        studente["classe"] = dati["classe"].strip().upper()
    return jsonify(studente)


@app.delete("/api/studenti/<int:id_studente>")
def elimina_studente(id_studente):
    studente = trova_studente(id_studente)
    if studente is None:
        abort(404)
    studenti.remove(studente)
    return "", 204


@app.errorhandler(404)
def non_trovato(e):
    return jsonify({"errore": "risorsa non trovata"}), 404


@app.errorhandler(405)
def metodo_non_permesso(e):
    return jsonify({"errore": "metodo non permesso su questo endpoint"}), 405


if __name__ == "__main__":
    app.run(debug=True, port=5000)
