import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface TeamMember {
  _id: string;
  email: string;
  fullName: string;
  role: 'admin' | 'manager' | 'recruiter' | 'viewer';
  status: 'active' | 'inactive' | 'pending';
  permissions: {
    candidates: { create: boolean; read: boolean; update: boolean; delete: boolean };
    jobs: { create: boolean; read: boolean; update: boolean; delete: boolean };
    analytics: { read: boolean };
    team: { invite: boolean; manage: boolean; remove: boolean };
    billing: { read: boolean; manage: boolean };
  };
  invitedBy?: {
    fullName: string;
    email: string;
  };
  createdAt: Date;
  lastLogin?: Date;
  lastActivity?: Date;
}

export interface TeamStats {
  totalMembers: number;
  activeMembers: number;
  pendingInvitations: number;
  inactiveMembers: number;
  roleDistribution: Record<string, number>;
}

export interface TeamRole {
  key: string;
  name: string;
  description: string;
  permissions: any;
}

export interface UserLimits {
  canAdd: boolean;
  current: number;
  max: number;
  plan: string;
}

export interface InvitationData {
  email: string;
  role: string;
  fullName?: string;
  permissions?: any;
}

export interface TeamMembersResponse {
  success: boolean;
  members: TeamMember[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

@Injectable({
  providedIn: 'root'
})
export class TeamService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  /**
   * Get team members
   */
  getTeamMembers(page: number = 1, limit: number = 20, search?: string, role?: string, status?: string): Observable<TeamMembersResponse> {
    let params: any = { page: page.toString(), limit: limit.toString() };
    
    if (search) params.search = search;
    if (role) params.role = role;
    if (status) params.status = status;

    return this.http.get<TeamMembersResponse>(`${this.apiUrl}/team/members`, { params });
  }

  /**
   * Get team statistics
   */
  getTeamStats(): Observable<{ success: boolean; stats: TeamStats }> {
    return this.http.get<{ success: boolean; stats: TeamStats }>(`${this.apiUrl}/team/stats`);
  }

  /**
   * Check if can add more users
   */
  canAddMoreUsers(): Observable<{ success: boolean } & UserLimits> {
    return this.http.get<{ success: boolean } & UserLimits>(`${this.apiUrl}/team/can-add-users`);
  }

  /**
   * Invite team member
   */
  inviteTeamMember(invitationData: InvitationData): Observable<{ success: boolean; message: string; user: any }> {
    return this.http.post<{ success: boolean; message: string; user: any }>(
      `${this.apiUrl}/team/invite`,
      invitationData
    );
  }

  /**
   * Accept invitation
   */
  acceptInvitation(token: string, password: string, fullName: string): Observable<{ success: boolean; message: string; user: any }> {
    return this.http.post<{ success: boolean; message: string; user: any }>(
      `${this.apiUrl}/team/accept-invitation`,
      { token, password, fullName }
    );
  }

  /**
   * Update team member
   */
  updateTeamMember(userId: string, updateData: Partial<TeamMember>): Observable<{ success: boolean; message: string; user: TeamMember }> {
    return this.http.put<{ success: boolean; message: string; user: TeamMember }>(
      `${this.apiUrl}/team/members/${userId}`,
      updateData
    );
  }

  /**
   * Remove team member
   */
  removeTeamMember(userId: string): Observable<{ success: boolean; message: string }> {
    return this.http.delete<{ success: boolean; message: string }>(`${this.apiUrl}/team/members/${userId}`);
  }

  /**
   * Resend invitation
   */
  resendInvitation(userId: string): Observable<{ success: boolean; message: string }> {
    return this.http.post<{ success: boolean; message: string }>(
      `${this.apiUrl}/team/members/${userId}/resend-invitation`,
      {}
    );
  }

  /**
   * Get available roles
   */
  getRoles(): Observable<{ success: boolean; roles: TeamRole[] }> {
    return this.http.get<{ success: boolean; roles: TeamRole[] }>(`${this.apiUrl}/team/roles`);
  }

  /**
   * Verify invitation token
   */
  verifyInvitation(token: string): Observable<{ success: boolean; invitation: any }> {
    return this.http.get<{ success: boolean; invitation: any }>(`${this.apiUrl}/team/verify-invitation/${token}`);
  }

  /**
   * Get role display name
   */
  getRoleDisplayName(role: string): string {
    const roleNames: Record<string, string> = {
      admin: 'Administrator',
      manager: 'Manager',
      recruiter: 'Recruiter',
      viewer: 'Viewer'
    };
    return roleNames[role] || role;
  }

  /**
   * Get status display name
   */
  getStatusDisplayName(status: string): string {
    const statusNames: Record<string, string> = {
      active: 'Active',
      inactive: 'Inactive',
      pending: 'Pending Invitation'
    };
    return statusNames[status] || status;
  }

  /**
   * Get status color
   */
  getStatusColor(status: string): string {
    const colors: Record<string, string> = {
      active: 'primary',
      inactive: 'warn',
      pending: 'accent'
    };
    return colors[status] || 'primary';
  }

  /**
   * Get role color
   */
  getRoleColor(role: string): string {
    const colors: Record<string, string> = {
      admin: 'warn',
      manager: 'primary',
      recruiter: 'accent',
      viewer: 'basic'
    };
    return colors[role] || 'basic';
  }

  /**
   * Format last activity
   */
  formatLastActivity(date?: Date): string {
    if (!date) return 'Never';
    
    const now = new Date();
    const activity = new Date(date);
    const diff = now.getTime() - activity.getTime();
    
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 30) return `${days}d ago`;
    
    return activity.toLocaleDateString();
  }

  /**
   * Check if user has specific permission
   */
  hasPermission(member: TeamMember, resource: string, action: string): boolean {
    const resourcePermissions = member.permissions[resource as keyof typeof member.permissions] as any;
    return resourcePermissions?.[action] || false;
  }
}