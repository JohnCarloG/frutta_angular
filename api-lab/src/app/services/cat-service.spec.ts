import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { CatService } from './cat-service';

describe('CatService', () => {
  let service: CatService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient()] });
    service = TestBed.inject(CatService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
