import { Component, OnInit, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTableModule } from '@angular/material/table';
import { MatChipsModule } from '@angular/material/chips';
import { BaseChartDirective } from 'ng2-charts';
import { Chart, ChartConfiguration, ChartOptions, ChartType, registerables } from 'chart.js';
import { FormsModule } from '@angular/forms';
import { Analytics } from '../services/analytics';

// Only register Chart.js on the browser side
if (typeof window !== 'undefined') {
  Chart.register(...registerables);
}

@Component({
  selector: 'app-analytics',
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatSelectModule,
    MatFormFieldModule,
    MatProgressBarModule,
    MatTableModule,
    MatChipsModule,
    BaseChartDirective
  ],
  templateUrl: './analytics.html',
  styleUrl: './analytics.scss'
})
export class AnalyticsComponent implements OnInit {

  isBrowser: boolean;

  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    private analyticsService: Analytics
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  selectedPeriod = 'last30days';
  periodOptions = [
    { value: 'last7days', label: 'Last 7 Days' },
    { value: 'last30days', label: 'Last 30 Days' },
    { value: 'last3months', label: 'Last 3 Months' },
    { value: 'last6months', label: 'Last 6 Months' },
    { value: 'lastyear', label: 'Last Year' }
  ];

  // Key Performance Indicators
  kpis = {
    totalMatches: 485,
    successRate: 78.5,
    avgTimeToHire: 18,
    activeJobs: 89,
    activeCandidates: 1247,
    placedCandidates: 156,
    revenue: 450000,
    clientSatisfaction: 92.3
  };

  // Conversion funnel data
  funnelData = [
    { stage: 'Applications', count: 2450, percentage: 100 },
    { stage: 'Initial Screening', count: 1225, percentage: 50 },
    { stage: 'Interviews', count: 612, percentage: 25 },
    { stage: 'Final Round', count: 245, percentage: 10 },
    { stage: 'Job Offers', count: 156, percentage: 6.4 },
    { stage: 'Accepted', count: 134, percentage: 5.5 }
  ];

  // Top performing metrics
  topSkills = [
    { skill: 'JavaScript', demand: 95, candidates: 450 },
    { skill: 'Python', demand: 88, candidates: 380 },
    { skill: 'React', demand: 85, candidates: 320 },
    { skill: 'Node.js', demand: 82, candidates: 290 },
    { skill: 'AWS', demand: 79, candidates: 260 }
  ];

  topClients = [
    { company: 'TechCorp Inc.', hires: 24, revenue: 120000, satisfaction: 95 },
    { company: 'StartupX', hires: 18, revenue: 90000, satisfaction: 92 },
    { company: 'DataLab', hires: 15, revenue: 75000, satisfaction: 88 },
    { company: 'DesignCo', hires: 12, revenue: 60000, satisfaction: 94 }
  ];

  // Charts configurations
  matchTrendChart: ChartConfiguration<'line'> = {
    type: 'line',
    data: {
      labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      datasets: [
        {
          label: 'Successful Matches',
          data: [32, 45, 38, 52, 67, 78, 85, 92, 78, 89, 95, 102],
          borderColor: '#1976d2',
          backgroundColor: 'rgba(25, 118, 210, 0.1)',
          fill: true,
          tension: 0.4
        },
        {
          label: 'Applications',
          data: [180, 220, 195, 245, 280, 320, 350, 380, 340, 365, 390, 420],
          borderColor: '#ff9800',
          backgroundColor: 'rgba(255, 152, 0, 0.1)',
          fill: true,
          tension: 0.4
        }
      ]
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          position: 'bottom'
        }
      },
      scales: {
        y: {
          beginAtZero: true
        }
      }
    }
  };

  industryChart: ChartConfiguration<'doughnut'> = {
    type: 'doughnut',
    data: {
      labels: ['Technology', 'Finance', 'Healthcare', 'E-commerce', 'Consulting', 'Other'],
      datasets: [{
        data: [35, 20, 15, 12, 10, 8],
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

  salaryChart: ChartConfiguration<'bar'> = {
    type: 'bar',
    data: {
      labels: ['$50-70k', '$70-90k', '$90-110k', '$110-130k', '$130-150k', '$150k+'],
      datasets: [{
        label: 'Placements by Salary Range',
        data: [28, 45, 67, 89, 72, 34],
        backgroundColor: '#1976d2',
        borderColor: '#1976d2',
        borderWidth: 1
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

  timeToHireChart: ChartConfiguration<'line'> = {
    type: 'line',
    data: {
      labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5', 'Week 6+'],
      datasets: [{
        label: 'Hires Completed',
        data: [15, 28, 42, 35, 18, 8],
        borderColor: '#4caf50',
        backgroundColor: 'rgba(76, 175, 80, 0.1)',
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

  ngOnInit() {
    this.loadAnalyticsData();
  }

  private loadAnalyticsData() {
    // Load dashboard KPIs
    this.analyticsService.getDashboardData(this.selectedPeriod).subscribe({
      next: (response) => {
        console.log('✅ [ANALYTICS] Dashboard data loaded:', response.data);
        // Handle dashboard data here
      },
      error: (error) => {
        console.error('❌ [ANALYTICS] Error loading dashboard data:', error);
      }
    });

    // Load trend data
    this.analyticsService.getTrendData('matches', 'monthly').subscribe({
      next: (response) => {
        console.log('✅ [ANALYTICS] Trend data loaded:', response.data);
        // Handle trend data here
      },
      error: (error) => {
        console.error('❌ [ANALYTICS] Error loading trend data:', error);
      }
    });

    // Load skills data
    this.analyticsService.getSkillsData().subscribe({
      next: (response) => {
        console.log('✅ [ANALYTICS] Skills data loaded:', response.data);
        // Handle skills data here
      },
      error: (error) => {
        console.error('❌ [ANALYTICS] Error loading skills data:', error);
      }
    });
  }

  onPeriodChange() {
    console.log('Period changed to:', this.selectedPeriod);
    this.loadAnalyticsData();
  }

  exportReport() {
    console.log('Exporting analytics report');
    this.analyticsService.exportAnalyticsReport(this.selectedPeriod).subscribe({
      next: (blob: Blob) => {
        // Create download link
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `analytics-report-${this.selectedPeriod}.xlsx`;
        link.click();
        window.URL.revokeObjectURL(url);
      },
      error: (error: any) => {
        console.error('❌ [ANALYTICS] Error exporting report:', error);
      }
    });
  }

  getDemandColor(demand: number): string {
    if (demand >= 90) return '#4caf50';
    if (demand >= 80) return '#ff9800';
    if (demand >= 70) return '#f57c00';
    return '#f44336';
  }

  getSatisfactionColor(satisfaction: number): string {
    if (satisfaction >= 95) return '#4caf50';
    if (satisfaction >= 90) return '#8bc34a';
    if (satisfaction >= 85) return '#ff9800';
    return '#f57c00';
  }
}
