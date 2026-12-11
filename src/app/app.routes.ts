import { Routes } from '@angular/router';

import { authGuard } from './core/auth/auth.guard';
import { familyGuard } from './core/family/family.guard';

export const routes: Routes = [
  {
    path: 'auth/login',
    loadComponent: () =>
      import('./features/auth/login/login.component')
        .then((m) => m.LoginComponent),
  },

  {
    path: 'auth/signup',
    loadComponent: () =>
      import('./features/auth/signup/signup.component')
        .then((m) => m.SignupComponent),
  },

  {
    path: 'family/setup',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/family/setup/setup.component')
        .then((m) => m.SetupComponent),
  },

  { path: 'family/manage', canActivate: [familyGuard], loadComponent: () => import('./features/family/manage.component').then(m => m.ManageComponent) },
  {
    path: 'dashboard',
    canActivate: [familyGuard],
    loadComponent: () =>
      import('./features/dashboard/dashboard.component')
        .then((m) => m.DashboardComponent),
  },

  {
    path: 'expenses/add',
    canActivate: [familyGuard],
    loadComponent: () =>
      import('./features/expenses/add-expense/add-expense.component')
        .then((m) => m.AddExpenseComponent),
  },

  {
    path: 'expenses/history',
    canActivate: [familyGuard],
    loadComponent: () => import('./features/expenses/history.component').then(m => m.HistoryComponent),
  },
  {
    path: 'reports',
    canActivate: [familyGuard],
    loadComponent: () => import('./features/expenses/reports.component').then(m => m.ReportsComponent),
  },
  {
    path: 'expenses/:id/edit',
    canActivate: [familyGuard],
    loadComponent: () =>
      import('./features/expenses/edit-expense/edit-expense.component')
        .then((m) => m.EditExpenseComponent),
  },

  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full',
  },

  {
    path: '**',
    redirectTo: 'dashboard',
  },
];
