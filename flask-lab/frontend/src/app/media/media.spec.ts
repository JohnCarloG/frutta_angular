import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Media } from './media';

describe('Media', () => {
  it('invia i voti e mostra il messaggio di errore del backend', () => {
    TestBed.configureTestingModule({
      imports: [Media],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const http = TestBed.inject(HttpTestingController);
    const c = TestBed.createComponent(Media).componentInstance;

    c.calcola('7, 8, 6.5');
    const req = http.expectOne('http://localhost:5000/api/media');
    expect(req.request.body).toEqual({ voti: [7, 8, 6.5] });
    req.flush({ media: 7.17, quanti: 3 });
    expect(c.risultato()).toEqual({ media: 7.17, quanti: 3 });

    c.calcola('7, otto');
    http
      .expectOne('http://localhost:5000/api/media')
      .flush({ errore: 'tutti i voti devono essere numeri' }, { status: 400, statusText: 'Bad Request' });
    expect(c.errore()).toBe('tutti i voti devono essere numeri');
    http.verify();
  });
});
