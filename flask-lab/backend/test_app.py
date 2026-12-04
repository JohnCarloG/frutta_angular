"""Test con il test client di Flask: python -m pytest  (oppure python test_app.py)."""
from app import app

client = app.test_client()


def test_profilo():
    r = client.get("/api/profilo")
    assert r.status_code == 200
    assert r.get_json()["nome"] == "Ada"


def test_saluto_con_spazio():
    r = client.get("/api/saluto/Maria%20Rossi")
    assert r.get_json() == {"messaggio": "Ciao, Maria Rossi!"}


def test_inesistente_404():
    assert client.get("/api/inesistente").status_code == 404


def test_cors_header():
    r = client.get("/api/profilo", headers={"Origin": "http://localhost:4200"})
    assert r.headers.get("Access-Control-Allow-Origin") in ("*", "http://localhost:4200")


def test_ora():
    assert "T" in client.get("/api/ora").get_json()["ora"]


def test_dati_dieci_citta():
    dati = client.get("/api/dati").get_json()
    assert len(dati) == 10
    assert dati[0] == {"citta": "Roma", "regione": "Lazio", "popolazione": 2748000}


def test_dati_ordinati():
    dati = client.get("/api/dati?ordina=popolazione&verso=asc").get_json()
    assert dati[0]["citta"] == "Catania"
    dati = client.get("/api/dati?ordina=citta&verso=desc").get_json()
    assert dati[0]["citta"] == "Torino"


def test_dati_colonna_sbagliata():
    r = client.get("/api/dati?ordina=abitanti")
    assert r.status_code == 400
    assert "errore" in r.get_json()


def test_regioni():
    regioni = {r["regione"]: r["popolazione"] for r in client.get("/api/regioni").get_json()}
    assert regioni["Sicilia"] == 928000
    assert len(regioni) == 9


def test_media():
    r = client.post("/api/media", json={"voti": [7, 8, 6.5]})
    assert r.get_json() == {"media": 7.17, "quanti": 3}


def test_media_errori():
    for body in [{}, {"voti": []}, {"voti": [7, "otto"]}, {"voti": [True]}]:
        r = client.post("/api/media", json=body)
        assert r.status_code == 400, body
        assert "errore" in r.get_json()
    assert client.post("/api/media", data="ciao").status_code == 400


if __name__ == "__main__":
    for nome, funzione in list(globals().items()):
        if nome.startswith("test_"):
            funzione()
            print("ok", nome)
