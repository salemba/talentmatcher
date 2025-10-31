import { Component, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { Candidates } from '../services/candidates';

@Component({
  selector: 'app-cv-upload',
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatInputModule,
    MatFormFieldModule,
    MatIconModule,
    MatProgressBarModule,
    MatCardModule,
    MatChipsModule
  ],
  template: `
    <div class="cv-upload-container">
      <h2 mat-dialog-title>
        <mat-icon>upload_file</mat-icon>
        Upload CV
      </h2>
      
      <mat-dialog-content>
        <form [formGroup]="uploadForm" (ngSubmit)="onSubmit()">
          <!-- File Upload Section -->
          <div class="file-upload-section">
            <div 
              class="file-drop-zone" 
              [class.dragover]="isDragOver"
              (dragover)="onDragOver($event)"
              (dragleave)="onDragLeave($event)"
              (drop)="onDrop($event)"
              (click)="fileInput.click()">
              
              <mat-icon class="upload-icon" *ngIf="!selectedFile">cloud_upload</mat-icon>
              <mat-icon class="upload-icon" *ngIf="selectedFile" color="primary">description</mat-icon>
              
              <p *ngIf="!selectedFile">
                Drag and drop your CV here or <strong>click to browse</strong>
              </p>
              <p *ngIf="selectedFile" class="selected-file">
                {{ selectedFile.name }} ({{ formatFileSize(selectedFile.size) }})
              </p>
              
              <p class="file-info">
                Supported formats: PDF, DOC, DOCX (Max 10MB)
              </p>
            </div>
            
            <input 
              #fileInput 
              type="file" 
              accept=".pdf,.doc,.docx" 
              (change)="onFileSelected($event)"
              style="display: none;">
          </div>

          <!-- Optional Candidate Info Section -->
          <div class="candidate-info-section" *ngIf="selectedFile">
            <h3>Additional Information (Optional)</h3>
            <p class="info-text">This information will be used if not detected from the CV</p>
            
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Full Name</mat-label>
              <input matInput formControlName="name" placeholder="Enter full name">
            </mat-form-field>
            
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Email</mat-label>
              <input matInput formControlName="email" type="email" placeholder="Enter email address">
            </mat-form-field>
            
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Phone</mat-label>
              <input matInput formControlName="phone" placeholder="Enter phone number">
            </mat-form-field>
            
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Location</mat-label>
              <input matInput formControlName="location" placeholder="Enter location">
            </mat-form-field>
          </div>

          <!-- Upload Progress -->
          <div class="upload-progress" *ngIf="isUploading">
            <mat-progress-bar mode="indeterminate"></mat-progress-bar>
            <p>Analyzing CV and creating profile...</p>
          </div>

          <!-- Analysis Results -->
          <div class="analysis-results" *ngIf="analysisResult && !isUploading">
            <mat-card>
              <mat-card-header>
                <mat-card-title>
                  <mat-icon color="primary">analytics</mat-icon>
                  CV Analysis Complete
                </mat-card-title>
              </mat-card-header>
              <mat-card-content>
                <div class="result-section">
                  <h4>Extracted Information:</h4>
                  <p><strong>Name:</strong> {{ analysisResult.candidate.name }}</p>
                  <p><strong>Email:</strong> {{ analysisResult.candidate.email }}</p>
                  <p><strong>Experience:</strong> {{ analysisResult.candidate.experience }}</p>
                  <p><strong>Score:</strong> {{ analysisResult.candidate.score }}/100</p>
                  
                  <div class="skills-section">
                    <h4>Detected Skills:</h4>
                    <mat-chip-set>
                      <mat-chip *ngFor="let skill of analysisResult.candidate.skills">
                        {{ skill }}
                      </mat-chip>
                    </mat-chip-set>
                  </div>
                </div>
              </mat-card-content>
            </mat-card>
          </div>
        </form>
      </mat-dialog-content>
      
      <mat-dialog-actions align="end">
        <button mat-button (click)="onCancel()">Cancel</button>
        <button 
          mat-raised-button 
          color="primary" 
          (click)="onSubmit()"
          [disabled]="!selectedFile || isUploading">
          <mat-icon>upload</mat-icon>
          {{ isUploading ? 'Processing...' : 'Upload & Analyze' }}
        </button>
        <button 
          *ngIf="analysisResult"
          mat-raised-button 
          color="accent"
          (click)="onComplete()">
          <mat-icon>check</mat-icon>
          Complete
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .cv-upload-container {
      width: 600px;
      max-width: 90vw;
    }
    
    .file-upload-section {
      margin: 20px 0;
    }
    
    .file-drop-zone {
      border: 2px dashed #ccc;
      border-radius: 8px;
      padding: 40px 20px;
      text-align: center;
      cursor: pointer;
      transition: all 0.3s ease;
      background: #fafafa;
    }
    
    .file-drop-zone:hover,
    .file-drop-zone.dragover {
      border-color: #2196f3;
      background: #f0f8ff;
    }
    
    .upload-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      color: #666;
      margin-bottom: 16px;
    }
    
    .selected-file {
      color: #2196f3;
      font-weight: 500;
    }
    
    .file-info {
      font-size: 12px;
      color: #666;
      margin-top: 8px;
    }
    
    .candidate-info-section {
      margin: 20px 0;
      padding: 16px;
      background: #f8f9fa;
      border-radius: 8px;
    }
    
    .candidate-info-section h3 {
      margin: 0 0 8px 0;
      color: #333;
    }
    
    .info-text {
      font-size: 14px;
      color: #666;
      margin-bottom: 16px;
    }
    
    .full-width {
      width: 100%;
      margin-bottom: 16px;
    }
    
    .upload-progress {
      margin: 20px 0;
      text-align: center;
    }
    
    .upload-progress p {
      margin-top: 16px;
      color: #666;
    }
    
    .analysis-results {
      margin: 20px 0;
    }
    
    .result-section h4 {
      margin: 16px 0 8px 0;
      color: #333;
    }
    
    .skills-section {
      margin-top: 16px;
    }
    
    mat-chip-set {
      margin: 8px 0;
    }
  `]
})
export class CvUploadComponent {
  uploadForm: FormGroup;
  selectedFile: File | null = null;
  isUploading = false;
  isDragOver = false;
  analysisResult: any = null;
  isBrowser: boolean;

  constructor(
    private fb: FormBuilder,
    private candidatesService: Candidates,
    private dialogRef: MatDialogRef<CvUploadComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);
    this.uploadForm = this.fb.group({
      name: [''],
      email: ['', [Validators.email]],
      phone: [''],
      location: ['']
    });
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.validateAndSetFile(file);
    }
  }

  onDragOver(event: DragEvent) {
    event.preventDefault();
    this.isDragOver = true;
  }

  onDragLeave(event: DragEvent) {
    event.preventDefault();
    this.isDragOver = false;
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    this.isDragOver = false;
    
    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      this.validateAndSetFile(files[0]);
    }
  }

  validateAndSetFile(file: File) {
    const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    const maxSize = 10 * 1024 * 1024; // 10MB

    if (!allowedTypes.includes(file.type)) {
      alert('Please select a PDF, DOC, or DOCX file.');
      return;
    }

    if (file.size > maxSize) {
      alert('File size must be less than 10MB.');
      return;
    }

    this.selectedFile = file;
  }

  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  onSubmit() {
    if (!this.selectedFile) return;

    this.isUploading = true;
    
    const candidateInfo = this.uploadForm.value;
    
    this.candidatesService.uploadCV(this.selectedFile, candidateInfo).subscribe({
      next: (response) => {
        console.log('CV Upload Success:', response);
        this.analysisResult = response.data;
        this.isUploading = false;
      },
      error: (error) => {
        console.error('CV Upload Error:', error);
        alert('Error uploading CV: ' + (error.error?.message || 'Unknown error'));
        this.isUploading = false;
      }
    });
  }

  onCancel() {
    this.dialogRef.close();
  }

  onComplete() {
    this.dialogRef.close(this.analysisResult);
  }
}