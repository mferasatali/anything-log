import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/auth.guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'app' },
  {
    path: 'setup',
    loadComponent: () => import('./pages/setup/setup.component').then((m) => m.SetupComponent),
  },
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () => import('./pages/login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'register',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./pages/register/register.component').then((m) => m.RegisterComponent),
  },
  {
    path: 'app',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/shell/shell.component').then((m) => m.ShellComponent),
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./pages/timeline/timeline.component').then((m) => m.TimelineComponent),
      },
      {
        path: 'new',
        loadComponent: () =>
          import('./pages/composer/composer.component').then((m) => m.ComposerComponent),
      },
      {
        path: 'types',
        loadComponent: () => import('./pages/types/types.component').then((m) => m.TypesComponent),
      },
    ],
  },
  { path: '**', redirectTo: 'app' },
];
