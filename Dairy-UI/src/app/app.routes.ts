import { Routes } from '@angular/router';
import { LandingComponent } from './landing/landing.component';
import { PaperComponent } from './paper/paper.component';
import { BooksComponent } from './books/books.component';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'landing' },
  { path: 'landing', component: LandingComponent },
  { path: 'books', component: BooksComponent },
  { path: 'paper', component: PaperComponent },
  { path: '**', redirectTo: 'landing' },
];
