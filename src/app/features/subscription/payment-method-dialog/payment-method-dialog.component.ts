import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { PaymentService, PaymentMethod } from '../../../core/services/payment.service';

@Component({
  selector: 'app-payment-method-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatSnackBarModule
  ],
  templateUrl: './payment-method-dialog.component.html',
  styleUrl: './payment-method-dialog.component.scss'
})
export class PaymentMethodDialogComponent implements OnInit {
  paymentMethods: PaymentMethod[] = [];
  loading = false;

  constructor(
    private paymentService: PaymentService,
    private snackBar: MatSnackBar,
    private dialogRef: MatDialogRef<PaymentMethodDialogComponent>
  ) {}

  ngOnInit() {
    this.loadPaymentMethods();
  }

  loadPaymentMethods() {
    this.loading = true;
    this.paymentService.getPaymentMethods().subscribe({
      next: (response) => {
        if (response.success) {
          this.paymentMethods = response.paymentMethods;
        }
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading payment methods:', error);
        this.snackBar.open('Error loading payment methods', 'Close', { duration: 3000 });
        this.loading = false;
      }
    });
  }

  addPaymentMethod() {
    // Create setup intent and open Stripe Elements
    this.paymentService.createSetupIntent().subscribe({
      next: (response) => {
        if (response.success) {
          // Here you would integrate with Stripe Elements
          // For now, just show a message
          this.snackBar.open('Stripe Elements integration would open here', 'Close', { duration: 3000 });
        }
      },
      error: (error) => {
        console.error('Error creating setup intent:', error);
        this.snackBar.open('Error setting up payment method', 'Close', { duration: 3000 });
      }
    });
  }

  close() {
    this.dialogRef.close();
  }

  getCardBrandIcon(brand: string): string {
    const icons: Record<string, string> = {
      visa: 'credit_card',
      mastercard: 'credit_card',
      amex: 'credit_card',
      discover: 'credit_card'
    };
    return icons[brand] || 'credit_card';
  }
}