import { Routes } from '@angular/router';
import { ProvaApi } from './pagine/prova-api/prova-api';
import { CodiciStato } from './pagine/codici-stato/codici-stato';
import { Biblioteca } from './pagine/biblioteca/biblioteca';

export const routes: Routes = [
  { path: '', redirectTo: 'prova-api', pathMatch: 'full' },
  { path: 'prova-api', component: ProvaApi },
  { path: 'codici-stato', component: CodiciStato },
  { path: 'biblioteca', component: Biblioteca },
  { path: '**', redirectTo: 'prova-api' },
];
