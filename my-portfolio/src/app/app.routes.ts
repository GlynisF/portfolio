import { Routes } from '@angular/router';
import { Projects } from './projects/projects';
import { Resume } from './resume/resume';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'home' },
  { path: '*', redirectTo: 'home' },
  { path: 'projects', title: 'Projects | GF', loadComponent: () => import('./projects/projects').then(c => c.Projects) },
  { path: 'resume', title: 'Resume | GF', loadComponent: () => import('./resume/resume').then(c => c.Resume) },
];
