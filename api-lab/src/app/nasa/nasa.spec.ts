import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Nasa } from './nasa';

const URL_APOD = 'https://api.nasa.gov/planetary/apod';

describe('Nasa', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [Nasa],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('carica la foto più recente senza parametro date', () => {
    const c = TestBed.createComponent(Nasa).componentInstance;
    const req = http.expectOne((r) => r.url === URL_APOD);
    expect(req.request.params.has('api_key')).toBe(true);
    expect(req.request.params.has('date')).toBe(false);
    req.flush({ title: 'T', explanation: 'E', url: 'u', date: '2026-01-01', media_type: 'image' });
    expect(c.apod()?.title).toBe('T');
  });

  it('passa la data scelta nella query string', () => {
    const c = TestBed.createComponent(Nasa).componentInstance;
    http.expectOne((r) => r.url === URL_APOD).flush({});
    c.carica('2026-01-01');
    const req = http.expectOne((r) => r.url === URL_APOD);
    expect(req.request.params.get('date')).toBe('2026-01-01');
    req.flush({});
  });

  for (const [status, testo] of [
    [400, 'Data non valida'],
    [403, 'Chiave API non valida'],
    [404, 'Nessuna foto'],
    [429, 'Troppe richieste'],
  ] as const) {
    it(`traduce l'errore ${status}`, () => {
      const c = TestBed.createComponent(Nasa).componentInstance;
      http
        .expectOne((r) => r.url === URL_APOD)
        .flush({}, { status, statusText: 'Errore' });
      expect(c.errore()).toContain(testo);
    });
  }

  it("traduce l'errore 0 (rete assente)", () => {
    const c = TestBed.createComponent(Nasa).componentInstance;
    http.expectOne((r) => r.url === URL_APOD).error(new ProgressEvent('error'));
    expect(c.errore()).toContain('Nessuna risposta dal server');
  });

  it('chiede sette giorni che finiscono con la data scelta', () => {
    const c = TestBed.createComponent(Nasa).componentInstance;
    http.expectOne((r) => r.url === URL_APOD).flush({});
    c.caricaSettimana('2026-03-03');
    const req = http.expectOne((r) => r.url === URL_APOD && r.params.has('start_date'));
    expect(req.request.params.get('start_date')).toBe('2026-02-25');
    expect(req.request.params.get('end_date')).toBe('2026-03-03');
    req.flush([{ title: 'A', explanation: '', url: '', date: '2026-02-25', media_type: 'video' }]);
    expect(c.settimana().length).toBe(1);
  });
});
