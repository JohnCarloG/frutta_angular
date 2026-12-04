import { Component, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { NasaService, Apod } from '../services/nasa-service';

@Component({
  imports: [],
  selector: 'app-nasa',
  styleUrl: './nasa.css',
  templateUrl: './nasa.html',
})
export class Nasa {
  private readonly nasaService = inject(NasaService);

  readonly apod = signal<Apod | null>(null);
  readonly loading = signal(false);
  readonly errore = signal<string | null>(null);
  readonly oggi = new Date().toISOString().slice(0, 10); // es. "2026-09-30"

  // Prova tu livello 3: la settimana che finisce con la data scelta
  readonly settimana = signal<Apod[]>([]);
  readonly loadingSettimana = signal(false);
  readonly erroreSettimana = signal<string | null>(null);

  constructor() {
    this.carica();
  }

  carica(data?: string): void {
    this.loading.set(true);
    this.errore.set(null);
    this.nasaService.getApod(data).subscribe({
      next: (dati) => {
        this.apod.set(dati);
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.errore.set(this.messaggioErrore(err));
        this.loading.set(false);
      },
    });
  }

  caricaSettimana(fine: string): void {
    const d = new Date((fine || this.oggi) + 'T00:00:00Z');
    const fineIso = d.toISOString().slice(0, 10);
    d.setUTCDate(d.getUTCDate() - 6); // come setDate(d.getDate() - 6), ma in UTC
    const inizioIso = d.toISOString().slice(0, 10);

    this.loadingSettimana.set(true);
    this.erroreSettimana.set(null);
    this.nasaService.getSettimana(inizioIso, fineIso).subscribe({
      next: (dati) => {
        this.settimana.set(dati);
        this.loadingSettimana.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.erroreSettimana.set(this.messaggioErrore(err));
        this.loadingSettimana.set(false);
      },
    });
  }

  private messaggioErrore(err: HttpErrorResponse): string {
    switch (err.status) {
      case 0:
        return 'Nessuna risposta dal server: controlla la connessione.';
      case 400:
        return 'Data non valida: scegli un giorno tra il 16 giugno 1995 e oggi.';
      case 403:
        return 'Chiave API non valida: controlla nasaKey nei file di environment.';
      case 404:
        return 'Nessuna foto per questa data: forse non è ancora stata pubblicata.';
      case 429:
        return 'Troppe richieste: hai superato il limite della chiave. Riprova più tardi.';
      default:
        return `Errore ${err.status}: ${err.message}`;
    }
  }
}
