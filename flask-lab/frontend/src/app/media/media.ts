import { Component, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { MediaService, RisultatoMedia } from '../services/media-service';

// Prova tu livello 2
@Component({
  imports: [],
  selector: 'app-media',
  styleUrl: './media.css',
  templateUrl: './media.html',
})
export class Media {
  private readonly mediaService = inject(MediaService);

  readonly risultato = signal<RisultatoMedia | null>(null);
  readonly errore = signal<string | null>(null);

  calcola(testo: string): void {
    this.risultato.set(null);
    this.errore.set(null);
    // "7, 8, ,6.5" -> [7, 8, 6.5]; "otto" diventa NaN, che JSON.stringify invia come null:
    // è il backend a rifiutarlo con 400.
    const voti = testo
      .split(',')
      .filter((t) => t.trim() !== '')
      .map(Number);
    this.mediaService.calcola(voti).subscribe({
      next: (r) => this.risultato.set(r),
      error: (err: HttpErrorResponse) =>
        this.errore.set(err.error?.errore ?? 'Il server non risponde: ' + err.message),
    });
  }
}
