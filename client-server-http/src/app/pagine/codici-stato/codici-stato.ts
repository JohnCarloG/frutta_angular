import { Component, computed, signal } from '@angular/core';

export interface CodiceStato {
  codice: number;
  nome: string;
  significato: string;
}

interface Situazione {
  lettera: string;
  testo: string;
  corretto: number;
  spiegazione: string;
}

@Component({
  imports: [],
  selector: 'app-codici-stato',
  styleUrl: './codici-stato.css',
  templateUrl: './codici-stato.html',
})
export class CodiciStato {
  readonly codici: CodiceStato[] = [
    { codice: 200, nome: 'OK', significato: 'richiesta riuscita; il body contiene il risultato' },
    { codice: 201, nome: 'Created', significato: 'risorsa creata (tipica risposta di un POST)' },
    { codice: 204, nome: 'No Content', significato: 'riuscita, ma nulla da restituire (tipico di DELETE)' },
    { codice: 400, nome: 'Bad Request', significato: 'richiesta malformata o dati non validi' },
    { codice: 401, nome: 'Unauthorized', significato: 'non autenticato: manca il token o non vale' },
    { codice: 403, nome: 'Forbidden', significato: 'autenticato, ma senza il permesso' },
    { codice: 404, nome: 'Not Found', significato: 'la risorsa non esiste' },
    { codice: 409, nome: 'Conflict', significato: 'contrasta con lo stato attuale (es. email già registrata)' },
    { codice: 429, nome: 'Too Many Requests', significato: 'superato il limite di richieste nel periodo' },
    { codice: 500, nome: 'Internal Server Error', significato: 'errore nel codice del server: guarda i log' },
  ];

  // "Prova tu" della dispensa: il codice più adatto a ogni situazione.
  readonly situazioni: Situazione[] = [
    {
      lettera: 'a',
      testo: "Un utente chiede lo studente con id 999, che non esiste.",
      corretto: 404,
      spiegazione: 'La risorsa /api/studenti/999 non esiste: 404 Not Found.',
    },
    {
      lettera: 'b',
      testo: 'Un utente invia un nuovo studente senza il campo nome.',
      corretto: 400,
      spiegazione: 'I dati non passano la validazione: 400 Bad Request.',
    },
    {
      lettera: 'c',
      testo: 'Un utente prova a cancellare uno studente ma non ha fatto il login.',
      corretto: 401,
      spiegazione: 'Il server non sa chi sei: 401 Unauthorized (403 se fosse loggato ma senza permesso).',
    },
    {
      lettera: 'd',
      testo: 'Il server non riesce a collegarsi al database.',
      corretto: 500,
      spiegazione: 'La richiesta era corretta, il problema è del server: 500 Internal Server Error.',
    },
    {
      lettera: 'e',
      testo: 'La cancellazione è andata a buon fine.',
      corretto: 204,
      spiegazione: 'Riuscita senza nulla da restituire: 204 No Content (oppure 200 con un body).',
    },
  ];

  readonly risposte = signal<Record<string, number | undefined>>({});
  readonly verificato = signal(false);

  readonly punteggio = computed(
    () => this.situazioni.filter((s) => this.risposte()[s.lettera] === s.corretto).length,
  );

  scegli(lettera: string, valore: string): void {
    this.risposte.update((r) => ({ ...r, [lettera]: valore ? Number(valore) : undefined }));
    this.verificato.set(false);
  }

  famiglia(codice: number): string {
    if (codice < 300) return '2xx — tutto bene';
    if (codice < 400) return '3xx — vai altrove';
    if (codice < 500) return '4xx — errore del client';
    return '5xx — errore del server';
  }

  classe(codice: number): string {
    if (codice < 300) return 'table-success';
    if (codice < 500) return 'table-warning';
    return 'table-danger';
  }
}
