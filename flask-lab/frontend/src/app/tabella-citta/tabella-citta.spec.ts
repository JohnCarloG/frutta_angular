import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TabellaCitta } from './tabella-citta';

const API = 'http://localhost:5000/api';
const CITTA = [
  { citta: 'Roma', regione: 'Lazio', popolazione: 2748000 },
  { citta: 'Palermo', regione: 'Sicilia', popolazione: 630000 },
  { citta: 'Catania', regione: 'Sicilia', popolazione: 298000 },
];

describe('TabellaCitta', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TabellaCitta],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  function crea() {
    const fixture = TestBed.createComponent(TabellaCitta);
    http.expectOne(`${API}/dati`).flush(CITTA);
    http.expectOne(`${API}/regioni`).flush([{ regione: 'Sicilia', popolazione: 928000 }]);
    return fixture;
  }

  it('filtra per città o regione con un computed', async () => {
    const fixture = crea();
    const c = fixture.componentInstance;
    c.filtro.set('sic');
    await fixture.whenStable();
    expect(c.cittaFiltrate().map((x) => x.citta)).toEqual(['Palermo', 'Catania']);
    expect(fixture.nativeElement.textContent).toContain('2 città su 3');
    c.filtro.set('xyz');
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('Nessuna città corrisponde al filtro');
  });

  it("ordina lato server e inverte il verso al secondo clic", () => {
    const c = crea().componentInstance;
    c.ordinaPer('popolazione');
    let req = http.expectOne((r) => r.url === `${API}/dati`);
    expect(req.request.params.get('ordina')).toBe('popolazione');
    expect(req.request.params.get('verso')).toBe('asc');
    req.flush(CITTA);
    c.ordinaPer('popolazione');
    req = http.expectOne((r) => r.url === `${API}/dati`);
    expect(req.request.params.get('verso')).toBe('desc');
    req.flush(CITTA);
  });
});
