import { Routes } from '@angular/router';
import { authGuard } from './auth/guards/auth.guard';

export const routes: Routes = [
  { path: 'admin', canActivate: [authGuard], loadChildren: () => import('./admin/admin.module').then(adm => adm.AdminModule) },
  { path: 'auth', loadChildren: () => import('./auth/auth.module').then(aut => aut.AuthModule) },
  { path: '', redirectTo: 'auth', pathMatch: 'full' }
];
