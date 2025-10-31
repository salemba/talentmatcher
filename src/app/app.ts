import { Component, OnInit } from '@angular/core';
import { RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { LayoutComponent } from './layout/layout';
import { CommonModule } from '@angular/common';
import { filter, map, startWith } from 'rxjs/operators';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-root',
  imports: [CommonModule, RouterOutlet, LayoutComponent],
  template: `
    <div class="app-container">
      <app-layout *ngIf="showLayout$ | async; else cleanLayout">
        <router-outlet></router-outlet>
      </app-layout>
      
      <ng-template #cleanLayout>
        <div class="clean-layout">
          <router-outlet></router-outlet>
        </div>
      </ng-template>
    </div>
  `,
  styleUrl: './app.scss'
})
export class App implements OnInit {
  title = 'Talent Matcher Platform';
  showLayout$!: Observable<boolean>;

  constructor(private router: Router) {}

  ngOnInit() {
    this.showLayout$ = this.router.events.pipe(
      filter(event => event instanceof NavigationEnd),
      startWith(new NavigationEnd(0, this.router.url, this.router.url)),
      map((event: NavigationEnd) => {
        // Don't show layout for auth routes and subscription signup
        const url = event.urlAfterRedirects || event.url;
        return !url.includes('/auth') && !url.includes('/subscription/signup');
      })
    );
  }
}
