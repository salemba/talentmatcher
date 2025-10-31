import { Routes } from '@angular/router';
import { DashboardComponent } from './dashboard/dashboard';
import { CandidatesComponent } from './candidates/candidates';
import { JobsComponent } from './jobs/jobs';
import { AnalyticsComponent } from './analytics/analytics';
import { AuthGuard, GuestGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  // Auth routes (for guests only)
  {
    path: 'auth',
    loadChildren: () => import('./features/auth/auth.module').then(m => m.AuthModule),
    canActivate: [GuestGuard]
  },

  // Public subscription signup (for guests only)
  {
    path: 'subscription/signup',
    loadComponent: () => import('./features/subscription/subscription-signup/subscription-signup.component').then(c => c.SubscriptionSignupComponent),
    canActivate: [GuestGuard]
  },

  // Protected routes (require authentication)
  { 
    path: '', 
    redirectTo: '/dashboard', 
    pathMatch: 'full' 
  },
  { 
    path: 'dashboard', 
    component: DashboardComponent,
    canActivate: [AuthGuard]
  },
  { 
    path: 'candidates', 
    component: CandidatesComponent,
    canActivate: [AuthGuard]
  },
  { 
    path: 'jobs', 
    component: JobsComponent,
    canActivate: [AuthGuard]
  },
  { 
    path: 'analytics', 
    component: AnalyticsComponent,
    canActivate: [AuthGuard]
  },

  // Subscription management
  {
    path: 'subscription',
    loadChildren: () => import('./features/subscription/subscription.module').then(m => m.SubscriptionModule),
    canActivate: [AuthGuard]
  },

  // Team management
  {
    path: 'team',
    loadChildren: () => import('./features/team/team.module').then(m => m.TeamModule),
    canActivate: [AuthGuard]
  },

  // Utility routes
  { 
    path: 'unauthorized', 
    redirectTo: '/auth/login' 
  },
  { 
    path: 'upgrade', 
    redirectTo: '/subscription' 
  },

  // Wildcard route (must be last)
  { 
    path: '**', 
    redirectTo: '/dashboard' 
  }
];
