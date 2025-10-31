import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatChipsModule } from '@angular/material/chips';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';

import { TeamService, TeamMember, TeamStats, UserLimits } from '../../../core/services/team.service';
import { InviteTeamMemberDialogComponent } from '../invite-team-member-dialog/invite-team-member-dialog.component';

@Component({
  selector: 'app-team-management',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatPaginatorModule,
    MatChipsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDialogModule,
    MatSnackBarModule,
    MatProgressSpinnerModule,
    MatMenuModule,
    MatTooltipModule
  ],
  templateUrl: './team-management.component.html',
  styleUrl: './team-management.component.scss'
})
export class TeamManagementComponent implements OnInit {
  teamMembers: TeamMember[] = [];
  teamStats: TeamStats | null = null;
  userLimits: UserLimits | null = null;
  
  // Table configuration
  displayedColumns: string[] = ['name', 'email', 'role', 'status', 'lastActivity', 'actions'];
  
  // Filters
  searchTerm = '';
  roleFilter = '';
  statusFilter = '';
  
  // Pagination
  currentPage = 1;
  pageSize = 20;
  totalMembers = 0;
  
  // Loading states
  loading = false;
  loadingStats = false;
  
  roles = [
    { value: '', label: 'All Roles' },
    { value: 'admin', label: 'Administrator' },
    { value: 'manager', label: 'Manager' },
    { value: 'recruiter', label: 'Recruiter' },
    { value: 'viewer', label: 'Viewer' }
  ];
  
  statuses = [
    { value: '', label: 'All Statuses' },
    { value: 'active', label: 'Active' },
    { value: 'pending', label: 'Pending' },
    { value: 'inactive', label: 'Inactive' }
  ];

  constructor(
    private teamService: TeamService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit() {
    this.loadTeamData();
    this.loadTeamStats();
    this.checkUserLimits();
  }

  loadTeamData() {
    this.loading = true;
    
    this.teamService.getTeamMembers(
      this.currentPage,
      this.pageSize,
      this.searchTerm || undefined,
      this.roleFilter || undefined,
      this.statusFilter || undefined
    ).subscribe({
      next: (response) => {
        if (response.success) {
          this.teamMembers = response.members;
          this.totalMembers = response.pagination.total;
        }
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading team members:', error);
        this.snackBar.open('Error loading team members', 'Close', { duration: 3000 });
        this.loading = false;
      }
    });
  }

  loadTeamStats() {
    this.loadingStats = true;
    
    this.teamService.getTeamStats().subscribe({
      next: (response) => {
        if (response.success) {
          this.teamStats = response.stats;
        }
        this.loadingStats = false;
      },
      error: (error) => {
        console.error('Error loading team stats:', error);
        this.loadingStats = false;
      }
    });
  }

  checkUserLimits() {
    this.teamService.canAddMoreUsers().subscribe({
      next: (response) => {
        if (response.success) {
          this.userLimits = {
            canAdd: response.canAdd,
            current: response.current,
            max: response.max,
            plan: response.plan
          };
        }
      },
      error: (error) => {
        console.error('Error checking user limits:', error);
      }
    });
  }

  onSearch() {
    this.currentPage = 1;
    this.loadTeamData();
  }

  onFilterChange() {
    this.currentPage = 1;
    this.loadTeamData();
  }

  onPageChange(event: any) {
    this.currentPage = event.pageIndex + 1;
    this.pageSize = event.pageSize;
    this.loadTeamData();
  }

  openInviteDialog() {
    if (this.userLimits && !this.userLimits.canAdd) {
      this.snackBar.open(
        `Team size limit reached. Your ${this.userLimits.plan} plan allows up to ${this.userLimits.max} users.`,
        'Upgrade Plan',
        {
          duration: 5000
        }
      );
      return;
    }

    const dialogRef = this.dialog.open(InviteTeamMemberDialogComponent, {
      width: '500px',
      disableClose: false,
      data: { userLimits: this.userLimits }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadTeamData();
        this.loadTeamStats();
        this.checkUserLimits();
        this.snackBar.open('Invitation sent successfully', 'Close', { duration: 3000 });
      }
    });
  }

  updateMemberRole(member: TeamMember, newRole: string) {
    this.teamService.updateTeamMember(member._id, { role: newRole as any }).subscribe({
      next: (response) => {
        if (response.success) {
          member.role = newRole as any;
          this.snackBar.open('Team member role updated', 'Close', { duration: 3000 });
        }
      },
      error: (error) => {
        console.error('Error updating member role:', error);
        this.snackBar.open('Error updating member role', 'Close', { duration: 3000 });
      }
    });
  }

  toggleMemberStatus(member: TeamMember) {
    const newStatus = member.status === 'active' ? 'inactive' : 'active';
    
    this.teamService.updateTeamMember(member._id, { status: newStatus }).subscribe({
      next: (response) => {
        if (response.success) {
          member.status = newStatus;
          this.snackBar.open(`Team member ${newStatus}`, 'Close', { duration: 3000 });
        }
      },
      error: (error) => {
        console.error('Error updating member status:', error);
        this.snackBar.open('Error updating member status', 'Close', { duration: 3000 });
      }
    });
  }

  removeMember(member: TeamMember) {
    if (confirm(`Are you sure you want to remove ${member.fullName} from the team?`)) {
      this.teamService.removeTeamMember(member._id).subscribe({
        next: (response) => {
          if (response.success) {
            this.loadTeamData();
            this.loadTeamStats();
            this.checkUserLimits();
            this.snackBar.open('Team member removed', 'Close', { duration: 3000 });
          }
        },
        error: (error) => {
          console.error('Error removing member:', error);
          this.snackBar.open(error.error?.message || 'Error removing team member', 'Close', { duration: 3000 });
        }
      });
    }
  }

  resendInvitation(member: TeamMember) {
    this.teamService.resendInvitation(member._id).subscribe({
      next: (response) => {
        if (response.success) {
          this.snackBar.open('Invitation resent successfully', 'Close', { duration: 3000 });
        }
      },
      error: (error) => {
        console.error('Error resending invitation:', error);
        this.snackBar.open('Error resending invitation', 'Close', { duration: 3000 });
      }
    });
  }

  getRoleDisplayName(role: string): string {
    return this.teamService.getRoleDisplayName(role);
  }

  getStatusDisplayName(status: string): string {
    return this.teamService.getStatusDisplayName(status);
  }

  getStatusColor(status: string): string {
    return this.teamService.getStatusColor(status);
  }

  getRoleColor(role: string): string {
    return this.teamService.getRoleColor(role);
  }

  formatLastActivity(date?: Date): string {
    return this.teamService.formatLastActivity(date);
  }

  getStatsArray(): { label: string; value: number; color: string }[] {
    if (!this.teamStats) return [];
    
    return [
      { label: 'Total Members', value: this.teamStats.totalMembers, color: 'primary' },
      { label: 'Active', value: this.teamStats.activeMembers, color: 'accent' },
      { label: 'Pending', value: this.teamStats.pendingInvitations, color: 'warn' }
    ];
  }

  getUserLimitText(): string {
    if (!this.userLimits) return '';
    
    if (this.userLimits.max === -1) {
      return `${this.userLimits.current} users (Unlimited)`;
    }
    
    return `${this.userLimits.current} / ${this.userLimits.max} users`;
  }
}