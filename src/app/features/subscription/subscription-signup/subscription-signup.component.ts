import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';

interface Plan {
  id: string;
  name: string;
  monthlyPrice: number;
  yearlyPrice: number;
  features: string[];
  limits: {
    users: number;
    candidates: number;
    jobs: number;
  };
}

@Component({
  selector: 'app-subscription-signup',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatIconModule,
    MatDividerModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './subscription-signup.component.html',
  styleUrls: ['./subscription-signup.component.scss']
})
export class SubscriptionSignupComponent implements OnInit {
  signupForm: FormGroup;
  loading = false;
  billingCycle: 'monthly' | 'yearly' = 'yearly';
  selectedPlan: Plan | null = null;

  plans: Plan[] = [
    {
      id: 'starter',
      name: 'Starter',
      monthlyPrice: 49,
      yearlyPrice: 490, // ~15% discount
      features: [
        'Up to 10 Users',
        'Basic Reporting',
        'Email Support'
      ],
      limits: {
        users: 10,
        candidates: 100,
        jobs: 20
      }
    },
    {
      id: 'professional',
      name: 'Professional',
      monthlyPrice: 99,
      yearlyPrice: 990, // ~15% discount
      features: [
        'Up to 50 Users',
        'Advanced Reporting',
        'Priority Support'
      ],
      limits: {
        users: 50,
        candidates: 1000,
        jobs: 100
      }
    },
    {
      id: 'enterprise',
      name: 'Enterprise',
      monthlyPrice: 299,
      yearlyPrice: 2990, // ~15% discount
      features: [
        'Unlimited Users',
        'Custom Reporting',
        'Dedicated Support'
      ],
      limits: {
        users: -1,
        candidates: -1,
        jobs: -1
      }
    }
  ];

  constructor(
    private fb: FormBuilder,
    private snackBar: MatSnackBar
  ) {
    this.signupForm = this.fb.group({
      fullName: ['', [Validators.required, Validators.minLength(2)]],
      companyName: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      cardNumber: ['', [Validators.required, Validators.pattern(/^\d{16}$/)]],
      expiryDate: ['', [Validators.required, Validators.pattern(/^(0[1-9]|1[0-2])\/\d{2}$/)]],
      cvv: ['', [Validators.required, Validators.pattern(/^\d{3,4}$/)]],
      plan: ['professional', Validators.required]
    });

    // Set default selected plan
    this.selectedPlan = this.plans.find(p => p.id === 'professional') || null;
  }

  ngOnInit(): void {
    // Subscribe to plan changes
    this.signupForm.get('plan')?.valueChanges.subscribe(planId => {
      this.selectedPlan = this.plans.find(p => p.id === planId) || null;
    });
  }

  setBillingCycle(cycle: 'monthly' | 'yearly'): void {
    this.billingCycle = cycle;
  }

  selectPlan(planId: string): void {
    this.selectedPlan = this.plans.find(p => p.id === planId) || null;
    this.signupForm.patchValue({ plan: planId });
  }

  getPrice(): number {
    if (!this.selectedPlan) return 0;
    return this.billingCycle === 'monthly' 
      ? this.selectedPlan.monthlyPrice 
      : this.selectedPlan.yearlyPrice;
  }

  getDiscountAmount(): number {
    if (!this.selectedPlan || this.billingCycle === 'monthly') return 0;
    const monthlyTotal = this.selectedPlan.monthlyPrice * 12;
    return monthlyTotal - this.selectedPlan.yearlyPrice;
  }

  getDiscountPercentage(): number {
    if (!this.selectedPlan || this.billingCycle === 'monthly') return 0;
    const monthlyTotal = this.selectedPlan.monthlyPrice * 12;
    const discount = monthlyTotal - this.selectedPlan.yearlyPrice;
    return Math.round((discount / monthlyTotal) * 100);
  }

  getTaxAmount(): number {
    const subtotal = this.getPrice();
    return Math.round(subtotal * 0.08 * 100) / 100; // 8% tax
  }

  getTotal(): number {
    return this.getPrice() + this.getTaxAmount() - this.getDiscountAmount();
  }

  formatCardNumber(event: any): void {
    let value = event.target.value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const formattedValue = value.match(/.{1,4}/g)?.join(' ') || '';
    this.signupForm.patchValue({ cardNumber: formattedValue });
  }

  formatExpiryDate(event: any): void {
    let value = event.target.value.replace(/\D/g, '');
    if (value.length >= 2) {
      value = value.substring(0, 2) + '/' + value.substring(2, 4);
    }
    this.signupForm.patchValue({ expiryDate: value });
  }

  onSubmit(): void {
    if (this.signupForm.invalid) {
      this.markFormGroupTouched();
      return;
    }

    this.loading = true;
    
    const formData = {
      ...this.signupForm.value,
      billingCycle: this.billingCycle,
      amount: this.getTotal()
    };

    console.log('Form Data:', formData);

    // Simulate API call
    setTimeout(() => {
      this.loading = false;
      this.snackBar.open('Subscription created successfully!', 'Close', {
        duration: 3000,
        panelClass: 'success-snackbar'
      });
    }, 2000);
  }

  private markFormGroupTouched(): void {
    Object.keys(this.signupForm.controls).forEach(key => {
      const control = this.signupForm.get(key);
      control?.markAsTouched();
    });
  }
}