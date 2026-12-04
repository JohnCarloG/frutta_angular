import { TestBed } from '@angular/core/testing';
import { Biblioteca } from './biblioteca';

describe('Biblioteca', () => {
  it('usa solo sostantivi negli endpoint e segna POST come non idempotente', () => {
    const c = TestBed.createComponent(Biblioteca).componentInstance;
    expect(c.endpoint.every((e) => e.percorso.startsWith('/api/libri') || e.percorso.startsWith('/api/prenotazioni'))).toBe(true);
    expect(c.idempotente('POST')).toBe(false);
    expect(c.idempotente('DELETE')).toBe(true);
  });
});
