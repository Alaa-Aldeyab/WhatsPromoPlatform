import { Routes } from '@angular/router';
import { Dashboard } from './features/dashboard/dashboard';
import { Contacts } from './features/contacts/contacts';
import { Templates } from './features/templates/templates';
import { Campaigns } from './features/campaigns/campaigns';
import { Settings } from './features/settings/settings';
import {MainLayoutComponent} from './shared/components/layout/main-layout';
import { Login } from './features/auth/login/login';
import { Signup } from './features/auth/signup/signup';
import { ForgotPassword } from './features/auth/forgot-password/forgot-password';
import { authGuard } from './features/auth/auth-guard';

export const routes: Routes = [
  // Default entry point – always show login first
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: Login },
  { path: 'signup', component: Signup },
  { path: 'forgot-password', component: ForgotPassword },
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [authGuard],
    canActivateChild: [authGuard],
    children: [
      // Removed default child redirect; dashboard accessed explicitly after login
      { path: 'dashboard', component: Dashboard },
      { path: 'contacts', component: Contacts },
      { path: 'templates', component: Templates },
      { path: 'campaigns', component: Campaigns },
      { path: 'conversations', loadComponent: () => import('./features/conversations/conversations').then(m => m.Conversations) },
      { path: 'settings', component: Settings },
    ],
  },
  { path: '**', redirectTo: 'login' },
];
