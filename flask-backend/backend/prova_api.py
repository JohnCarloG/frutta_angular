"""Prova l'API senza avviare il server, con il test client di Flask.

Esegui con:  python prova_api.py
"""
from app import app

client = app.test_client()

# Le prove della dispensa
print(client.get("/api/studenti/1").get_json())                                    # {'classe': '5A', 'id': 1, 'nome': 'Ada'}
print(client.post("/api/studenti", json={"nome": "Linus", "classe": "5c"}).status_code)  # 201
print(client.delete("/api/studenti/99").status_code)                               # 404

# Prova tu: tre controlli con assert
risposta = client.get("/api/studenti/999")
assert risposta.status_code == 404, "GET di uno studente inesistente deve dare 404"

risposta = client.post("/api/studenti", json={"nome": "Margaret"})
assert risposta.status_code == 400, "POST senza classe deve dare 400"
assert risposta.get_json() == {"errore": "il campo 'classe' è obbligatorio"}

nuovo = client.post("/api/studenti", json={"nome": "Barbara", "classe": "5b"}).get_json()
assert client.delete(f"/api/studenti/{nuovo['id']}").status_code == 204
assert client.get(f"/api/studenti/{nuovo['id']}").status_code == 404, "dopo il DELETE il GET deve dare 404"

# Altri controlli: validazione, PATCH, somma, 405
assert client.post("/api/studenti", json={"nome": "   ", "classe": "5A"}).status_code == 400
assert client.post("/api/studenti", json={"nome": 42, "classe": "5A"}).status_code == 400
assert client.post("/api/studenti", data="non json").status_code == 400
assert client.get("/api/studenti?classe=5a").get_json()[0]["nome"] == "Ada"

risposta = client.patch("/api/studenti/2", json={"classe": "5c"})
assert risposta.status_code == 200 and risposta.get_json() == {"id": 2, "nome": "Alan", "classe": "5C"}
assert client.patch("/api/studenti/2", json={"eta": 18}).status_code == 400
assert client.patch("/api/studenti/99", json={"classe": "5A"}).status_code == 404

assert client.get("/api/somma?a=3&b=4").get_json() == {"somma": 7}
assert client.get("/api/somma?a=3").status_code == 400
risposta = client.post("/api/studenti/1")
assert risposta.status_code == 405 and "errore" in risposta.get_json()

print("Tutti i controlli sono passati.")
