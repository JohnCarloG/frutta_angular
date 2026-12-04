import { Component, computed, inject, signal } from '@angular/core';
import { JsonPipe } from '@angular/common';
import { HttpExplorerService, MetodoHttp, Scambio } from '../../services/http-explorer-service';

interface Esempio {
  etichetta: string;
  metodo: MetodoHttp;
  url: string;
  body?: string;
}

@Component({
  imports: [JsonPipe],
  selector: 'app-prova-api',
  styleUrl: './prova-api.css',
  templateUrl: './prova-api.html',
})
export class ProvaApi {
  private readonly explorer = inject(HttpExplorerService);

  readonly metodi: MetodoHttp[] = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'];

  // Gli esempi della dispensa (sezione "Con curl") più quelli per PUT, PATCH e 404.
  readonly esempi: Esempio[] = [
    { etichetta: 'Fatto sui gatti', metodo: 'GET', url: 'https://catfact.ninja/fact' },
    { etichetta: 'Elenco post', metodo: 'GET', url: 'https://jsonplaceholder.typicode.com/posts?userId=1' },
    { etichetta: 'Post 1', metodo: 'GET', url: 'https://jsonplaceholder.typicode.com/posts/1' },
    {
      etichetta: 'Crea post',
      metodo: 'POST',
      url: 'https://jsonplaceholder.typicode.com/posts',
      body: '{"title": "Ciao", "body": "prova", "userId": 1}',
    },
    {
      etichetta: 'Sostituisci post 1',
      metodo: 'PUT',
      url: 'https://jsonplaceholder.typicode.com/posts/1',
      body: '{"id": 1, "title": "Nuovo titolo", "body": "testo intero", "userId": 1}',
    },
    {
      etichetta: 'Modifica titolo',
      metodo: 'PATCH',
      url: 'https://jsonplaceholder.typicode.com/posts/1',
      body: '{"title": "Solo il titolo"}',
    },
    { etichetta: 'Cancella post 1', metodo: 'DELETE', url: 'https://jsonplaceholder.typicode.com/posts/1' },
    { etichetta: 'Post inesistente', metodo: 'GET', url: 'https://jsonplaceholder.typicode.com/posts/999' },
    { etichetta: 'Pikachu (PokeAPI)', metodo: 'GET', url: 'https://pokeapi.co/api/v2/pokemon/25' },
  ];

  readonly metodo = signal<MetodoHttp>('GET');
  readonly url = signal('https://catfact.ninja/fact');
  readonly body = signal('');

  readonly loading = signal(false);
  readonly erroreJson = signal<string | null>(null);
  readonly storico = signal<Scambio[]>([]);
  readonly selezionato = signal<Scambio | null>(null);

  readonly haBody = computed(() => ['POST', 'PUT', 'PATCH'].includes(this.metodo()));

  /** La richiesta così come viaggerebbe sulla rete (vedi "Anatomia di una richiesta"). */
  readonly richiestaGrezza = computed(() => {
    let host = '';
    let percorso = this.url();
    try {
      const u = new URL(this.url());
      host = u.host;
      percorso = u.pathname + u.search;
    } catch {
      // URL non valido: lo mostriamo così com'è
    }
    const righe = [`${this.metodo()} ${percorso} HTTP/1.1`, `Host: ${host}`, 'Accept: application/json'];
    if (this.haBody()) {
      righe.push('Content-Type: application/json', '', this.body());
    }
    return righe.join('\n');
  });

  usaEsempio(e: Esempio): void {
    this.metodo.set(e.metodo);
    this.url.set(e.url);
    this.body.set(e.body ?? '');
    this.erroreJson.set(null);
  }

  invia(): void {
    let dati: unknown;
    if (this.haBody()) {
      try {
        dati = JSON.parse(this.body() || '{}');
      } catch {
        this.erroreJson.set('Il body non è JSON valido: controlla virgolette doppie e virgole.');
        return;
      }
    }
    this.erroreJson.set(null);
    this.loading.set(true);
    this.explorer.invia(this.metodo(), this.url(), dati).subscribe((s) => {
      this.storico.update((l) => [s, ...l].slice(0, 10));
      this.selezionato.set(s);
      this.loading.set(false);
    });
  }

  /** Colore del badge in base alla famiglia del codice (2xx, 4xx, 5xx...). */
  classeStato(status: number): string {
    if (status >= 200 && status < 300) return 'text-bg-success';
    if (status >= 300 && status < 400) return 'text-bg-info';
    if (status >= 400 && status < 500) return 'text-bg-warning';
    if (status >= 500) return 'text-bg-danger';
    return 'text-bg-secondary';
  }

  comeCurl(s: { metodo: MetodoHttp; url: string; bodyInviato?: unknown }): string {
    let cmd = 'curl -i';
    if (s.metodo !== 'GET') cmd += ` -X ${s.metodo}`;
    if (s.bodyInviato !== undefined) {
      cmd += ` -H "Content-Type: application/json" -d '${JSON.stringify(s.bodyInviato)}'`;
    }
    return `${cmd} "${s.url}"`;
  }
}
