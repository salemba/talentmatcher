import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatSelectModule } from '@angular/material/select';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatMenuModule } from '@angular/material/menu';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { CvUploadComponent } from './cv-upload.component';
import { Candidates, Candidate } from '../services/candidates';

@Component({
  selector: 'app-candidates',
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatCardModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatSelectModule,
    MatDialogModule,
    MatMenuModule,
    MatToolbarModule,
    MatFormFieldModule,
    MatProgressSpinnerModule,
    MatSnackBarModule
  ],
  templateUrl: './candidates.html',
  styleUrl: './candidates.scss'
})
export class CandidatesComponent implements OnInit {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  displayedColumns: string[] = ['name', 'email', 'location', 'experience', 'skills', 'status', 'score', 'actions'];
  dataSource = new MatTableDataSource<Candidate>();
  searchForm: FormGroup;
  
  statusOptions = ['All', 'Available', 'In Process', 'Hired', 'Not Available'];
  selectedStatus = 'All';
  
  candidates: Candidate[] = [];
  loading = false;
  totalRecords = 0;
  currentPage = 1;
  pageSize = 25;

  constructor(
    private fb: FormBuilder, 
    private dialog: MatDialog,
    private candidatesService: Candidates,
    private snackBar: MatSnackBar
  ) {
    this.searchForm = this.fb.group({
      search: [''],
      status: ['All']
    });
  }

  ngOnInit() {
    this.loadCandidates();
    
    // Setup search functionality with debounce
    this.searchForm.get('search')?.valueChanges.subscribe(value => {
      this.loadCandidates({ search: value, status: this.selectedStatus });
    });

    this.searchForm.get('status')?.valueChanges.subscribe(value => {
      this.selectedStatus = value;
      this.loadCandidates({ search: this.searchForm.get('search')?.value, status: value });
    });
  }

  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
    
    // Listen to paginator changes
    this.paginator.page.subscribe(() => {
      this.currentPage = this.paginator.pageIndex + 1;
      this.pageSize = this.paginator.pageSize;
      this.loadCandidates({
        search: this.searchForm.get('search')?.value,
        status: this.selectedStatus,
        page: this.currentPage,
        limit: this.pageSize
      });
    });
  }

  loadCandidates(filters: any = {}) {
    this.loading = true;
    
    const apiFilters = {
      page: filters.page || this.currentPage,
      limit: filters.limit || this.pageSize,
      ...(filters.search && { search: filters.search }),
      ...(filters.status && filters.status !== 'All' && { status: filters.status })
    };

    console.log('🔄 [FRONTEND] Loading candidates with filters:', apiFilters);

    this.candidatesService.getCandidates(apiFilters).subscribe({
      next: (response) => {
        console.log('✅ [FRONTEND] API Response:', response.data.pagination);
        console.log('✅ [FRONTEND] Candidates received:', response.data.candidates.length);
        
        this.candidates = response.data.candidates;
        this.dataSource.data = this.candidates;
        this.totalRecords = response.data.pagination.totalRecords;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading candidates:', error);
        this.snackBar.open('Erreur lors du chargement des candidats', 'Fermer', {
          duration: 3000,
          panelClass: ['error-snackbar']
        });
        this.loading = false;
      }
    });
  }

  getStatusColor(status: string): string {
    return this.candidatesService.getStatusColor(status);
  }

  getScoreColor(score: number): string {
    return this.candidatesService.getScoreColor(score);
  }

  viewCandidate(candidate: Candidate) {
    console.log('Viewing candidate:', candidate);
    // TODO: Implement detailed candidate view
    this.snackBar.open(`Affichage du profil de ${candidate.name}`, 'Fermer', {
      duration: 2000
    });
  }

  editCandidate(candidate: Candidate) {
    console.log('Editing candidate:', candidate);
    // TODO: Implement candidate editing
    this.snackBar.open(`Édition du profil de ${candidate.name}`, 'Fermer', {
      duration: 2000
    });
  }

  deleteCandidate(candidate: Candidate) {
    if (!candidate._id) return;
    
    if (confirm(`Êtes-vous sûr de vouloir supprimer ${candidate.name} ?`)) {
      this.candidatesService.deleteCandidate(candidate._id).subscribe({
        next: (response) => {
          this.snackBar.open('Candidat supprimé avec succès', 'Fermer', {
            duration: 3000,
            panelClass: ['success-snackbar']
          });
          this.loadCandidates(); // Refresh the list
        },
        error: (error) => {
          console.error('Error deleting candidate:', error);
          this.snackBar.open('Erreur lors de la suppression', 'Fermer', {
            duration: 3000,
            panelClass: ['error-snackbar']
          });
        }
      });
    }
  }

  addCandidate() {
    // TODO: Implement add candidate form
    this.snackBar.open('Fonctionnalité à implémenter : Ajouter un candidat', 'Fermer', {
      duration: 3000
    });
  }

  exportCandidates() {
    // TODO: Implement export functionality  
    this.snackBar.open('Fonctionnalité à implémenter : Export des candidats', 'Fermer', {
      duration: 3000
    });
  }

  uploadCV() {
    const dialogRef = this.dialog.open(CvUploadComponent, {
      width: '650px',
      disableClose: false,
      data: {}
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        console.log('CV Upload completed:', result);
        this.snackBar.open('CV téléchargé et analysé avec succès !', 'Fermer', {
          duration: 4000,
          panelClass: ['success-snackbar']
        });
        // Refresh the candidates list to show the new candidate
        this.loadCandidates();
      }
    });
  }
}
