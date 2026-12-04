import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { HttpExplorerService, Scambio } from './http-explorer-service';

describe('HttpExplorerService', () => {
  let service: HttpExplorerService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(HttpExplorerService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('invia un POST con il body JSON e riporta 201', () => {
    let r: Scambio | undefined;
    service.invia('POST', '/api/studenti', { nome: 'Ada' }).subscribe((s) => (r = s));
    const req = http.expectOne('/api/studenti');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ nome: 'Ada' });
    req.flush({ id: 7, nome: 'Ada' }, { status: 201, statusText: 'Created' });
    expect(r?.status).toBe(201);
    expect(r?.bodyRicevuto).toEqual({ id: 7, nome: 'Ada' });
  });

  it('non invia body con GET e DELETE', () => {
    service.invia('DELETE', '/api/studenti/5', { ignorato: true }).subscribe();
    const req = http.expectOne('/api/studenti/5');
    expect(req.request.method).toBe('DELETE');
    expect(req.request.body).toBeNull();
    req.flush(null, { status: 204, statusText: 'No Content' });
  });

  it('trasforma un 404 in un dato da mostrare', () => {
    let r: Scambio | undefined;
    service.invia('GET', '/api/studenti/999').subscribe((s) => (r = s));
    http.expectOne('/api/studenti/999').flush({}, { status: 404, statusText: 'Not Found' });
    expect(r?.status).toBe(404);
  });

  it('riporta lo stato 0 quando la rete non risponde', () => {
    let r: Scambio | undefined;
    service.invia('GET', '/api/studenti').subscribe((s) => (r = s));
    http.expectOne('/api/studenti').error(new ProgressEvent('error'));
    expect(r?.status).toBe(0);
    expect(r?.statusText).toBe('Nessuna risposta');
  });
});
