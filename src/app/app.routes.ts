import { Routes } from '@angular/router';
import { ChalisaPage } from './chalisa-page';

export const routes: Routes = [
  { path: '', component: ChalisaPage },
  { path: 'hindi', redirectTo: '', pathMatch: 'full' },
  { path: ':lang', component: ChalisaPage },
  { path: '**', redirectTo: '' },
];
