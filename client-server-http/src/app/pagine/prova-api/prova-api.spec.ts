import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ProvaApi } from './prova-api';

describe('ProvaApi', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ProvaApi],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
  });

  it('costruisce la richiesta grezza e il comando curl', () => {
    const c = TestBed.createComponent(ProvaApi).componentInstance;
    c.usaEsempio(c.esempi.find((e) => e.metodo === 'POST')!);
    expect(c.richiestaGrezza()).toContain('POST /posts HTTP/1.1');
    expect(c.richiestaGrezza()).toContain('Content-Type: application/json');
    expect(c.comeCurl({ metodo: 'DELETE', url: 'https://x/posts/1' })).toBe('curl -i -X DELETE "https://x/posts/1"');
  });

  it('rifiuta un body che non è JSON', () => {
    const c = TestBed.createComponent(ProvaApi).componentInstance;
    c.metodo.set('POST');
    c.body.set("{'nome': 'Ada'}");
    c.invia();
    expect(c.erroreJson()).toContain('non è JSON valido');
  });

  it('aggiunge la risposta allo storico', () => {
    const c = TestBed.createComponent(ProvaApi).componentInstance;
    const http = TestBed.inject(HttpTestingController);
    c.invia();
    expect(c.loading()).toBe(true);
    http.expectOne('https://catfact.ninja/fact').flush({ fact: 'Miao', length: 4 });
    expect(c.loading()).toBe(false);
    expect(c.storico().length).toBe(1);
    expect(c.selezionato()?.status).toBe(200);
    http.verify();
  });
});
