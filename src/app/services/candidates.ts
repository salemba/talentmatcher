import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';

export interface Candidate {
  _id?: string;
  name: string;
  email: string;
  phone: string;
  location: string;
  experience: string;
  skills: string[];
  status: 'Available' | 'In Process' | 'Hired' | 'Not Available';
  score: number;
  expectedSalary?: string;
  resumeUrl?: string;
  education?: {
    degree: string;
    institution: string;
    year: number;
  };
  workHistory?: Array<{
    company: string;
    position: string;
    duration: string;
    description: string;
  }>;
  notes?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface CandidatesResponse {
  success: boolean;
  data: {
    candidates: Candidate[];
    pagination: {
      current: number;
      total: number;
      count: number;
      totalRecords: number;
    };
  };
}

export interface CandidateFilters {
  search?: string;
  status?: string;
  skills?: string;
  location?: string;
  page?: number;
  limit?: number;
}

@Injectable({
  providedIn: 'root',
})
export class Candidates {
  private apiUrl = `${environment.apiUrl}/candidates`;
  private candidatesSubject = new BehaviorSubject<Candidate[]>([]);
  private loadingSubject = new BehaviorSubject<boolean>(false);

  public candidates$ = this.candidatesSubject.asObservable();
  public loading$ = this.loadingSubject.asObservable();

  constructor(private http: HttpClient) { }

  getCandidates(filters: CandidateFilters = {}): Observable<CandidatesResponse> {
    this.loadingSubject.next(true);
    
    let params = new HttpParams();
    Object.keys(filters).forEach(key => {
      const value = filters[key as keyof CandidateFilters];
      if (value !== undefined && value !== null && value !== '') {
        params = params.set(key, value.toString());
      }
    });

    return this.http.get<CandidatesResponse>(this.apiUrl, { params })
      .pipe(
        tap(response => {
          this.candidatesSubject.next(response.data.candidates);
          this.loadingSubject.next(false);
        })
      );
  }

  getCandidateById(id: string): Observable<{ success: boolean; data: Candidate }> {
    return this.http.get<{ success: boolean; data: Candidate }>(`${this.apiUrl}/${id}`);
  }

  createCandidate(candidate: Omit<Candidate, '_id'>): Observable<{ success: boolean; data: Candidate; message: string }> {
    return this.http.post<{ success: boolean; data: Candidate; message: string }>(this.apiUrl, candidate)
      .pipe(
        tap(() => this.refreshCandidates())
      );
  }

  updateCandidate(id: string, candidate: Partial<Candidate>): Observable<{ success: boolean; data: Candidate; message: string }> {
    return this.http.put<{ success: boolean; data: Candidate; message: string }>(`${this.apiUrl}/${id}`, candidate)
      .pipe(
        tap(() => this.refreshCandidates())
      );
  }

  deleteCandidate(id: string): Observable<{ success: boolean; message: string }> {
    return this.http.delete<{ success: boolean; message: string }>(`${this.apiUrl}/${id}`)
      .pipe(
        tap(() => this.refreshCandidates())
      );
  }

  getPopularSkills(): Observable<{ success: boolean; data: Array<{ _id: string; count: number }> }> {
    return this.http.get<{ success: boolean; data: Array<{ _id: string; count: number }> }>(`${this.apiUrl}/skills/popular`);
  }

  applyToJob(candidateId: string, jobId: string): Observable<{ success: boolean; message: string }> {
    return this.http.post<{ success: boolean; message: string }>(`${this.apiUrl}/${candidateId}/apply/${jobId}`, {});
  }

  private refreshCandidates(): void {
    this.getCandidates().subscribe();
  }

  // Utility methods
  getStatusColor(status: string): 'primary' | 'accent' | 'warn' | '' {
    switch (status) {
      case 'Available': return 'primary';
      case 'In Process': return 'accent';
      case 'Hired': return 'warn';
      case 'Not Available': return '';
      default: return '';
    }
  }

  getScoreColor(score: number): string {
    if (score >= 90) return '#4caf50';
    if (score >= 80) return '#ff9800';
    return '#f44336';
  }

  // CV Upload method
  uploadCV(file: File, candidateInfo?: { name?: string, email?: string, phone?: string, location?: string }): Observable<any> {
    const formData = new FormData();
    formData.append('cv', file);
    
    // Add optional candidate information
    if (candidateInfo?.name) formData.append('name', candidateInfo.name);
    if (candidateInfo?.email) formData.append('email', candidateInfo.email);
    if (candidateInfo?.phone) formData.append('phone', candidateInfo.phone);
    if (candidateInfo?.location) formData.append('location', candidateInfo.location);
    
    return this.http.post<any>(`${this.apiUrl}/upload-cv`, formData)
      .pipe(
        tap(() => this.refreshCandidates())
      );
  }
}
