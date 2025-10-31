import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

export interface SubscriptionPlan {
  id: string;
  name: string;
  price: number;
  currency: string;
  billing: string;
  features: string[];
  limits: {
    candidates: number;
    jobs: number;
    users: number;
  };
  popular?: boolean;
}

export interface CurrentSubscription {
  plan: string;
  status: string;
  startDate: string;
  endDate: string;
  features: { [key: string]: boolean };
  billing?: string;
  limits: {
    maxUsers: number;
    maxCandidates: number;
    maxJobs: number;
    storage: string;
  };
  isTrialExpired: boolean;
  daysUntilExpiry: number;
}

export interface UsageStats {
  candidates: {
    used: number;
    limit: number;
    percentage: number;
  };
  jobs: {
    used: number;
    limit: number;
    percentage: number;
  };
  users: {
    used: number;
    limit: number;
    percentage: number;
  };
}

export interface BillingRecord {
  _id: string;
  amount: number;
  currency: string;
  plan: string;
  billing: string;
  status: string;
  date: string;
  description: string;
}

@Injectable({
  providedIn: 'root'
})
export class SubscriptionService {
  
  constructor(private http: HttpClient) { }

  /**
   * Get available subscription plans
   */
  getAvailablePlans(): Observable<SubscriptionPlan[]> {
    return this.http.get<{ success: boolean; data: { plans: SubscriptionPlan[] } }>
      (`${environment.apiUrl}/subscription/plans`)
      .pipe(map(response => response.data.plans));
  }

  /**
   * Get current subscription details
   */
  getCurrentSubscription(): Observable<CurrentSubscription> {
    return this.http.get<{ success: boolean; data: { subscription: CurrentSubscription } }>
      (`${environment.apiUrl}/subscription/current`)
      .pipe(map(response => response.data.subscription));
  }

  /**
   * Get usage statistics
   */
  getUsageStats(): Observable<UsageStats> {
    return this.http.get<{ success: boolean; data: { usage: UsageStats } }>
      (`${environment.apiUrl}/subscription/usage`)
      .pipe(map(response => response.data.usage));
  }

  /**
   * Upgrade subscription plan
   */
  upgradePlan(plan: string, billing: 'monthly' | 'yearly' = 'monthly'): Observable<any> {
    return this.http.post(`${environment.apiUrl}/subscription/upgrade`, { plan, billing });
  }

  /**
   * Cancel subscription
   */
  cancelSubscription(): Observable<any> {
    return this.http.post(`${environment.apiUrl}/subscription/cancel`, {});
  }

  /**
   * Get billing history
   */
  getBillingHistory(): Observable<BillingRecord[]> {
    return this.http.get<{ success: boolean; data: { billingHistory: BillingRecord[] } }>
      (`${environment.apiUrl}/subscription/billing-history`)
      .pipe(map(response => response.data.billingHistory));
  }

  /**
   * Helper methods
   */
  getPlanColor(planId: string): string {
    const colors: { [key: string]: string } = {
      starter: '#4caf50',
      professional: '#2196f3',
      enterprise: '#9c27b0'
    };
    return colors[planId] || '#666';
  }

  getStatusColor(status: string): string {
    const colors: { [key: string]: string } = {
      active: '#4caf50',
      trial: '#ff9800',
      expired: '#f44336',
      canceled: '#9e9e9e'
    };
    return colors[status] || '#666';
  }

  formatStatus(status: string): string {
    const statusLabels: { [key: string]: string } = {
      active: 'Actif',
      trial: 'Essai gratuit',
      expired: 'Expiré',
      canceled: 'Annulé'
    };
    return statusLabels[status] || status;
  }

  isUpgradeAvailable(currentPlan: string, targetPlan: string): boolean {
    const hierarchy: { [key: string]: number } = {
      starter: 1,
      professional: 2,
      enterprise: 3
    };
    
    return hierarchy[targetPlan] > hierarchy[currentPlan];
  }
}