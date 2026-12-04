import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Gatti } from './gatti';

describe('Gatti', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [Gatti],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('mostra spinner, poi il fatto, e aggiorna cronologia e media', async () => {
    const fixture = TestBed.createComponent(Gatti);
    const c = fixture.componentInstance;
    expect(c.loading()).toBe(true);

    http.expectOne('https://catfact.ninja/fact').flush({ fact: 'Miao', length: 4 });
    await fixture.whenStable();
    expect(c.loading()).toBe(false);
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Miao');

    c.nuovoFatto();
    http.expectOne('https://catfact.ninja/fact').flush({ fact: 'Ronron', length: 6 });
    expect(c.cronologia().map((f) => f.fact)).toEqual(['Ronron', 'Miao']);
    expect(c.lunghezzaMedia()).toBe(5);
  });

  it('tiene al massimo cinque fatti in cronologia', () => {
    const c = TestBed.createComponent(Gatti).componentInstance;
    http.expectOne('https://catfact.ninja/fact').flush({ fact: 'f0', length: 2 });
    for (let i = 1; i <= 6; i++) {
      c.nuovoFatto();
      http.expectOne('https://catfact.ninja/fact').flush({ fact: 'f' + i, length: 2 });
    }
    expect(c.cronologia().length).toBe(5);
    expect(c.cronologia()[0].fact).toBe('f6');
  });

  it('mostra un errore se la rete non risponde', () => {
    const c = TestBed.createComponent(Gatti).componentInstance;
    http.expectOne('https://catfact.ninja/fact').error(new ProgressEvent('error'));
    expect(c.errore()).toContain('Impossibile caricare il fatto');
    expect(c.loading()).toBe(false);
  });
});
