import { Component, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { StudentiService, Studente } from '../services/studenti-service';

@Component({
  imports: [],
  selector: 'app-studenti',
  styleUrl: './studenti.css',
  templateUrl: './studenti.html',
})
export class Studenti {
  private readonly service = inject(StudentiService);

  readonly studenti = signal<Studente[]>([]);
  readonly loading = signal(false);
  readonly errore = signal<string | null>(null);
  readonly classe = signal('');

  // form: in modifica contiene lo studente da sostituire con PUT, altrimenti null (POST)
  readonly inModifica = signal<Studente | null>(null);
  readonly nome = signal('');
  readonly classeForm = signal('');

  constructor() {
    this.carica();
  }

  carica(): void {
    this.loading.set(true);
    this.errore.set(null);
    this.service.elenco(this.classe().trim()).subscribe({
      next: (dati) => {
        this.studenti.set(dati);
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => this.mostraErrore(err),
    });
  }

  filtra(classe: string): void {
    this.classe.set(classe);
    this.carica();
  }

  salva(): void {
    this.errore.set(null);
    const dati = { nome: this.nome(), classe: this.classeForm() };
    // La validazione vera è nel backend: qui non blocchiamo nulla, così si vede il 400.
    const studente = this.inModifica();
    const richiesta = studente
      ? this.service.sostituisci(studente.id, dati)
      : this.service.crea(dati);
    richiesta.subscribe({
      next: () => {
        this.annulla();
        this.carica();
      },
      error: (err: HttpErrorResponse) => this.mostraErrore(err),
    });
  }

  modifica(s: Studente): void {
    this.inModifica.set(s);
    this.nome.set(s.nome);
    this.classeForm.set(s.classe);
  }

  annulla(): void {
    this.inModifica.set(null);
    this.nome.set('');
    this.classeForm.set('');
  }

  cambiaClasse(s: Studente, classe: string): void {
    this.errore.set(null);
    this.service.modifica(s.id, { classe }).subscribe({
      next: (aggiornato) =>
        this.studenti.update((l) => l.map((x) => (x.id === aggiornato.id ? aggiornato : x))),
      error: (err: HttpErrorResponse) => this.mostraErrore(err),
    });
  }

  elimina(s: Studente): void {
    this.errore.set(null);
    this.service.elimina(s.id).subscribe({
      next: () => this.studenti.update((l) => l.filter((x) => x.id !== s.id)),
      error: (err: HttpErrorResponse) => this.mostraErrore(err),
    });
  }

  /** Tutti gli errori del backend hanno la forma {"errore": "..."}. */
  private mostraErrore(err: HttpErrorResponse): void {
    this.loading.set(false);
    if (err.status === 0) {
      this.errore.set('Il server non risponde: è acceso? CORS è abilitato?');
    } else {
      this.errore.set(`${err.status}: ${err.error?.errore ?? err.message}`);
    }
  }
}
