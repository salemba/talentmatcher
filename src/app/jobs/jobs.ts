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
import { MatDialogModule } from '@angular/material/dialog';
import { MatMenuModule } from '@angular/material/menu';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatBadgeModule } from '@angular/material/badge';

export interface Job {
  id: number;
  title: string;
  company: string;
  location: string;
  type: 'Full-time' | 'Part-time' | 'Contract' | 'Remote';
  level: 'Junior' | 'Mid' | 'Senior' | 'Lead';
  salary: string;
  skills: string[];
  status: 'Active' | 'Paused' | 'Closed' | 'Draft';
  applications: number;
  matches: number;
  postedDate: Date;
  deadline: Date;
  description: string;
}

@Component({
  selector: 'app-jobs',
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
    MatBadgeModule
  ],
  templateUrl: './jobs.html',
  styleUrl: './jobs.scss'
})
export class JobsComponent implements OnInit {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  displayedColumns: string[] = ['title', 'company', 'location', 'type', 'skills', 'applications', 'status', 'actions'];
  dataSource = new MatTableDataSource<Job>();
  searchForm: FormGroup;
  
  statusOptions = ['All', 'Active', 'Paused', 'Closed', 'Draft'];
  typeOptions = ['All', 'Full-time', 'Part-time', 'Contract', 'Remote'];
  selectedStatus = 'All';
  selectedType = 'All';

  // Sample data - in real app, this would come from a service
  jobs: Job[] = [
    {
      id: 1,
      title: 'Senior Full Stack Developer',
      company: 'TechCorp Inc.',
      location: 'San Francisco, CA',
      type: 'Full-time',
      level: 'Senior',
      salary: '$130,000 - $160,000',
      skills: ['React', 'Node.js', 'TypeScript', 'AWS', 'PostgreSQL'],
      status: 'Active',
      applications: 45,
      matches: 8,
      postedDate: new Date('2024-01-15'),
      deadline: new Date('2024-02-15'),
      description: 'We are looking for an experienced Full Stack Developer to join our growing team...'
    },
    {
      id: 2,
      title: 'Product Manager',
      company: 'StartupX',
      location: 'New York, NY',
      type: 'Full-time',
      level: 'Mid',
      salary: '$110,000 - $140,000',
      skills: ['Product Strategy', 'Agile', 'Analytics', 'User Research'],
      status: 'Active',
      applications: 32,
      matches: 12,
      postedDate: new Date('2024-01-20'),
      deadline: new Date('2024-02-20'),
      description: 'Join our product team to drive innovation and user experience...'
    },
    {
      id: 3,
      title: 'Data Scientist',
      company: 'DataLab',
      location: 'Remote',
      type: 'Remote',
      level: 'Senior',
      salary: '$140,000 - $170,000',
      skills: ['Python', 'Machine Learning', 'TensorFlow', 'SQL', 'Statistics'],
      status: 'Active',
      applications: 28,
      matches: 5,
      postedDate: new Date('2024-01-10'),
      deadline: new Date('2024-02-10'),
      description: 'We need a talented Data Scientist to help us extract insights from complex datasets...'
    },
    {
      id: 4,
      title: 'UX Designer',
      company: 'DesignCo',
      location: 'Los Angeles, CA',
      type: 'Contract',
      level: 'Mid',
      salary: '$80 - $100/hour',
      skills: ['Figma', 'User Research', 'Prototyping', 'Design Systems'],
      status: 'Paused',
      applications: 18,
      matches: 3,
      postedDate: new Date('2024-01-05'),
      deadline: new Date('2024-02-05'),
      description: 'Create exceptional user experiences for our digital products...'
    },
    {
      id: 5,
      title: 'DevOps Engineer',
      company: 'CloudTech',
      location: 'Seattle, WA',
      type: 'Full-time',
      level: 'Senior',
      salary: '$120,000 - $150,000',
      skills: ['Docker', 'Kubernetes', 'AWS', 'Terraform', 'CI/CD'],
      status: 'Active',
      applications: 22,
      matches: 7,
      postedDate: new Date('2024-01-18'),
      deadline: new Date('2024-02-18'),
      description: 'Help us build and maintain scalable cloud infrastructure...'
    }
  ];

  constructor(private fb: FormBuilder) {
    this.searchForm = this.fb.group({
      search: [''],
      status: ['All'],
      type: ['All']
    });
  }

  ngOnInit() {
    this.dataSource.data = this.jobs;
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;

    // Setup search functionality
    this.searchForm.get('search')?.valueChanges.subscribe(value => {
      this.applyFilter(value);
    });

    this.searchForm.get('status')?.valueChanges.subscribe(value => {
      this.filterByStatus(value);
    });

    this.searchForm.get('type')?.valueChanges.subscribe(value => {
      this.filterByType(value);
    });
  }

  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  applyFilter(filterValue: string) {
    this.dataSource.filter = filterValue.trim().toLowerCase();
    
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  filterByStatus(status: string) {
    this.selectedStatus = status;
    this.applyFilters();
  }

  filterByType(type: string) {
    this.selectedType = type;
    this.applyFilters();
  }

  applyFilters() {
    let filteredJobs = [...this.jobs];

    if (this.selectedStatus !== 'All') {
      filteredJobs = filteredJobs.filter(job => job.status === this.selectedStatus);
    }

    if (this.selectedType !== 'All') {
      filteredJobs = filteredJobs.filter(job => job.type === this.selectedType);
    }

    this.dataSource.data = filteredJobs;
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'Active': return 'primary';
      case 'Paused': return 'accent';
      case 'Closed': return 'warn';
      case 'Draft': return '';
      default: return '';
    }
  }

  getTypeColor(type: string): string {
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
    const timeDiff = deadline.getTime() - today.getTime();
    return Math.ceil(timeDiff / (1000 * 3600 * 24));
  }

  viewJob(job: Job) {
    console.log('Viewing job:', job);
    // In real app, this would open a detailed view or dialog
  }

  editJob(job: Job) {
    console.log('Editing job:', job);
    // In real app, this would open an edit form
  }

  duplicateJob(job: Job) {
    console.log('Duplicating job:', job);
    // In real app, this would create a copy of the job
  }

  pauseJob(job: Job) {
    console.log('Pausing job:', job);
    job.status = 'Paused';
    this.dataSource.data = [...this.jobs];
  }

  deleteJob(job: Job) {
    console.log('Deleting job:', job);
    // In real app, this would show a confirmation dialog and delete
    const index = this.jobs.findIndex(j => j.id === job.id);
    if (index > -1) {
      this.jobs.splice(index, 1);
      this.dataSource.data = [...this.jobs];
    }
  }

  addJob() {
    console.log('Adding new job');
    // In real app, this would open an add job form
  }

  exportJobs() {
    console.log('Exporting jobs');
    // In real app, this would export to CSV or Excel
  }

  viewApplications(job: Job) {
    console.log('Viewing applications for job:', job);
    // In real app, this would navigate to applications page
  }

  viewMatches(job: Job) {
    console.log('Viewing matches for job:', job);
    // In real app, this would navigate to matches page
  }
}
