import { Service, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Studente {
  id: number;
  nome: string;
  classe: string;
}

export type NuovoStudente = Omit<Studente, 'id'>;

/** Un metodo per ogni endpoint dell'API Flask. */
@Service()
export class StudentiService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/studenti`;

  elenco(classe?: string): Observable<Studente[]> {
    let params = new HttpParams();
    if (classe) {
      params = params.set('classe', classe);
    }
    return this.http.get<Studente[]>(this.url, { params });
  }

  dettaglio(id: number): Observable<Studente> {
    return this.http.get<Studente>(`${this.url}/${id}`);
  }

  crea(studente: NuovoStudente): Observable<Studente> {
    return this.http.post<Studente>(this.url, studente);
  }

  sostituisci(id: number, studente: NuovoStudente): Observable<Studente> {
    return this.http.put<Studente>(`${this.url}/${id}`, studente);
  }

  modifica(id: number, campi: Partial<NuovoStudente>): Observable<Studente> {
    return this.http.patch<Studente>(`${this.url}/${id}`, campi);
  }

  elimina(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
