import { TestBed } from '@angular/core/testing';
import { CodiciStato } from './codici-stato';

describe('CodiciStato', () => {
  it('calcola il punteggio del quiz', () => {
    const c = TestBed.createComponent(CodiciStato).componentInstance;
    c.scegli('a', '404');
    c.scegli('b', '400');
    c.scegli('c', '403');
    expect(c.punteggio()).toBe(2);
  });
});
