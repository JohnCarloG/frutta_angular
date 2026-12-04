import { Component } from '@angular/core';
import { Studenti } from './studenti/studenti';

@Component({
  imports: [Studenti],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {}
