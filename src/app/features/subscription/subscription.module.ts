import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';

// Material Modules
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatTableModule } from '@angular/material/table';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialogModule } from '@angular/material/dialog';
import { MatTabsModule } from '@angular/material/tabs';

// Components
import { SubscriptionDashboardComponent } from './subscription-dashboard/subscription-dashboard.component';
import { UpgradePlanComponent } from './upgrade-plan/upgrade-plan.component';
import { PaymentMethodDialogComponent } from './payment-method-dialog/payment-method-dialog.component';
import { SubscriptionSignupComponent } from './subscription-signup/subscription-signup.component';

// Guards
import { AuthGuard } from '../../core/guards/auth.guard';

const routes: Routes = [
  {
    path: '',
    component: SubscriptionDashboardComponent,
    canActivate: [AuthGuard]
  },
  {
    path: 'upgrade',
    component: UpgradePlanComponent,
    canActivate: [AuthGuard]
  },
  {
    path: 'signup',
    component: SubscriptionSignupComponent
  },
  {
    path: 'success',
    component: SubscriptionDashboardComponent,
    canActivate: [AuthGuard]
  },
  {
    path: 'cancel',
    component: SubscriptionDashboardComponent,
    canActivate: [AuthGuard]
  }
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    
    // Material Modules
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatProgressBarModule,
    MatProgressSpinnerModule,
    MatButtonToggleModule,
    MatTableModule,
    MatSnackBarModule,
    MatDialogModule,
    MatTabsModule,
    
    // Standalone Components
    SubscriptionDashboardComponent,
    UpgradePlanComponent,
    PaymentMethodDialogComponent,
    SubscriptionSignupComponent
  ]
})
export class SubscriptionModule { }