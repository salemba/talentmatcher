import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface PaymentPlan {
  name: string;
  description: string;
  features: string[];
  pricing: {
    monthly: { amount: number; currency: string };
    yearly: { amount: number; currency: string };
  };
  limits: {
    users: number;
    candidates: number;
    jobs: number;
  };
}

export interface PaymentMethod {
  id: string;
  type: string;
  card?: {
    brand: string;
    last4: string;
    expMonth: number;
    expYear: number;
  };
}

export interface BillingRecord {
  id: string;
  amount: number;
  currency: string;
  status: 'paid' | 'failed' | 'pending';
  date: Date;
  description: string;
  plan: string;
  billing: 'monthly' | 'yearly';
  stripeInvoiceId?: string;
}

export interface CheckoutSession {
  sessionId: string;
  sessionUrl: string;
}

export interface SetupIntent {
  id: string;
  clientSecret: string;
}

@Injectable({
  providedIn: 'root'
})
export class PaymentService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  /**
   * Get available plans
   */
  getPlans(): Observable<{ success: boolean; plans: Record<string, PaymentPlan> }> {
    return this.http.get<{ success: boolean; plans: Record<string, PaymentPlan> }>(
      `${this.apiUrl}/payment/plans`
    );
  }

  /**
   * Create checkout session for subscription
   */
  createCheckoutSession(plan: string, billing: 'monthly' | 'yearly'): Observable<{ success: boolean; sessionId: string; sessionUrl: string }> {
    return this.http.post<{ success: boolean; sessionId: string; sessionUrl: string }>(
      `${this.apiUrl}/payment/create-checkout-session`,
      { plan, billing }
    );
  }

  /**
   * Update existing subscription
   */
  updateSubscription(plan: string, billing: 'monthly' | 'yearly'): Observable<{ success: boolean; message: string; subscription: any }> {
    return this.http.post<{ success: boolean; message: string; subscription: any }>(
      `${this.apiUrl}/payment/update-subscription`,
      { plan, billing }
    );
  }

  /**
   * Cancel subscription
   */
  cancelSubscription(): Observable<{ success: boolean; message: string; subscription: any }> {
    return this.http.post<{ success: boolean; message: string; subscription: any }>(
      `${this.apiUrl}/payment/cancel-subscription`,
      {}
    );
  }

  /**
   * Create setup intent for payment method
   */
  createSetupIntent(): Observable<{ success: boolean; setupIntent: SetupIntent }> {
    return this.http.post<{ success: boolean; setupIntent: SetupIntent }>(
      `${this.apiUrl}/payment/setup-intent`,
      {}
    );
  }

  /**
   * Get payment methods
   */
  getPaymentMethods(): Observable<{ success: boolean; paymentMethods: PaymentMethod[] }> {
    return this.http.get<{ success: boolean; paymentMethods: PaymentMethod[] }>(
      `${this.apiUrl}/payment/payment-methods`
    );
  }

  /**
   * Get billing history
   */
  getBillingHistory(): Observable<{ success: boolean; billingHistory: BillingRecord[] }> {
    return this.http.get<{ success: boolean; billingHistory: BillingRecord[] }>(
      `${this.apiUrl}/payment/billing-history`
    );
  }

  /**
   * Format currency
   */
  formatCurrency(amount: number, currency: string = 'USD'): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency
    }).format(amount);
  }

  /**
   * Calculate yearly savings percentage
   */
  calculateYearlySavings(monthlyPrice: number, yearlyPrice: number): number {
    const annualMonthly = monthlyPrice * 12;
    return Math.round(((annualMonthly - yearlyPrice) / annualMonthly) * 100);
  }

  /**
   * Get plan color theme
   */
  getPlanColorTheme(plan: string): string {
    const themes: Record<string, string> = {
      starter: 'primary',
      professional: 'accent',
      enterprise: 'warn'
    };
    return themes[plan] || 'primary';
  }

  /**
   * Get status color
   */
  getStatusColor(status: string): string {
    const colors: Record<string, string> = {
      paid: 'primary',
      failed: 'warn',
      pending: 'accent',
      active: 'primary',
      canceled: 'warn',
      past_due: 'warn',
      expired: 'warn'
    };
    return colors[status] || 'primary';
  }
}