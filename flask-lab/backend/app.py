from datetime import datetime
from pathlib import Path

import pandas as pd
from flask import Flask, jsonify, request
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

FILE_CSV = Path(__file__).parent / "dati.csv"  # il CSV sta nella stessa cartella di app.py


def leggi_csv():
    # fillna("") evita i NaN, che non sono JSON valido
    return pd.read_csv(FILE_CSV).fillna("")


@app.get("/api/profilo")
def profilo():
    return jsonify({
        "nome": "Ada",
        "ruolo": "sviluppatrice",
        "linguaggi": ["Python", "TypeScript", "SQL"],
    })


@app.get("/api/saluto/<nome>")
def saluto(nome):
    return jsonify({"messaggio": f"Ciao, {nome}!"})


# Prova tu livello 1: l'ora del server
@app.get("/api/ora")
def ora():
    return jsonify({"ora": datetime.now().isoformat(timespec="seconds")})


# Passo 11 + Prova tu livello 3: ordinamento lato server con ?ordina=...&verso=asc|desc
@app.get("/api/dati")
def dati():
    df = leggi_csv()
    ordina = request.args.get("ordina")
    verso = request.args.get("verso", "asc")
    if ordina:
        if ordina not in df.columns:
            return jsonify({"errore": f"impossibile ordinare per '{ordina}': colonna inesistente"}), 400
        if verso not in ("asc", "desc"):
            return jsonify({"errore": "il parametro 'verso' deve essere 'asc' o 'desc'"}), 400
        df = df.sort_values(ordina, ascending=(verso != "desc"))
    return jsonify(df.to_dict(orient="records"))


# Prova tu livello 3: popolazione totale per regione
@app.get("/api/regioni")
def regioni():
    df = leggi_csv()
    totali = (
        df.groupby("regione", as_index=False)["popolazione"]
        .sum()
        .sort_values("popolazione", ascending=False)
    )
    return jsonify(totali.to_dict(orient="records"))


# Prova tu livello 2: media dei voti
@app.post("/api/media")
def media():
    dati = request.get_json(silent=True)
    if not isinstance(dati, dict):
        return jsonify({"errore": "il body deve essere un oggetto JSON"}), 400
    voti = dati.get("voti")
    if not isinstance(voti, list) or len(voti) == 0:
        return jsonify({"errore": "il campo 'voti' deve essere una lista non vuota"}), 400
    # bool è una sottoclasse di int: true/false non sono voti
    if not all(isinstance(v, (int, float)) and not isinstance(v, bool) for v in voti):
        return jsonify({"errore": "tutti i voti devono essere numeri"}), 400
    return jsonify({"media": round(sum(voti) / len(voti), 2), "quanti": len(voti)})


if __name__ == "__main__":
    app.run(debug=True, port=5000)
