import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';

export interface Job {
  _id?: string;
  title: string;
  company: string;
  location: string;
  type: 'Full-time' | 'Part-time' | 'Contract' | 'Remote';
  level: 'Junior' | 'Mid' | 'Senior' | 'Lead' | 'Manager';
  salary: {
    min: number;
    max: number;
    currency: string;
    period: string;
  };
  skills: string[];
  status: 'Active' | 'Paused' | 'Closed' | 'Draft';
  description: string;
  requirements?: string[];
  benefits?: string[];
  deadline: Date;
  applications?: Array<{
    candidateId: string;
    appliedDate: Date;
    status: string;
    notes?: string;
  }>;
  matches?: Array<{
    candidateId: string;
    matchScore: number;
    matchedDate: Date;
    status: string;
  }>;
  contactPerson?: {
    name: string;
    email: string;
    phone: string;
  };
  createdAt?: Date;
  updatedAt?: Date;
}

export interface JobsResponse {
  success: boolean;
  data: {
    jobs: Job[];
    pagination: {
      current: number;
      total: number;
      count: number;
      totalRecords: number;
    };
  };
}

export interface JobFilters {
  search?: string;
  status?: string;
  type?: string;
  location?: string;
  skills?: string;
  activeOnly?: boolean;
  page?: number;
  limit?: number;
}

@Injectable({
  providedIn: 'root',
})
export class Jobs {
  private apiUrl = `${environment.apiUrl}/jobs`;
  private jobsSubject = new BehaviorSubject<Job[]>([]);
  private loadingSubject = new BehaviorSubject<boolean>(false);

  public jobs$ = this.jobsSubject.asObservable();
  public loading$ = this.loadingSubject.asObservable();

  constructor(private http: HttpClient) { }

  getJobs(filters: JobFilters = {}): Observable<JobsResponse> {
    this.loadingSubject.next(true);
    
    let params = new HttpParams();
    Object.keys(filters).forEach(key => {
      const value = filters[key as keyof JobFilters];
      if (value !== undefined && value !== null && value !== '') {
        params = params.set(key, value.toString());
      }
    });

    return this.http.get<JobsResponse>(this.apiUrl, { params })
      .pipe(
        tap(response => {
          this.jobsSubject.next(response.data.jobs);
          this.loadingSubject.next(false);
        })
      );
  }

  getJobById(id: string): Observable<{ success: boolean; data: Job }> {
    return this.http.get<{ success: boolean; data: Job }>(`${this.apiUrl}/${id}`);
  }

  createJob(job: Omit<Job, '_id'>): Observable<{ success: boolean; data: Job; message: string }> {
    return this.http.post<{ success: boolean; data: Job; message: string }>(this.apiUrl, job)
      .pipe(
        tap(() => this.refreshJobs())
      );
  }

  updateJob(id: string, job: Partial<Job>): Observable<{ success: boolean; data: Job; message: string }> {
    return this.http.put<{ success: boolean; data: Job; message: string }>(`${this.apiUrl}/${id}`, job)
      .pipe(
        tap(() => this.refreshJobs())
      );
  }

  deleteJob(id: string): Observable<{ success: boolean; message: string }> {
    return this.http.delete<{ success: boolean; message: string }>(`${this.apiUrl}/${id}`)
      .pipe(
        tap(() => this.refreshJobs())
      );
  }

  getJobMatches(id: string, minScore?: number): Observable<{ success: boolean; data: any[] }> {
    let params = new HttpParams();
    if (minScore) {
      params = params.set('minScore', minScore.toString());
    }
    return this.http.get<{ success: boolean; data: any[] }>(`${this.apiUrl}/${id}/matches`, { params });
  }

  createMatch(jobId: string, candidateId: string): Observable<{ success: boolean; message: string; data: any }> {
    return this.http.post<{ success: boolean; message: string; data: any }>(`${this.apiUrl}/${jobId}/match/${candidateId}`, {});
  }

  getJobStats(): Observable<{ success: boolean; data: any }> {
    return this.http.get<{ success: boolean; data: any }>(`${this.apiUrl}/stats/overview`);
  }

  private refreshJobs(): void {
    this.getJobs().subscribe();
  }

  // Utility methods
  getStatusColor(status: string): 'primary' | 'accent' | 'warn' | '' {
    switch (status) {
      case 'Active': return 'primary';
      case 'Paused': return 'accent';
      case 'Closed': return 'warn';
      case 'Draft': return '';
      default: return '';
    }
  }

  getTypeColor(type: string): 'primary' | 'accent' | 'warn' | '' {
    switch (type) {
      case 'Full-time': return 'primary';
      case 'Part-time': return 'accent';
      case 'Contract': return 'warn';
      case 'Remote': return '';
      default: return '';
    }
  }

  getDaysUntilDeadline(deadline: Date): number {
    const today = new Date();
    const timeDiff = new Date(deadline).getTime() - today.getTime();
    return Math.ceil(timeDiff / (1000 * 3600 * 24));
  }

  formatSalary(salary: Job['salary']): string {
    if (salary.period === 'hour') {
      return `$${salary.min}-${salary.max}/hour`;
    }
    return `$${salary.min.toLocaleString()}-${salary.max.toLocaleString()}/${salary.period}`;
  }
}
