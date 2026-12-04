import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Profilo } from './profilo';

const API = 'http://localhost:5000/api';

describe('Profilo', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [Profilo],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('mostra il profilo appena arriva la risposta, senza clic', async () => {
    const fixture = TestBed.createComponent(Profilo);
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('In attesa dei dati');
    http.expectOne(`${API}/profilo`).flush({ nome: 'Ada', ruolo: 'dev', linguaggi: ['Python'] });
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('.card-title').textContent).toBe('Ada');
  });

  it('codifica il nome nel saluto e ignora i nomi vuoti', () => {
    const c = TestBed.createComponent(Profilo).componentInstance;
    http.expectOne(`${API}/profilo`).flush({ nome: 'Ada', ruolo: 'dev', linguaggi: [] });
    c.saluta('   ');
    http.expectNone(() => true);
    c.saluta(' Maria Rossi ');
    http.expectOne(`${API}/saluto/Maria%20Rossi`).flush({ messaggio: 'Ciao, Maria Rossi!' });
    expect(c.saluto()).toBe('Ciao, Maria Rossi!');
  });

  it("mostra l'errore se il server è spento e chiede l'ora", () => {
    const c = TestBed.createComponent(Profilo).componentInstance;
    http.expectOne(`${API}/profilo`).error(new ProgressEvent('error'));
    expect(c.errore()).toContain('Il server non risponde');
    c.chiediOra();
    http.expectOne(`${API}/ora`).flush({ ora: '2026-12-04T12:00:00' });
    expect(c.ora()).toBe('2026-12-04T12:00:00');
  });
});
