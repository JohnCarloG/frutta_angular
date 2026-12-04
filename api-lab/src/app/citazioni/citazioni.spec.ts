import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Citazioni } from './citazioni';

describe('Citazioni', () => {
  it('mostra citazione e autore', async () => {
    TestBed.configureTestingModule({
      imports: [Citazioni],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const http = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(Citazioni);
    http
      .expectOne('https://dummyjson.com/quotes/random')
      .flush({ id: 1, quote: 'Stay hungry', author: 'Steve Jobs' });
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('blockquote')?.textContent).toContain('Stay hungry');
    expect(el.querySelector('em')?.textContent).toBe('Steve Jobs');
    http.verify();
  });
});
