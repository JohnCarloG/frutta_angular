import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { NasaService } from './nasa-service';

describe('NasaService', () => {
  let service: NasaService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient()] });
    service = TestBed.inject(NasaService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
