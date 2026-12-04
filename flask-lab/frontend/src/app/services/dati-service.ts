import { Service, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Citta {
  citta: string;
  regione: string;
  popolazione: number;
}

export interface Regione {
  regione: string;
  popolazione: number;
}

export type ColonnaCitta = keyof Citta;
export type Verso = 'asc' | 'desc';

@Service()
export class DatiService {
  private readonly http = inject(HttpClient);

  // Prova tu livello 3: ordinamento lato server con ?ordina=...&verso=...
  getCitta(ordina?: ColonnaCitta, verso: Verso = 'asc'): Observable<Citta[]> {
    let params = new HttpParams();
    if (ordina) {
      params = params.set('ordina', ordina).set('verso', verso);
    }
    return this.http.get<Citta[]>(`${environment.apiUrl}/dati`, { params });
  }

  getRegioni(): Observable<Regione[]> {
    return this.http.get<Regione[]>(`${environment.apiUrl}/regioni`);
  }
}
