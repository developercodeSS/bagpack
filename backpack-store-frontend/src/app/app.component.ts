import { Component, OnInit, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { HeaderComponent } from './shared/layout/header/header.component';
import { FooterComponent } from './shared/layout/footer/footer.component';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, HeaderComponent, FooterComponent],
  template: `
    <div class="min-h-screen flex flex-col">
      @if (!isAdmin) {
        <app-header></app-header>
      }
      <main class="flex-grow">
        <router-outlet></router-outlet>
      </main>
      @if (!isAdmin) {
        <app-footer></app-footer>
      }
    </div>

    <!-- Smooth fade-out loader overlay -->
    @if (showLoader) {
      <div class="initial-loader-container" [class.opacity-0]="!isLoading">
        <div class="initial-loader-content">
          <div class="initial-loader-logo">PICCOLLO</div>
          <div class="initial-loader-sub">Premium Backpacks</div>
          <div class="initial-loader-bar-container">
            <div class="initial-loader-bar"></div>
          </div>
        </div>
      </div>
    }
  `,
  styles: []
})
export class AppComponent implements OnInit {
  title = 'angular-ssr-app';
  isAdmin = false;
  showLoader = true;
  isLoading = true;

  constructor(
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    this.isAdmin = this.router.url.startsWith('/admin');
    
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: any) => {
      this.isAdmin = event.urlAfterRedirects.startsWith('/admin') || event.url.startsWith('/admin');
    });
  }

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      // Keep loader visible briefly, then trigger fade out and destroy
      setTimeout(() => {
        this.isLoading = false;
        setTimeout(() => {
          this.showLoader = false;
        }, 500); // 500ms matches the CSS transition time for opacity
      }, 1000); // 1.0s initial display duration
    } else {
      this.isLoading = false;
      this.showLoader = false;
    }
  }
}