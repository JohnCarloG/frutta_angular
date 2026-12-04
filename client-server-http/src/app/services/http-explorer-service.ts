import { Service, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpResponse } from '@angular/common/http';
import { Observable, catchError, map, of } from 'rxjs';

export type MetodoHttp = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

/** Una riga della nostra "scheda Network": richiesta inviata e risposta ricevuta. */
export interface Scambio {
  metodo: MetodoHttp;
  url: string;
  bodyInviato: unknown;
  status: number;
  statusText: string;
  contentType: string | null;
  bodyRicevuto: unknown;
  durataMs: number;
}

@Service()
export class HttpExplorerService {
  private readonly http = inject(HttpClient);

  /**
   * Invia una richiesta come farebbe `curl -X METODO`. La risposta, anche se è
   * un errore (4xx, 5xx o stato 0), viene restituita come dato da mostrare.
   */
  invia(metodo: MetodoHttp, url: string, body?: unknown): Observable<Scambio> {
    const inizio = performance.now();
    const conBody = metodo === 'POST' || metodo === 'PUT' || metodo === 'PATCH';
    const base = { metodo, url, bodyInviato: conBody ? body : undefined };

    return this.http
      .request<unknown>(metodo, url, {
        body: conBody ? body : undefined,
        observe: 'response',
      })
      .pipe(
        map(
          (r: HttpResponse<unknown>): Scambio => ({
            ...base,
            status: r.status,
            statusText: r.statusText,
            contentType: r.headers.get('Content-Type'),
            bodyRicevuto: r.body,
            durataMs: Math.round(performance.now() - inizio),
          }),
        ),
        catchError((e: HttpErrorResponse) =>
          of<Scambio>({
            ...base,
            status: e.status,
            statusText: e.status === 0 ? 'Nessuna risposta' : e.statusText,
            contentType: e.headers?.get('Content-Type') ?? null,
            bodyRicevuto: e.status === 0 ? e.message : e.error,
            durataMs: Math.round(performance.now() - inizio),
          }),
        ),
      );
  }
}
