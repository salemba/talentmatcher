import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatTabsModule } from '@angular/material/tabs';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { PaymentService, PaymentPlan } from '../../../core/services/payment.service';
import { SubscriptionService } from '../../../core/services/subscription.service';
import { PaymentMethodDialogComponent } from '../payment-method-dialog/payment-method-dialog.component';

@Component({
  selector: 'app-upgrade-plan',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatChipsModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatTabsModule,
    MatDialogModule
  ],
  templateUrl: './upgrade-plan.component.html',
  styleUrl: './upgrade-plan.component.scss'
})
export class UpgradePlanComponent implements OnInit {
  plans: Record<string, PaymentPlan> = {};
  currentPlan = '';
  selectedBilling: 'monthly' | 'yearly' = 'monthly';
  selectedTabIndex = 0;
  loading = false;
  upgrading = false;

  constructor(
    private paymentService: PaymentService,
    private subscriptionService: SubscriptionService,
    private snackBar: MatSnackBar,
    private dialog: MatDialog
  ) {}

  ngOnInit() {
    this.loadPlans();
    this.loadCurrentPlan();
  }

  loadPlans() {
    this.loading = true;
    this.paymentService.getPlans().subscribe({
      next: (response) => {
        if (response.success) {
          this.plans = response.plans;
        }
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading plans:', error);
        this.snackBar.open('Error loading plans', 'Close', { duration: 3000 });
        this.loading = false;
      }
    });
  }

  loadCurrentPlan() {
    this.subscriptionService.getCurrentSubscription().subscribe({
      next: (response) => {
        if (response && response.plan) {
          this.currentPlan = response.plan;
        }
      },
      error: (error) => {
        console.error('Error loading current plan:', error);
      }
    });
  }

  getPlanEntries(): [string, PaymentPlan][] {
    return Object.entries(this.plans);
  }

  formatPrice(plan: PaymentPlan): string {
    const pricing = plan.pricing[this.selectedBilling];
    const amount = this.selectedBilling === 'yearly' ? pricing.amount / 12 : pricing.amount;
    return this.paymentService.formatCurrency(amount);
  }

  getYearlySavings(plan: PaymentPlan): number {
    return this.paymentService.calculateYearlySavings(
      plan.pricing.monthly.amount,
      plan.pricing.yearly.amount
    );
  }

  isCurrentPlan(planKey: string): boolean {
    return this.currentPlan === planKey;
  }

  isUpgrade(planKey: string): boolean {
    const planOrder = ['starter', 'professional', 'enterprise'];
    const currentIndex = planOrder.indexOf(this.currentPlan);
    const planIndex = planOrder.indexOf(planKey);
    return planIndex > currentIndex;
  }

  isDowngrade(planKey: string): boolean {
    const planOrder = ['starter', 'professional', 'enterprise'];
    const currentIndex = planOrder.indexOf(this.currentPlan);
    const planIndex = planOrder.indexOf(planKey);
    return planIndex < currentIndex && currentIndex !== -1;
  }

  selectPlan(planKey: string) {
    if (this.isCurrentPlan(planKey)) {
      this.snackBar.open('You are already on this plan', 'Close', { duration: 3000 });
      return;
    }

    this.upgrading = true;

    if (this.currentPlan) {
      // Update existing subscription
      this.updateSubscription(planKey);
    } else {
      // Create new subscription
      this.createSubscription(planKey);
    }
  }

  private updateSubscription(planKey: string) {
    this.paymentService.updateSubscription(planKey, this.selectedBilling).subscribe({
      next: (response) => {
        if (response.success) {
          this.snackBar.open('Subscription updated successfully!', 'Close', { duration: 3000 });
          this.currentPlan = planKey;
          this.loadCurrentPlan(); // Refresh data
        }
        this.upgrading = false;
      },
      error: (error) => {
        console.error('Error updating subscription:', error);
        this.snackBar.open('Error updating subscription', 'Close', { duration: 3000 });
        this.upgrading = false;
      }
    });
  }

  private createSubscription(planKey: string) {
    this.paymentService.createCheckoutSession(planKey, this.selectedBilling).subscribe({
      next: (response) => {
        if (response.success && response.sessionUrl) {
          // Redirect to Stripe Checkout
          window.location.href = response.sessionUrl;
        }
        this.upgrading = false;
      },
      error: (error) => {
        console.error('Error creating checkout session:', error);
        this.snackBar.open('Error creating checkout session', 'Close', { duration: 3000 });
        this.upgrading = false;
      }
    });
  }

  openPaymentMethodDialog() {
    const dialogRef = this.dialog.open(PaymentMethodDialogComponent, {
      width: '500px',
      disableClose: false
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.snackBar.open('Payment method updated successfully', 'Close', { duration: 3000 });
      }
    });
  }

  getBillingCycleText(): string {
    return this.selectedBilling === 'monthly' ? 'per month' : 'per month (billed annually)';
  }

  getButtonText(planKey: string): string {
    if (this.isCurrentPlan(planKey)) {
      return 'Current Plan';
    } else if (this.isUpgrade(planKey)) {
      return 'Upgrade';
    } else if (this.isDowngrade(planKey)) {
      return 'Downgrade';
    } else {
      return 'Select Plan';
    }
  }

  getButtonColor(planKey: string): string {
    if (this.isCurrentPlan(planKey)) {
      return '';
    } else if (this.isUpgrade(planKey)) {
      return 'primary';
    } else {
      return 'accent';
    }
  }

  onTabChange(index: number) {
    this.selectedTabIndex = index;
    this.selectedBilling = index === 1 ? 'yearly' : 'monthly';
  }
}