import { Component, OnInit, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTableModule } from '@angular/material/table';
import { MatChipsModule } from '@angular/material/chips';
import { BaseChartDirective } from 'ng2-charts';
import { Chart, ChartConfiguration, ChartOptions, ChartType, registerables } from 'chart.js';

// Only register Chart.js on the browser side
if (typeof window !== 'undefined') {
  Chart.register(...registerables);
}

@Component({
  selector: 'app-dashboard',
  imports: [
    CommonModule,
    RouterLink,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatProgressBarModule,
    MatTableModule,
    MatChipsModule,
    BaseChartDirective
  ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss'
})
export class DashboardComponent implements OnInit {

  isBrowser: boolean;

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  // Dashboard stats
  stats = {
    totalCandidates: 1247,
    activeJobs: 89,
    matchesThisMonth: 156,
    placementRate: 78.5
  };

  // Recent activities
  recentActivities = [
    { type: 'match', candidate: 'John Smith', job: 'Senior Developer', company: 'TechCorp', time: '2 hours ago' },
    { type: 'application', candidate: 'Sarah Johnson', job: 'Product Manager', company: 'StartupX', time: '4 hours ago' },
    { type: 'hire', candidate: 'Mike Davis', job: 'Data Scientist', company: 'DataLab', time: '1 day ago' },
    { type: 'match', candidate: 'Lisa Chen', job: 'UX Designer', company: 'DesignCo', time: '2 days ago' }
  ];

  // Top candidates
  topCandidates = [
    { name: 'Alex Rodriguez', skills: ['React', 'Node.js', 'AWS'], score: 95, status: 'Available' },
    { name: 'Emily Wang', skills: ['Python', 'ML', 'Docker'], score: 92, status: 'In Process' },
    { name: 'David Kim', skills: ['Java', 'Spring', 'Kubernetes'], score: 89, status: 'Available' },
    { name: 'Jennifer Brown', skills: ['Angular', 'TypeScript'], score: 87, status: 'Available' }
  ];

  // Charts data
  matchesChart: ChartConfiguration<'line'> = {
    type: 'line',
    data: {
      labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
      datasets: [{
        label: 'Successful Matches',
        data: [45, 67, 89, 123, 134, 156],
        borderColor: '#1976d2',
        backgroundColor: 'rgba(25, 118, 210, 0.1)',
        fill: true,
        tension: 0.4
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          display: false
        }
      },
      scales: {
        y: {
          beginAtZero: true
        }
      }
    }
  };

  skillsChart: ChartConfiguration<'doughnut'> = {
    type: 'doughnut',
    data: {
      labels: ['JavaScript', 'Python', 'Java', 'C#', 'React', 'Angular'],
      datasets: [{
        data: [25, 20, 18, 15, 12, 10],
        backgroundColor: [
          '#1976d2',
          '#388e3c',
          '#f57c00',
          '#7b1fa2',
          '#c2185b',
          '#0097a7'
        ]
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          position: 'bottom'
        }
      }
    }
  };

  ngOnInit() {
    // Component initialization
  }

  getActivityIcon(type: string): string {
    switch (type) {
      case 'match': return 'link';
      case 'application': return 'description';
      case 'hire': return 'check_circle';
      default: return 'info';
    }
  }

  getActivityColor(type: string): string {
    switch (type) {
      case 'match': return 'primary';
      case 'application': return 'accent';
      case 'hire': return 'warn';
      default: return 'primary';
    }
  }

  getStatusColor(status: string): string {
    return status === 'Available' ? 'primary' : 'accent';
  }
}
