import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface AnalyticsDashboard {
  kpis: {
    totalCandidates: number;
    activeCandidates: number;
    totalJobs: number;
    activeJobs: number;
    totalMatches: number;
    recentMatches: number;
    successfulMatches: number;
    recentHires: number;
    placedCandidates: number;
    successRate: number;
    avgTimeToHire: number;
  };
}

export interface TrendData {
  _id: any;
  count: number;
}

export interface SkillsData {
  demandedSkills: Array<{ _id: string; demand: number }>;
  candidateSkills: Array<{ _id: string; candidates: number }>;
  skillsGap: Array<{
    skill: string;
    demand: number;
    supply: number;
    gap: number;
    ratio: number;
  }>;
}

export interface ConversionFunnel {
  stage: string;
  count: number;
  percentage: number;
}

export interface PerformanceData {
  topCompanies: Array<{
    _id: string;
    hires: number;
    totalApplications: number;
  }>;
  matchSuccessRates: Array<{
    range: any;
    totalMatches: number;
    successfulHires: number;
    successRate: number;
  }>;
  timeToHireData: Array<{
    _id: any;
    count: number;
  }>;
}

export interface SalaryInsights {
  salaryDistribution: Array<{
    _id: any;
    count: number;
    avgSalary: number;
  }>;
  salaryByType: Array<{
    _id: string;
    avgMinSalary: number;
    avgMaxSalary: number;
    jobCount: number;
  }>;
  salaryByLevel: Array<{
    _id: string;
    avgMinSalary: number;
    avgMaxSalary: number;
    jobCount: number;
  }>;
}

@Injectable({
  providedIn: 'root',
})
export class Analytics {
  private apiUrl = `${environment.apiUrl}/analytics`;

  constructor(private http: HttpClient) {}

  getDashboardData(period: string = 'last30days'): Observable<{ success: boolean; data: AnalyticsDashboard }> {
    const params = new HttpParams().set('period', period);
    return this.http.get<{ success: boolean; data: AnalyticsDashboard }>(`${this.apiUrl}/dashboard`, { params });
  }

  getTrendData(type: string = 'matches', period: string = 'monthly'): Observable<{ success: boolean; data: TrendData[] }> {
    const params = new HttpParams()
      .set('type', type)
      .set('period', period);
    return this.http.get<{ success: boolean; data: TrendData[] }>(`${this.apiUrl}/trends`, { params });
  }

  getSkillsData(): Observable<{ success: boolean; data: SkillsData }> {
    return this.http.get<{ success: boolean; data: SkillsData }>(`${this.apiUrl}/skills`);
  }

  getConversionFunnel(): Observable<{ success: boolean; data: ConversionFunnel[] }> {
    return this.http.get<{ success: boolean; data: ConversionFunnel[] }>(`${this.apiUrl}/conversion-funnel`);
  }

  getPerformanceData(): Observable<{ success: boolean; data: PerformanceData }> {
    return this.http.get<{ success: boolean; data: PerformanceData }>(`${this.apiUrl}/performance`);
  }

  getSalaryInsights(): Observable<{ success: boolean; data: SalaryInsights }> {
    return this.http.get<{ success: boolean; data: SalaryInsights }>(`${this.apiUrl}/salary-insights`);
  }

  // Utility methods
  formatTrendData(data: TrendData[], period: string): any[] {
    if (period === 'monthly') {
      return data.map(item => ({
        label: this.getMonthName(item._id.month),
        value: item.count
      }));
    } else if (period === 'weekly') {
      return data.map(item => ({
        label: `Week ${item._id.week}`,
        value: item.count
      }));
    } else {
      return data.map(item => ({
        label: `${item._id.month}/${item._id.day}`,
        value: item.count
      }));
    }
  }

  private getMonthName(monthNumber: number): string {
    const months = [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
    ];
    return months[monthNumber - 1];
  }

  exportAnalyticsReport(period: string): Observable<Blob> {
    const params = new HttpParams().set('period', period);
    return this.http.get(`${this.apiUrl}/export`, { 
      params, 
      responseType: 'blob' 
    });
  }

  calculatePercentageChange(current: number, previous: number): number {
    if (previous === 0) return current > 0 ? 100 : 0;
    return ((current - previous) / previous) * 100;
  }

  formatPercentage(value: number, decimals: number = 1): string {
    return `${value.toFixed(decimals)}%`;
  }

  formatNumber(value: number): string {
    if (value >= 1000000) {
      return `${(value / 1000000).toFixed(1)}M`;
    } else if (value >= 1000) {
      return `${(value / 1000).toFixed(1)}K`;
    }
    return value.toString();
  }
}
