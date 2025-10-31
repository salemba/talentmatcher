import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';

import { TeamService, TeamRole, UserLimits, InvitationData } from '../../../core/services/team.service';

@Component({
  selector: 'app-invite-team-member-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatProgressSpinnerModule,
    MatSnackBarModule
  ],
  templateUrl: './invite-team-member-dialog.component.html',
  styleUrl: './invite-team-member-dialog.component.scss'
})
export class InviteTeamMemberDialogComponent implements OnInit {
  inviteForm: FormGroup;
  roles: TeamRole[] = [];
  loading = false;
  loadingRoles = false;

  constructor(
    private fb: FormBuilder,
    private teamService: TeamService,
    private snackBar: MatSnackBar,
    private dialogRef: MatDialogRef<InviteTeamMemberDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { userLimits: UserLimits }
  ) {
    this.inviteForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      fullName: [''],
      role: ['recruiter', Validators.required]
    });
  }

  ngOnInit() {
    this.loadRoles();
  }

  loadRoles() {
    this.loadingRoles = true;
    
    this.teamService.getRoles().subscribe({
      next: (response) => {
        if (response.success) {
          this.roles = response.roles;
        }
        this.loadingRoles = false;
      },
      error: (error) => {
        console.error('Error loading roles:', error);
        this.snackBar.open('Error loading roles', 'Close', { duration: 3000 });
        this.loadingRoles = false;
      }
    });
  }

  onSubmit() {
    if (this.inviteForm.valid) {
      this.loading = true;
      
      const invitationData: InvitationData = this.inviteForm.value;
      
      this.teamService.inviteTeamMember(invitationData).subscribe({
        next: (response) => {
          if (response.success) {
            this.dialogRef.close(true);
          }
          this.loading = false;
        },
        error: (error) => {
          console.error('Error sending invitation:', error);
          this.snackBar.open(error.error?.message || 'Error sending invitation', 'Close', { duration: 3000 });
          this.loading = false;
        }
      });
    }
  }

  onCancel() {
    this.dialogRef.close(false);
  }

  getUserLimitText(): string {
    if (!this.data.userLimits) return '';
    
    const limits = this.data.userLimits;
    if (limits.max === -1) {
      return `${limits.current} users (Unlimited)`;
    }
    
    return `${limits.current} / ${limits.max} users`;
  }

  getRoleDescription(role: TeamRole): string {
    return role.description;
  }
}