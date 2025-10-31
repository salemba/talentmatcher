import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subject, combineLatest } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

// Material Modules
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatTableModule } from '@angular/material/table';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';

import { SubscriptionService, SubscriptionPlan, CurrentSubscription, UsageStats, BillingRecord } from '../../../core/services/subscription.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-subscription-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatProgressBarModule,
    MatProgressSpinnerModule,
    MatButtonToggleModule,
    MatTableModule,
    MatSnackBarModule,
    MatDialogModule
  ],
  templateUrl: './subscription-dashboard.component.html',
  styleUrls: ['./subscription-dashboard.component.scss']
})
export class SubscriptionDashboardComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  // Data
  currentSubscription: CurrentSubscription | null = null;
  availablePlans: SubscriptionPlan[] = [];
  usageStats: UsageStats | null = null;
  billingHistory: BillingRecord[] = [];
  user: any = null;

  // UI State
  isLoading = true;
  isUpgrading = false;
  selectedBilling: 'monthly' | 'yearly' = 'monthly';

  constructor(
    public subscriptionService: SubscriptionService,
    private authService: AuthService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.user = this.authService.getCurrentUserValue();
    this.loadDashboardData();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadDashboardData(): void {
    this.isLoading = true;

    combineLatest([
      this.subscriptionService.getCurrentSubscription(),
      this.subscriptionService.getAvailablePlans(),
      this.subscriptionService.getUsageStats(),
      this.subscriptionService.getBillingHistory()
    ])
    .pipe(takeUntil(this.destroy$))
    .subscribe({
      next: ([subscription, plans, usage, billing]) => {
        this.currentSubscription = subscription;
        this.availablePlans = plans;
        this.usageStats = usage;
        this.billingHistory = billing;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading dashboard data:', error);
        this.isLoading = false;
        this.snackBar.open('Erreur lors du chargement des données', 'Fermer', {
          duration: 5000,
          panelClass: ['error-snackbar']
        });
      }
    });
  }

  getCurrentPlan(): SubscriptionPlan | null {
    if (!this.currentSubscription) return null;
    return this.availablePlans.find(p => p.id === this.currentSubscription!.plan) || null;
  }

  getUsagePercentage(type: 'candidates' | 'jobs' | 'users'): number {
    return this.usageStats?.[type]?.percentage || 0;
  }

  getUsageColor(percentage: number): string {
    if (percentage >= 90) return '#f44336';
    if (percentage >= 75) return '#ff9800';
    return '#4caf50';
  }

  isNearLimit(type: 'candidates' | 'jobs' | 'users'): boolean {
    return this.getUsagePercentage(type) >= 80;
  }

  onUpgradePlan(planId: string): void {
    if (!this.currentSubscription) return;

    const confirmMessage = `Êtes-vous sûr de vouloir passer au plan ${planId.charAt(0).toUpperCase() + planId.slice(1)} ?`;
    
    if (!confirm(confirmMessage)) return;

    this.isUpgrading = true;

    this.subscriptionService.upgradePlan(planId, this.selectedBilling)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          this.isUpgrading = false;
          this.snackBar.open('Plan mis à jour avec succès !', 'OK', {
            duration: 5000,
            panelClass: ['success-snackbar']
          });
          this.loadDashboardData(); // Reload data
        },
        error: (error) => {
          this.isUpgrading = false;
          this.snackBar.open(error.message || 'Erreur lors de la mise à jour du plan', 'Fermer', {
            duration: 5000,
            panelClass: ['error-snackbar']
          });
        }
      });
  }

  onCancelSubscription(): void {
    const confirmMessage = 'Êtes-vous sûr de vouloir annuler votre abonnement ? Vous conserverez l\'accès jusqu\'à la fin de votre période de facturation.';
    
    if (!confirm(confirmMessage)) return;

    this.subscriptionService.cancelSubscription()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.snackBar.open('Abonnement annulé avec succès', 'OK', {
            duration: 5000,
            panelClass: ['success-snackbar']
          });
          this.loadDashboardData();
        },
        error: (error) => {
          this.snackBar.open(error.message || 'Erreur lors de l\'annulation', 'Fermer', {
            duration: 5000,
            panelClass: ['error-snackbar']
          });
        }
      });
  }

  getPlanPrice(plan: SubscriptionPlan): number {
    return this.selectedBilling === 'yearly' ? 
      Math.round(plan.price * 12 * 0.85) : plan.price;
  }

  getBillingLabel(): string {
    return this.selectedBilling === 'yearly' ? 'Annuel (-15%)' : 'Mensuel';
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('fr-FR');
  }

  getDaysRemaining(): number {
    return this.currentSubscription?.daysUntilExpiry || 0;
  }

  isTrialExpiringSoon(): boolean {
    const days = this.getDaysRemaining();
    return this.currentSubscription?.status === 'trial' && days <= 3;
  }

  getStatusBadgeClass(): string {
    if (!this.currentSubscription) return '';
    
    const status = this.currentSubscription.status;
    const baseClass = 'status-badge';
    
    switch (status) {
      case 'active': return `${baseClass} status-active`;
      case 'trial': return `${baseClass} status-trial`;
      case 'expired': return `${baseClass} status-expired`;
      case 'canceled': return `${baseClass} status-canceled`;
      default: return baseClass;
    }
  }
}