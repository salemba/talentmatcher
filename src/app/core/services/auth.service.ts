import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { tap, catchError, map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  fullName: string;
  companyName: string;
  email: string;
  password: string;
  plan?: 'starter' | 'professional' | 'enterprise';
}

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  role: string;
  company: {
    id: string;
    name: string;
    plan: string;
    status: string;
    features: any;
  };
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    token: string;
    user: AuthUser;
  };
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly TOKEN_KEY = 'talent_matcher_token';
  private readonly USER_KEY = 'talent_matcher_user';
  
  private currentUserSubject = new BehaviorSubject<AuthUser | null>(this.isBrowser() ? this.getUserFromStorage() : null);
  public currentUser$ = this.currentUserSubject.asObservable();
  
  private isAuthenticatedSubject = new BehaviorSubject<boolean>(this.isBrowser() ? this.hasValidToken() : false);
  public isAuthenticated$ = this.isAuthenticatedSubject.asObservable();

  constructor(
    private http: HttpClient,
    private router: Router
  ) {
    // Check token validity on service initialization only in browser
    if (this.isBrowser()) {
      this.checkTokenValidity();
    }
  }

  /**
   * Check if we're running in the browser (not server-side rendering)
   */
  private isBrowser(): boolean {
    return typeof window !== 'undefined' && typeof localStorage !== 'undefined';
  }

  /**
   * Login user
   */
  login(credentials: LoginRequest): Observable<AuthUser> {
    return this.http.post<AuthResponse>(`${environment.apiUrl}/auth/login`, credentials)
      .pipe(
        tap(response => {
          if (response.success && response.data) {
            this.setSession(response.data.token, response.data.user);
          }
        }),
        map(response => response.data.user),
        catchError(this.handleError)
      );
  }

  /**
   * Register new user and company
   */
  register(userData: RegisterRequest): Observable<AuthUser> {
    return this.http.post<AuthResponse>(`${environment.apiUrl}/auth/register`, userData)
      .pipe(
        tap(response => {
          if (response.success && response.data) {
            this.setSession(response.data.token, response.data.user);
          }
        }),
        map(response => response.data.user),
        catchError(this.handleError)
      );
  }

  /**
   * Get current user profile
   */
  getCurrentUser(): Observable<AuthUser> {
    return this.http.get<{ success: boolean; data: { user: AuthUser } }>(`${environment.apiUrl}/auth/me`)
      .pipe(
        tap(response => {
          if (response.success && response.data) {
            this.updateUser(response.data.user);
          }
        }),
        map(response => response.data.user),
        catchError(this.handleError)
      );
  }

  /**
   * Logout user
   */
  logout(): Observable<any> {
    return this.http.post(`${environment.apiUrl}/auth/logout`, {})
      .pipe(
        tap(() => this.clearSession()),
        catchError(error => {
          // Clear session even if logout request fails
          this.clearSession();
          return throwError(error);
        })
      );
  }

  /**
   * Request password reset
   */
  forgotPassword(email: string): Observable<any> {
    return this.http.post(`${environment.apiUrl}/auth/forgot-password`, { email })
      .pipe(catchError(this.handleError));
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    return this.hasValidToken();
  }

  /**
   * Get current user
   */
  getCurrentUserValue(): AuthUser | null {
    return this.currentUserSubject.value;
  }

  /**
   * Get authentication token
   */
  getToken(): string | null {
    if (!this.isBrowser()) return null;
    return localStorage.getItem(this.TOKEN_KEY);
  }

  /**
   * Check if user has specific role
   */
  hasRole(role: string): boolean {
    const user = this.getCurrentUserValue();
    return user ? user.role === role : false;
  }

  /**
   * Check if user has admin privileges
   */
  isAdmin(): boolean {
    return this.hasRole('admin');
  }

  /**
   * Check if user's company has specific feature
   */
  hasFeature(feature: string): boolean {
    const user = this.getCurrentUserValue();
    return user ? user.company.features[feature] === true : false;
  }

  /**
   * Get user's company plan
   */
  getCompanyPlan(): string {
    const user = this.getCurrentUserValue();
    return user ? user.company.plan : 'starter';
  }

  /**
   * Private methods
   */
  private setSession(token: string, user: AuthUser): void {
    if (this.isBrowser()) {
      localStorage.setItem(this.TOKEN_KEY, token);
      localStorage.setItem(this.USER_KEY, JSON.stringify(user));
    }
    this.currentUserSubject.next(user);
    this.isAuthenticatedSubject.next(true);
  }

  private clearSession(): void {
    if (this.isBrowser()) {
      localStorage.removeItem(this.TOKEN_KEY);
      localStorage.removeItem(this.USER_KEY);
    }
    this.currentUserSubject.next(null);
    this.isAuthenticatedSubject.next(false);
    if (this.isBrowser()) {
      this.router.navigate(['/auth/login']);
    }
  }

  private updateUser(user: AuthUser): void {
    if (this.isBrowser()) {
      localStorage.setItem(this.USER_KEY, JSON.stringify(user));
    }
    this.currentUserSubject.next(user);
  }

  private getUserFromStorage(): AuthUser | null {
    if (!this.isBrowser()) return null;
    const userStr = localStorage.getItem(this.USER_KEY);
    return userStr ? JSON.parse(userStr) : null;
  }

  private hasValidToken(): boolean {
    const token = this.getToken();
    if (!token) return false;
    
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const isExpired = payload.exp * 1000 < Date.now();
      return !isExpired;
    } catch {
      return false;
    }
  }

  private checkTokenValidity(): void {
    if (!this.hasValidToken()) {
      this.clearSession();
    }
  }

  private handleError = (error: HttpErrorResponse) => {
    let errorMessage = 'Une erreur est survenue';
    
    if (error.error?.message) {
      errorMessage = error.error.message;
    } else if (error.status === 401) {
      errorMessage = 'Email ou mot de passe incorrect';
      this.clearSession();
    } else if (error.status === 0) {
      errorMessage = 'Impossible de contacter le serveur';
    } else if (error.status >= 500) {
      errorMessage = 'Erreur serveur, veuillez réessayer plus tard';
    }
    
    console.error('Auth Error:', error);
    return throwError(() => new Error(errorMessage));
  };
}