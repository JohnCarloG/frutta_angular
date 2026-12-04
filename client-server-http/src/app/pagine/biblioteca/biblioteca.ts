import { Component } from '@angular/core';

interface Endpoint {
  operazione: string;
  metodo: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  percorso: string;
  risposta: string;
}

@Component({
  imports: [],
  selector: 'app-biblioteca',
  styleUrl: './biblioteca.css',
  templateUrl: './biblioteca.html',
})
export class Biblioteca {
  // "Prova tu" della dispensa: API REST per le prenotazioni dei libri di una biblioteca scolastica.
  readonly endpoint: Endpoint[] = [
    { operazione: 'Elenco dei libri disponibili', metodo: 'GET', percorso: '/api/libri?disponibile=true', risposta: '200 + lista JSON' },
    { operazione: 'Dettaglio di un libro', metodo: 'GET', percorso: '/api/libri/12', risposta: '200 + oggetto, oppure 404' },
    { operazione: 'Nuova prenotazione', metodo: 'POST', percorso: '/api/prenotazioni', risposta: '201 + prenotazione con id; 400 dati mancanti; 409 libro già prenotato' },
    { operazione: 'Annullamento di una prenotazione', metodo: 'DELETE', percorso: '/api/prenotazioni/7', risposta: '204, oppure 404' },
    { operazione: 'Prenotazioni di un libro', metodo: 'GET', percorso: '/api/libri/12/prenotazioni', risposta: '200 + lista JSON (anche vuota), 404 se il libro non esiste' },
  ];

  readonly sbagliati = [
    { male: 'POST /api/cancellaStudente?id=5', bene: 'DELETE /api/studenti/5', perche: 'Il verbo è già nel metodo; l’URL indica la risorsa al plurale. Risposta 204 (o 404).' },
    { male: 'GET /api/getStudenti', bene: 'GET /api/studenti', perche: 'Sostantivo al plurale, nessun verbo nell’URL.' },
    { male: 'GET /api/prenotaLibro?id=12', bene: 'POST /api/prenotazioni (body: {"libroId": 12})', perche: 'Creare è POST; un GET non deve mai modificare dati.' },
  ];

  idempotente(metodo: string): boolean {
    return metodo !== 'POST';
  }
}
