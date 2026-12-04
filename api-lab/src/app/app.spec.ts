import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes)],
    }).compileComponents();
  });

  it('mostra la navbar con i tre link', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.navbar-brand')?.textContent).toContain('api-lab');
    const link = Array.from(el.querySelectorAll('.nav-link')).map((a) => a.textContent?.trim());
    expect(link).toEqual(['Gatti', 'NASA', 'Citazioni']);
  });
});
