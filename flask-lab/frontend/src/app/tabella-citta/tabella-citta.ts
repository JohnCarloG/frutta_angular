import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatiService, Citta, ColonnaCitta, Regione, Verso } from '../services/dati-service';

@Component({
  imports: [FormsModule],
  selector: 'app-tabella-citta',
  styleUrl: './tabella-citta.css',
  templateUrl: './tabella-citta.html',
})
export class TabellaCitta {
  private readonly datiService = inject(DatiService);

  readonly citta = signal<Citta[]>([]);
  readonly errore = signal<string | null>(null);
  readonly filtro = signal('');

  // Prova tu livello 3
  readonly ordina = signal<ColonnaCitta | null>(null);
  readonly verso = signal<Verso>('asc');
  readonly regioni = signal<Regione[]>([]);

  // si ricalcola da solo quando cambiano citta() o filtro()
  readonly cittaFiltrate = computed(() => {
    const testo = this.filtro().trim().toLowerCase();
    return this.citta().filter(
      (c) => c.citta.toLowerCase().includes(testo) || c.regione.toLowerCase().includes(testo),
    );
  });

  constructor() {
    this.caricaCitta();
    this.datiService.getRegioni().subscribe({
      next: (dati) => this.regioni.set(dati),
      error: (err) => this.errore.set('Errore nel caricamento: ' + err.message),
    });
  }

  /** Primo clic: ordina in modo crescente; clic sulla stessa colonna: inverte il verso. */
  ordinaPer(colonna: ColonnaCitta): void {
    if (this.ordina() === colonna) {
      this.verso.update((v) => (v === 'asc' ? 'desc' : 'asc'));
    } else {
      this.ordina.set(colonna);
      this.verso.set('asc');
    }
    this.caricaCitta();
  }

  freccia(colonna: ColonnaCitta): string {
    if (this.ordina() !== colonna) return '';
    return this.verso() === 'asc' ? ' ▲' : ' ▼';
  }

  private caricaCitta(): void {
    this.errore.set(null);
    this.datiService.getCitta(this.ordina() ?? undefined, this.verso()).subscribe({
      next: (dati) => this.citta.set(dati),
      error: (err) => this.errore.set('Errore nel caricamento: ' + (err.error?.errore ?? err.message)),
    });
  }
}
