import { Service, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface RisultatoMedia {
  media: number;
  quanti: number;
}

@Service()
export class MediaService {
  private readonly http = inject(HttpClient);

  calcola(voti: number[]): Observable<RisultatoMedia> {
    return this.http.post<RisultatoMedia>(`${environment.apiUrl}/media`, { voti });
  }
}
