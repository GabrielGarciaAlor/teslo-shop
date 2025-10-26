import { Routes } from '@angular/router';
import { NotAuthenticatedGuard } from '@auth/guards/not-authenticated.guard';

export const routes: Routes = [
  {
    path: 'auth',
    loadChildren: () => import('./auth/auth.route').then(m => m.authRoutes),
    canMatch: [
      NotAuthenticatedGuard
    ]
  },
  {
    path: 'admin',
    loadChildren: () => import('./admin-dashboard/admin-dashboard.routes').then( m => m.adminDashboardRoutes )
  },
  {
    path: '',
    loadChildren: () => import('./store-front/store-front.route').then( m => m.storeFrontRoutes )
  }
];
