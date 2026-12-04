import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Studenti } from './studenti';

const URL = 'http://localhost:5000/api/studenti';
const ELENCO = [
  { id: 1, nome: 'Ada', classe: '5A' },
  { id: 2, nome: 'Alan', classe: '5B' },
];

describe('Studenti', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [Studenti],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  function crea() {
    const fixture = TestBed.createComponent(Studenti);
    http.expectOne(URL).flush(ELENCO);
    return fixture.componentInstance;
  }

  it("carica l'elenco e filtra per classe con la query string", () => {
    const c = crea();
    expect(c.studenti().length).toBe(2);
    c.filtra('5a');
    const req = http.expectOne((r) => r.url === URL);
    expect(req.request.params.get('classe')).toBe('5a');
    req.flush([ELENCO[0]]);
    expect(c.studenti()).toEqual([ELENCO[0]]);
  });

  it('crea con POST e mostra il messaggio di errore del backend', () => {
    const c = crea();
    c.nome.set('Margaret');
    c.salva();
    const req = http.expectOne(URL);
    expect(req.request.method).toBe('POST');
    req.flush({ errore: "il campo 'classe' è obbligatorio" }, { status: 400, statusText: 'Bad Request' });
    expect(c.errore()).toBe("400: il campo 'classe' è obbligatorio");
  });

  it('sostituisce con PUT, cambia classe con PATCH ed elimina con DELETE', () => {
    const c = crea();
    c.modifica(ELENCO[0]);
    c.nome.set('Ada L.');
    c.salva();
    const put = http.expectOne(`${URL}/1`);
    expect(put.request.method).toBe('PUT');
    expect(put.request.body).toEqual({ nome: 'Ada L.', classe: '5A' });
    put.flush({ id: 1, nome: 'Ada L.', classe: '5A' });
    http.expectOne(URL).flush(ELENCO);
    expect(c.inModifica()).toBeNull();

    c.cambiaClasse(ELENCO[1], '5C');
    const patch = http.expectOne(`${URL}/2`);
    expect(patch.request.method).toBe('PATCH');
    expect(patch.request.body).toEqual({ classe: '5C' });
    patch.flush({ id: 2, nome: 'Alan', classe: '5C' });
    expect(c.studenti()[1].classe).toBe('5C');

    c.elimina(ELENCO[0]);
    const del = http.expectOne(`${URL}/1`);
    expect(del.request.method).toBe('DELETE');
    del.flush(null, { status: 204, statusText: 'No Content' });
    expect(c.studenti().map((s) => s.id)).toEqual([2]);
  });

  it('riconosce lo stato 0 (server spento o CORS)', () => {
    const fixture = TestBed.createComponent(Studenti);
    http.expectOne(URL).error(new ProgressEvent('error'));
    expect(fixture.componentInstance.errore()).toContain('Il server non risponde');
  });
});
